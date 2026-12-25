import {
  BoxGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  Matrix4,
  Mesh,
  NoBlending,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Texture,
  Vector3,
} from 'three';

import { NOISE } from '../shaders';

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (from, to, value) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
// Slow at both ends, and gentler than `smooth` when it arrives.
export const settle = (t) => 1 - (1 - clamp(t)) ** 3;

// The colours a scene is painted with, shared by all its materials. `low`,
// `mid` and `high` are the tones from shadow to light. On paper the shadows are
// the ink; on a dark ground the lights are.
export const createPaint = () => ({
  uGround: { value: new Vector3() },
  uLow: { value: new Vector3() },
  uMid: { value: new Vector3() },
  uHigh: { value: new Vector3() },
  uAccent: { value: new Vector3() },
  uPrint: { value: 0 },
  uTime: { value: 0 },
});

export function applyPaint(paint, look, time) {
  paint.uGround.value.copy(look.groundRgb);
  paint.uLow.value.copy(look.lowRgb);
  paint.uMid.value.copy(look.midRgb);
  paint.uHigh.value.copy(look.highRgb);
  paint.uAccent.value.copy(look.accentRgb);
  paint.uPrint.value = look.print ? 1 : 0;
  paint.uTime.value = time;
}

export const PAINT = /* glsl */ `
  uniform vec3 uGround;
  uniform vec3 uLow;
  uniform vec3 uMid;
  uniform vec3 uHigh;
  uniform vec3 uAccent;
  uniform float uPrint;
  uniform float uTime;
  ${NOISE}
  vec3 ramp(float tone) {
    float t = clamp(tone, 0.0, 1.0);
    return t < 0.5 ? mix(uLow, uMid, t * 2.0) : mix(uMid, uHigh, t * 2.0 - 1.0);
  }
  vec3 haze(vec3 colour, float amount) {
    return mix(colour, uGround, clamp(amount, 0.0, 1.0));
  }
`;

export const material = (paint, { uniforms = {}, vertex, fragment, ...rest }) =>
  new ShaderMaterial({
    uniforms: { ...paint, ...uniforms },
    vertexShader: vertex,
    fragmentShader: `${PAINT}\n${fragment}`,
    blending: NoBlending,
    side: DoubleSide,
    ...rest,
  });

export function texture(image) {
  const result = new Texture(image);
  result.minFilter = LinearFilter;
  result.magFilter = LinearFilter;
  result.generateMipmaps = false;
  result.needsUpdate = true;
  return result;
}

// A camera whose subject can sit off centre without changing its perspective.
export function createCamera(fov = 34) {
  const camera = new PerspectiveCamera(fov, 1, 0.05, 80);
  camera.frame = (aspect, x = 0, y = 0, zoom = 1) => {
    camera.aspect = aspect;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] -= x;
    camera.projectionMatrix.elements[9] -= y;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  };
  return camera;
}

// Moves a camera through keys [{ at, from: [x, y, z], to: [x, y, z] }].
export function fly(camera, keys, p, up) {
  let index = 0;
  while (index < keys.length - 2 && p > keys[index + 1].at) index += 1;
  const a = keys[index];
  const b = keys[index + 1] || a;
  const t = smooth(a.at, b.at, p);
  if (up) camera.up.set(...up);
  camera.position.set(...a.from.map((value, axis) => mix(value, b.from[axis], t)));
  camera.lookAt(...a.to.map((value, axis) => mix(value, b.to[axis], t)));
}

