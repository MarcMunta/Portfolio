import {
  AddEquation,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CustomBlending,
  DynamicDrawUsage,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NearestFilter,
  NoBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Texture,
  UnsignedByteType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

import { DIGITS, LINES, TONES } from './glyphs';

// The field is drawn in three passes.
//  1. Every point is rendered as one pixel into a target where one pixel is one
//     character cell. Each cell gathers how much ink falls in it (alpha), how
//     much of that ink is accent (red) and which way the points run (green and
//     blue hold the doubled angle, so opposite directions agree).
//  2. A pass at cell resolution decides each cell: a line glyph where the
//     points run one way, a tone glyph (sorted by measured ink) elsewhere,
//     digits under the lens. The hero also reads a photo here, so the portrait
//     has exact tones and its contours become line glyphs.
//  3. A full-screen pass stamps each cell's glyph from an atlas set in the
//     site's own mono face.
// The simulation runs on the CPU: every point chases its target in the active
// form with a damped spring, so switching forms is a physical morph.

const GLYPHS = TONES + LINES + DIGITS;
const LINE_BASE = TONES.length;
const DIGIT_BASE = TONES.length + LINES.length;
const LUT_SIZE = 32;
const DAMPING = 0.84;
const POINT_ALPHA = 0.15;

const POINTS_VERTEX = /* glsl */ `
  attribute float aWeight;
  attribute float aSignal;
  attribute vec2 aDir;
  uniform float uAlpha;
  varying vec4 vInk;
  void main() {
    float w = aWeight * uAlpha;
    vInk = vec4(aSignal * w, w * (1.0 + aDir.x) * 0.5, w * (1.0 + aDir.y) * 0.5, w);
    gl_PointSize = 1.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const POINTS_FRAGMENT = /* glsl */ `
  varying vec4 vInk;
  void main() {
    gl_FragColor = vInk;
  }
`;

const QUAD_VERTEX = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const CELLS_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uScene;
  uniform sampler2D uImage;
  uniform vec2 uGrid;
  uniform vec2 uCell;
  uniform float uGain;
  uniform vec4 uImageRect;
  uniform float uImageMix;
  uniform float uImageDark;
  uniform vec3 uPointer;
  uniform float uLens;
  uniform float uToneLut[${LUT_SIZE}];
  uniform float uDigitLut[10];
  uniform float uLineBase;

  vec4 sceneAt(vec2 cell) {
    return texture2D(uScene, vec2((cell.x + 0.5) / uGrid.x, 1.0 - (cell.y + 0.5) / uGrid.y));
  }

  vec3 dataAt(vec2 uv) {
    return texture2D(uImage, clamp(uv, vec2(0.0, 0.002), vec2(1.0, 0.498))).rgb;
  }

  // Ink, subject mask and edge strength of the portrait over one cell.
  vec3 imageAt(vec2 cell) {
    vec2 local = (cell + 0.5 - uImageRect.xy) / uImageRect.zw;
    if (local.x < 0.0 || local.y < 0.0 || local.x > 1.0 || local.y > 1.0) return vec3(0.0);
    vec2 uv = vec2(local.x, 0.5 * (1.0 - local.y));
    vec2 q = vec2(0.25 / uImageRect.z, 0.125 / uImageRect.w);
    vec3 d = (dataAt(uv + vec2(-q.x, -q.y)) + dataAt(uv + vec2(q.x, -q.y))
            + dataAt(uv + vec2(-q.x, q.y)) + dataAt(uv + vec2(q.x, q.y))) * 0.25;
    // An S-curve on top of each theme's mapping keeps skin quiet and lets the
    // features (brows, eyes, nostrils, lips) carry the drawing.
    float light = pow(1.0 - d.r, 1.5);
    float dark = pow(d.r, 1.7);
    float ink = mix(light, dark, uImageDark);
    ink = mix(ink, ink * ink * (3.0 - 2.0 * ink), 0.55);
    return vec3(ink * d.g, d.g, d.b * d.g);
  }

  // A horizontal, rising, vertical or falling line glyph for a direction (y up).
  float lineGlyph(vec2 dir) {
    float a = atan(dir.y, dir.x);
    if (a < 0.0) a += 3.14159265;
    if (a < 0.36 || a > 2.78) return uLineBase;
    if (abs(a - 1.5708) < 0.46) return uLineBase + 2.0;
    return a < 1.5708 ? uLineBase + 1.0 : uLineBase + 3.0;
  }

  void main() {
    vec2 cell = vec2(floor(gl_FragCoord.x), uGrid.y - 1.0 - floor(gl_FragCoord.y));

    vec4 acc = sceneAt(cell) + (sceneAt(cell + vec2(1.0, 0.0)) + sceneAt(cell - vec2(1.0, 0.0))
             + sceneAt(cell + vec2(0.0, 1.0)) + sceneAt(cell - vec2(0.0, 1.0))) * 0.14;
    float d = acc.a;
    float safe = max(d, 0.0001);
    float points = 1.0 - exp(-d * uGain);
    float signal = clamp(acc.r / safe, 0.0, 1.0);
    vec2 orient = vec2(2.0 * acc.g - d, 2.0 * acc.b - d) / safe;
    float coherence = length(orient);

    float image = 0.0;
    float edge = 0.0;
    vec2 edgeDir = vec2(0.0);
    if (uImageMix > 0.001) {
      vec3 here = imageAt(cell);
      image = here.x * uImageMix;
      edge = here.z;
      if (edge > 0.3) {
        float l = imageAt(cell - vec2(1.0, 0.0)).x;
        float r = imageAt(cell + vec2(1.0, 0.0)).x;
        float u = imageAt(cell - vec2(0.0, 1.0)).x;
        float b = imageAt(cell + vec2(0.0, 1.0)).x;
        vec2 grad = vec2((r - l) / uCell.x, (u - b) / uCell.y);
        edgeDir = vec2(-grad.y, grad.x);
        if (length(grad) < 0.00002) edge = 0.0;
      }
    }

    float pointsShown = points * (1.0 - 0.86 * uImageMix);
    float level = max(pointsShown, image);

    vec2 centre = (cell + 0.5) * uCell;
    float dist = distance(centre, uPointer.xy);
    float lens = uPointer.z * (1.0 - smoothstep(uLens * 0.72, uLens, dist));

    if (level < 0.05) {
      // Under the portrait the lens draws its own rim, so it reads as a lens.
      vec2 local = (cell + 0.5 - uImageRect.xy) / uImageRect.zw;
      bool onPortrait = uImageMix > 0.5 && local.x > 0.0 && local.y > 0.0 && local.x < 1.0 && local.y < 1.0;
      if (onPortrait && uPointer.z > 0.5 && abs(dist - uLens) < uCell.y * 0.55) {
        gl_FragColor = vec4(uToneLut[3] / 255.0, 0.75 * uPointer.z, 1.0, 0.0);
      } else {
        gl_FragColor = vec4(0.0);
      }
      return;
    }

    float glyph;
    float tone;
    float reveal = 0.0;
    bool pointLine = coherence > 0.55 && points > 0.13 && pointsShown >= image * 0.7;
    bool imageLine = !pointLine && edge > 0.58 && image > 0.1;

    if (lens > 0.5) {
      glyph = uDigitLut[int(min(level, 0.999) * 10.0)];
      tone = mix(0.72, 1.0, level);
      if (image > 0.02) reveal = 1.0;
      else signal = 1.0;
    } else if (pointLine) {
      float theta = atan(orient.y, orient.x) * 0.5;
      glyph = lineGlyph(vec2(cos(theta), sin(theta)));
      tone = clamp(0.62 + level * 0.5, 0.0, 1.0);
    } else if (imageLine) {
      glyph = lineGlyph(edgeDir);
      tone = clamp(0.5 + level * 0.6, 0.0, 1.0);
    } else {
      glyph = uToneLut[int(min(level, 0.999) * ${LUT_SIZE}.0)];
      tone = mix(0.62, 1.0, level);
    }

    gl_FragColor = vec4(glyph / 255.0, tone, signal, reveal);
  }
`;

const SCREEN_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uCells;
  uniform sampler2D uAtlas;
  uniform sampler2D uImage;
  uniform vec2 uGrid;
  uniform vec2 uCell;
  uniform float uViewportH;
  uniform float uGlyphs;
  uniform vec3 uInk;
  uniform vec3 uSignal;
  uniform float uOpacity;
  uniform vec4 uImageRect;

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uViewportH - gl_FragCoord.y);
    vec2 cell = floor(p / uCell);
    if (cell.x >= uGrid.x || cell.y >= uGrid.y) discard;

    vec4 data = texture2D(uCells, vec2((cell.x + 0.5) / uGrid.x, 1.0 - (cell.y + 0.5) / uGrid.y));
    if (data.g < 0.01) discard;

    vec2 inner = fract(p / uCell);
    float glyph = floor(data.r * 255.0 + 0.5);
    float mask = texture2D(uAtlas, vec2((glyph + inner.x) / uGlyphs, 1.0 - inner.y)).r;
    if (mask < 0.01) discard;

    vec3 color = mix(uInk, uSignal, data.b);
    if (data.a > 0.5) {
      // The lens shows the photo's own colour behind the digits.
      vec2 local = (cell + 0.5 - uImageRect.xy) / uImageRect.zw;
      vec3 photo = texture2D(uImage, vec2(local.x, clamp(1.0 - 0.5 * local.y, 0.502, 1.0))).rgb;
      float grey = dot(photo, vec3(0.299, 0.587, 0.114));
      color = clamp(mix(vec3(grey), photo, 1.3), 0.0, 1.0);
    }

    float alpha = mask * data.g * uOpacity;
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

