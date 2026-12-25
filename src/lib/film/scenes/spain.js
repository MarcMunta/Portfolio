import { BufferAttribute, BufferGeometry, Mesh, PlaneGeometry, Scene, Vector3 } from 'three';

import { PLOT } from '../../../data/plotGeometry';
import { applyPaint, boxes, clamp, createCamera, createPaint, disposeOf, fly, material, settle, smooth, solid, texture } from './common';

// Both master's projects happen on the same ground: Spain in relief, one unit
// from its middle to its north coast (scripts/gen_sheets.py). Rutia drives its
// 46 real routes over it. The data-centre map raises a tower on each of the 28
// towns it scores.

const parsePath = (d) =>
  (d.match(/M[^M]*/g) || []).map((part) => {
    const numbers = (part.match(/-?\d*\.?\d+/g) || []).map(Number);
    return Array.from({ length: numbers.length >> 1 }, (_, index) => [numbers[index * 2], numbers[index * 2 + 1]]);
  });

const points = PLOT.provinces.flatMap((province) => parsePath(province.d).flat());
const spanOf = (axis) => points.reduce(([low, high], point) => [Math.min(low, point[axis]), Math.max(high, point[axis])], [Infinity, -Infinity]);
const [minX, maxX] = spanOf(0);
const [minY, maxY] = spanOf(1);
const HALF = (maxY - minY) / 2;
const PAD = 0.05;
const REACH = [(maxX - minX) / 2 / HALF + PAD, 1 + PAD];
const project = ([x, y]) => [(x - (minX + maxX) / 2) / HALF, -(y - (minY + maxY) / 2) / HALF];
const DEPOT = project([PLOT.depot.x, PLOT.depot.y]);
const LIFT = 0.27;

// Reads the height of the ground where the routes and the towers stand.
function survey(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  pen.drawImage(image, 0, 0);
  const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
  return (x, y) => {
    const px = clamp(Math.round(((x / REACH[0] + 1) / 2) * canvas.width), 0, canvas.width - 1);
    const py = clamp(Math.round(((1 - y / REACH[1]) / 2) * canvas.height), 0, canvas.height - 1);
    return (data[(py * canvas.width + px) * 4] / 255) * LIFT;
  };
}

const LAND_VERTEX = /* glsl */ `
  uniform sampler2D uLand;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vFar;
  void main() {
    vUv = uv;
    float height = texture2D(uLand, uv).r;
    vec4 world = modelMatrix * vec4(position.xy, position.z + height * ${LIFT.toFixed(3)}, 1.0);
    vWorld = world.xyz;
    vec4 seen = viewMatrix * world;
    vFar = -seen.z;
    gl_Position = projectionMatrix * seen;
  }
`;

const LAND_FRAGMENT = /* glsl */ `
  uniform sampler2D uLand;
  uniform vec2 uDepot;
  uniform float uSide;
  uniform float uRing;
  uniform float uLevels;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying float vFar;
  void main() {
    vec4 land = texture2D(uLand, vUv);
    if (land.g < 0.5) discard;
    vec2 e = vec2(1.6 / 640.0, 1.6 / 528.0);
    float east = texture2D(uLand, vUv + vec2(e.x, 0.0)).r - texture2D(uLand, vUv - vec2(e.x, 0.0)).r;
    float north = texture2D(uLand, vUv + vec2(0.0, e.y)).r - texture2D(uLand, vUv - vec2(0.0, e.y)).r;
    float lit = dot(vec2(-east, -north), normalize(vec2(-0.75, 0.65))) * 17.0;
    lit /= 1.0 + abs(lit) * 0.3;
    float tone = uPrint > 0.5 ? 0.76 + lit * 0.34 - land.r * 0.1 : 0.17 + land.r * 0.34 + lit * 0.3;
    if (uLevels > 0.0) {
      // Contour lines, for the calm ground the towers stand on.
      float height = land.r * uLevels;
      float line = 1.0 - smoothstep(0.0, 0.16, abs(fract(height) - 0.5));
      tone = uPrint > 0.5 ? 0.86 - 0.34 * line : 0.1 + 0.3 * line + land.r * 0.12;
    }
    // The coast is drawn.
    float inner = texture2D(uLand, vUv + e * 2.2).g * texture2D(uLand, vUv - e * 2.2).g * texture2D(uLand, vUv + vec2(e.x, -e.y) * 2.2).g * texture2D(uLand, vUv + vec2(-e.x, e.y) * 2.2).g;
    tone = mix(uPrint > 0.5 ? 0.12 : 0.72, tone, smoothstep(0.2, 0.9, inner));
    if (uSide > 0.5) tone = uPrint > 0.5 ? 0.3 : 0.3;
    vec3 colour = ramp(tone);
    float away = distance(vWorld.xy, uDepot);
    float ring = exp(-pow((away - fract(uTime * 0.14) * 1.9) * 24.0, 2.0)) * (1.0 - fract(uTime * 0.14)) * uRing;
    colour = mix(colour, uAccent, ring * 0.8);
    float far = smoothstep(2.6, 5.4, vFar);
    gl_FragColor = vec4(haze(colour, far), ring * 0.4 * (1.0 - far));
  }
`;