// A picture that fills the screen behind everything else.
export function backdrop(paint, fragment, uniforms = {}) {
  const mesh = new Mesh(
    new PlaneGeometry(2, 2),
    material(paint, {
      uniforms: { uAspect: { value: 1 }, ...uniforms },
      vertex: 'varying vec2 vAt;\nvoid main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
      fragment: `uniform float uAspect;\nvarying vec2 vAt;\n${fragment}`,
      depthTest: false,
      depthWrite: false,
    })
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

const SOLID_VERTEX = /* glsl */ `
  attribute vec3 aSize;
  attribute vec3 aLook;
  varying vec3 vNormal;
  varying vec2 vFace;
  varying vec2 vDims;
  varying vec3 vLook;
  varying vec3 vWorld;
  varying float vTop;
  varying float vDepth;
  void main() {
    vec4 local = vec4(position, 1.0);
    vec3 n = normal;
    #ifdef USE_INSTANCING
      local = instanceMatrix * local;
      n = mat3(instanceMatrix) * (normal / max(aSize * aSize, vec3(1e-6)));
      vec3 facing = abs(normal);
      vDims = facing.x > 0.5 ? aSize.zy : facing.y > 0.5 ? aSize.xz : aSize.xy;
      vFace = uv * vDims;
      vLook = aLook;
      vTop = position.z + 0.5;
    #else
      vDims = vec2(1000.0);
      vFace = vec2(500.0);
      vLook = vec3(1.0, 0.0, 0.0);
      vTop = 0.0;
    #endif
    vec4 world = modelMatrix * local;
    vWorld = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * n);
    vec4 seen = viewMatrix * world;
    vDepth = -seen.z;
    gl_Position = projectionMatrix * seen;
  }
`;

const SOLID_FRAGMENT = /* glsl */ `
  uniform vec3 uKey;
  uniform vec3 uBalance;
  uniform vec2 uEdge;
  uniform vec2 uFog;
  uniform float uFloors;
  varying vec3 vNormal;
  varying vec2 vFace;
  varying vec2 vDims;
  varying vec3 vLook;
  varying vec3 vWorld;
  varying float vTop;
  varying float vDepth;
  void main() {
    vec3 n = normalize(vNormal);
    float key = max(dot(n, normalize(uKey)), 0.0);
    float fill = max(dot(n, normalize(vec3(-uKey.x, uKey.y * 0.3, uKey.z * 0.6))), 0.0);
    float tone = (uBalance.x + uBalance.y * key + uBalance.z * fill) * vLook.x;
    vec2 inset = min(vFace, vDims - vFace);
    float edge = 1.0 - smoothstep(uEdge.x * 0.5, uEdge.x, min(inset.x, inset.y));
    float glow = 0.0;
    vec3 colour;
    if (uFloors > 0.0) {
      float storey = floor(vWorld.z * uFloors);
      float window = step(0.42, fract(vWorld.z * uFloors));
      float lit = step(0.45, hash(vec2(storey, floor(vWorld.x * 60.0) + floor(vWorld.y * 60.0) * 7.0)));
      tone *= mix(1.0, 0.5 + 0.7 * lit, window * step(abs(n.z), 0.5));
    }
    tone = mix(tone, uPrint > 0.5 ? 0.0 : 1.0, edge * uEdge.y);
    colour = ramp(tone);
    float signal = vLook.y;
    if (signal > 0.0) {
      float reach = uFloors > 0.0 ? mix(smoothstep(0.2, 1.0, vTop), 1.0, step(0.5, n.z)) : 1.0;
      float strength = signal * reach;
      colour = mix(colour, uAccent * (uPrint > 0.5 ? 1.0 : min(0.5 + 0.5 * tone, 1.0)), strength);
      glow = strength * 0.8;
    }
    float far = smoothstep(uFog.x, uFog.y, vDepth);
    gl_FragColor = vec4(haze(colour, far), glow * (1.0 - far));
  }
`;

export const solid = (paint, { key = [-0.5, 0.7, 0.6], ambient = 0.12, light = 0.85, fill = 0.25, edge = 0.6, edgeWidth = 0.02, fog = [50, 60], floors = 0 } = {}) =>
  material(paint, {
    uniforms: {
      uKey: { value: new Vector3(...key) },
      uBalance: { value: new Vector3(ambient, light, fill) },
      uEdge: { value: [edgeWidth, edge] },
      uFog: { value: [...fog] },
      uFloors: { value: floors },
    },
    vertex: SOLID_VERTEX,
    fragment: SOLID_FRAGMENT,
  });

const matrix = new Matrix4();
const still = new Quaternion();
const at = new Vector3();
const size = new Vector3();

// Many boxes in one draw call: { x, y, z, w, h, d, tone, signal }, placed by
// their centre.
export function boxes(list, look) {
  const geometry = new BoxGeometry(1, 1, 1);
  const sizes = new Float32Array(list.length * 3);
  const looks = new Float32Array(list.length * 3);
  geometry.setAttribute('aSize', new InstancedBufferAttribute(sizes, 3));
  geometry.setAttribute('aLook', new InstancedBufferAttribute(looks, 3));
  const mesh = new InstancedMesh(geometry, look, list.length);
  mesh.frustumCulled = false;
  mesh.place = (index, { x, y, z, w, h, d, turn }) => {
    mesh.setMatrixAt(index, matrix.compose(at.set(x, y, z), turn || still, size.set(w, h, d)));
    sizes.set([w, h, d], index * 3);
    mesh.instanceMatrix.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
  };
  mesh.dress = (index, tone, signal) => {
    looks.set([tone, signal, 0], index * 3);
    geometry.attributes.aLook.needsUpdate = true;
  };
  list.forEach((box, index) => {
    mesh.place(index, box);
    looks.set([box.tone ?? 1, box.signal ?? 0, 0], index * 3);
  });
  return mesh;
}

export function disposeOf(scene) {
  scene.traverse((object) => {
    object.geometry?.dispose();
    object.material?.dispose?.();
  });
}
