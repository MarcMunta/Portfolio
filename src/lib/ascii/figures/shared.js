import {
  BoxGeometry,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  NoBlending,
  PerspectiveCamera,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector3,
} from 'three';

// Every figure is a small lit scene. Its materials do not output colour but
// what the field prints from: light (red), accent (green), how assembled the
// figure is (blue) and coverage (alpha).

const FOV = 26;

const SOLID_VERTEX = /* glsl */ `
  attribute vec3 aSize;
  attribute vec3 aLook;
  varying vec3 vNormal;
  varying vec2 vFace;
  varying vec2 vDims;
  varying vec3 vLook;
  varying float vSide;
  varying float vHeight;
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
    #else
      vDims = vec2(1000.0);
      vFace = vec2(500.0);
      vLook = vec3(1.0, 0.0, 0.0);
    #endif
    vSide = 1.0 - abs(normal.z);
    vHeight = local.z;
    vNormal = normalize(normalMatrix * n);
    gl_Position = projectionMatrix * modelViewMatrix * local;
  }
`;

const SOLID_FRAGMENT = /* glsl */ `
  uniform float uPresence;
  uniform float uTime;
  uniform float uEdgeTone;
  uniform float uEdgeWidth;
  uniform float uFloors;
  uniform vec4 uLightBalance;
  uniform vec2 uLook;
  varying vec3 vNormal;
  varying vec2 vFace;
  varying vec2 vDims;
  varying vec3 vLook;
  varying float vSide;
  varying float vHeight;
  void main() {
    vec3 n = normalize(vNormal);
    float key = max(dot(n, normalize(vec3(-0.55, 0.72, 0.5))), 0.0);
    float fill = max(dot(n, normalize(vec3(0.8, 0.1, 0.45))), 0.0);
    float light = uLightBalance.x + uLightBalance.y * key + uLightBalance.z * fill;
    float tone = clamp(light * vLook.x * uLook.x, 0.0, 1.0);
    float signal = max(vLook.y, uLook.y);
    if (vLook.z > 0.0) {
      float beat = fract(sin(floor(uTime * 2.6 + vLook.z * 7.0) * 12.9898 + vLook.z * 78.233) * 43758.5453);
      tone = beat > 0.3 ? 1.0 : 0.2;
      signal = beat > 0.3 ? signal : 0.0;
    }
    if (uFloors > 0.0) tone *= 1.0 - 0.55 * vSide * step(0.62, fract(vHeight * uFloors));
    vec2 inset = min(vFace, vDims - vFace);
    float edge = 1.0 - smoothstep(uEdgeWidth * 0.5, uEdgeWidth, min(inset.x, inset.y));
    if (vLook.z <= 0.0) tone = mix(tone, uEdgeTone, edge * uLightBalance.w);
    gl_FragColor = vec4(tone, signal, uPresence, 1.0);
  }
`;

export function solidMaterial({
  ambient = 0.08,
  key = 0.92,
  fill = 0.3,
  edge = 0.85,
  edgeWidth = 0.016,
  floors = 0,
  tone = 1,
  signal = 0,
} = {}) {
  return new ShaderMaterial({
    uniforms: {
      uPresence: { value: 1 },
      uTime: { value: 0 },
      uEdgeTone: { value: 1 },
      uEdgeWidth: { value: edgeWidth },
      uFloors: { value: floors },
      uLightBalance: { value: [ambient, key, fill, edge] },
      uLook: { value: [tone, signal] },
    },
    vertexShader: SOLID_VERTEX,
    fragmentShader: SOLID_FRAGMENT,
    blending: NoBlending,
    side: DoubleSide,
  });
}

const matrix = new Matrix4();
const turnless = new Quaternion();
const at = new Vector3();
const size = new Vector3();

// Many boxes in one draw call: { x, y, z, w, h, d, tone, signal, blink },
// placed by their centre.
export function boxes(list, material) {
  const geometry = new BoxGeometry(1, 1, 1);
  const sizes = new Float32Array(list.length * 3);
  const looks = new Float32Array(list.length * 3);
  geometry.setAttribute('aSize', new InstancedBufferAttribute(sizes, 3));
  geometry.setAttribute('aLook', new InstancedBufferAttribute(looks, 3));
  const mesh = new InstancedMesh(geometry, material, list.length);
  mesh.frustumCulled = false;

  mesh.place = (index, { x, y, z, w, h, d }) => {
    mesh.setMatrixAt(index, matrix.compose(at.set(x, y, z), turnless, size.set(w, h, d)));
    sizes.set([w, h, d], index * 3);
    mesh.instanceMatrix.needsUpdate = true;
    geometry.attributes.aSize.needsUpdate = true;
  };
  list.forEach((box, index) => {
    mesh.place(index, box);
    looks.set([box.tone ?? 1, box.signal ?? 0, box.blink ?? 0], index * 3);
  });
  return mesh;
}

// A scene with a camera that always leaves room for `reach` (half width and
// half height), whatever shape its stage has. `pose` turns the figure.
export function stageFigure({ reach, build, pose, tick }) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const root = new Group();
  scene.add(root);
  const { materials } = build(root);
  const slope = Math.tan((FOV * Math.PI) / 360);

  return {
    scene,
    camera,
    update(context) {
      const aspect = context.width / Math.max(context.height, 1);
      camera.aspect = aspect;
      camera.position.z = Math.max(reach[1] / slope, reach[0] / (slope * aspect)) + (reach[2] || 0);
      camera.updateProjectionMatrix();
      pose(root, context);
      materials.forEach((material) => {
        const { uniforms } = material;
        uniforms.uPresence.value = context.presence;
        if (uniforms.uTime) uniforms.uTime.value = context.time;
        if (uniforms.uGround) uniforms.uGround.value = context.ground;
        // Contours are chalk on a dark ground and charcoal on any other.
        if (uniforms.uEdgeTone) uniforms.uEdgeTone.value = context.ground < 0.3 ? 1 : 0;
      });
      tick?.(context);
    },
    dispose() {
      scene.traverse((object) => object.geometry?.dispose());
      materials.forEach((material) => material.dispose());
    },
  };
}
