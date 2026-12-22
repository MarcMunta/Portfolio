import { CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, TorusGeometry } from 'three';

import { boxes, solidMaterial, stageFigure } from './shared';

const turn = ({ x = 0, y = 0, swing = 0.25, speed = 0.3 }) => (root, { time, pointerX, pointerY }) => {
  root.rotation.x = x + pointerY * 0.12;
  root.rotation.y = y + Math.sin(time * speed) * swing + pointerX * 0.28;
};

function polygon(points) {
  const shape = new Shape();
  points.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  return shape;
}

// Product: a screen taken apart into its layers, from the window to the button.
// White sheets and dark blocks, so every layer stands off the one behind it.
export function productFigure() {
  return stageFigure({
    reach: [1.34, 0.98, 0.2],
    pose(root, context) {
      root.position.x = -0.12;
      turn({ x: 0.3, y: -0.66, swing: 0.16, speed: 0.34 })(root, context);
      root.scale.z = 1 + Math.sin(context.time * 0.7) * 0.16;
    },
    build(root) {
      const white = 1.7;
      const dark = 0.12;
      const layer = (z, x, y, w, h, look = {}) => ({ x, y, z, w, h, d: 0.05, ...look });
      const material = solidMaterial({ ambient: 0.04, key: 0.95, fill: 0.42, edgeWidth: 0.022 });
      root.add(
        boxes(
          [
            layer(-0.5, 0, 0, 2.1, 1.5, { tone: white }),
            layer(-0.36, 0, 0.64, 2.1, 0.22, { tone: dark }),
            ...[-0.92, -0.76, -0.6].map((x) => layer(-0.3, x, 0.64, 0.09, 0.09, { tone: white })),
            layer(-0.1, -0.72, -0.13, 0.5, 1.16, { tone: dark }),
            ...[0.28, 0.06, -0.16, -0.38].map((y, row) =>
              layer(-0.04, -0.76 + (row % 2) * 0.03, y, 0.3 - (row % 2) * 0.06, 0.07, { tone: white })
            ),
            layer(0.12, 0.34, 0.16, 1.2, 0.58, { tone: 0.62 }),
            layer(0.2, 0.06, 0.16, 0.46, 0.4, { tone: dark }),
            layer(0.2, 0.62, 0.28, 0.48, 0.08, { tone: white }),
            layer(0.2, 0.56, 0.12, 0.36, 0.08, { tone: white }),
            layer(0.5, 0.54, -0.42, 0.86, 0.32, { tone: 2, signal: 1 }),
          ],
          material
        )
      );
      const cursor = new Mesh(
        new ExtrudeGeometry(
          polygon([[0, 0], [0, -0.52], [0.12, -0.41], [0.21, -0.6], [0.3, -0.56], [0.21, -0.37], [0.38, -0.36]]),
          { depth: 0.08, bevelEnabled: false }
        ),
        solidMaterial({ ambient: 0, key: 0.2, fill: 0 })
      );
      cursor.position.set(0.68, -0.42, 0.74);
      root.add(cursor);
      return { materials: [material, cursor.material] };
    },
  });
}

// Data: series side by side over time. The last columns are the forecast, in
// the accent, and sway because nobody knows them yet.
export function dataFigure() {
  const steps = 17;
  const series = 9;
  const known = 12;
  let bars = null;
  const box = (step, row, time) => {
    const wave = 0.5 + 0.5 * Math.sin(step * 0.52 + row * 0.7) * Math.cos(row * 0.45 - step * 0.21);
    const drift = step >= known ? Math.sin(time * 1.5 + row * 0.9 + step * 0.5) * 0.05 * (step - known + 1) : 0;
    const h = Math.max(0.05, 0.1 + wave * 0.56 + step * 0.014 + drift);
    return { x: (step - (steps - 1) / 2) * 0.132, y: h / 2 - 0.4, z: ((series - 1) / 2 - row) * 0.15, w: 0.1, h, d: 0.112 };
  };
  const cells = Array.from({ length: steps * series }, (_, index) => [index % steps, Math.floor(index / steps)]);
  return stageFigure({
    reach: [1.3, 0.92, 0.5],
    pose: turn({ x: 0.56, y: -0.52, swing: 0.3, speed: 0.26 }),
    build(root) {
      const material = solidMaterial({ ambient: 0.05, key: 0.85, fill: 0.3, edge: 0.5, edgeWidth: 0.012 });
      bars = boxes(
        cells.map(([step, row]) => ({ ...box(step, row, 0), signal: step >= known ? 1 : 0, tone: step >= known ? 1.25 : 1 })),
        material
      );
      root.add(bars);
      return { materials: [material] };
    },
    tick({ time }) {
      cells.forEach(([step, row], index) => {
        if (step >= known) bars.place(index, box(step, row, time));
      });
    },
  });
}