function ground(paint, map, { ring = 0, levels = 0 }) {
  const uniforms = { uLand: { value: map }, uDepot: { value: DEPOT }, uRing: { value: ring }, uLevels: { value: levels } };
  const top = new Mesh(
    new PlaneGeometry(REACH[0] * 2, REACH[1] * 2, 360, 290),
    material(paint, { uniforms: { ...uniforms, uSide: { value: 0 } }, vertex: LAND_VERTEX, fragment: LAND_FRAGMENT })
  );
  top.frustumCulled = false;
  const meshes = [top];
  // Flat copies underneath give the land a thickness.
  const edge = material(paint, {
    uniforms: { ...uniforms, uSide: { value: 1 } },
    vertex: LAND_VERTEX.replace('height * ', '0.0 * '),
    fragment: LAND_FRAGMENT,
  });
  for (let layer = 1; layer <= 7; layer += 1) {
    const slab = new Mesh(new PlaneGeometry(REACH[0] * 2, REACH[1] * 2), edge);
    slab.position.z = -0.013 * layer;
    slab.frustumCulled = false;
    meshes.push(slab);
  }
  return meshes;
}

const ROUTE_VERTEX = /* glsl */ `
  attribute vec3 aRoute;
  attribute vec2 aSide;
  uniform float uWide;
  varying vec3 vRoute;
  varying float vFar;
  void main() {
    vRoute = aRoute;
    vec4 seen = viewMatrix * modelMatrix * vec4(position + vec3(aSide * uWide * aRoute.z, 0.0), 1.0);
    vFar = -seen.z;
    gl_Position = projectionMatrix * seen;
  }
`;

// Each route is drawn outwards from the depot as the page advances. Once it is
// there, trucks keep running along it.
const ROUTE_FRAGMENT = /* glsl */ `
  uniform float uDraw;
  varying vec3 vRoute;
  varying float vFar;
  void main() {
    float head = clamp(uDraw * 1.7 - vRoute.y * 0.7, 0.0, 1.0);
    if (vRoute.x > head || head <= 0.0) discard;
    float tip = exp(-(head - vRoute.x) * 34.0) * (1.0 - step(1.0, head));
    float truck = fract(uTime * 0.055 + vRoute.y * 3.0);
    float gone = truck - vRoute.x;
    float beam = gone > 0.0 ? exp(-gone * 26.0) : 0.0;
    float heat = max(tip, beam);
    if (abs(vRoute.z) > 0.42 + 0.58 * heat) discard;
    vec3 line = uPrint > 0.5 ? uAccent : uAccent * 0.72;
    vec3 colour = mix(line, uPrint > 0.5 ? uAccent * 0.7 : mix(uAccent, vec3(1.0), 0.65), heat);
    float far = smoothstep(2.8, 5.4, vFar);
    gl_FragColor = vec4(haze(colour, far), (0.16 + 0.84 * heat) * (1.0 - far));
  }
`;

