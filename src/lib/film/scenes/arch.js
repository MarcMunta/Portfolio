import { BoxGeometry, ExtrudeGeometry, Mesh, PlaneGeometry, Scene, Shape } from 'three';

import { applyPaint, backdrop, createCamera, createPaint, disposeOf, material, mix, settle, smooth, solid } from './common';

// What it means to contribute, as a mason would put it: an arch does not hold
// until its last stone is in place. The stones arrive one by one; the last one
// carries the accent, and with it the sun gets through.

const INNER = 1;
const OUTER = 1.46;
const DEPTH = 0.62;
const STONES = 9;
const PIER = 3;
const TALL = 0.46;
const FLOOR = -PIER * TALL;

const random = (seed) => {
  const value = Math.sin(seed * 91.7 + 3.1) * 43758.5453;
  return value - Math.floor(value);
};

function wedge(index) {
  const gap = 0.012;
  const from = Math.PI * (1 - index / STONES) - gap;
  const to = Math.PI * (1 - (index + 1) / STONES) + gap;
  const steps = 5;
  const shape = new Shape();
  const key = index === (STONES - 1) / 2;
  const outer = key ? OUTER + 0.13 : OUTER;
  for (let step = 0; step <= steps; step += 1) {
    const angle = mix(from, to, step / steps);
    const point = [Math.cos(angle) * outer, Math.sin(angle) * outer];
    if (step) shape.lineTo(...point);
    else shape.moveTo(...point);
  }
  for (let step = steps; step >= 0; step -= 1) {
    const angle = mix(from, to, step / steps);
    shape.lineTo(Math.cos(angle) * INNER, Math.sin(angle) * INNER);
  }
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, { depth: DEPTH - 0.04, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.02, bevelSegments: 1 });
  geometry.translate(0, 0, -DEPTH / 2 + 0.02);
  return geometry;
}

const SKY = /* glsl */ `
  uniform vec2 uSun;
  uniform float uDawn;
  uniform float uHorizon;
  uniform float uSize;
  void main() {
    vec2 q = vec2(vAt.x * uAspect, vAt.y);
    float above = q.y - uHorizon;
    vec2 off = q - vec2(uSun.x * uAspect, uSun.y);
    float away = length(off);
    float disc = 1.0 - smoothstep(uSize, uSize + 0.015, away);
    float air = exp(-away * 1.5) * uDawn;
    float band = exp(-abs(above) * 3.4) * (0.24 + 0.3 * uDawn);
    float bars = step(0.5, fract(off.y * 15.0)) * smoothstep(0.02, -0.3, off.y);
    vec3 colour = mix(uGround, ramp(uPrint > 0.5 ? 0.62 : 0.5), clamp(band + air * 0.55, 0.0, 0.85));
    float sun = disc * uDawn * (1.0 - bars * 0.75);
    colour = mix(colour, uPrint > 0.5 ? uAccent : mix(uAccent, uHigh, 0.45), sun);
    gl_FragColor = vec4(above > -0.02 ? colour : uGround, sun * 0.5 * step(-0.02, above));
  }
`;

const FLOOR_FRAGMENT = /* glsl */ `
  uniform float uDawn;
  varying vec3 vPlace;
  void main() {
    float away = length(vPlace.xz);
    float path = exp(-pow(vPlace.x * 1.15 / (1.0 + max(vPlace.z, 0.0) * 0.28), 2.0) * 2.4) * smoothstep(-6.0, 0.5, vPlace.z) * uDawn;
    float grain = noise(vPlace.xz * vec2(3.0, 9.0));
    float tone = uPrint > 0.5 ? 0.8 - 0.25 * grain * exp(-away * 0.4) - path * 0.1 : 0.12 + 0.12 * grain + path * (0.4 + 0.4 * grain);
    vec3 colour = mix(ramp(tone), uAccent, path * 0.42);
    gl_FragColor = vec4(haze(colour, smoothstep(3.0, 8.5, away)), 0.0);
  }
`;

