import { BufferAttribute, BufferGeometry, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, LineSegments, Matrix4, Scene } from 'three';

import { applyPaint, createCamera, createPaint, disposeOf, fly, material } from './common';

// A network seen from inside: layers of nodes, the links between them and the
// signals that cross it. Every signal starts at the first layer, so the wave
// that lights the nodes always moves the way the camera does.

const LAYERS = [
  [7, 0.95],
  [18, 1.5],
  [34, 2.05],
  [42, 2.25],
  [34, 2.05],
  [18, 1.45],
  [7, 0.85],
];
const GAP = 1.75;
const LENGTH = (LAYERS.length - 1) * GAP;

const random = (seed) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

const NODE_VERTEX = /* glsl */ `
  attribute float aSeed;
  varying vec3 vNormal;
  varying float vZ;
  varying float vSeed;
  varying float vFar;
  void main() {
    vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vNormal = normalize(mat3(viewMatrix) * normal);
    vZ = world.z;
    vSeed = aSeed;
    vec4 seen = viewMatrix * world;
    vFar = -seen.z;
    gl_Position = projectionMatrix * seen;
  }
`;

const WAVE = /* glsl */ `
  uniform float uWave;
  uniform float uSpan;
  float wave(float z, float seed) {
    float gone = mod(uWave - z - seed * 0.9, uSpan);
    return exp(-gone * 1.5);
  }
`;

const NODE_FRAGMENT = /* glsl */ `
  varying vec3 vNormal;
  varying float vZ;
  varying float vSeed;
  varying float vFar;
  ${WAVE}
  void main() {
    vec3 n = normalize(vNormal);
    float light = max(dot(n, normalize(vec3(-0.5, 0.7, 0.55))), 0.0);
    float edge = pow(1.0 - max(n.z, 0.0), 2.0);
    float hot = wave(vZ, vSeed);
    float tone = uPrint > 0.5 ? 0.2 + 0.6 * light : 0.16 + 0.62 * light + 0.3 * edge;
    vec3 colour = mix(ramp(tone), uAccent * (uPrint > 0.5 ? 1.0 : 0.55 + 0.45 * light), hot);
    float far = smoothstep(5.0, 15.0, vFar);
    gl_FragColor = vec4(haze(colour, far * 0.92), hot * (1.0 - far) * 0.7);
  }
`;

const LINK_VERTEX = /* glsl */ `
  attribute vec3 aLink;
  varying vec3 vLink;
  varying float vZ;
  varying float vFar;
  void main() {
    vLink = aLink;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vZ = world.z;
    vec4 seen = viewMatrix * world;
    vFar = -seen.z;
    gl_Position = projectionMatrix * seen;
  }
`;

const LINK_FRAGMENT = /* glsl */ `
  varying vec3 vLink;
  varying float vZ;
  varying float vFar;
  ${WAVE}
  void main() {
    float hot = wave(vZ, vLink.y) * step(0.42, vLink.z);
    float tone = uPrint > 0.5 ? 0.62 - 0.4 * vLink.z : 0.2 + 0.42 * vLink.z * vLink.z;
    vec3 colour = mix(ramp(tone), uAccent, hot);
    float far = smoothstep(4.0, 14.0, vFar);
    float close = 1.0 - smoothstep(0.1, 0.7, vFar);
    gl_FragColor = vec4(haze(colour, max(far * 0.95, close)), hot * (1.0 - far) * 0.55);
  }
`;

function weave() {
  const layers = LAYERS.map(([count, radius], layer) =>
    Array.from({ length: count }, (_, index) => {
      const turn = index * 2.399963 + layer * 0.7;
      const reach = radius * Math.sqrt((index + 0.5) / count);
      return [Math.cos(turn) * reach, Math.sin(turn) * reach, layer * GAP + (random(index + layer * 50) - 0.5) * 0.35];
    })
  );
  const position = [];
  const link = [];
  layers.slice(1).forEach((nodes, before) => {
    nodes.forEach((node, index) => {
      const nearest = layers[before]
        .map((from, at) => ({ from, away: Math.hypot(from[0] - node[0], from[1] - node[1]) + random(at * 7 + index * 3 + before) * 0.9 }))
        .sort((a, b) => a.away - b.away)
        .slice(0, 4);
      nearest.forEach(({ from }, order) => {
        const weight = random(index * 13 + order * 5 + before * 31) * (1 - order * 0.12);
        const seed = random(from[0] * 91 + from[1] * 57);
        position.push(...from, ...node);
        link.push(0, seed, weight, 1, seed, weight);
      });
    });
  });
  return { nodes: layers.flat(), position, link };
}

export function createNet() {
  const paint = createPaint();
  const scene = new Scene();
  const camera = createCamera(52);
  const { nodes, position, link } = weave();
  const flow = { uWave: { value: 0 }, uSpan: { value: LENGTH * 0.62 } };

  const geometry = new IcosahedronGeometry(1, 3);
  geometry.setAttribute('aSeed', new InstancedBufferAttribute(new Float32Array(nodes.map((node) => random(node[0] * 91 + node[1] * 57))), 1));
  const balls = new InstancedMesh(geometry, material(paint, { uniforms: flow, vertex: NODE_VERTEX, fragment: NODE_FRAGMENT }), nodes.length);
  const place = new Matrix4();
  nodes.forEach(([x, y, z], index) => {
    const size = 0.085 + random(index * 3.3) * 0.075;
    balls.setMatrixAt(index, place.makeScale(size, size, size).setPosition(x, y, z));
  });
  balls.frustumCulled = false;
  scene.add(balls);

  const lines = new BufferGeometry();
  lines.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  lines.setAttribute('aLink', new BufferAttribute(new Float32Array(link), 3));
  const links = new LineSegments(lines, material(paint, { uniforms: flow, vertex: LINK_VERTEX, fragment: LINK_FRAGMENT }));
  links.frustumCulled = false;
  scene.add(links);

  let wave = 0;
  let last = 0;
  return {
    scene,
    camera,
    wash: 0.26,
    shimmer: 0.12,
    glow: 1,
    coarse: () => 0,
    update({ p, enter, look, time, width, height, px, py, still, pulse = 0 }) {
      applyPaint(paint, look, time);
      const aspect = width / height;
      const tall = aspect < 0.85;
      // A question asked on the page sends a stronger, faster wave.
      wave += Math.min(Math.max(time - last, 0), 0.1) * (2.1 + pulse * 7);
      last = time;
      flow.uWave.value = still ? 5.2 : wave;
      const along = still ? 0.12 : p * 0.86 + enter * 0.14;
      camera.frame(aspect, tall ? 0 : 0.26 * (1 - along), tall ? 0.24 : 0);
      fly(
        camera,
        [
          { at: 0, from: [3.5, 1.5, -3.6], to: [0.1, 0, 4.2] },
          { at: 0.34, from: [1.5, 0.7, -1.7], to: [0, 0, 5] },
          { at: 0.72, from: [0.42, 0.2, 2.7], to: [-0.1, 0, 9] },
          { at: 1, from: [-0.35, -0.12, 6.6], to: [0, 0, 12] },
        ],
        along,
        [0, 1, 0]
      );
      camera.position.x += px * 0.25;
      camera.position.y -= py * 0.18;
      camera.rotation.z += (still ? 0 : Math.sin(time * 0.1) * 0.06) + along * 0.5;
    },
    dispose: () => disposeOf(scene),
  };
}
