import { ExtrudeGeometry, Group, Mesh, PlaneGeometry, Scene, Shape } from 'three';

import { applyPaint, boxes, clamp, createCamera, createPaint, disposeOf, material, mix, smooth, solid, texture } from './common';

// An interface that arrives in pieces. Its layers float apart, close into a
// page, and the same pieces then find their place on a phone.

// name, layer, [x, y, w, h] on a computer, the same on a phone, look
const PIECES = [
  ['window', 0, [0, 0, 2.7, 1.7], [0, 0, 0.88, 1.76], { tone: 1 }],
  ['bar', 1, [0, 0.775, 2.7, 0.15], [0, 0.81, 0.88, 0.14], { tone: 0.06 }],
  ['dot', 2, [-1.25, 0.775, 0.055, 0.055], [-0.36, 0.81, 0.04, 0.04], { tone: 1 }],
  ['dot', 2, [-1.15, 0.775, 0.055, 0.055], [-0.29, 0.81, 0.04, 0.04], { tone: 1 }],
  ['dot', 2, [-1.05, 0.775, 0.055, 0.055], [-0.22, 0.81, 0.04, 0.04], { tone: 1 }],
  ['brand', 2, [-1.05, 0.57, 0.36, 0.09], [-0.25, 0.64, 0.24, 0.07], { tone: 0.04 }],
  ['menu', 2, [0.36, 0.57, 0.2, 0.05], [0.33, 0.675, 0.11, 0.02], { tone: 0.2 }],
  ['menu', 2, [0.65, 0.57, 0.2, 0.05], [0.33, 0.64, 0.11, 0.02], { tone: 0.2 }],
  ['menu', 2, [0.94, 0.57, 0.2, 0.05], [0.33, 0.605, 0.11, 0.02], { tone: 0.2 }],
  ['title', 3, [-0.62, 0.31, 1.22, 0.15], [-0.01, -0.12, 0.74, 0.1], { tone: 0.02 }],
  ['title', 3, [-0.78, 0.1, 0.9, 0.15], [-0.12, -0.26, 0.52, 0.1], { tone: 0.02 }],
  ['text', 3, [-0.7, -0.12, 1.06, 0.045], [-0.01, -0.39, 0.74, 0.032], { tone: 0.35 }],
  ['text', 3, [-0.77, -0.22, 0.92, 0.045], [-0.05, -0.455, 0.66, 0.032], { tone: 0.35 }],
  ['button', 4, [-0.98, -0.42, 0.5, 0.17], [-0.01, -0.585, 0.74, 0.12], { tone: 1, signal: 1 }],
  ['card', 3, [-0.83, -0.7, 0.78, 0.16], [-0.2, -0.76, 0.36, 0.14], { tone: 0.62 }],
  ['card', 3, [0.02, -0.7, 0.78, 0.16], [0.18, -0.76, 0.36, 0.14], { tone: 0.62 }],
  ['card', 3, [0.87, -0.7, 0.78, 0.16], [0.18, -0.76, 0.34, 0.12], { tone: 0.62 }],
];
const PICTURE = [2, [0.68, 0.02, 1.16, 0.9], [-0.01, 0.255, 0.74, 0.56]];

const ARROW = [[0, 0], [0, -0.52], [0.12, -0.41], [0.21, -0.6], [0.3, -0.56], [0.21, -0.37], [0.38, -0.36]];

export function createScreen({ sheets }) {
  const paint = createPaint();
  const scene = new Scene();
  const camera = createCamera(30);
  const page = new Group();
  scene.add(page);
  const look = solid(paint, { key: [-0.4, 0.6, 0.75], ambient: 0.3, light: 0.72, fill: 0.2, edge: 0.92, edgeWidth: 0.016 });
  const pieces = boxes(PIECES.map(([, , [x, y, w, h], , style]) => ({ x, y, z: 0, w, h, d: 0.03, ...style })), look);
  page.add(pieces);

  const shot = sheets.shop && texture(sheets.shop);
  const picture = new Mesh(
    new PlaneGeometry(1, 1),
    material(paint, {
      uniforms: { uShot: { value: shot }, uCrop: { value: 1 } },
      vertex: 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragment: /* glsl */ `
        uniform sampler2D uShot;
        uniform float uCrop;
        varying vec2 vUv;
        void main() {
          vec2 uv = vec2(0.5 + (vUv.x - 0.5) * uCrop, vUv.y);
          gl_FragColor = vec4(texture2D(uShot, uv).rgb, 0.0);
        }`,
    })
  );
  picture.visible = Boolean(shot);
  page.add(picture);

  const arrow = new Shape();
  ARROW.forEach(([x, y], index) => (index ? arrow.lineTo(x, y) : arrow.moveTo(x, y)));
  arrow.closePath();
  const cursor = new Mesh(new ExtrudeGeometry(arrow, { depth: 0.05, bevelEnabled: false }), solid(paint, { ambient: 0, light: 0.12, fill: 0 }));
  page.add(cursor);

  return {
    scene,
    camera,
    wash: 0.34,
    shimmer: 0.06,
    glow: 0,
    coarse: () => 0,
    update({ p, enter, look: colours, time, width, height, px, py, still }) {
      applyPaint(paint, colours, time);
      const aspect = width / height;
      const tall = aspect < 0.85;
      const along = still ? 0.6 : p * 0.8 + enter * 0.2;
      const apart = 1 - smooth(0.16, 0.5, along);
      const phone = smooth(0.62, 0.86, along);
      const rest = still ? 0 : Math.sin(time * 0.6) * 0.03 * apart;

      const between = (desk, hand) => desk.map((value, index) => mix(value, hand[index], phone));
      PIECES.forEach(([, layer, desk, hand], index) => {
        const [x, y, w, h] = between(desk, hand);
        const drift = apart * layer;
        pieces.place(index, {
          x: x + drift * 0.06,
          y: y + drift * 0.05 + rest * (index % 3),
          z: 0.032 * layer + drift * 0.42,
          w,
          h,
          d: 0.03,
        });
      });
      const [layer, desk, hand] = PICTURE;
      const [x, y, w, h] = between(desk, hand);
      picture.position.set(x + apart * layer * 0.06, y + apart * layer * 0.05, 0.032 * layer + 0.02 + apart * layer * 0.42);
      picture.scale.set(w, h, 1);
      picture.material.uniforms.uCrop.value = clamp(w / h / 1.777, 0.2, 1);

      const button = between([-0.98, -0.42, 0, 0], [-0.01, -0.585, 0, 0]);
      const reach = 1 - smooth(0.3, 0.56, along);
      const press = still ? 0 : Math.max(0, Math.sin(time * 1.4)) ** 12 * 0.05;
      cursor.position.set(button[0] + 0.1 + reach * 1.1, button[1] + 0.02 - reach * 0.7, 0.2 + apart * 2.4 - press);
      cursor.scale.setScalar(mix(0.62, 0.42, phone));

      page.rotation.set(0.42 * apart + 0.05 + py * 0.08, -0.82 * apart + 0.3 * phone + (still ? 0 : Math.sin(time * 0.4) * 0.05) + px * 0.16, 0.1 * apart);
      camera.position.set(0, 0, mix(4.75, tall ? 4.9 : 3.9, phone) + apart * 1.6);
      camera.lookAt(0, 0, 0);
      camera.frame(aspect, tall ? 0.18 * apart : 0.36, tall ? 0.46 : -0.02, tall ? Math.min(1, aspect * mix(1.08, 1.75, phone)) : Math.min(1, aspect * 0.62));
    },
    dispose() {
      disposeOf(scene);
      shot?.dispose();
    },
  };
}