// Systems: three racks of services, light outside and dark in front, where each
// unit keeps its own status lights.
export function systemsFigure() {
  const units = 6;
  return stageFigure({
    reach: [1.34, 1.02, 0.3],
    pose: turn({ x: 0.3, y: -0.56, swing: 0.2, speed: 0.3 }),
    build(root) {
      const list = [];
      [-0.86, 0, 0.86].forEach((x, rack) => {
        list.push({ x, y: 0, z: 0, w: 0.66, h: 1.7, d: 0.7, tone: 1.35 });
        list.push({ x, y: 0, z: 0.36, w: 0.56, h: 1.58, d: 0.03, tone: 0.05 });
        for (let unit = 0; unit < units; unit += 1) {
          const y = 0.64 - unit * 0.256;
          const out = (unit * 5 + rack * 3) % 7 === 0 ? 0.16 : 0;
          list.push({ x, y, z: 0.4 + out / 2, w: 0.5, h: 0.17, d: 0.06 + out, tone: 0.3 });
          for (let lamp = 0; lamp < 2; lamp += 1) {
            list.push({
              x: x + 0.05 + lamp * 0.13,
              y,
              z: 0.44 + out,
              w: 0.09,
              h: 0.09,
              d: 0.03,
              signal: 1,
              blink: 0.07 + rack * 0.31 + unit * 0.117 + lamp * 0.053,
            });
          }
        }
      });
      const material = solidMaterial({ ambient: 0.05, key: 0.9, fill: 0.4, edge: 0.7, edgeWidth: 0.016 });
      root.add(boxes(list, material));
      return { materials: [material] };
    },
  });
}

// The MM monogram, the same single route as the logo, cut in solid.
const ROUTE = [[3, 28], [3, 4], [11, 16], [19, 4], [19, 28], [27, 28], [27, 4], [35, 16], [43, 4], [43, 28]];

function stroke(points, half) {
  const side = (sign) =>
    points.map(([x, y], index) => {
      const before = points[Math.max(0, index - 1)];
      const after = points[Math.min(points.length - 1, index + 1)];
      const normal = ([ax, ay], [bx, by]) => {
        const length = Math.hypot(bx - ax, by - ay) || 1;
        return [-(by - ay) / length, (bx - ax) / length];
      };
      const a = index ? normal(before, [x, y]) : normal([x, y], after);
      const b = index < points.length - 1 ? normal([x, y], after) : a;
      const mx = a[0] + b[0];
      const my = a[1] + b[1];
      const reach = (2 * half * sign) / Math.max(mx * mx + my * my, 0.55);
      return [x + mx * reach, y + my * reach];
    });
  return [...side(1), ...side(-1).reverse()];
}

export function signatureFigure() {
  return stageFigure({
    reach: [1.74, 1.02, 0.7],
    pose: turn({ x: 0.14, y: -0.42, swing: 0.5, speed: 0.36 }),
    build(root) {
      const place = ([x, y]) => [(x - 23) / 14, -(y - 16) / 14];
      const depth = 0.5;
      // Light faces and dark sides, so the letters stand off any paper.
      const body = solidMaterial({ ambient: 0.0, key: 1.7, fill: 0.08 });
      const letters = new Mesh(
        new ExtrudeGeometry(polygon(stroke(ROUTE.map(place), 0.13)), {
          depth,
          bevelEnabled: true,
          bevelSize: 0.022,
          bevelThickness: 0.022,
          bevelSegments: 2,
        }),
        body
      );
      letters.position.z = -depth / 2;
      root.add(letters);

      const stops = new Group();
      const accent = solidMaterial({ ambient: 0.75, key: 0.5, signal: 1 });
      const end = new Mesh(new CylinderGeometry(0.235, 0.235, depth + 0.2, 48), accent);
      end.rotation.x = Math.PI / 2;
      end.position.set(...place([43, 28]), 0);
      const start = new Mesh(new TorusGeometry(0.2, 0.07, 14, 48), accent);
      start.position.set(...place([3, 28]), depth / 2 + 0.03);
      stops.add(end, start);
      root.add(stops);
      return { materials: [body, accent] };
    },
  });
}
