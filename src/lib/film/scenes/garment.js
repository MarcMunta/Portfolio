import { Mesh, PlaneGeometry, Scene } from 'three';

import { applyPaint, createCamera, createPaint, disposeOf, material, mix, smooth, texture } from './common';

// A hoodie from Klime's catalogue, taken from its product photo. The shot opens
// on the cloth, close enough to see the weave, and steps back until the whole
// garment turns in front of the light.

const VERTEX = /* glsl */ `
  uniform sampler2D uSheet;
  varying vec2 vUv;
  varying vec3 vPlace;
  void main() {
    vUv = uv;
    float depth = texture2D(uSheet, vec2(0.5, 0.0) + clamp(uv, 0.004, 0.996) * 0.5).r;
    vec4 world = modelMatrix * vec4(position.xy, depth * 0.62 - 0.2, 1.0);
    vPlace = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uSheet;
  uniform vec3 uKey;
  uniform float uNear;
  varying vec2 vUv;
  varying vec3 vPlace;
  float panel(vec2 uv, vec2 corner) {
    return texture2D(uSheet, corner + clamp(uv, 0.004, 0.996) * 0.5).r;
  }
  void main() {
    if (panel(vUv, vec2(0.0)) < 0.45) discard;
    float tone = panel(vUv, vec2(0.5, 0.5));
    vec2 e = vec2(0.008, 0.0);
    vec2 slope = vec2(panel(vUv - e.xy, vec2(0.5, 0.0)) - panel(vUv + e.xy, vec2(0.5, 0.0)),
                      panel(vUv - e.yx, vec2(0.5, 0.0)) - panel(vUv + e.yx, vec2(0.5, 0.0)));
    vec3 n = normalize(vec3(slope * 11.0, 1.0));
    float light = max(dot(n, normalize(uKey)), 0.0);
    float edge = pow(1.0 - n.z, 1.5);
    // The weave, visible only from up close.
    vec2 stitch = vUv * vec2(210.0, 170.0);
    float weave = 0.5 + 0.5 * sin(stitch.x + sin(stitch.y * 2.0) * 0.8) * cos(stitch.y);
    float lit = uPrint > 0.5
      ? 0.24 + tone * 0.44 + light * 0.3
      : (tone * 0.62 + 0.1) * (0.32 + light * 1.05) + edge * 0.28;
    lit *= mix(1.0, 0.55 + 0.75 * weave, uNear);
    gl_FragColor = vec4(ramp(lit), 0.0);
  }
`;

export function createGarment({ sheets }) {
  const paint = createPaint();
  const scene = new Scene();
  const camera = createCamera(30);
  const uniforms = { uSheet: { value: texture(sheets.hoodie) }, uKey: { value: [-0.6, 0.5, 0.7] }, uNear: { value: 0 } };
  const cloth = new Mesh(new PlaneGeometry(2, 2, 220, 220), material(paint, { uniforms, vertex: VERTEX, fragment: FRAGMENT }));
  cloth.frustumCulled = false;
  scene.add(cloth);

  return {
    scene,
    camera,
    wash: 0.32,
    shimmer: 0.08,
    glow: 0,
    coarse: () => 0,
    update({ p, enter, look, time, width, height, px, py, still }) {
      applyPaint(paint, look, time);
      const aspect = width / height;
      const tall = aspect < 0.85;
      const along = still ? 0.6 : p * 0.72 + enter * 0.28;
      const near = 1 - smooth(0.1, 0.5, along);
      uniforms.uNear.value = near;
      const turn = mix(-0.42, 0.42, smooth(0.15, 1, along)) + (still ? 0 : Math.sin(time * 0.35) * 0.07) + px * 0.2;
      cloth.rotation.set(py * 0.08, turn, 0);
      uniforms.uKey.value = [-0.9 * Math.cos(along * 2.4) + px * 0.5, 0.55, 0.62];
      camera.position.set(mix(0, 0.2, near), mix(0, 0.28, near), mix(4.35, 1.15, near));
      camera.lookAt(mix(0, 0.24, near), mix(0, 0.22, near), 0);
      const aside = tall ? 0 : -0.42 * (1 - near * 0.7);
      camera.frame(aspect, aside, tall ? 0.34 * (1 - near) : 0, tall ? Math.min(1, aspect * 1.55) : 1);
    },
    dispose() {
      disposeOf(scene);
      uniforms.uSheet.value.dispose();
    },
  };
}
