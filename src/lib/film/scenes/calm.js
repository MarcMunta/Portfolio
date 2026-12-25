import { OrthographicCamera, Scene } from 'three';

import { applyPaint, backdrop, createPaint, disposeOf } from './common';

// Where the page is only for reading, the characters barely breathe.
export function createCalm() {
  const paint = createPaint();
  const scene = new Scene();
  const plate = backdrop(
    paint,
    /* glsl */ `
    void main() {
      vec2 q = vAt * vec2(uAspect, 1.0);
      float drift = cloud(q * 1.6 + vec2(uTime * 0.03, uTime * 0.05));
      float folds = abs(fract(drift * 5.0) - 0.5) * 2.0;
      float line = smoothstep(0.86, 1.0, folds);
      gl_FragColor = vec4(mix(uGround, ramp(uPrint > 0.5 ? 0.45 : 0.6), line * 0.4), 0.0);
    }`
  );
  scene.add(plate);
  return {
    scene,
    camera: new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    wash: 0.2,
    shimmer: 0.1,
    glow: 0,
    coarse: () => 0,
    update({ look, time, width, height }) {
      applyPaint(paint, look, time);
      plate.material.uniforms.uAspect.value = width / height;
    },
    dispose: () => disposeOf(scene),
  };
}
