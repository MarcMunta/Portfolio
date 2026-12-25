import { BufferAttribute, BufferGeometry, CanvasTexture, Group, LinearFilter, LineSegments, Mesh, PlaneGeometry, Scene } from 'three';

import { applyPaint, createCamera, createPaint, disposeOf, material, mix } from './common';

// The years of the career as solid numbers. The last digit sits on a drum that
// turns with the page, back from today, while the dark rushes past.

const LAYERS = 12;
const WIDE = 0.98;
const HIGH = 1.36;
const RADIUS = 1.35;

function digits(fontFamily) {
  const width = 220;
  const height = Math.round((width * HIGH) / WIDE);
  const surface = document.createElement('canvas');
  surface.width = width * 10;
  surface.height = height;
  const pen = surface.getContext('2d');
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, surface.width, height);
  pen.fillStyle = '#fff';
  pen.font = `900 ${height * 1.16}px ${fontFamily}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'alphabetic';
  for (let digit = 0; digit < 10; digit += 1) {
    const wide = pen.measureText(String(digit)).width;
    pen.save();
    pen.translate(width * (digit + 0.5), height * 0.92);
    pen.scale(Math.min(1.18, (width * 0.97) / wide), 1);
    pen.fillText(String(digit), 0, 0);
    pen.restore();
  }
  const texture = new CanvasTexture(surface);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

const VERTEX = /* glsl */ `
  attribute float aLayer;
  varying vec2 vUv;
  varying float vLayer;
  varying float vTurn;
  void main() {
    vUv = uv;
    vLayer = aLayer;
    vTurn = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0)).z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uDigits;
  uniform float uDigit;
  varying vec2 vUv;
  varying float vLayer;
  varying float vTurn;
  float ink(vec2 uv) {
    return texture2D(uDigits, vec2((uDigit + clamp(uv.x, 0.01, 0.99)) / 10.0, uv.y)).r;
  }
  void main() {
    if (ink(vUv) < 0.5) discard;
    float front = step(vLayer, 0.01);
    float rim = 1.0 - min(ink(vUv + vec2(0.022, 0.0)) * ink(vUv - vec2(0.022, 0.0)), ink(vUv + vec2(0.0, 0.016)) * ink(vUv - vec2(0.0, 0.016)));
    float grain = 0.75 + 0.25 * vUv.y;
    float face = uPrint > 0.5 ? 0.06 + 0.12 * (1.0 - vUv.y) : 0.86 * grain + 0.2 * rim;
    float side = uPrint > 0.5 ? 0.55 : 0.36 * (1.0 - vLayer * 0.7);
    float tone = mix(side, face, front);
    vec3 colour = ramp(tone);
    gl_FragColor = vec4(haze(colour, 1.0 - smoothstep(0.1, 0.75, vTurn)), 0.0);
  }
`;

function slab() {
  const base = new PlaneGeometry(WIDE, HIGH);
  const position = [];
  const uv = [];
  const layer = [];
  const index = [];
  for (let level = LAYERS - 1; level >= 0; level -= 1) {
    const start = position.length / 3;
    for (let corner = 0; corner < 4; corner += 1) {
      position.push(base.attributes.position.getX(corner), base.attributes.position.getY(corner), -level * 0.03);
      uv.push(base.attributes.uv.getX(corner), base.attributes.uv.getY(corner));
      layer.push(level / (LAYERS - 1));
    }
    index.push(start, start + 2, start + 1, start + 2, start + 3, start + 1);
  }
  base.dispose();
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setAttribute('aLayer', new BufferAttribute(new Float32Array(layer), 1));
  geometry.setIndex(index);
  return geometry;
}

const STREAK_VERTEX = /* glsl */ `
  attribute vec2 aStreak;
  uniform float uFlow;
  uniform float uHaste;
  varying float vFade;
  void main() {
    float z = mod(aStreak.x * 26.0 + uFlow, 26.0) - 22.0;
    z -= aStreak.y * (0.25 + uHaste * 2.6);
    vec4 seen = viewMatrix * vec4(position.xy, z, 1.0);
    vFade = smoothstep(-22.0, -8.0, z) * (1.0 - smoothstep(1.0, 4.0, z));
    gl_Position = projectionMatrix * seen;
  }
