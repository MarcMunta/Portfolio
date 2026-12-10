import { PLOT } from '../../data/plotGeometry';
import { FORM, FORM_KEYS } from './fieldStore';

// Every section of the portfolio gives the same cloud of points a shape. Each
// form is a fixed set of `count` local points (y up, roughly -1..1) plus, per
// point: a weight (how much ink it lays down), a base signal (how much of it is
// drawn in the accent), an arc parameter that drives travelling pulses, the
// direction the point runs in (so lines are drawn with line glyphs) and how
// much it may wander. The hero is Marc's portrait, sampled from a photo; Rutia
// and the data-centre map are built from the real geometry of both master's
// projects (see scripts/gen_plot.py); the rest are drawn here.

export { FORM, FORM_KEYS };

function mulberry32(seed) {
  let state = seed >>> 0;
  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(random) {
  let u = 0;
  while (u === 0) u = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

export function parsePath(d) {
  const subpaths = [];
  const tokens = d.match(/[MLZ]|-?\d*\.?\d+/gi) || [];
  let current = null;
  let command = 'M';

  for (let index = 0; index < tokens.length; ) {
    const token = tokens[index];

    if (/^[MLZ]$/i.test(token)) {
      command = token.toUpperCase();
      index += 1;
      if (command === 'Z') {
        if (current?.length) current.push(current[0]);
        current = null;
      }
      continue;
    }

    const x = Number.parseFloat(tokens[index]);
    const y = Number.parseFloat(tokens[index + 1]);
    index += 2;

    if (command === 'M' || !current) {
      current = [[x, y]];
      subpaths.push(current);
      command = 'L';
    } else {
      current.push([x, y]);
    }
  }

  return subpaths;
}

function measure(lines) {
  return lines
    .filter((line) => line.length > 1)
    .map((line) => {
      const cumulative = [0];
      for (let index = 1; index < line.length; index += 1) {
        const [x0, y0] = line[index - 1];
        const [x1, y1] = line[index];
        cumulative.push(cumulative[index - 1] + Math.hypot(x1 - x0, y1 - y0));
      }
      return { line, cumulative, length: cumulative[cumulative.length - 1] };
    });
}

// Evenly spaced samples (with a little jitter) along a set of polylines. The
// callback receives the point, its 0..1 position along its own line, the index
// of the line and the unit direction of the segment it lies on.
function sampleLines(lines, amount, random, callback) {
  const measured = measure(lines);
  const total = measured.reduce((sum, item) => sum + item.length, 0);
  if (!total || amount <= 0) return;

  let lineIndex = 0;
  let offset = 0;

  for (let sample = 0; sample < amount; sample += 1) {
    const distance = ((sample + random()) / amount) * total;
    while (lineIndex < measured.length - 1 && distance > offset + measured[lineIndex].length) {
      offset += measured[lineIndex].length;
      lineIndex += 1;
    }

    const { line, cumulative, length } = measured[lineIndex];
    const local = Math.min(Math.max(distance - offset, 0), length);
    let segment = 1;
    while (segment < cumulative.length - 1 && cumulative[segment] < local) segment += 1;

    const span = cumulative[segment] - cumulative[segment - 1] || 1;
    const t = (local - cumulative[segment - 1]) / span;
    const [x0, y0] = line[segment - 1];
    const [x1, y1] = line[segment];
    const dx = (x1 - x0) / span;
    const dy = (y1 - y0) / span;

    callback(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, length ? local / length : 0, lineIndex, dx, dy);
  }
}

class FormBuilder {
  constructor(count, random) {
    this.count = count;
    this.random = random;
    this.size = 0;
    this.position = new Float32Array(count * 3);
    this.tangent = new Float32Array(count * 3);
    this.weight = new Float32Array(count);
    this.signal = new Float32Array(count);
    this.arc = new Float32Array(count).fill(-1);
    this.wander = new Float32Array(count);
  }

  // `tangent` is the direction the point runs in ([x, y, z], or null for a
  // point that is part of a fill); `wander` how far it may drift.
  push(x, y, z = 0, weight = 1, signal = 0, arc = -1, tangent = null, wander = 0) {
    if (this.size >= this.count) return;
    const index = this.size;
    this.position[index * 3] = x;
    this.position[index * 3 + 1] = y;
    this.position[index * 3 + 2] = z;
    if (tangent) {
      const length = Math.hypot(tangent[0], tangent[1], tangent[2] || 0) || 1;
      this.tangent[index * 3] = tangent[0] / length;
      this.tangent[index * 3 + 1] = tangent[1] / length;
      this.tangent[index * 3 + 2] = (tangent[2] || 0) / length;
    }
    this.weight[index] = weight;
    this.signal[index] = signal;
    this.arc[index] = arc;
    this.wander[index] = wander;
    this.size += 1;
  }

  // Pads any shortfall by repeating existing points with a hair of jitter, then
  // orders every point top to bottom so that morphs travel short distances.
  finish(meta) {
    const { random } = this;
    const filled = this.size;
    while (this.size < this.count) {
      const source = filled ? Math.floor(random() * filled) : 0;
      this.push(
        this.position[source * 3] + gaussian(random) * 0.004,
        this.position[source * 3 + 1] + gaussian(random) * 0.004,
        this.position[source * 3 + 2],
        this.weight[source],
        this.signal[source],
        this.arc[source],
        [this.tangent[source * 3], this.tangent[source * 3 + 1], this.tangent[source * 3 + 2]],
        this.wander[source]
      );
    }

    const order = Array.from({ length: this.count }, (_, index) => index);
    order.sort((a, b) => this.position[b * 3 + 1] - this.position[a * 3 + 1]);

    const position = new Float32Array(this.count * 3);
    const tangent = new Float32Array(this.count * 3);
    const weight = new Float32Array(this.count);
    const signal = new Float32Array(this.count);
    const arc = new Float32Array(this.count);
    const wander = new Float32Array(this.count);

    order.forEach((source, target) => {
      for (let axis = 0; axis < 3; axis += 1) {
        position[target * 3 + axis] = this.position[source * 3 + axis];
        tangent[target * 3 + axis] = this.tangent[source * 3 + axis];
      }
      weight[target] = this.weight[source];
      signal[target] = this.signal[source];
      arc[target] = this.arc[source];
      wander[target] = this.wander[source];
    });

    return { gain: 1.25, ...meta, position, tangent, weight, signal, arc, wander };
  }
}

const along = (dx, dy) => [dx, dy, 0];

// ---------------------------------------------------------------------------
// The hero: Marc, sampled from the processed photo (scripts/gen_portrait.py).
// Points gather on the contours of the face, running along them, so the cloud
// already reads as a face before the photo's tones fade in underneath; what is
// left over stays around the bust as loose dust, the last of the noise.

function buildPortrait(count, random, portrait) {
  const form = new FormBuilder(count, random);
  const { width, height, data } = portrait;
  const at = (x, y, channel) => {
    const cx = Math.min(width - 1, Math.max(0, x));
    const cy = Math.min(height - 1, Math.max(0, y));
    return data[(cy * width + cx) * 4 + channel] / 255;
  };

  const cumulative = new Float64Array(width * height);
  let total = 0;
  for (let index = 0; index < width * height; index += 1) {
    const mask = data[index * 4 + 1] / 255;
    const edge = data[index * 4 + 2] / 255;
    if (mask > 0.25) total += mask * (0.16 + 2.4 * edge * edge);
    cumulative[index] = total;
  }

  const body = total > 0 ? Math.round(count * 0.84) : 0;
  for (let sample = 0; sample < body; sample += 1) {
    const wanted = random() * total;
    let low = 0;
    let high = cumulative.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (cumulative[middle] < wanted) low = middle + 1;
      else high = middle;
    }

    const px = low % width;
    const py = Math.floor(low / width);
    const edge = at(px, py, 2);
    let tangent = null;
    if (edge > 0.35) {
      const gx = at(px + 1, py, 0) - at(px - 1, py, 0);
      const gy = at(px, py - 1, 0) - at(px, py + 1, 0);
      const length = Math.hypot(gx, gy);
      if (length > 0.02) tangent = [-gy, gx, 0];
    }

    form.push(
      ((px + random()) / width) * 2 - 1,
      1 - ((py + random()) / height) * 2,
      0,
      0.3 + edge * 0.55,
      0,
      -1,
      tangent
    );
  }

  for (let guard = 0; form.size < count && guard < count * 60; guard += 1) {
    const x = (random() * 2 - 1) * 1.15;
    const y = (random() * 2 - 1) * 1.05;
    const px = Math.round(((x + 1) / 2) * width);
    const py = Math.round(((1 - y) / 2) * height);
    const inside = px >= 0 && px < width && py >= 0 && py < height ? at(px, py, 1) : 0;
    if (inside > 0.05) continue;
    const r = Math.hypot(x, y - 0.12);
    if (random() > Math.exp(-r * r * 1.5) * 0.9) continue;
    form.push(x, y, gaussian(random) * 0.2, 0.2, 0, random() < 0.035 ? 1 : -1, null, 0.025);
  }

  return form.finish({
    key: 'portrait',
    mode: 'sparkle',
    extent: [1, 1],
    image: true,
    gain: 1.0,
    perspective: 0.2,
  });
}

// Without the photo the hero falls back to a cloud with filaments in it.
function buildNoise(count, random) {
  const form = new FormBuilder(count, random);
  const radii = [1.3, 0.95, 0.75];
  const inside = (x, y, z) => (x / radii[0]) ** 2 + (y / radii[1]) ** 2 + (z / radii[2]) ** 2;

  const dust = Math.round(count * 0.16);
  for (let index = 0; index < dust; index += 1) {
    const x = gaussian(random) * 0.55;
    const y = gaussian(random) * 0.42;
    const z = gaussian(random) * 0.35;
    if (inside(x, y, z) > 1.25) continue;
    form.push(x, y, z, 0.45, 0, random() < 0.03 ? 1 : -1, null, 0.03);
  }

  const walkers = 64;
  const steps = Math.ceil((count - form.size) / walkers);
  for (let walker = 0; walker < walkers; walker += 1) {
    let x = gaussian(random) * 0.45;
    let y = gaussian(random) * 0.32;
    let z = gaussian(random) * 0.3;
    let dx = gaussian(random);
    let dy = gaussian(random);
    let dz = gaussian(random);

    for (let step = 0; step < steps; step += 1) {
      dx += gaussian(random) * 0.45;
      dy += gaussian(random) * 0.45;
      dz += gaussian(random) * 0.45;
      if (inside(x, y, z) > 0.8) {
        dx -= x * 2.2;
        dy -= y * 2.2;
        dz -= z * 2.2;
      }
      const length = Math.hypot(dx, dy, dz) || 1;
      dx /= length;
      dy /= length;
      dz /= length;
      x += dx * 0.026;
      y += dy * 0.026;
      z += dz * 0.026;
      form.push(x, y, z, 0.9, 0, random() < 0.025 ? 1 : -1, [dx, dy, dz], 0.03);
    }
  }

  return form.finish({
    key: 'portrait',
    mode: 'sparkle',
    extent: [1.3, 0.98],
    rotation: { x: -0.18, spinY: 0.11 },
  });
}

// ---------------------------------------------------------------------------
// Map geometry shared by Rutia and the data-centre map.

function mapProjection() {
  const provinces = PLOT.provinces.map((province) => ({
    viable: province.viable,
    lines: parsePath(province.d),
  }));

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  provinces.forEach(({ lines }) =>
    lines.forEach((line) =>
      line.forEach(([x, y]) => {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      })
    )
  );

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const half = (maxY - minY) / 2;
  const project = ([x, y]) => [(x - centerX) / half, -(y - centerY) / half];

  return {
    project,
    extent: [(maxX - minX) / 2 / half, 1],
    outlines: provinces.flatMap(({ lines }) => lines.map((line) => line.map(project))),
  };
}

function buildRutia(count, random, map) {
  const form = new FormBuilder(count, random);
  const routes = PLOT.routes.map((route) => parsePath(route.d)[0].map(map.project));
  const phases = routes.map((_, index) => (index * 0.6180339887) % 1);
  const [depotX, depotY] = map.project([PLOT.depot.x, PLOT.depot.y]);

  const depotPoints = Math.round(count * 0.035);
  const routePoints = Math.round(count * 0.62);
  const outlinePoints = count - depotPoints - routePoints;

  for (let index = 0; index < depotPoints; index += 1) {
    form.push(depotX + gaussian(random) * 0.014, depotY + gaussian(random) * 0.014, 0, 1, 1);
  }

  sampleLines(routes, routePoints, random, (x, y, t, line, dx, dy) => {
    form.push(x, y, 0, 1, 0, t + phases[line], along(dx, dy));
  });

  // Province borders stay a faint stipple so the routes carry the drawing.
  sampleLines(map.outlines, outlinePoints, random, (x, y) => {
    form.push(x, y, 0, 0.17, 0);
  });

  return form.finish({
    key: 'rutia',
    mode: 'pulse',
    pulseSpeed: 0.2,
    extent: map.extent,
    rotation: { x: -0.2, wobbleZ: 0.03 },
    gain: 1.35,
  });
}

function buildCpd(count, random, map) {
  const form = new FormBuilder(count, random);
  const outlinePoints = Math.round(count * 0.3);
  const scores = PLOT.sites.map((site) => site.score);
  const low = Math.min(...scores);
  const high = Math.max(...scores);

  const columns = PLOT.sites.map((site) => {
    const [x, y] = map.project([site.x, site.y]);
    const height = 0.06 + ((site.score - low) / (high - low || 1)) * 0.52;
    const signal = site.state === 'v' ? 1 : site.state === 'c' ? 0.35 : 0;
    return { x, y, height, signal };
  });

  sampleLines(map.outlines, outlinePoints, random, (x, y) => form.push(x, y, 0, 0.17, 0));

  const totalHeight = columns.reduce((sum, column) => sum + column.height + 0.05, 0);
  const columnPoints = count - outlinePoints;
  const half = 0.017;

  columns.forEach((column) => {
    const amount = Math.round(((column.height + 0.05) / totalHeight) * columnPoints);
    for (let index = 0; index < amount; index += 1) {
      const corner = Math.floor(random() * 4);
      const cx = column.x + (corner % 2 ? half : -half);
      const cy = column.y + (corner < 2 ? half : -half);
      if (random() < 0.78) {
        form.push(cx, cy, random() * column.height, 1, column.signal, -1, [0, 0, 1]);
      } else {
        // The lid of the column.
        const edge = random() * 2 - 1;
        const horizontal = random() < 0.5;
        form.push(
          column.x + (horizontal ? edge * half : corner % 2 ? half : -half),
          column.y + (horizontal ? (corner < 2 ? half : -half) : edge * half),
          column.height,
          1,
          column.signal,
          -1,
          horizontal ? [1, 0, 0] : [0, 1, 0]
        );
      }
    }
  });

  return form.finish({
    key: 'cpd',
    mode: 'static',
    extent: [map.extent[0], 0.92],
    rotation: { x: -1.02, wobbleZ: 0.32, wobbleSpeed: 0.16 },
    perspective: 0.42,
  });
}

const SHIRT = [
  [-0.22, 0.86],
  [-0.56, 0.8],
  [-1.0, 0.44],
  [-0.79, 0.2],
  [-0.52, 0.36],
  [-0.52, -0.86],
  [0.52, -0.86],
  [0.52, 0.36],
  [0.79, 0.2],
  [1.0, 0.44],
  [0.56, 0.8],
  [0.22, 0.86],
  [0.12, 0.75],
  [0.0, 0.72],
  [-0.12, 0.75],
  [-0.22, 0.86],
];

function insidePolygon(x, y, polygon) {
  let inside = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index, index += 1) {
    const [xi, yi] = polygon[index];
    const [xj, yj] = polygon[previous];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function buildKlime(count, random) {
  const form = new FormBuilder(count, random);
  const depth = 0.07;
  const outlinePoints = Math.round(count * 0.4);
  const seamPoints = Math.round(count * 0.1);
  const scanArc = (y) => (y + 0.9) / 1.8;

  sampleLines([SHIRT], outlinePoints, random, (x, y, t, line, dx, dy) => {
    const z = random() < 0.5 ? depth : -depth;
    form.push(x, y, z, 1, 0, scanArc(y), along(dx, dy));
  });

  const seams = [
    [
      [-0.52, 0.36],
      [-0.56, 0.8],
    ],
    [
      [0.52, 0.36],
      [0.56, 0.8],
    ],
    [
      [-0.22, 0.86],
      [-0.1, 0.7],
      [0.1, 0.7],
      [0.22, 0.86],
    ],
    [
      [-0.52, -0.76],
      [0.52, -0.76],
    ],
    [
      [-0.88, 0.3],
      [-0.66, 0.42],
    ],
    [
      [0.88, 0.3],
      [0.66, 0.42],
    ],
  ];
  sampleLines(seams, seamPoints, random, (x, y, t, line, dx, dy) =>
    form.push(x, y, depth, 0.75, 0, scanArc(y), along(dx, dy))
  );

  // The label at the collar.
  for (let index = 0; index < Math.round(count * 0.012); index += 1) {
    form.push(-0.04 + random() * 0.08, 0.6 + random() * 0.05, depth, 1, 1, scanArc(0.62));
  }

  while (form.size < count) {
    const x = (random() * 2 - 1) * 1.0;
    const y = (random() * 2 - 1) * 0.9;
    if (!insidePolygon(x, y, SHIRT)) continue;
    form.push(x, y, (random() * 2 - 1) * depth, 0.2, 0, scanArc(y));
  }

  return form.finish({
    key: 'klime',
    mode: 'scan',
    extent: [1.04, 0.92],
    rotation: { x: -0.08, swingY: 0.45, swingSpeed: 0.35 },
    perspective: 0.5,
    gain: 1.2,
  });
}

function rectangle(x0, y0, x1, y1) {
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
    [x0, y0],
  ];
}

function buildProduct(count, random) {
  const form = new FormBuilder(count, random);
  const W = 1.0;
  const H = 0.68;
  const push = (weight, z = 0, signal = 0) => (x, y, t, line, dx, dy) =>
    form.push(x, y, z, weight, signal, -1, along(dx, dy));

  // The window and its back panel give the screen a little depth.
  sampleLines([rectangle(-W, -H, W, H)], Math.round(count * 0.22), random, push(1));
  sampleLines([rectangle(-W + 0.08, -H - 0.08, W + 0.08, H - 0.08)], Math.round(count * 0.07), random, push(0.3, -0.16));

  const bar = H - 0.16;
  const layout = [
    [
      [-W, bar],
      [W, bar],
    ],
    [
      [-W + 0.5, bar],
      [-W + 0.5, -H],
    ],
    rectangle(-0.38, 0.06, 0.1, 0.4),
    rectangle(0.18, 0.06, 0.88, 0.4),
    [
      [-0.38, -0.08],
      [0.78, -0.08],
    ],
    [
      [-0.38, -0.2],
      [0.56, -0.2],
    ],
    [
      [-0.38, -0.32],
      [0.66, -0.32],
    ],
    [
      [-W + 0.1, 0.32],
      [-W + 0.38, 0.32],
    ],
    [
      [-W + 0.1, 0.2],
      [-W + 0.34, 0.2],
    ],
    [
      [-W + 0.1, 0.08],
      [-W + 0.4, 0.08],
    ],
  ];
  sampleLines(layout, Math.round(count * 0.4), random, push(0.8));

  // The images in the two cards, as a soft fill.
  [
    [-0.36, 0.08, 0.08, 0.38],
    [0.2, 0.08, 0.86, 0.38],
  ].forEach(([x0, y0, x1, y1]) => {
    for (let index = 0; index < Math.round(count * 0.06); index += 1) {
      form.push(x0 + random() * (x1 - x0), y0 + random() * (y1 - y0), 0, 0.16);
    }
  });

  // Window controls and the call to action carry the accent.
  [-W + 0.1, -W + 0.2, -W + 0.3].forEach((cx) => {
    for (let index = 0; index < Math.round(count * 0.01); index += 1) {
      form.push(cx + gaussian(random) * 0.014, H - 0.08 + gaussian(random) * 0.014, 0, 1, 1);
    }
  });
  while (form.size < count) {
    form.push(0.5 + random() * 0.38, -0.56 + random() * 0.14, 0, 1, 1);
  }

  return form.finish({
    key: 'product',
    mode: 'static',
    extent: [1.08, 0.8],
    rotation: { x: -0.12, swingY: 0.55, swingSpeed: 0.4 },
    perspective: 0.42,
  });
}

// Data and applied AI: a real series, its forecast and how sure the forecast
// is. History is solid; the forecast is dashed in the accent with a pulse
// running along it; the band of uncertainty widens with the horizon.
function buildData(count, random) {
  const form = new FormBuilder(count, random);
  const left = -1;
  const right = 1;
  const bottom = -0.74;
  const top = 0.8;
  const split = 0.28;
  const trend = (x) => -0.42 + (x + 1) * 0.3 + Math.sin(x * 7.2) * 0.12 + Math.sin(x * 2.1 + 0.6) * 0.05;

  sampleLines(
    [
      [
        [left, top],
        [left, bottom],
        [right, bottom],
      ],
    ],
    Math.round(count * 0.07),
    random,
    (x, y, t, line, dx, dy) => form.push(x, y, 0, 0.6, 0, -1, along(dx, dy))
  );

  const ticks = Array.from({ length: 7 }, (_, index) => {
    const x = left + ((index + 1) / 8) * (right - left);
    return [
      [x, bottom],
      [x, bottom - 0.06],
    ];
  });
  sampleLines(ticks, Math.round(count * 0.012), random, (x, y, t, line, dx, dy) =>
    form.push(x, y, 0, 0.6, 0, -1, along(dx, dy))
  );

  // Dotted grid lines.
  [-0.32, 0.12, 0.56].forEach((gy) => {
    for (let x = left + 0.05; x < right; x += 0.055) {
      for (let dot = 0; dot < 3; dot += 1) form.push(x, gy, 0, 0.22);
    }
  });

  const history = [];
  for (let x = left + 0.03; x <= split; x += 0.018) {
    history.push([x, trend(x) + gaussian(random) * 0.035]);
  }
  history.push([split, trend(split)]);
  sampleLines([history], Math.round(count * 0.3), random, (x, y, t, line, dx, dy) =>
    form.push(x, y, 0, 1, 0, -1, along(dx, dy))
  );

  // Observations: a heavier knot every few samples.
  history.forEach(([x, y], index) => {
    if (index % 6 !== 0) return;
    for (let dot = 0; dot < Math.round(count * 0.0025); dot += 1) {
      form.push(x + gaussian(random) * 0.008, y + gaussian(random) * 0.008, 0, 1);
    }
  });

  const dashes = [];
  for (let x = split; x < right - 0.04; x += 0.07) {
    const x1 = Math.min(x + 0.042, right - 0.04);
    dashes.push([
      [x, trend(x)],
      [(x + x1) / 2, trend((x + x1) / 2)],
      [x1, trend(x1)],
    ]);
  }
  sampleLines(dashes, Math.round(count * 0.14), random, (x, y, t, line, dx, dy) =>
    form.push(x, y, 0, 1, 1, (x - split) / (right - split), along(dx, dy))
  );

  const spread = (x) => 0.03 + ((x - split) / (right - split)) * 0.3;
  const upper = [];
  const lower = [];
  for (let x = split; x <= right - 0.04; x += 0.02) {
    upper.push([x, trend(x) + spread(x)]);
    lower.push([x, trend(x) - spread(x)]);
  }
  sampleLines([upper, lower], Math.round(count * 0.1), random, (x, y, t, line, dx, dy) =>
    form.push(x, y, 0, 0.45, 0.6, -1, along(dx, dy))
  );

  while (form.size < count) {
    const x = split + random() * (right - 0.04 - split);
    const y = trend(x) + (random() * 2 - 1) * spread(x);
    form.push(x, y, 0, 0.14, 0.5);
  }

  return form.finish({
    key: 'data',
    mode: 'pulse',
    pulseSpeed: 0.28,
    pulseWidth: 0.12,
    extent: [1.06, 0.86],
    rotation: { x: -0.06, swingY: 0.22, swingSpeed: 0.3 },
    perspective: 0.3,
    gain: 1.3,
  });
}

function buildSystems(count, random) {
  const form = new FormBuilder(count, random);
  const hw = 0.66;
  const hh = 0.13;
  const hd = 0.42;
  const levels = [0.4, 0, -0.4];

  const edges = (cy) => {
    const corners = [];
    [-1, 1].forEach((sx) => [-1, 1].forEach((sy) => [-1, 1].forEach((sz) => corners.push([sx, sy, sz]))));
    const list = [];
    corners.forEach((a, i) =>
      corners.forEach((b, j) => {
        if (j <= i) return;
        const diff = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
        if (diff === 2) list.push([a, b]);
      })
    );
    return list.map(([a, b]) => ({
      from: [a[0] * hw, cy + a[1] * hh, a[2] * hd],
      to: [b[0] * hw, cy + b[1] * hh, b[2] * hd],
    }));
  };

  const allEdges = levels.flatMap(edges);
  const lengths = allEdges.map(({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]));
  const total = lengths.reduce((sum, value) => sum + value, 0);
  const edgePoints = Math.round(count * 0.66);

  allEdges.forEach(({ from, to }, index) => {
    const amount = Math.round((lengths[index] / total) * edgePoints);
    const tangent = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    for (let sample = 0; sample < amount; sample += 1) {
      const t = (sample + random()) / amount;
      form.push(
        from[0] + (to[0] - from[0]) * t,
        from[1] + (to[1] - from[1]) * t,
        from[2] + (to[2] - from[2]) * t,
        1,
        0,
        -1,
        tangent
      );
    }
  });

  // Vents on the left of each front panel, status lights on the right.
  levels.forEach((cy, level) => {
    [-0.05, 0, 0.05].forEach((offset) => {
      for (let sample = 0; sample < Math.round(count * 0.014); sample += 1) {
        form.push(-0.56 + random() * 0.5, cy + offset, hd, 0.65, 0, -1, [1, 0, 0]);
      }
    });
    [0.34, 0.44, 0.54].forEach((cx, light) => {
      for (let sample = 0; sample < Math.round(count * 0.008); sample += 1) {
        form.push(cx + gaussian(random) * 0.012, cy + gaussian(random) * 0.012, hd, 1, 1, (level * 3 + light) / 9);
      }
    });
  });

  return form.finish({
    key: 'systems',
    mode: 'blink',
    extent: [0.95, 0.82],
    rotation: { x: -0.3, y: -0.55, swingY: 0.32, swingSpeed: 0.35 },
    perspective: 0.42,
  });
}

function buildTrajectory(count, random) {
  const form = new FormBuilder(count, random);
  const length = 2.4;
  const radius = 0.3;
  const turns = 2.75;
  const spin = turns * Math.PI * 2;
  const strand = (s, phase) => {
    const angle = s * spin + phase;
    return [Math.cos(angle) * radius, -length / 2 + s * length, Math.sin(angle) * radius];
  };
  const strandTangent = (s, phase) => {
    const angle = s * spin + phase;
    return [-Math.sin(angle) * radius * spin, length, Math.cos(angle) * radius * spin];
  };

  // Six stops, newest at the top, sitting on the first strand.
  const stops = Array.from({ length: 6 }, (_, index) => 1 - (index + 0.5) / 6);
  stops.forEach((s) => {
    const [x, y, z] = strand(s, 0);
    for (let sample = 0; sample < Math.round(count * 0.02); sample += 1) {
      form.push(x + gaussian(random) * 0.035, y + gaussian(random) * 0.035, z + gaussian(random) * 0.035, 1, 1);
    }
  });

  const rungs = 22;
  const rungPoints = Math.round(count * 0.18);
  for (let sample = 0; sample < rungPoints; sample += 1) {
    const s = (Math.floor(random() * rungs) + 0.5) / rungs;
    const a = strand(s, 0);
    const b = strand(s, Math.PI);
    const t = random();
    form.push(
      a[0] + (b[0] - a[0]) * t,
      a[1],
      a[2] + (b[2] - a[2]) * t,
      0.45,
      0,
      s,
      [b[0] - a[0], 0, b[2] - a[2]]
    );
  }

  let toggle = 0;
  while (form.size < count) {
    const s = random();
    const phase = toggle ? Math.PI : 0;
    const [x, y, z] = strand(s, phase);
    form.push(x + gaussian(random) * 0.006, y, z, 1, 0, s, strandTangent(s, phase));
    toggle = 1 - toggle;
  }

  return form.finish({
    key: 'trajectory',
    mode: 'pulse',
    pulseSpeed: -0.12,
    pulseWidth: 0.06,
    extent: [0.42, 1.26],
    rotation: { x: -0.05, spinY: 0.55 },
    perspective: 0.4,
    orient: 'long',
  });
}

function buildRecord(count, random) {
  const form = new FormBuilder(count, random);
  const hw = 0.72;
  const hh = 1;
  const push = (weight, signal = 0) => (x, y, t, line, dx, dy) =>
    form.push(x, y, 0, weight, signal, -1, along(dx, dy));

  sampleLines([rectangle(-hw, -hh, hw, hh)], Math.round(count * 0.18), random, push(1));

  // Photo block, framed.
  sampleLines([rectangle(-0.6, 0.44, -0.26, 0.86)], Math.round(count * 0.04), random, push(0.7));
  for (let sample = 0; sample < Math.round(count * 0.05); sample += 1) {
    form.push(-0.58 + random() * 0.3, 0.46 + random() * 0.38, 0, 0.18);
  }

  // Name, set heavier than the body.
  sampleLines(
    [0.8, 0.74].map((y) => [
      [-0.16, y],
      [0.58, y],
    ]),
    Math.round(count * 0.08),
    random,
    push(1)
  );
  sampleLines(
    [
      [
        [-0.16, 0.62],
        [0.36, 0.62],
      ],
    ],
    Math.round(count * 0.025),
    random,
    push(0.8, 1)
  );

  const headings = [0.28, -0.2, -0.62];
  sampleLines(
    headings.map((y) => [
      [-0.6, y],
      [-0.22, y],
    ]),
    Math.round(count * 0.05),
    random,
    push(1, 1)
  );

  const lines = [];
  for (let y = 0.2; y > -0.92; y -= 0.075) {
    if (headings.some((heading) => Math.abs(heading - y) < 0.05)) continue;
    lines.push([
      [-0.6, y],
      [-0.6 + 0.3 + random() * 0.26, y],
    ]);
    lines.push([
      [0.06, y],
      [0.06 + 0.22 + random() * 0.32, y],
    ]);
  }
  sampleLines(lines, count - form.size, random, push(0.7));

  return form.finish({
    key: 'record',
    mode: 'static',
    extent: [0.8, 1.06],
    rotation: { x: -0.12, y: 0.34, swingY: 0.12, swingSpeed: 0.25 },
    perspective: 0.4,
    // The near corner grows in perspective; keep it inside the frame.
    fill: 0.86,
    gain: 1.2,
  });
}

// The MM monogram drawn as one route, the same path as the RouteMark logo.
const SIGNATURE = [
  [3, 28],
  [3, 4],
  [11, 16],
  [19, 4],
  [19, 28],
  [27, 28],
  [27, 4],
  [35, 16],
  [43, 4],
  [43, 28],
];

function buildSignature(count, random) {
  const form = new FormBuilder(count, random);
  const project = ([x, y]) => [(x - 23) / 14, -(y - 16) / 14];
  const path = SIGNATURE.map(project);
  const [startX, startY] = project([3, 28]);
  const [endX, endY] = project([43, 28]);

  const ringPoints = Math.round(count * 0.07);
  for (let sample = 0; sample < ringPoints; sample += 1) {
    const angle = random() * Math.PI * 2;
    const r = 2.4 / 14 + gaussian(random) * 0.01;
    form.push(startX + Math.cos(angle) * r, startY + Math.sin(angle) * r, 0, 1, 0, -1, [
      -Math.sin(angle),
      Math.cos(angle),
      0,
    ]);
  }

  const discPoints = Math.round(count * 0.12);
  for (let sample = 0; sample < discPoints; sample += 1) {
    const angle = random() * Math.PI * 2;
    const r = Math.sqrt(random()) * (3 / 14);
    form.push(endX + Math.cos(angle) * r, endY + Math.sin(angle) * r, 0, 1, 1);
  }

  sampleLines([path], count - form.size, random, (x, y, t, line, dx, dy) => {
    form.push(x + gaussian(random) * 0.012, y + gaussian(random) * 0.012, gaussian(random) * 0.02, 1, 0, t, along(dx, dy));
  });

  return form.finish({
    key: 'signature',
    mode: 'pulse',
    pulseSpeed: 0.16,
    pulseWidth: 0.05,
    extent: [1.58, 0.98],
    rotation: { x: -0.06, swingY: 0.18, swingSpeed: 0.3 },
    perspective: 0.35,
    gain: 1.3,
  });
}

// `portrait` is the data half of the processed photo ({ width, height, data }
// as RGBA: tone, mask, edge), or null when it could not be loaded.
export function buildForms(count, { portrait = null } = {}) {
  const map = mapProjection();
  const builders = {
    portrait: (random) => (portrait ? buildPortrait(count, random, portrait) : buildNoise(count, random)),
    rutia: (random) => buildRutia(count, random, map),
    cpd: (random) => buildCpd(count, random, map),
    klime: (random) => buildKlime(count, random),
    product: (random) => buildProduct(count, random),
    data: (random) => buildData(count, random),
    systems: (random) => buildSystems(count, random),
    trajectory: (random) => buildTrajectory(count, random),
    record: (random) => buildRecord(count, random),
    signature: (random) => buildSignature(count, random),
  };

  return FORM_KEYS.map((key, index) => builders[key](mulberry32(1013 + index * 7919)));
}
