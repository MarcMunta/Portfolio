import {
  AddEquation,
  CanvasTexture,
  CustomBlending,
  DataTexture,
  FloatType,
  LinearFilter,
  Mesh,
  NearestFilter,
  NoBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OrthographicCamera,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

import { PRINTABLE } from './glyphs';

// The field prints lit 3D scenes as text, in three passes.
//  1. Every figure on screen is rendered into a small target where 4x6 pixels
//     make one character cell. It stores light (red), accent (green), how
//     assembled the figure is (blue) and coverage (alpha).
//  2. Each cell compares that light with the ground it is printed on. What is
//     darker than the ground is printed in the dark ink and what is lighter in
//     the light one, the way a drawing on toned paper uses charcoal and chalk.
//     The cell is split in six regions and the character whose own ink falls
//     closest to those six values wins, so contours stay sharp.
//  3. A full-screen pass stamps the characters from an atlas set in the site's
//     mono face, in the inks of the ground each cell lies on.

const SUB_X = 4;
const SUB_Y = 6;
export const MAX_GROUNDS = 8;

const QUAD_VERTEX = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const VEIL_FRAGMENT = /* glsl */ `
  uniform float uPresence;
  void main() {
    gl_FragColor = vec4(0.0, 0.0, uPresence, 0.0);
  }
`;

const GROUND_LOOKUP = /* glsl */ `
  uniform int uGrounds;
  uniform vec4 uGroundRect[${MAX_GROUNDS}];
  int groundAt(vec2 p) {
    int found = 0;
    for (int i = 0; i < ${MAX_GROUNDS}; i++) {
      if (i >= uGrounds) break;
      vec4 r = uGroundRect[i];
      if (p.x >= r.x && p.y >= r.y && p.x < r.z && p.y < r.w) found = i;
    }
    return found;
  }
`;

const CELLS_FRAGMENT = /* glsl */ `
  precision highp float;
  precision highp int;
  uniform sampler2D uScene;
  uniform sampler2D uShapes;
  uniform vec2 uGrid;
  uniform float uTime;
  uniform float uGroundTone[${MAX_GROUNDS}];
  ${GROUND_LOOKUP}

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float cloud(vec2 p) {
    return noise(p) * 0.6 + noise(p * 2.3 + 7.1) * 0.28 + noise(p * 5.1 + 3.7) * 0.12;
  }

  vec4 texel(ivec2 cell, int x, int y) {
    ivec2 size = ivec2(uGrid) * ivec2(${SUB_X}, ${SUB_Y});
    ivec2 at = ivec2(cell.x * ${SUB_X} + x, size.y - 1 - (cell.y * ${SUB_Y} + y));
    if (at.x < 0 || at.y < 0 || at.x >= size.x || at.y >= size.y) return vec4(0.0);
    return texelFetch(uScene, at, 0);
  }

  void main() {
    vec2 cell = vec2(floor(gl_FragCoord.x), uGrid.y - 1.0 - floor(gl_FragCoord.y));
    gl_FragColor = vec4(0.0);

    float presence = texel(ivec2(cell), 2, 3).b;
    if (presence < 0.004) return;
    float ground = uGroundTone[groundAt(cell + 0.5)];

    // A figure that is still gathering is read through a drifting turbulence:
    // whole patches of it arrive from elsewhere and settle where they belong.
    vec2 source = cell;
    float shown = 1.0;
    if (presence < 0.996) {
      float away = 1.0 - presence;
      vec2 q = cell * vec2(0.045, 0.08);
      vec2 flow = vec2(cloud(q + vec2(uTime * 0.12, 3.0)), cloud(q.yx + vec2(9.0, -uTime * 0.1))) - 0.5;
      source = floor(cell + flow * vec2(90.0, 50.0) * away * away + (hash(cell) - 0.5) * 7.0 * away);
      float order = cloud(cell * vec2(0.07, 0.125) + 21.0) * 0.8 + hash(cell + 5.0) * 0.2;
      shown = smoothstep(order - 0.1, order + 0.06, presence * 1.24 - 0.12);
    }

    float region[6];
    float signal = 0.0;
    float cover = 0.0;
    for (int i = 0; i < 6; i++) region[i] = 0.0;
    for (int y = 0; y < ${SUB_Y}; y++) {
      for (int x = 0; x < ${SUB_X}; x++) {
        vec4 s = texel(ivec2(source), x, y);
        s.a *= shown;
        region[(y / 2) * 2 + x / 2] += mix(ground, s.r, s.a) * 0.25;
        signal += s.g * s.a;
        cover += s.a;
      }
    }
    if (cover < 0.01) return;
    signal /= cover;

    float up = 0.0;
    float down = 0.0;
    for (int i = 0; i < 6; i++) {
      up += max(region[i] - ground, 0.0) / max(1.0 - ground, 0.02);
      down += max(ground - region[i], 0.0) / max(ground, 0.02);
    }
    bool light = up >= down;

    float peak = 0.0;
    float mean = 0.0;
    float ink[6];
    for (int i = 0; i < 6; i++) {
      float v = light ? (region[i] - ground) / max(1.0 - ground, 0.02) : (ground - region[i]) / max(ground, 0.02);
      ink[i] = clamp(v, 0.0, 1.0);
      peak = max(peak, ink[i]);
      mean += ink[i] / 6.0;
    }
    if (peak < 0.045) return;

    // Differences inside the cell are exaggerated, so an edge picks a character
    // that leans on one side instead of an even grey one.
    vec3 a = vec3(ink[0], ink[1], ink[2]);
    vec3 b = vec3(ink[3], ink[4], ink[5]);
    a = pow(a / peak, vec3(1.45)) * peak;
    b = pow(b / peak, vec3(1.45)) * peak;

    int best = 0;
    float nearest = 1e9;
    for (int k = 0; k < ${PRINTABLE.length}; k++) {
      vec3 da = a - texelFetch(uShapes, ivec2(k, 0), 0).xyz;
      vec3 db = b - texelFetch(uShapes, ivec2(k, 1), 0).xyz;
      float d = dot(da, da) + dot(db, db);
      if (d < nearest) {
        nearest = d;
        best = k;
      }
    }
    gl_FragColor = vec4(float(best) / 255.0, mean, signal, light ? 1.0 : 0.5);
  }
`;

const SCREEN_FRAGMENT = /* glsl */ `
  precision highp float;
  precision highp int;
  uniform sampler2D uCells;
  uniform sampler2D uAtlas;
  uniform sampler2D uPhoto;
  uniform vec2 uGrid;
  uniform vec2 uCell;
  uniform vec2 uView;
  uniform vec3 uLens;
  uniform float uLensRadius;
  uniform float uOpacity;
  uniform vec3 uDark[${MAX_GROUNDS}];
  uniform vec3 uLight[${MAX_GROUNDS}];
  uniform vec3 uMid[${MAX_GROUNDS}];
  uniform vec3 uSignal[${MAX_GROUNDS}];
  ${GROUND_LOOKUP}

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uView.y - gl_FragCoord.y);
    vec2 cell = floor(p / uCell);
    vec2 inner = fract(p / uCell);
    int g = groundAt(cell + 0.5);
    vec4 data = texelFetch(uCells, ivec2(int(cell.x), int(uGrid.y) - 1 - int(cell.y)), 0);

    vec3 rgb = vec3(0.0);
    float alpha = 0.0;
    float stamp = 0.0;
    if (data.a > 0.2) {
      float glyph = floor(data.r * 255.0 + 0.5);
      stamp = texture2D(uAtlas, vec2((glyph + inner.x) / ${PRINTABLE.length}.0, 1.0 - inner.y)).r;
      vec3 ink = data.a > 0.75 ? mix(uMid[g], uLight[g], smoothstep(0.16, 0.5, data.g)) : uDark[g];
      ink = mix(ink, uSignal[g], smoothstep(0.25, 0.7, data.b));
      // A thin wash of the same ink under the character gives masses weight.
      float wash = 0.34 * pow(data.g, 1.25);
      stamp *= 0.58 + 0.42 * min(1.0, data.g * 1.8);
      alpha = (wash + (1.0 - wash) * stamp) * uOpacity;
      rgb = ink;
    }

    // The lens shows the photograph the portrait is printed from, still through
    // the grain of its characters.
    if (uLens.z > 0.01) {
      vec2 centre = (cell + 0.5) * uCell;
      float reach = uLensRadius * uLens.z;
      float d = distance(centre, uLens.xy);
      if (d < reach) {
        vec4 photo = texture2D(uPhoto, gl_FragCoord.xy / uView);
        float rim = smoothstep(reach - uCell.y * 2.4, reach - uCell.y * 1.2, d);
        float keep = photo.a * (1.0 - rim);
        float grain = data.a > 0.75 ? 0.84 + 0.4 * stamp : 1.0 - 0.45 * stamp;
        rgb = mix(rgb, min(photo.rgb * grain, vec3(1.0)), keep);
        alpha = mix(alpha, 1.0, keep);
      }
    }

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(rgb * alpha, alpha);
  }
`;

const lerp = (a, b, t) => a + (b - a) * t;

export function createAsciiEngine({ canvas, figures, fontFamily, reducedMotion = false, onFrame, onResize }) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;

  const quadCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeometry = new PlaneGeometry(2, 2);
  const fullScreen = (material) => {
    const mesh = new Mesh(quadGeometry, material);
    mesh.frustumCulled = false;
    const scene = new Scene();
    scene.add(mesh);
    return scene;
  };
  const vectors = () => Array.from({ length: MAX_GROUNDS }, () => new Vector3());

  const veilMaterial = new ShaderMaterial({
    uniforms: { uPresence: { value: 0 } },
    vertexShader: QUAD_VERTEX,
    fragmentShader: VEIL_FRAGMENT,
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  });

  const groundUniforms = {
    uGrounds: { value: 0 },
    uGroundRect: { value: Array.from({ length: MAX_GROUNDS }, () => new Vector4()) },
  };

  const cellsMaterial = new ShaderMaterial({
    uniforms: {
      ...groundUniforms,
      uScene: { value: null },
      uShapes: { value: null },
      uGrid: { value: new Vector2(1, 1) },
      uTime: { value: 0 },
      uGroundTone: { value: new Array(MAX_GROUNDS).fill(0.5) },
    },
    vertexShader: QUAD_VERTEX,
    fragmentShader: CELLS_FRAGMENT,
    depthTest: false,
    depthWrite: false,
    blending: NoBlending,
  });

  const screenMaterial = new ShaderMaterial({
    uniforms: {
      ...groundUniforms,
      uCells: { value: null },
      uAtlas: { value: null },
      uPhoto: { value: null },
      uGrid: { value: new Vector2(1, 1) },
      uCell: { value: new Vector2(9, 16) },
      uView: { value: new Vector2(1, 1) },
      uLens: { value: new Vector3(-9999, -9999, 0) },
      uLensRadius: { value: 120 },
      uOpacity: { value: 1 },
      uDark: { value: vectors() },
      uLight: { value: vectors() },
      uMid: { value: vectors() },
      uSignal: { value: vectors() },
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
  });

  const veilScene = fullScreen(veilMaterial);
  const cellsScene = fullScreen(cellsMaterial);
  const screenScene = fullScreen(screenMaterial);

  let sceneTarget = null;
  let cellsTarget = null;
  let photoTarget = null;
  let atlas = null;
  let shapes = null;
  const layout = { width: 1, height: 1, dpr: 1, cellW: 0, cellH: 0, cssW: 6, cssH: 11, cols: 1, rows: 1 };

  // Draws every character once and measures how much ink it lays in each of the
  // six regions of its cell. Each region is scaled by the fullest character
  // there, so a solid cell finds a solid character.
  function buildAtlas() {
    const { cellW, cellH } = layout;
    const glyphs = Array.from(PRINTABLE);
    const surface = document.createElement('canvas');
    surface.width = glyphs.length * cellW;
    surface.height = cellH;
    const context = surface.getContext('2d', { willReadFrequently: true });
    context.fillStyle = '#000';
    context.fillRect(0, 0, surface.width, surface.height);
    context.fillStyle = '#fff';
    const size = cellW / 0.6;
    context.font = `600 ${size}px ${fontFamily}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    glyphs.forEach((glyph, index) => {
      context.save();
      context.beginPath();
      context.rect(index * cellW, 0, cellW, cellH);
      context.clip();
      context.fillText(glyph, index * cellW + cellW / 2, cellH / 2 + size * 0.03);
      context.restore();
    });

    const pixels = context.getImageData(0, 0, surface.width, cellH).data;
    const measured = glyphs.map((_, index) => {
      const sums = new Array(6).fill(0);
      const areas = new Array(6).fill(0);
      for (let y = 0; y < cellH; y += 1) {
        for (let x = 0; x < cellW; x += 1) {
          const region = Math.min(2, Math.floor((y * 3) / cellH)) * 2 + Math.min(1, Math.floor((x * 2) / cellW));
          sums[region] += pixels[(y * surface.width + index * cellW + x) * 4] / 255;
          areas[region] += 1;
        }
      }
      return sums.map((sum, region) => sum / areas[region]);
    });
    const fullest = [0, 1, 2, 3, 4, 5].map((region) => Math.max(...measured.map((shape) => shape[region]), 0.01));
    const table = new Float32Array(glyphs.length * 2 * 4);
    measured.forEach((shape, index) => {
      shape.forEach((value, region) => {
        const row = region < 3 ? 0 : 1;
        table[(row * glyphs.length + index) * 4 + (region % 3)] = value / fullest[region];
      });
    });

    shapes?.dispose();
    shapes = new DataTexture(table, glyphs.length, 2, RGBAFormat, FloatType);
    shapes.minFilter = NearestFilter;
    shapes.magFilter = NearestFilter;
    shapes.needsUpdate = true;
    cellsMaterial.uniforms.uShapes.value = shapes;

    atlas?.dispose();
    atlas = new CanvasTexture(surface);
    atlas.minFilter = NearestFilter;
    atlas.magFilter = NearestFilter;
    atlas.generateMipmaps = false;
    screenMaterial.uniforms.uAtlas.value = atlas;
  }

  const target = (width, height, filter, depthBuffer) =>
    new WebGLRenderTarget(width, height, {
      minFilter: filter,
      magFilter: filter,
      format: RGBAFormat,
      type: UnsignedByteType,
      depthBuffer,
      stencilBuffer: false,
      generateMipmaps: false,
    });

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const buffer = renderer.getDrawingBufferSize(new Vector2());

    const css = width < 700 ? 4 : width < 1200 ? 5.4 : width < 1900 ? 6 : 7;
    const cellW = Math.max(5, Math.round(css * dpr));
    const cellH = Math.round((cellW * 16) / 9);
    const cols = Math.ceil(buffer.x / cellW);
    const rows = Math.ceil(buffer.y / cellH);
    const changed = cellW !== layout.cellW;
    Object.assign(layout, { width, height, dpr, cellW, cellH, cssW: cellW / dpr, cssH: cellH / dpr, cols, rows });

    sceneTarget?.dispose();
    cellsTarget?.dispose();
    photoTarget?.dispose();
    sceneTarget = target(cols * SUB_X, rows * SUB_Y, NearestFilter, true);
    cellsTarget = target(cols, rows, NearestFilter, false);
    photoTarget = target(buffer.x, buffer.y, LinearFilter, true);

    cellsMaterial.uniforms.uScene.value = sceneTarget.texture;
    cellsMaterial.uniforms.uGrid.value.set(cols, rows);
    const screen = screenMaterial.uniforms;
    screen.uCells.value = cellsTarget.texture;
    screen.uPhoto.value = photoTarget.texture;
    screen.uGrid.value.set(cols, rows);
    screen.uCell.value.set(cellW, cellH);
    screen.uView.value.set(buffer.x, buffer.y);
    screen.uLensRadius.value = (width < 700 ? 74 : 124) * dpr;
    if (changed) buildAtlas();
    onResize?.({ cells: cols * rows });
  }

  // --- State ---------------------------------------------------------------
  const presence = new Map();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const lens = { x: -9999, y: -9999, strength: 0, target: 0 };
  let stages = [];
  let time = 0;
  let lastNow = 0;
  let paused = false;
  let reduced = reducedMotion;
  let busyUntil = 0;
  let raf = 0;
  let disposed = false;

  function setViewport(renderTarget, stage, unitX, unitY, height) {
    const x = Math.round(stage.x * unitX);
    const w = Math.max(1, Math.round(stage.w * unitX));
    const h = Math.max(1, Math.round(stage.h * unitY));
    const y = Math.round(height - (stage.y + stage.h) * unitY);
    renderTarget.viewport.set(x, y, w, h);
    const left = Math.max(0, x);
    const bottom = Math.max(0, y);
    const right = Math.min(renderTarget.width, x + w);
    const top = Math.min(renderTarget.height, y + h);
    renderTarget.scissor.set(left, bottom, Math.max(0, right - left), Math.max(0, top - bottom));
    renderTarget.scissorTest = true;
  }

  function resetViewport(renderTarget) {
    renderTarget.viewport.set(0, 0, renderTarget.width, renderTarget.height);
    renderTarget.scissor.set(0, 0, renderTarget.width, renderTarget.height);
    renderTarget.scissorTest = false;
  }

  function step(now) {
    const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
    lastNow = now;
    const moving = !paused && !reduced;
    if (moving) time += dt;
    onFrame?.(now, time);

    const ease = 1 - Math.exp(-dt * 5);
    pointer.x = lerp(pointer.x, pointer.tx, ease);
    pointer.y = lerp(pointer.y, pointer.ty, ease);
    lens.strength = reduced ? lens.target : lerp(lens.strength, lens.target, 1 - Math.exp(-dt * 9));

    let gathering = false;
    stages.forEach((stage) => {
      const wanted = stage.seen ? 1 : 0;
      let value = presence.get(stage.id) ?? 0;
      if (reduced) value = 1;
      else if (value !== wanted) {
        // Gathering takes its time; leaving is quicker.
        value = wanted ? Math.min(1, value + dt / 1.5) : Math.max(0, value - dt / 0.6);
        gathering = true;
      }
      presence.set(stage.id, value);
    });
    return gathering || Math.abs(lens.strength - lens.target) > 0.01;
  }

  function render() {
    // The target keeps the last stage's scissor, so it is reset before binding:
    // the clear has to reach all of it.
    resetViewport(sceneTarget);
    renderer.setRenderTarget(sceneTarget);
    renderer.clear();

    const unitX = SUB_X / layout.cssW;
    const unitY = SUB_Y / layout.cssH;
    let photographed = false;
    stages.forEach((stage) => {
      const value = presence.get(stage.id) ?? 0;
      const figure = figures.get(stage.figure);
      if (!figure || value <= 0) return;
      const eased = value * value * (3 - 2 * value);

      figure.update({
        time,
        width: stage.w,
        height: stage.h,
        ground: stage.tone,
        pointerX: reduced ? 0 : pointer.x,
        pointerY: reduced ? 0 : pointer.y,
        presence: eased,
      });
      setViewport(sceneTarget, stage, unitX, unitY, sceneTarget.height);
      renderer.setRenderTarget(sceneTarget);
      veilMaterial.uniforms.uPresence.value = eased;
      renderer.render(veilScene, quadCamera);
      renderer.render(figure.scene, figure.camera);

      if (figure.photo && lens.strength > 0.01 && !photographed) {
        photographed = true;
        resetViewport(photoTarget);
        renderer.setRenderTarget(photoTarget);
        renderer.clear();
        setViewport(photoTarget, stage, layout.dpr, layout.dpr, photoTarget.height);
        renderer.setRenderTarget(photoTarget);
        figure.photo(true);
        renderer.render(figure.scene, figure.camera);
        figure.photo(false);
      }
    });

    renderer.setRenderTarget(cellsTarget);
    cellsMaterial.uniforms.uTime.value = time;
    renderer.render(cellsScene, quadCamera);

    renderer.setRenderTarget(null);
    renderer.clear();
    screenMaterial.uniforms.uLens.value.set(
      lens.x * layout.dpr,
      lens.y * layout.dpr,
      photographed ? lens.strength : 0
    );
    renderer.render(screenScene, quadCamera);
  }

  function loop(now) {
    raf = 0;
    if (disposed) return;
    const busy = step(now);
    render();
    const visible = stages.length > 0;
    if (busy || now < busyUntil || (visible && !paused && !reduced)) schedule();
    else lastNow = 0;
  }

  function schedule() {
    if (!raf && !disposed) raf = requestAnimationFrame(loop);
  }

  resize();
  schedule();

  return {
    // Stages on screen this frame: { id, figure, seen, tone, x, y, w, h }.
    setStages(next) {
      stages = next;
    },
    // The coloured grounds on screen, in CSS pixels, back to front.
    setGrounds(next) {
      const { uGroundRect, uGrounds } = groundUniforms;
      const screen = screenMaterial.uniforms;
      uGrounds.value = Math.min(next.length, MAX_GROUNDS);
      next.slice(0, MAX_GROUNDS).forEach((ground, index) => {
        uGroundRect.value[index].set(
          ground.x / layout.cssW,
          ground.y / layout.cssH,
          (ground.x + ground.w) / layout.cssW,
          (ground.y + ground.h) / layout.cssH
        );
        cellsMaterial.uniforms.uGroundTone.value[index] = ground.tone;
        screen.uDark.value[index].set(...ground.dark);
        screen.uLight.value[index].set(...ground.light);
        screen.uMid.value[index].set(...ground.mid);
        screen.uSignal.value[index].set(...ground.signal);
      });
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
      schedule();
    },
    setLens(x, y, active) {
      if (active) {
        lens.x = x;
        lens.y = y;
      }
      lens.target = active ? 1 : 0;
      schedule();
    },
    setPaused(value) {
      paused = value;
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
      busyUntil = performance.now() + 160;
      schedule();
    },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      figures.dispose();
      [veilMaterial, cellsMaterial, screenMaterial, quadGeometry].forEach((item) => item.dispose());
      [sceneTarget, cellsTarget, photoTarget, atlas, shapes].forEach((item) => item?.dispose());
      renderer.dispose();
    },
  };
}
