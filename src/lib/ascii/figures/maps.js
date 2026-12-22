import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Group,
  LinearFilter,
  Mesh,
  NoBlending,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
} from 'three';

import { PLOT } from '../../../data/plotGeometry';
import { boxes, solidMaterial, stageFigure } from './shared';

// The two master's projects, drawn from their real geometry (scripts/gen_plot.py):
// Rutia's 46 routes over the relief of Spain, and the 28 municipalities the
// data-centre map scores, as towers on the same ground.

// Absolute M, L and Z only, which is all gen_plot.py writes.
function parsePath(d) {
  return (d.match(/M[^M]*/g) || [])
    .map((part) => {
      const numbers = (part.match(/-?\d*\.?\d+/g) || []).map(Number);
      const line = [];
      for (let index = 0; index + 1 < numbers.length; index += 2) line.push([numbers[index], numbers[index + 1]]);
      if (/Z\s*$/i.test(part) && line.length) line.push(line[0]);
      return line;
    })
    .filter((line) => line.length > 1);
}

const provinces = PLOT.provinces.map((province) => ({ viable: province.viable, lines: parsePath(province.d) }));
const all = provinces.flatMap((province) => province.lines.flat());
const minX = Math.min(...all.map((point) => point[0]));
const maxX = Math.max(...all.map((point) => point[0]));
const minY = Math.min(...all.map((point) => point[1]));
const maxY = Math.max(...all.map((point) => point[1]));
const HALF = (maxY - minY) / 2;
const PAD = 0.04;
const EXTENT = [(maxX - minX) / 2 / HALF + PAD, 1 + PAD];
const project = ([x, y]) => [(x - (minX + maxX) / 2) / HALF, -(y - (minY + maxY) / 2) / HALF];

const geo = ([lon, lat]) =>
  project([
    (lon - PLOT.bounds.lonMin) * PLOT.bounds.k * PLOT.bounds.scale,
    (PLOT.bounds.latMax - lat) * PLOT.bounds.scale,
  ]);

// The mountain ranges as crest lines (longitude, latitude), with how high and
// how wide each one stands. A relief to read the map by, not a survey.
const RANGES = [
  [1, 0.13, [[-1.8, 43.05], [-0.5, 42.8], [0.7, 42.65], [1.5, 42.5], [2.4, 42.35]]],
  [0.85, 0.11, [[-6.9, 42.9], [-5.9, 43.05], [-4.85, 43.17], [-4, 43.05], [-3.2, 43]]],
  [0.62, 0.11, [[-6.8, 42.8], [-6.5, 42.35], [-6.9, 42.1]]],
  [0.36, 0.16, [[-8.2, 43.2], [-7.6, 42.7], [-7.6, 42.2]]],
  [0.86, 0.09, [[-6.6, 40.3], [-5.75, 40.25], [-5.1, 40.3], [-4.2, 40.65], [-3.7, 40.95], [-3.1, 41.2]]],
  [0.72, 0.14, [[-3.2, 42.2], [-2.8, 42], [-1.9, 41.75], [-1.6, 41.1], [-1.4, 40.6], [-0.7, 40.35]]],
  [0.5, 0.13, [[-2.1, 40.7], [-1.9, 40.1], [-1.4, 39.8]]],
  [0.45, 0.08, [[-5.4, 39.5], [-4.9, 39.55], [-4.2, 39.5]]],
  [0.42, 0.1, [[-6.7, 38], [-5.6, 38.2], [-4.4, 38.4], [-3.2, 38.45]]],
  [0.92, 0.11, [[-5.3, 36.75], [-4.4, 37], [-3.3, 37.08], [-2.5, 37.2], [-2.3, 37.9], [-1.5, 38.1], [-0.5, 38.6]]],
  [0.4, 0.08, [[0.4, 41], [1.2, 41.4], [2.3, 41.8]]],
].map(([height, width, line]) => ({ height, width, line: line.map(geo) }));

const hash = (x, y) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const noise = (x, y) => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = (x - ix) ** 2 * (3 - 2 * (x - ix));
  const fy = (y - iy) ** 2 * (3 - 2 * (y - iy));
  const top = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * fx;
  const low = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * fx;
  return top + (low - top) * fy;
};
const ridged = (x, y) =>
  (1 - Math.abs(noise(x, y) * 2 - 1)) * 0.62 + (1 - Math.abs(noise(x * 2.2, y * 2.2) * 2 - 1)) * 0.38;

