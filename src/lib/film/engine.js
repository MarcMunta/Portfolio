import {
  ColorManagement,
  GLSL3,
  LinearFilter,
  Mesh,
  NearestFilter,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  RawShaderMaterial,
  RGBAFormat,
  Scene,
  Texture,
  UnsignedByteType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

import { buildAtlas } from './glyphs';
import { CELLS, MAX_QUIET, QUAD, SCREEN, SUB_X, SUB_Y } from './shaders';

// The page is one continuous shot printed in characters. Every frame:
//  1. the scenes on screen (one, or two while they change) are rendered small;
//  2. each cell of the grid picks the character closest to what is behind it;
//  3. the characters are stamped at full resolution.
// The driver (components/film/Film.jsx) decides what is on screen and how far
// each scene has got; this file only knows how to print it.

const RATIO = 5 / 3;

// Colours go through untouched: what the stylesheet says is what gets printed.
ColorManagement.enabled = false;

const target = (width, height, { count = 1, filter = NearestFilter, depth = false } = {}) =>
  new WebGLRenderTarget(width, height, {
    count,
    minFilter: filter,
    magFilter: filter,
    format: RGBAFormat,
    type: UnsignedByteType,
    depthBuffer: depth,
    stencilBuffer: false,
    generateMipmaps: false,
  });

export function createFilm({ canvas, fontFamily, photo, cell }) {
  const renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  renderer.autoClear = false;

  const quadCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new PlaneGeometry(2, 2);
  const pass = (fragmentShader, uniforms) => {
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: QUAD,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      blending: NoBlending,
    });
    const mesh = new Mesh(quad, material);
    mesh.frustumCulled = false;
    const scene = new Scene();
    scene.add(mesh);
    return { scene, material, uniforms };
  };

  const picture = new Texture(photo || undefined);
  picture.minFilter = LinearFilter;
  picture.magFilter = LinearFilter;
  picture.generateMipmaps = false;
  if (photo) picture.needsUpdate = true;

  const shared = {
    uGrid: { value: new Vector2(1, 1) },
    uGroundUpper: { value: new Vector3() },
    uGroundLower: { value: new Vector3() },
  };
  const cells = pass(CELLS, {
    ...shared,
    uUpper: { value: null },
    uLower: { value: null },
    uShapes: { value: null },
    uTime: { value: 0 },
    uEdge: { value: 1e5 },
    uTear: { value: 10 },
    uReach: { value: 12 },
    uSwell: { value: 0 },
    uCoarse: { value: new Vector2() },
    uShimmer: { value: new Vector2() },
    uCrest: { value: new Vector3() },
    uLoose: { value: 0.16 },
    uWhole: { value: new Vector2() },
    uQuiets: { value: 0 },
    uQuiet: { value: Array.from({ length: MAX_QUIET }, () => new Vector4()) },
    uKeep: { value: new Array(MAX_QUIET).fill(0) },
  });
  const screen = pass(SCREEN, {
    ...shared,
    uGlyph: { value: null },
    uInk: { value: null },
    uSmall: { value: null },
    uLarge: { value: null },
    uPhoto: { value: picture },
    uCell: { value: new Vector2(6, 11) },
    uView: { value: new Vector2(1, 1) },
    uWash: { value: new Vector2() },
    uGlow: { value: new Vector2() },
    uLens: { value: new Vector3() },
    uPhotoMap: { value: new Vector4(0, 0, 1, 1) },
  });

  let pictures = [];
  let print = null;
  let atlas = null;
  let sharpness = 2;
  let disposed = false;
  const layout = { width: 1, height: 1, dpr: 1, cellW: 0, cellH: 0, cols: 1, rows: 1 };

  function resize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, sharpness);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const buffer = renderer.getDrawingBufferSize(new Vector2());
    // `cell` fixes the width of a character; the page lets its own width decide.
    const css = cell || (width < 700 ? 4.5 : Math.min(8, Math.max(5, width / 252)));
    const cellW = Math.max(5, Math.round(css * dpr));
    const cellH = Math.round(cellW * RATIO);
    const cols = Math.ceil(buffer.x / cellW);
    const rows = Math.ceil(buffer.y / cellH);
    const recut = cellW !== layout.cellW;
    Object.assign(layout, { width, height, dpr, cellW, cellH, cols, rows });

    pictures.forEach((item) => item.dispose());
    pictures = [0, 1].map(() => target(cols * SUB_X, rows * SUB_Y, { depth: true }));
    print?.dispose();
    print = target(cols, rows, { count: 2 });
    print.textures[1].minFilter = LinearFilter;
    print.textures[1].magFilter = LinearFilter;

    shared.uGrid.value.set(cols, rows);
    screen.uniforms.uGlyph.value = print.textures[0];
    screen.uniforms.uInk.value = print.textures[1];
    screen.uniforms.uCell.value.set(cellW, cellH);
    screen.uniforms.uView.value.set(buffer.x, buffer.y);
    cells.uniforms.uTear.value = Math.min(rows * 0.15, 15);
    cells.uniforms.uReach.value = Math.min(rows * 0.2, 19);
    if (recut) {
      if (atlas) Object.values(atlas).forEach((texture) => texture.dispose());
      atlas = buildAtlas(cellW, cellH, fontFamily);
      atlas.large.anisotropy = 4;
      cells.uniforms.uShapes.value = atlas.shapes;
      screen.uniforms.uSmall.value = atlas.small;
      screen.uniforms.uLarge.value = atlas.large;
    }
  }
  resize();

  // `shots` holds one or two { scene, look } from top to bottom. `edge` is where
  // the lower one starts, in CSS pixels.
  function render({ shots, edge, time, swell, quiets, lens, photoMap }) {
    const [upper, lower = upper] = shots;
    const toRow = layout.dpr / layout.cellH;
    const toCol = layout.dpr / layout.cellW;

    shots.forEach(({ scene, look }, index) => {
      renderer.setRenderTarget(pictures[index]);
      renderer.setClearColor(look.ground, 0);
      renderer.clear();
      renderer.render(scene.scene, scene.camera);
    });

    const { uniforms } = cells;
    uniforms.uUpper.value = pictures[0].texture;
    uniforms.uLower.value = pictures[shots.length - 1].texture;
    uniforms.uTime.value = time;
    uniforms.uEdge.value = shots.length > 1 ? edge * toRow : 1e5;
    uniforms.uSwell.value = shots.length > 1 ? swell : 0;
    uniforms.uCoarse.value.set(upper.look.coarse, lower.look.coarse);
    uniforms.uWhole.value.set(upper.scene.whole ? 1 : 0, lower.scene.whole ? 1 : 0);
    uniforms.uShimmer.value.set(upper.look.shimmer, lower.look.shimmer);
    shared.uGroundUpper.value.copy(upper.look.groundRgb);
    shared.uGroundLower.value.copy(lower.look.groundRgb);
    uniforms.uCrest.value.copy(lower.look.accentRgb);
    uniforms.uQuiets.value = Math.min(quiets.length, MAX_QUIET);
    quiets.slice(0, MAX_QUIET).forEach((zone, index) => {
      uniforms.uQuiet.value[index].set(zone.x * toCol, zone.y * toRow, (zone.x + zone.w) * toCol, (zone.y + zone.h) * toRow);
      uniforms.uKeep.value[index] = zone.keep;
    });
    renderer.setRenderTarget(print);
    renderer.render(cells.scene, quadCamera);

    screen.uniforms.uWash.value.set(upper.look.wash, lower.look.wash);
    screen.uniforms.uGlow.value.set(upper.look.glow, lower.look.glow);
    if (lens && photoMap) {
      screen.uniforms.uLens.value.set(lens.x * layout.dpr, lens.y * layout.dpr, lens.r * layout.dpr);
      screen.uniforms.uPhotoMap.value.set(photoMap[0], photoMap[1], photoMap[2] / layout.dpr, photoMap[3] / layout.dpr);
    } else screen.uniforms.uLens.value.set(0, 0, 0);
    renderer.setRenderTarget(null);
    renderer.render(screen.scene, quadCamera);
  }

  return {
    layout,
    renderer,
    resize,
    setSharpness(value) {
      sharpness = value;
      resize();
    },
    render,
    // Compiles a scene and draws it once before it is needed. Compiling is not
    // enough: many graphics drivers finish the work at the first draw, which
    // would stall the page in the middle of a scroll.
    async prepare({ scene, camera }) {
      renderer.setRenderTarget(pictures[0]);
      const compiled = renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      await compiled;
      if (disposed) return;
      const before = [];
      scene.traverse((item) => {
        before.push([item, item.visible, item.frustumCulled]);
        item.visible = true;
        item.frustumCulled = false;
      });
      renderer.setRenderTarget(pictures[0]);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      before.forEach(([item, visible, frustumCulled]) => Object.assign(item, { visible, frustumCulled }));
    },
    dispose() {
      disposed = true;
      [cells, screen].forEach((item) => item.material.dispose());
      quad.dispose();
      picture.dispose();
      pictures.forEach((item) => item.dispose());
      print?.dispose();
      if (atlas) Object.values(atlas).forEach((texture) => texture.dispose());
      renderer.dispose();
    },
  };
}