export function createArch() {
  const paint = createPaint();
  const scene = new Scene();
  const camera = createCamera(32);
  const sky = backdrop(paint, SKY, { uSun: { value: [0, 0] }, uDawn: { value: 0 }, uHorizon: { value: 0 }, uSize: { value: 0.3 } });
  scene.add(sky);
  const dawn = { value: 0 };
  const floor = new Mesh(
    new PlaneGeometry(18, 18),
    material(paint, {
      uniforms: { uDawn: dawn },
      vertex: 'varying vec3 vPlace;\nvoid main() { vec4 world = modelMatrix * vec4(position, 1.0); vPlace = world.xyz; gl_Position = projectionMatrix * viewMatrix * world; }',
      fragment: FLOOR_FRAGMENT,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  scene.add(floor);

  const stones = [];
  const add = (geometry, order, home, options) => {
    const shade = random(order * 3.7 + home[0]);
    const mesh = new Mesh(geometry, solid(paint, { key: [0.62, 0.5, 0.62], ambient: 0.1 + shade * 0.09, light: 0.62 + shade * 0.16, fill: 0.16, ...options }));
    mesh.frustumCulled = false;
    scene.add(mesh);
    stones.push({
      mesh,
      order,
      home,
      away: [(random(order + 1) - 0.5) * 5, 1.4 + random(order + 5) * 2.2, 0.6 + random(order + 9) * 2.6],
      spin: [(random(order + 2) - 0.5) * 3, (random(order + 4) - 0.5) * 4, (random(order + 6) - 0.5) * 3],
    });
    return mesh;
  };
  for (let row = 0; row < PIER; row += 1) {
    [-1, 1].forEach((sign, side) => {
      const block = new BoxGeometry(OUTER - INNER + (row ? 0 : 0.14), TALL - 0.025, DEPTH + (row ? 0 : 0.12));
      add(block, (row * 2 + side) / 22, [sign * (INNER + (OUTER - INNER) / 2), FLOOR + TALL * (row + 0.5), 0]);
    });
  }
  const middle = (STONES - 1) / 2;
  for (let index = 0; index < STONES; index += 1) {
    if (index === middle) continue;
    const step = index < middle ? index : STONES - 1 - index;
    add(wedge(index), (7 + step * 2 + (index > middle ? 1 : 0)) / 22, [0, 0, 0]);
  }
  const key = add(wedge(middle), 1, [0, 0, 0], { ambient: 0.62, light: 0.7 });
  // The last stone wears the accent.
  key.material.fragmentShader = key.material.fragmentShader.replace('float signal = vLook.y;', 'float signal = 1.0;');
  stones[stones.length - 1].away = [0, 2.3, 0.5];
  stones[stones.length - 1].spin = [0.25, 0.9, 0.3];

  return {
    scene,
    camera,
    wash: 0.32,
    shimmer: 0.07,
    glow: 0.8,
    coarse: () => 0,
    update({ p, enter, look, time, width, height, px, py, still, frame }) {
      applyPaint(paint, look, time);
      const aspect = width / height;
      const tall = aspect < 0.85;
      const along = still ? 1 : p * 0.8 + enter * 0.2;
      stones.forEach(({ mesh, order, home, away, spin }, index) => {
        const last = index === stones.length - 1;
        const start = last ? 0.6 : 0.06 + order * 0.38;
        const t = settle(smooth(start, start + (last ? 0.16 : 0.15), along));
        const left = 1 - t;
        const float = still ? 0 : Math.sin(time * 0.9 + order * 20) * 0.07 * left;
        mesh.position.set(...home.map((value, axis) => value + away[axis] * left + (axis === 1 ? float : 0)));
        mesh.rotation.set(...spin.map((value) => value * left));
        mesh.visible = last || along > start - 0.14;
      });
      const light = still ? 1 : smooth(0.72, 0.9, along);
      dawn.value = 0.12 + 0.88 * light;
      sky.material.uniforms.uDawn.value = dawn.value;

      const turn = mix(-0.75, 0.16, smooth(0, 0.85, along)) + px * 0.1 + (still ? 0 : Math.sin(time * 0.2) * 0.02);
      const far = mix(6.4, 5.7, along);
      camera.position.set(Math.sin(turn) * far, mix(-0.2, -0.62, along) - py * 0.2, Math.cos(turn) * far);
      camera.lookAt(0, 0.06, 0);
      // The README films ask for a framing of their own; the page never does.
      const [x, y, zoom] = frame || (tall ? [0, 0.38, Math.min(1, aspect * 1.14)] : [0.36, -0.06, Math.min(1, aspect * 0.62)]);
      camera.frame(aspect, x, y, zoom);
      camera.updateMatrixWorld();
      sky.material.uniforms.uAspect.value = aspect;
      // Where the floor meets the sky, seen from this height.
      const horizon = y - ((0.06 - camera.position.y) / far / Math.tan((16 * Math.PI) / 180)) * zoom;
      sky.material.uniforms.uSun.value = [x - turn * 0.35, horizon + (tall ? 0.2 : 0.34) * mix(-1.1, 1, light)];
      sky.material.uniforms.uSize.value = tall ? 0.2 : 0.3;
      sky.material.uniforms.uHorizon.value = horizon;
    },
    dispose: () => disposeOf(scene),
  };
}