function heightAt(x, y) {
  let height = 0.1 + noise(x * 3 + 9, y * 3) * 0.12;
  RANGES.forEach((range) => {
    let nearest = Infinity;
    for (let index = 1; index < range.line.length; index += 1) {
      const [ax, ay] = range.line[index - 1];
      const [bx, by] = range.line[index];
      const dx = bx - ax;
      const dy = by - ay;
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      nearest = Math.min(nearest, (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2);
    }
    height += range.height * Math.exp(-nearest / (range.width * range.width)) * (0.62 + 0.5 * ridged(x * 6, y * 6));
  });
  return height;
}

const LIFT = 0.17;

// Land (red), province borders (green) and viable provinces (blue).
function landTexture() {
  const width = 1200;
  const height = Math.round((width * EXTENT[1]) / EXTENT[0]);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.fillStyle = '#000';
  context.fillRect(0, 0, width, height);
  context.lineJoin = 'round';
  const trace = (lines) => {
    context.beginPath();
    lines.forEach((line) => {
      line.forEach((point, index) => {
        const [x, y] = project(point);
        const px = ((x / EXTENT[0] + 1) / 2) * width;
        const py = ((1 - y / EXTENT[1]) / 2) * height;
        if (index) context.lineTo(px, py);
        else context.moveTo(px, py);
      });
    });
  };
  provinces.forEach((province) => {
    trace(province.lines);
    context.fillStyle = context.strokeStyle = province.viable ? '#ff00ff' : '#ff0000';
    context.lineWidth = 2;
    context.fill();
    context.stroke();
  });
  context.globalCompositeOperation = 'lighter';
  context.strokeStyle = '#00ff00';
  context.lineWidth = 3.4;
  provinces.forEach((province) => {
    trace(province.lines);
    context.stroke();
  });
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

const LAND_VERTEX = /* glsl */ `
  attribute vec3 aSlope;
  varying vec2 vUv;
  varying vec3 vSlope;
  varying vec2 vAt;
  void main() {
    vUv = uv;
    vSlope = aSlope;
    vAt = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LAND_HEAD = /* glsl */ `
  uniform sampler2D uLand;
  uniform float uPresence;
  uniform float uTime;
  uniform float uGround;
  uniform vec2 uDepot;
  varying vec2 vUv;
  varying vec3 vSlope;
  varying vec2 vAt;
`;

const landMaterial = (land, body) =>
  new ShaderMaterial({
    uniforms: {
      uLand: { value: land },
      uPresence: { value: 1 },
      uTime: { value: 0 },
      uGround: { value: 0 },
      uDepot: { value: new Vector2(...project([PLOT.depot.x, PLOT.depot.y])) },
    },
    vertexShader: LAND_VERTEX,
    fragmentShader: `${LAND_HEAD}\nvoid main() {\n  vec3 land = texture2D(uLand, vUv).rgb;\n  if (land.r < 0.5) discard;\n${body}\n}`,
    blending: NoBlending,
    side: DoubleSide,
  });

// A stack of flat copies under the land gives it a thickness.
function slab(land, group, depth, body) {
  const material = landMaterial(land, body);
  const layers = 9;
  for (let layer = 1; layer <= layers; layer += 1) {
    const mesh = new Mesh(new PlaneGeometry(EXTENT[0] * 2, EXTENT[1] * 2), material);
    mesh.position.z = (-depth * layer) / layers;
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  return material;
}

const ROUTE_VERTEX = /* glsl */ `
  attribute vec3 aRoute;
  varying vec3 vRoute;
  void main() {
    vRoute = aRoute;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Each route leaves the depot as a line in the accent, reaches its last stop,
// holds and fades. About half of them are out at any time.
const ROUTE_FRAGMENT = /* glsl */ `
  uniform float uPresence;
  uniform float uTime;
  varying vec3 vRoute;
  void main() {
    float turn = fract(uTime / 30.0 + vRoute.y + 0.2) / 0.52;
    float head = smoothstep(0.0, 0.5, turn) * 1.02;
    float live = turn < 1.0 ? step(vRoute.x, head) * (1.0 - smoothstep(0.8, 1.0, turn)) : 0.0;
    float front = turn < 1.0 ? exp(-abs(vRoute.x - head) * 26.0) : 0.0;
    if (live < 0.05 || abs(vRoute.z) > 0.4 + 0.3 * live + 0.6 * front) discard;
    gl_FragColor = vec4(1.0, 1.0, uPresence, live);
  }
`;

function routeRibbons() {
  const position = [];
  const route = [];
  const index = [];
  const width = 0.0135;
  PLOT.routes.forEach((item, number) => {
    const points = parsePath(item.d)[0].map(project);
    const walked = [];
    points.forEach((point, step) => {
      if (!step) return walked.push(point);
      const [ax, ay] = points[step - 1];
      const pieces = Math.max(1, Math.ceil(Math.hypot(point[0] - ax, point[1] - ay) / 0.016));
      for (let piece = 1; piece <= pieces; piece += 1) {
        walked.push([ax + ((point[0] - ax) * piece) / pieces, ay + ((point[1] - ay) * piece) / pieces]);
      }
      return undefined;
    });
    const phase = (number * 0.6180339887) % 1;
    walked.forEach(([x, y], step) => {
      const [px, py] = walked[Math.max(0, step - 1)];
      const [nx, ny] = walked[Math.min(walked.length - 1, step + 1)];
      const length = Math.hypot(nx - px, ny - py) || 1;
      const ox = (-(ny - py) / length) * width;
      const oy = ((nx - px) / length) * width;
      const z = heightAt(x, y) * LIFT + 0.016;
      const base = position.length / 3;
      position.push(x + ox, y + oy, z, x - ox, y - oy, z);
      const along = step / (walked.length - 1);
      route.push(along, phase, 1, along, phase, -1);
      if (step) index.push(base - 2, base - 1, base, base - 1, base + 1, base);
    });
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('aRoute', new BufferAttribute(new Float32Array(route), 3));
  geometry.setIndex(index);
  return geometry;
}

const tilt = (lean, swing, yaw = 0, drop = 0) => (root, { time, pointerX, pointerY }) => {
  root.position.y = -drop;
  root.rotation.x = lean + pointerY * 0.09;
  root.children[0].rotation.z = yaw + Math.sin(time * 0.16) * swing + pointerX * 0.12;
};

export function rutiaFigure({ detail = 1 } = {}) {
  return stageFigure({
    reach: [1.32, 0.88, 0],
    pose: tilt(-0.66, 0.09, 0.04, 0.07),
    build(root) {
      const map = new Group();
      root.add(map);
      const land = landTexture();

      const geometry = new PlaneGeometry(
        EXTENT[0] * 2,
        EXTENT[1] * 2,
        Math.round(300 * detail),
        Math.round(230 * detail)
      );
      const { position } = geometry.attributes;
      const { widthSegments, heightSegments } = geometry.parameters;
      const across = widthSegments + 1;
      const heights = new Float32Array(position.count);
      for (let vertex = 0; vertex < position.count; vertex += 1) {
        heights[vertex] = heightAt(position.getX(vertex), position.getY(vertex));
        position.setZ(vertex, heights[vertex] * LIFT);
      }
      const slopes = new Float32Array(position.count * 3);
      const stepX = (EXTENT[0] * 2) / widthSegments;
      const stepY = (EXTENT[1] * 2) / heightSegments;
      for (let vertex = 0; vertex < position.count; vertex += 1) {
        const east = vertex % across === widthSegments ? vertex : vertex + 1;
        const north = vertex < across ? vertex : vertex - across;
        slopes[vertex * 3] = (heights[vertex] - heights[east]) / stepX;
        slopes[vertex * 3 + 1] = (heights[vertex] - heights[north]) / stepY;
        slopes[vertex * 3 + 2] = heights[vertex];
      }
      geometry.setAttribute('aSlope', new BufferAttribute(slopes, 3));

      // Low light from the north-west: slopes facing it are chalk, the far
      // sides fall into the ground.
      const terrain = landMaterial(
        land,
        /* glsl */ `
        float lit = dot(vSlope.xy, normalize(vec2(-0.8, 0.6)));
        lit /= 1.0 + abs(lit) * 0.22;
        float tone = 0.24 + vSlope.z * 0.2 + lit * 0.12;
        float far = distance(vAt, uDepot);
        tone += 0.14 * exp(-far * far * 5.0);
        tone *= 1.0 - 0.34 * smoothstep(0.3, 0.95, land.g);
        float ring = fract(uTime * 0.16);
        float wave = exp(-pow((far - ring * 1.5) * 26.0, 2.0)) * (1.0 - ring);
        gl_FragColor = vec4(clamp(tone, 0.11, 0.95) + wave * 0.5, wave * 1.6, uPresence, 1.0);`
      );
      const ground = new Mesh(geometry, terrain);
      ground.frustumCulled = false;
      map.add(ground);

      const side = slab(land, map, 0.13, '  gl_FragColor = vec4(0.62, 0.0, uPresence, 1.0);');

      const routeMaterial = new ShaderMaterial({
        uniforms: { uPresence: { value: 1 }, uTime: { value: 0 } },
        vertexShader: ROUTE_VERTEX,
        fragmentShader: ROUTE_FRAGMENT,
        blending: NoBlending,
        side: DoubleSide,
      });
      const routes = new Mesh(routeRibbons(), routeMaterial);
      routes.frustumCulled = false;
      map.add(routes);

      const posts = PLOT.routes.map((route) => {
        const points = parsePath(route.d)[0];
        const [x, y] = project(points[points.length - 1]);
        const z = heightAt(x, y) * LIFT;
        return { x, y, z: z + 0.035, w: 0.016, h: 0.016, d: 0.07, tone: 1.4 };
      });
      const [dx, dy] = project([PLOT.depot.x, PLOT.depot.y]);
      posts.push({ x: dx, y: dy, z: heightAt(dx, dy) * LIFT + 0.17, w: 0.03, h: 0.03, d: 0.34, tone: 2, signal: 1 });
      const postMaterial = solidMaterial({ ambient: 0.5, edge: 0 });
      map.add(boxes(posts, postMaterial));

      return { materials: [terrain, side, routeMaterial, postMaterial] };
    },
  });
}

export function cpdFigure() {
  return stageFigure({
    reach: [1.4, 0.94, 0.1],
    pose: tilt(-0.76, 0.24, 0.1, 0.14),
    build(root) {
      const map = new Group();
      root.add(map);
      const land = landTexture();

      const top = landMaterial(
        land,
        /* glsl */ `
        // Viable provinces are hatched, the way a printed map shades a region.
        float hatch = step(0.5, fract((vAt.x + vAt.y) * 26.0));
        float tone = uGround < 0.3 ? mix(0.12, 0.3, land.b * hatch) : mix(0.9, 0.6, land.b * hatch);
        tone = mix(tone, uGround < 0.3 ? 0.5 : 0.12, smoothstep(0.35, 0.95, land.g));
        gl_FragColor = vec4(tone, 0.0, uPresence, 1.0);`
      );
      const plane = new Mesh(new PlaneGeometry(EXTENT[0] * 2, EXTENT[1] * 2), top);
      plane.frustumCulled = false;
      map.add(plane);
      const side = slab(land, map, 0.09, '  gl_FragColor = vec4(uGround < 0.3 ? 0.42 : 0.16, 0.0, uPresence, 1.0);');

      const scores = PLOT.sites.map((site) => site.score);
      const low = Math.min(...scores);
      const span = Math.max(...scores) - low || 1;
      const towers = PLOT.sites.map((site) => {
        const [x, y] = project([site.x, site.y]);
        const d = 0.08 + ((site.score - low) / span) ** 1.25 * 0.52;
        return { x, y, z: d / 2, w: 0.056, h: 0.056, d, signal: site.state === 'v' ? 1 : 0, tone: site.state === 'n' ? 0.5 : 1 };
      });

      // Long shadows, laid on the land away from the light.
      const corners = [];
      const uvs = [];
      const faces = [];
      towers.forEach(({ x, y, w, d }, number) => {
        const reachX = d * 0.62;
        const reachY = -d * 0.34;
        const h = w / 2;
        [
          [x - h, y - h],
          [x + h, y + h],
          [x + h + reachX, y + h + reachY],
          [x - h + reachX, y - h + reachY],
        ].forEach(([cx, cy]) => {
          corners.push(cx, cy, 0.004);
          uvs.push((cx / EXTENT[0] + 1) / 2, (cy / EXTENT[1] + 1) / 2);
        });
        const base = number * 4;
        faces.push(base, base + 1, base + 2, base, base + 2, base + 3);
      });
      const shadowGeometry = new BufferGeometry();
      shadowGeometry.setAttribute('position', new BufferAttribute(new Float32Array(corners), 3));
      shadowGeometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
      shadowGeometry.setIndex(faces);
      const shadow = landMaterial(land, '  gl_FragColor = vec4(uGround < 0.3 ? 0.03 : 0.36, 0.0, uPresence, 1.0);');
      const shadows = new Mesh(shadowGeometry, shadow);
      shadows.frustumCulled = false;
      map.add(shadows);

      const towerMaterial = solidMaterial({ ambient: 0.06, key: 0.62, fill: 0.34, edge: 0.7, edgeWidth: 0.01, floors: 20 });
      map.add(boxes(towers, towerMaterial));
      return { materials: [top, side, shadow, towerMaterial] };
    },
  });
}