`;

export function createYears({ displayFont }) {
  const paint = createPaint();
  const scene = new Scene();
  const camera = createCamera(34);
  const atlas = digits(displayFont);
  const geometry = slab();
  const number = new Group();
  scene.add(number);
  const make = (digit) => {
    const mesh = new Mesh(geometry, material(paint, { uniforms: { uDigits: { value: atlas }, uDigit: { value: digit } }, vertex: VERTEX, fragment: FRAGMENT }));
    mesh.frustumCulled = false;
    number.add(mesh);
    return mesh;
  };
  [2, 0, 2].forEach((digit, slot) => {
    make(digit).position.x = (slot - 1.5) * WIDE * 0.98;
  });
  const drum = [make(0), make(0)];

  const count = 190;
  const position = new Float32Array(count * 6);
  const streak = new Float32Array(count * 4);
  for (let index = 0; index < count; index += 1) {
    const angle = index * 2.399963;
    const reach = 1.5 + ((index * 0.6180339) % 1) * 7;
    const spot = [Math.cos(angle) * reach * 1.5, Math.sin(angle) * reach, 0];
    position.set([...spot, ...spot], index * 6);
    const seed = (index * 0.7548777) % 1;
    streak.set([seed, 0, seed, 1], index * 4);
  }
  const rush = new BufferGeometry();
  rush.setAttribute('position', new BufferAttribute(position, 3));
  rush.setAttribute('aStreak', new BufferAttribute(streak, 2));
  const flow = { uFlow: { value: 0 }, uHaste: { value: 0 } };
  const lines = new LineSegments(
    rush,
    material(paint, {
      uniforms: flow,
      vertex: STREAK_VERTEX,
      fragment: 'varying float vFade;\nvoid main() { gl_FragColor = vec4(mix(uGround, ramp(uPrint > 0.5 ? 0.3 : 0.62), vFade), 0.0); }',
    })
  );
  lines.frustumCulled = false;
  lines.renderOrder = -5;
  scene.add(lines);

  let shown = null;
  let last = 0;
  return {
    scene,
    camera,
    wash: 0.36,
    shimmer: 0.06,
    glow: 0,
    coarse: () => 0,
    update({ look, time, width, height, px, py, still, year = 2026, delta = 0.016 }) {
      applyPaint(paint, look, time);
      const aspect = width / height;
      const tall = aspect < 0.85;
      const before = shown ?? year;
      shown = still ? year : mix(before, year, 1 - Math.exp(-delta * 5.5));
      const haste = Math.min(1, Math.abs(shown - before) / Math.max(delta, 0.001) / 2.2);
      flow.uHaste.value = mix(flow.uHaste.value, haste, 0.12);
      flow.uFlow.value += (Math.max(time - last, 0) * 0.9 + (before - shown) * 7) % 26;
      last = time;

      const units = shown - 2020;
      const floor = Math.floor(units);
      drum.forEach((mesh, index) => {
        const digit = floor + index;
        const angle = (digit - units) * 1.25;
        mesh.material.uniforms.uDigit.value = ((digit % 10) + 10) % 10;
        mesh.position.set(1.5 * WIDE * 0.98, Math.sin(angle) * RADIUS, Math.cos(angle) * RADIUS - RADIUS);
        mesh.rotation.x = -angle;
        mesh.visible = Math.abs(angle) < 1.2;
      });
      number.rotation.set(py * 0.08 + 0.02, (tall ? -0.16 : -0.42) + px * 0.16 + (still ? 0 : Math.sin(time * 0.3) * 0.05), 0);
      camera.position.set(0, 0, 6);
      camera.lookAt(0, 0, 0);
      camera.frame(aspect, tall ? 0 : 0.4, tall ? 0.6 : 0, tall ? Math.min(1, aspect * 0.86) : Math.min(1, aspect * 0.47));
    },
    dispose() {
      disposeOf(scene);
      atlas.dispose();
    },
  };
}
