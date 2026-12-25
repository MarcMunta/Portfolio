import { CanvasTexture, DataTexture, FloatType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RGBAFormat } from 'three';

// Every visible ASCII character. For each cell the film picks the one whose
// shape is closest to what lies behind it.
export const GLYPHS = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index));

function draw(width, height, fontFamily, weight) {
  const surface = document.createElement('canvas');
  surface.width = GLYPHS.length * width;
  surface.height = height;
  const pen = surface.getContext('2d', { willReadFrequently: true });
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, surface.width, height);
  pen.fillStyle = '#fff';
  const size = width / 0.57;
  pen.font = `${weight} ${size}px ${fontFamily}`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  GLYPHS.forEach((glyph, index) => {
    pen.save();
    pen.beginPath();
    pen.rect(index * width, 0, width, height);
    pen.clip();
    pen.fillText(glyph, index * width + width / 2, height / 2 + size * 0.03);
    pen.restore();
  });
  return { surface, pen };
}

// How much ink each character lays in the six regions of its cell (two across,
// three down), scaled by the fullest character in each region.
function measure({ surface, pen }, width, height) {
  const pixels = pen.getImageData(0, 0, surface.width, height).data;
  const shapes = GLYPHS.map((_, index) => {
    const sums = new Array(6).fill(0);
    const areas = new Array(6).fill(0);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const region = Math.min(2, Math.floor((y * 3) / height)) * 2 + Math.min(1, Math.floor((x * 2) / width));
        sums[region] += pixels[(y * surface.width + index * width + x) * 4] / 255;
        areas[region] += 1;
      }
    }
    return sums.map((sum, region) => sum / areas[region]);
  });
  const fullest = [0, 1, 2, 3, 4, 5].map((region) => Math.max(...shapes.map((shape) => shape[region]), 0.01));
  const table = new Float32Array(GLYPHS.length * 2 * 4);
  shapes.forEach((shape, index) => {
    shape.forEach((value, region) => {
      table[((region < 3 ? 0 : 1) * GLYPHS.length + index) * 4 + (region % 3)] = value / fullest[region];
    });
  });
  const texture = new DataTexture(table, GLYPHS.length, 2, RGBAFormat, FloatType);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.needsUpdate = true;
  return texture;
}

// Two atlases: one cut to the exact size of a cell, for the fine print, and a
// large one for the characters that swell when the scene changes.
export function buildAtlas(width, height, fontFamily) {
  const fine = draw(width, height, fontFamily, 700);
  const small = new CanvasTexture(fine.surface);
  small.minFilter = NearestFilter;
  small.magFilter = NearestFilter;
  small.generateMipmaps = false;

  const large = new CanvasTexture(draw(80, Math.round((80 * height) / width), fontFamily, 600).surface);
  large.minFilter = LinearMipmapLinearFilter;
  large.magFilter = LinearFilter;
  return { small, large, shapes: measure(fine, width, height) };
}