function multiply(a, b) {
  const out = new Float32Array(9);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      out[row * 3 + col] =
        a[row * 3] * b[col] + a[row * 3 + 1] * b[3 + col] + a[row * 3 + 2] * b[6 + col];
    }
  }
  return out;
}

const rotateX = (angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [1, 0, 0, 0, c, -s, 0, s, c];
};
const rotateY = (angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
};
const rotateZ = (angle) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};
const SWAP = [0, 1, 0, -1, 0, 0, 0, 0, 1];
const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];

function cellTarget(cols, rows, type) {
  return new WebGLRenderTarget(cols, rows, {
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    format: RGBAFormat,
    type,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  });
}

export function createAsciiEngine({
  canvas,
  forms,
  count,
  fontFamily,
  image = null,
  reducedMotion = false,
  onFrame,
}) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);

  // Half-float cells keep every point's share of ink exact; 8-bit cells clip,
  // so there each point lays down less and the gain makes up for it.
  const floatCells =
    renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const inkScale = floatCells ? 1 : 0.42;

  // --- Points pass ---------------------------------------------------------
  const positions = new Float32Array(count * 3);
  const weights = new Float32Array(count);
  const signals = new Float32Array(count);
  const dirs = new Float32Array(count * 2);
  const geometry = new BufferGeometry();
  const positionAttribute = new BufferAttribute(positions, 3).setUsage(DynamicDrawUsage);
  const weightAttribute = new BufferAttribute(weights, 1).setUsage(DynamicDrawUsage);
  const signalAttribute = new BufferAttribute(signals, 1).setUsage(DynamicDrawUsage);
  const dirAttribute = new BufferAttribute(dirs, 2).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', positionAttribute);
  geometry.setAttribute('aWeight', weightAttribute);
  geometry.setAttribute('aSignal', signalAttribute);
  geometry.setAttribute('aDir', dirAttribute);

  const pointsMaterial = new ShaderMaterial({
    uniforms: { uAlpha: { value: POINT_ALPHA * inkScale } },
    vertexShader: POINTS_VERTEX,
    fragmentShader: POINTS_FRAGMENT,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneFactor,
  });

  const points = new Points(geometry, pointsMaterial);
  points.frustumCulled = false;
  const pointsScene = new Scene();
  pointsScene.add(points);
  const pointsCamera = new OrthographicCamera(0, 1, 0, -1, -10, 10);
  const quadCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // --- Portrait ------------------------------------------------------------
  let imageTexture = null;
  if (image) {
    imageTexture = new Texture(image);
    imageTexture.minFilter = LinearFilter;
    imageTexture.magFilter = LinearFilter;
    imageTexture.generateMipmaps = false;
    imageTexture.needsUpdate = true;
  }
  const imageForm = imageTexture ? forms.findIndex((form) => form.image) : -1;

  // --- Cell pass -----------------------------------------------------------
  const cellsMaterial = new ShaderMaterial({
    uniforms: {
      uScene: { value: null },
      uImage: { value: imageTexture },
      uGrid: { value: new Vector2(1, 1) },
      uCell: { value: new Vector2(9, 16) },
      uGain: { value: 1.25 },
      uImageRect: { value: new Vector4(0, 0, 1, 1) },
      uImageMix: { value: 0 },
      uImageDark: { value: 0 },
      uPointer: { value: new Vector3(-9999, -9999, 0) },
      uLens: { value: 120 },
      uToneLut: { value: new Array(LUT_SIZE).fill(1) },
      uDigitLut: { value: Array.from({ length: 10 }, (_, index) => DIGIT_BASE + index) },
      uLineBase: { value: LINE_BASE },
    },
    vertexShader: QUAD_VERTEX,
    fragmentShader: CELLS_FRAGMENT,
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  });
  const cellsQuad = new Mesh(new PlaneGeometry(2, 2), cellsMaterial);
  cellsQuad.frustumCulled = false;
  const cellsScene = new Scene();
  cellsScene.add(cellsQuad);

  // --- Screen pass ---------------------------------------------------------
  const screenMaterial = new ShaderMaterial({
    uniforms: {
      uCells: { value: null },
      uAtlas: { value: null },
      uImage: { value: imageTexture },
      uGrid: { value: new Vector2(1, 1) },
      uCell: { value: new Vector2(9, 16) },
      uViewportH: { value: 1 },
      uGlyphs: { value: GLYPHS.length },
      uInk: { value: new Vector3(0.07, 0.07, 0.07) },
      uSignal: { value: new Vector3(0.85, 0.27, 0.1) },
      uOpacity: { value: 0 },
      uImageRect: { value: cellsMaterial.uniforms.uImageRect.value },
    },
    vertexShader: QUAD_VERTEX,
    fragmentShader: SCREEN_FRAGMENT,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: OneFactor,
    blendDstAlpha: OneMinusSrcAlphaFactor,
  });
  const screenQuad = new Mesh(new PlaneGeometry(2, 2), screenMaterial);
  screenQuad.frustumCulled = false;
  const screenScene = new Scene();
  screenScene.add(screenQuad);

  let sceneTarget = null;
  let cellsTarget = null;
  let atlas = null;
  const layout = { width: 1, height: 1, dpr: 1, cellW: 0, cellH: 0, cssCellW: 9, cssCellH: 16, cols: 1, rows: 1 };

  // Draws every glyph once, measures how much ink each really lays down and
  // builds the lookup tables that turn a density into the glyph closest to it.
  function buildAtlas() {
    const { cellW, cellH } = layout;
    const surface = document.createElement('canvas');
    surface.width = GLYPHS.length * cellW;
    surface.height = cellH;
    const context = surface.getContext('2d', { willReadFrequently: true });
    context.fillStyle = '#000';
    context.fillRect(0, 0, surface.width, surface.height);
    context.fillStyle = '#fff';
    const fontSize = cellW / 0.6;
    context.font = `500 ${fontSize}px ${fontFamily}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    Array.from(GLYPHS).forEach((glyph, index) => {
      context.fillText(glyph, index * cellW + cellW / 2, cellH / 2 + fontSize * 0.03);
    });

    const pixels = context.getImageData(0, 0, surface.width, surface.height).data;
    const coverage = Array.from(GLYPHS).map((_, index) => {
      let sum = 0;
      for (let y = 0; y < cellH; y += 1) {
        for (let x = 0; x < cellW; x += 1) sum += pixels[(y * surface.width + index * cellW + x) * 4];
      }
      return sum / (255 * cellW * cellH);
    });

    // The ramp keeps its order; its measured densities only decide where each
    // glyph starts (forced to rise, in case a face draws two of them alike).
    const tones = Array.from(TONES, (_, index) => index).filter((index) => TONES[index] !== ' ');
    let rising = 0;
    const density = tones.map((index) => (rising = Math.max(rising, coverage[index])));
    const least = density[0];
    const most = density[density.length - 1] || 1;
    const lut = Array.from({ length: LUT_SIZE }, (_, slot) => {
      const wanted = least + ((slot + 0.5) / LUT_SIZE) * (most - least);
      let best = 0;
      density.forEach((value, position) => {
        if (Math.abs(value - wanted) < Math.abs(density[best] - wanted)) best = position;
      });
      return tones[best];
    });
    const digits = Array.from(DIGITS, (_, index) => DIGIT_BASE + index).sort(
      (a, b) => coverage[a] - coverage[b]
    );
    cellsMaterial.uniforms.uToneLut.value = lut;
    cellsMaterial.uniforms.uDigitLut.value = digits;

    atlas?.dispose();
    atlas = new CanvasTexture(surface);
    atlas.minFilter = NearestFilter;
    atlas.magFilter = NearestFilter;
    atlas.generateMipmaps = false;
    atlas.needsUpdate = true;
    screenMaterial.uniforms.uAtlas.value = atlas;
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, true);
    const buffer = renderer.getDrawingBufferSize(new Vector2());

    const cssCell = width < 700 ? 6 : width < 1200 ? 6.4 : 6.6;
    const cellW = Math.max(5, Math.round(cssCell * dpr));
    const cellH = Math.round((cellW * 16) / 9);
    const cols = Math.ceil(buffer.x / cellW);
    const rows = Math.ceil(buffer.y / cellH);
    const cellChanged = cellW !== layout.cellW || cellH !== layout.cellH;

    Object.assign(layout, {
      width,
      height,
      dpr,
      cellW,
      cellH,
      cssCellW: cellW / dpr,
      cssCellH: cellH / dpr,
      cols,
      rows,
    });

    pointsCamera.left = 0;
    pointsCamera.right = (cols * cellW) / dpr;
    pointsCamera.top = 0;
    pointsCamera.bottom = -(rows * cellH) / dpr;
    pointsCamera.updateProjectionMatrix();

    sceneTarget?.dispose();
    cellsTarget?.dispose();
    sceneTarget = cellTarget(cols, rows, floatCells ? HalfFloatType : UnsignedByteType);
    cellsTarget = cellTarget(cols, rows, UnsignedByteType);

    const cells = cellsMaterial.uniforms;
    cells.uScene.value = sceneTarget.texture;
    cells.uGrid.value.set(cols, rows);
    cells.uCell.value.set(cellW, cellH);
    cells.uLens.value = (width < 700 ? 84 : 118) * dpr;

    const screen = screenMaterial.uniforms;
    screen.uCells.value = cellsTarget.texture;
    screen.uGrid.value.set(cols, rows);
    screen.uCell.value.set(cellW, cellH);
    screen.uViewportH.value = buffer.y;

    if (cellChanged) buildAtlas();
  }

  // --- Simulation state ----------------------------------------------------
  // Every point lives in the local space of the form it belongs to: an offset
  // in CSS pixels from that form's stage centre. Scrolling moves the stage, so
  // a form travels with its section rigidly; the springs only ever work on the
  // shape itself. When a point changes form its offset is re-based on the new
  // stage, so it flies across the screen from wherever it was.
  const lx = new Float32Array(count);
  const ly = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const spring = new Float32Array(count);
  const phase = new Float32Array(count);
  const currentForm = new Uint8Array(count);
  const switchAt = new Float64Array(count);
  const delay = new Float32Array(count);

  resize();

  for (let index = 0; index < count; index += 1) {
    // The opening storm: points start scattered over the whole screen and
    // converge on the first form.
    lx[index] = (Math.random() - 0.5) * layout.width * 1.5;
    ly[index] = (Math.random() - 0.5) * layout.height * 1.5;
    spring[index] = 0.03 + Math.random() * 0.05;
    phase[index] = Math.random() * Math.PI * 2;
    delay[index] = (index / count) * 420 + Math.random() * 160;
  }

  const stages = forms.map(() => null);
  const transforms = forms.map(() => ({ ready: false, cx: 0, cy: 0, scale: 1, perspective: 0.35, m: IDENTITY }));
  const pointer = { x: -9999, y: -9999, strength: 0, target: 0 };

  let requestedForm = 0;
  let activeForm = 0;
  let formSince = 0;
  let time = 0;
  let lastNow = 0;
  let paused = false;
  let reduced = reducedMotion;
  let opacity = reduced ? 1 : 0;
  let gain = forms[0]?.gain ?? 1.25;
  let imageMix = 0;
  let imageTarget = 0;
  let energy = 1;
  let settleUntil = 0;
  let raf = 0;
  let disposed = false;
  let seeded = false;

  function updateTransform(index) {
    const form = forms[index];
    const stage = stages[index];
    const transform = transforms[index];
    if (!stage || stage.w < 2 || stage.h < 2) {
      // Keep the last centre so stranded points stay where they were.
      transform.ready = false;
      return;
    }

    const rotation = form.rotation || {};
    let [extentX, extentY] = form.extent;
    // A figure that turns about y brings one side nearer and, in perspective,
    // wider: leave it that much room, so a narrow stage never crops it.
    const turn = Math.min(Math.abs(rotation.y || 0) + (rotation.swingY || 0), Math.PI / 2);
    if (turn && !rotation.spinY) extentX *= 1 + (form.perspective ?? 0.35) * Math.sin(turn) * extentX;
    const swap = form.orient === 'long' && stage.w > stage.h * 1.25;
    if (swap) [extentX, extentY] = [extentY, extentX];

    const angleY =
      (rotation.y || 0) +
      (rotation.spinY || 0) * time +
      (rotation.swingY ? Math.sin(time * (rotation.swingSpeed || 0.4)) * rotation.swingY : 0);
    const angleZ = rotation.wobbleZ ? Math.sin(time * (rotation.wobbleSpeed || 0.3)) * rotation.wobbleZ : 0;

    let matrix = multiply(rotateY(angleY), rotateZ(angleZ));
    if (swap) matrix = multiply(SWAP, matrix);
    matrix = multiply(rotateX(rotation.x || 0), matrix);

    transform.m = matrix;
    const fitX = stage.w / (2 * extentX);
    const fitY = stage.h / (2 * extentY);
    const fit = stage.fit === 'cover' ? Math.max(fitX, fitY) : Math.min(fitX, fitY);
    transform.scale = fit * (form.fill ?? 0.94);
    transform.cx = stage.x + stage.w / 2;
    transform.cy = stage.y + stage.h / 2;
    transform.perspective = form.perspective ?? 0.35;
    transform.ready = true;
  }

  function step(now) {
    const dt = lastNow ? Math.min(Math.max((now - lastNow) / 16.667, 0.25), 3) : 1;
    lastNow = now;
    const animated = !paused && !reduced;
    if (animated) time += dt / 60;

    onFrame?.(now, time);

    if (requestedForm !== activeForm) {
      activeForm = requestedForm;
      formSince = now;
      for (let index = 0; index < count; index += 1) {
        switchAt[index] = reduced ? 0 : now + delay[index];
      }
      settleUntil = now + 900;
    }

    for (let index = 0; index < forms.length; index += 1) updateTransform(index);

    // The storm starts around the first form the page actually shows.
    if (!seeded && transforms[activeForm].ready) {
      seeded = true;
      formSince = now;
      currentForm.fill(activeForm);
    }

    const instant = reduced;
    const damping = Math.pow(DAMPING, dt);
    const blend = instant ? 1 : Math.min(1, 0.1 * dt);
    pointer.strength += (pointer.target - pointer.strength) * Math.min(1, 0.18 * dt);
    let maxVelocity = 0;

    for (let index = 0; index < count; index += 1) {
      if (seeded && currentForm[index] !== activeForm && now >= switchAt[index]) {
        const from = transforms[currentForm[index]];
        const to = transforms[activeForm];
        lx[index] += from.cx - to.cx;
        ly[index] += from.cy - to.cy;
        currentForm[index] = activeForm;
        if (!instant) {
          vx[index] += (Math.random() - 0.5) * 9;
          vy[index] += (Math.random() - 0.5) * 9;
        }
      }

      const formIndex = currentForm[index];
      const form = forms[formIndex];
      const transform = transforms[formIndex];
      const offset = index * 3;
      const dirOffset = index * 2;

      if (transform.ready && seeded) {
        let fx = form.position[offset];
        let fy = form.position[offset + 1];
        let fz = form.position[offset + 2];

        const wander = form.wander[index];
        if (wander && animated) {
          const p = phase[index];
          fx += Math.sin(time * 0.7 + p) * wander;
          fy += Math.cos(time * 0.55 + p * 1.7) * wander;
          fz += Math.sin(time * 0.45 + p * 2.3) * wander;
        }

        const m = transform.m;
        const x = m[0] * fx + m[1] * fy + m[2] * fz;
        const y = m[3] * fx + m[4] * fy + m[5] * fz;
        const z = m[6] * fx + m[7] * fy + m[8] * fz;
        const k = 1 / Math.max(0.4, 1 - z * transform.perspective);
        const tx = x * transform.scale * k;
        const ty = -y * transform.scale * k;

        if (instant) {
          lx[index] = tx;
          ly[index] = ty;
          vx[index] = 0;
          vy[index] = 0;
        } else {
          const pull = spring[index] * dt;
          vx[index] = (vx[index] + (tx - lx[index]) * pull) * damping;
          vy[index] = (vy[index] + (ty - ly[index]) * pull) * damping;
          lx[index] += vx[index] * dt;
          ly[index] += vy[index] * dt;
          const speed = Math.abs(vx[index]) + Math.abs(vy[index]);
          if (speed > maxVelocity) maxVelocity = speed;
        }

        // Which way this point runs on screen, as a doubled angle weighted by
        // how much of its direction survives the projection.
        let dirX = 0;
        let dirY = 0;
        const t0 = form.tangent[offset];
        const t1 = form.tangent[offset + 1];
        const t2 = form.tangent[offset + 2];
        if (t0 !== 0 || t1 !== 0 || t2 !== 0) {
          const u = m[0] * t0 + m[1] * t1 + m[2] * t2;
          const v = m[3] * t0 + m[4] * t1 + m[5] * t2;
          const length2 = u * u + v * v;
          if (length2 > 1e-5) {
            const length = Math.sqrt(length2);
            dirX = (u * u - v * v) / length;
            dirY = (2 * u * v) / length;
          }
        }

        // Ink and accent for this point in this form.
        let weight = form.weight[index] * (0.72 + 0.28 * Math.max(-1, Math.min(1, z)));
        let signal = form.signal[index];
        const arc = form.arc[index];

        if (arc >= 0) {
          if (form.mode === 'pulse') {
            const speed = form.pulseSpeed || 0.2;
            const width = form.pulseWidth || 0.08;
            const head = arc - time * speed;
            const behind = speed >= 0 ? 1 - (head - Math.floor(head)) : head - Math.floor(head);
            const trail = Math.exp(-behind / width);
            signal = Math.max(signal, trail);
            weight *= 1 + trail * 0.7;
          } else if (form.mode === 'scan') {
            const scanline = 0.5 + 0.5 * Math.sin(time * 0.9);
            const distance = arc - scanline;
            const band = Math.exp(-(distance * distance) / 0.0024);
            signal = Math.max(signal, band);
            weight *= 1 + band * 0.6;
          } else if (form.mode === 'sparkle') {
            signal = 0.55 + 0.45 * Math.sin(time * 2.4 + phase[index] * 3);
            weight = Math.max(weight, 0.9);
          } else if (form.mode === 'blink') {
            signal = Math.sin(time * 3 + arc * 17) > 0.15 ? 1 : 0.2;
          }
        }

        weights[index] += (weight - weights[index]) * blend;
        signals[index] += (signal - signals[index]) * blend;
        dirs[dirOffset] += (dirX - dirs[dirOffset]) * blend;
        dirs[dirOffset + 1] += (dirY - dirs[dirOffset + 1]) * blend;
      } else {
        weights[index] += (0 - weights[index]) * blend;
      }

      positions[offset] = transform.cx + lx[index];
      positions[offset + 1] = -(transform.cy + ly[index]);
      positions[offset + 2] = 0;
    }

    energy = maxVelocity;
    opacity = instant ? 1 : opacity + (1 - opacity) * Math.min(1, 0.035 * dt);

    const wantedGain = (forms[activeForm]?.gain ?? 1.25) / inkScale;
    gain = instant ? wantedGain : gain + (wantedGain - gain) * Math.min(1, 0.06 * dt);

    // The photo fades in under the points once they have gathered into the
    // portrait, and leaves at once when the page moves on.
    const portrait = imageForm >= 0 ? transforms[imageForm] : null;
    imageTarget =
      portrait?.ready && activeForm === imageForm && (instant || now - formSince > 1100) ? 1 : 0;
    imageMix = instant
      ? imageTarget
      : imageMix + (imageTarget - imageMix) * Math.min(1, (imageTarget ? 0.028 : 0.14) * dt);

    positionAttribute.needsUpdate = true;
    weightAttribute.needsUpdate = true;
    signalAttribute.needsUpdate = true;
    dirAttribute.needsUpdate = true;

    const cells = cellsMaterial.uniforms;
    cells.uGain.value = gain;
    cells.uImageMix.value = imageMix;
    cells.uPointer.value.set(pointer.x * layout.dpr, pointer.y * layout.dpr, pointer.strength);
    if (portrait) {
      const [extentX, extentY] = forms[imageForm].extent;
      const halfW = extentX * portrait.scale * layout.dpr;
      const halfH = extentY * portrait.scale * layout.dpr;
      cells.uImageRect.value.set(
        (portrait.cx * layout.dpr - halfW) / layout.cellW,
        (portrait.cy * layout.dpr - halfH) / layout.cellH,
        Math.max((2 * halfW) / layout.cellW, 1),
        Math.max((2 * halfH) / layout.cellH, 1)
      );
    }
    screenMaterial.uniforms.uOpacity.value = opacity * colors.opacity;
  }

  function render() {
    renderer.setRenderTarget(sceneTarget);
    renderer.clear();
    renderer.render(pointsScene, pointsCamera);
    renderer.setRenderTarget(cellsTarget);
    renderer.clear();
    renderer.render(cellsScene, quadCamera);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(screenScene, quadCamera);
  }

  function keepRunning(now) {
    if (!paused && !reduced) return true;
    return energy > 0.04 || now < settleUntil || opacity < 0.99 || Math.abs(imageMix - imageTarget) > 0.005;
  }

  function loop(now) {
    raf = 0;
    if (disposed) return;
    step(now);
    render();
    if (keepRunning(now)) schedule();
  }

  function schedule() {
    if (!raf && !disposed) raf = requestAnimationFrame(loop);
  }

  const colors = { opacity: 1 };

  function setColors({ ink, signal, opacity: fieldOpacity = 1, dark = false }) {
    screenMaterial.uniforms.uInk.value.set(...ink);
    screenMaterial.uniforms.uSignal.value.set(...signal);
    cellsMaterial.uniforms.uImageDark.value = dark ? 1 : 0;
    colors.opacity = fieldOpacity;
    schedule();
  }

  schedule();

  return {
    count,
    setForm(index) {
      if (index !== requestedForm) {
        requestedForm = index;
        schedule();
      }
    },
    setStage(index, rect) {
      stages[index] = rect;
    },
    setPointer(x, y, active) {
      pointer.x = x;
      pointer.y = y;
      pointer.target = active ? 1 : 0;
      settleUntil = Math.max(settleUntil, performance.now() + 400);
      schedule();
    },
    setColors,
    setPaused(value) {
      paused = value;
      lastNow = 0;
      schedule();
    },
    setReduced(value) {
      reduced = value;
      schedule();
    },
    resize() {
      resize();
      schedule();
    },
    wake() {
      settleUntil = Math.max(settleUntil, performance.now() + 120);
      schedule();
    },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      geometry.dispose();
      pointsMaterial.dispose();
      cellsMaterial.dispose();
      screenMaterial.dispose();
      cellsQuad.geometry.dispose();
      screenQuad.geometry.dispose();
      sceneTarget?.dispose();
      cellsTarget?.dispose();
      atlas?.dispose();
      imageTexture?.dispose();
      renderer.dispose();
    },
  };
}
