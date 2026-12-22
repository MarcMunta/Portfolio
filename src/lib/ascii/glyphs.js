// One glyph vocabulary for the whole identity: the WebGL field, the screenshots
// that develop from text and the captions that decode all draw from it.
// PRINTABLE is what the field prints with: every visible ASCII character. For
// each cell it picks the one whose shape is closest to what is behind it.
// RAMP is a short ramp, lightest to densest, for the 2D canvases.
export const PRINTABLE = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join('');
export const RAMP = ' ·:-=+*#%@';
export const SCRAMBLE = '·:-=+*#%@01';