function roads(heightAt) {
  const position = [];
  const route = [];
  const side = [];
  const index = [];
  PLOT.routes.forEach((item, number) => {
    const line = parsePath(item.d)[0].map(project);
    const walked = [];
    line.forEach((point, step) => {
      if (!step) {
        walked.push(point);
        return;
      }
      const [ax, ay] = line[step - 1];
      const pieces = Math.max(1, Math.ceil(Math.hypot(point[0] - ax, point[1] - ay) / 0.018));
      for (let piece = 1; piece <= pieces; piece += 1) {
        walked.push([ax + ((point[0] - ax) * piece) / pieces, ay + ((point[1] - ay) * piece) / pieces]);
      }
    });
    const phase = (number * 0.6180339887) % 1;
    walked.forEach(([x, y], step) => {
      const [px, py] = walked[Math.max(0, step - 1)];
      const [nx, ny] = walked[Math.min(walked.length - 1, step + 1)];
      const length = Math.hypot(nx - px, ny - py) || 1;
      const across = [-(ny - py) / length, (nx - px) / length];
      const z = heightAt(x, y) + 0.012;
      const base = position.length / 3;
      position.push(x, y, z, x, y, z);
      side.push(...across, ...across);
      const along = step / (walked.length - 1);
      route.push(along, phase, 1, along, phase, -1);
      if (step) index.push(base - 2, base - 1, base, base - 1, base + 1, base);
    });
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('aRoute', new BufferAttribute(new Float32Array(route), 3));
  geometry.setAttribute('aSide', new BufferAttribute(new Float32Array(side), 2));
  geometry.setIndex(index);
  return geometry;
}

// Where a point of the map falls on the screen, for the labels in the page.
const spot = new Vector3();
function pin(camera, [x, y, z], width, height) {
  spot.set(x, y, z).project(camera);
  return { x: (spot.x * 0.5 + 0.5) * width, y: (0.5 - spot.y * 0.5) * height, seen: spot.z < 1 };
}

const OVER = { from: [0.1, -2.75, 2.35], to: [0.02, -0.04, 0] };

export function createRutia({ sheets }) {
  const paint = createPaint();
  const scene = new Scene();
  const camera = createCamera(40);
  const map = texture(sheets.spain);
  const heightAt = survey(sheets.spain);
  scene.add(...ground(paint, map, { ring: 1 }));
  const uniforms = { uDraw: { value: 0 }, uWide: { value: 0.011 } };
  const lines = new Mesh(roads(heightAt), material(paint, { uniforms, vertex: ROUTE_VERTEX, fragment: ROUTE_FRAGMENT }));
  lines.frustumCulled = false;
  scene.add(lines);
  const [dx, dy] = DEPOT;
  const depotZ = heightAt(dx, dy);
  scene.add(boxes([{ x: dx, y: dy, z: depotZ + 0.09, w: 0.012, h: 0.012, d: 0.18, signal: 1, tone: 1.4 }], solid(paint, { ambient: 0.5 })));

  return {
    scene,
    camera,
    wash: 0.3,
    shimmer: 0.08,
    glow: 1,
    coarse: () => 0,
    update({ p, enter, look, time, width, height, px, py, still }) {
      applyPaint(paint, look, time);
      const aspect = width / height;
      const tall = aspect < 0.85;
      const along = still ? 0.8 : p * 0.82 + enter * 0.18;
      uniforms.uDraw.value = still ? 1 : smooth(0.08, 0.62, along);
      uniforms.uWide.value = tall ? 0.014 : 0.0105;
      const wide = smooth(0.2, 0.66, along);
      camera.frame(aspect, tall ? 0 : 0.42 * wide + 0.1, tall ? 0.36 : 0.02 + 0.06 * wide, tall ? Math.min(0.74, aspect * 1.2) : Math.min(1, aspect * 0.63));
      fly(
        camera,
        [
          { at: 0, from: [dx + 0.62, dy - 0.3, 0.3], to: [dx - 0.7, dy + 0.02, 0.04] },
          { at: 0.3, from: [dx + 0.16, dy - 0.72, 0.52], to: [dx - 0.62, dy - 0.12, 0.02] },
          { at: 0.68, from: [0.5, -2.5, 1.9], to: [0.05, -0.04, 0] },
          { at: 1, ...OVER },
        ],
        along,
        [0, 0, 1]
      );
      camera.position.x += px * 0.12 + (still ? 0 : Math.sin(time * 0.13) * 0.05);
      camera.position.z -= py * 0.08;
      camera.updateMatrixWorld();
    },
    marks: (width, height) => ({ depot: { ...pin(camera, [dx, dy, depotZ + 0.2], width, height), shown: 1 } }),
    dispose() {
      disposeOf(scene);
      map.dispose();
    },
  };
}

export function createCpd({ sheets }) {
  const paint = createPaint();
  const scene = new Scene();
  const camera = createCamera(40);
  const map = texture(sheets.spain);
  const heightAt = survey(sheets.spain);
  scene.add(...ground(paint, map, { levels: 7 }));

  const scores = PLOT.sites.map((site) => site.score);
  const low = Math.min(...scores);
  const span = Math.max(...scores) - low || 1;
  const middle = project([PLOT.sites[0].x, PLOT.sites[0].y]);
  const towers = PLOT.sites.map((site) => {
    const [x, y] = project([site.x, site.y]);
    return {
      x,
      y,
      ground: heightAt(x, y) - 0.02,
      tall: 0.08 + ((site.score - low) / span) ** 1.4 * 0.5,
      away: Math.hypot(x - middle[0], y - middle[1]),
      signal: site.state === 'v' ? 1 : 0,
      tone: site.state === 'n' ? 0.5 : 0.95,
    };
  });
  const block = boxes(
    towers.map((tower) => ({ ...tower, z: 0, w: 0.05, h: 0.05, d: 0.01 })),
    solid(paint, { key: [-0.6, -0.55, 0.6], ambient: 0.1, light: 0.7, fill: 0.3, edge: 0.5, edgeWidth: 0.007, fog: [2.4, 5], floors: 34 })
  );
  scene.add(block);
  const best = [...PLOT.sites.keys()].sort((a, b) => PLOT.sites[b].score - PLOT.sites[a].score).slice(0, 5);
  let raised = 0;

  return {
    scene,
    camera,
    wash: 0.3,
    shimmer: 0.08,
    glow: 0.9,
    coarse: () => 0,
    update({ p, enter, look, time, width, height, px, py, still }) {
      applyPaint(paint, look, time);
      const aspect = width / height;
      const tall = aspect < 0.85;
      const along = still ? 0.62 : p * 0.8 + enter * 0.2;
      raised = still ? 1 : smooth(0.1, 0.5, along);
      towers.forEach((tower, index) => {
        const grown = settle(clamp(raised * 1.9 - tower.away * 0.6));
        const d = Math.max(0.006, tower.tall * grown);
        block.place(index, { x: tower.x, y: tower.y, z: tower.ground + d / 2, w: 0.052, h: 0.052, d });
      });
      const wide = 1 - 0.12 * smooth(0.2, 0.46, along) * (1 - smooth(0.52, 0.8, along));
      camera.frame(aspect, tall ? 0 : 0.36 * wide, tall ? 0.34 : -0.04 * wide, tall ? Math.min(0.74, aspect * 1.2) : Math.min(1, aspect * 0.63));
      fly(
        camera,
        [
          { at: 0, ...OVER },
          { at: 0.42, from: [-1.05, -1.75, 0.6], to: [0.02, 0.15, 0.2] },
          { at: 0.6, from: [0.2, -2.15, 0.95], to: [0.02, 0.05, 0.14] },
          { at: 1, from: [0.95, -2.45, 1.75], to: [0.02, -0.02, 0.08] },
        ],
        along,
        [0, 0, 1]
      );
      camera.position.x += px * 0.14 + (still ? 0 : Math.sin(time * 0.12) * 0.06);
      camera.position.z -= py * 0.08;
      camera.updateMatrixWorld();
    },
    marks(width, height) {
      return Object.fromEntries(
        best.map((site, rank) => {
          const tower = towers[site];
          return [`site-${rank + 1}`, { ...pin(camera, [tower.x, tower.y, tower.ground + tower.tall + 0.03], width, height), shown: smooth(0.9, 1, raised) }];
        })
      );
    },
    dispose() {
      disposeOf(scene);
      map.dispose();
    },
  };
}
