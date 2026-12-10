// One glyph vocabulary for the whole identity: the WebGL field, the
// screenshots that develop from text and the headings that decode all draw
// from it. RAMP is the short ramp, lightest to densest, for the 2D canvases.
// TONES is the field's ramp, in order; the field measures how much ink each
// glyph really lays down in the site's mono face, so a tone lands on the glyph
// whose density is closest to it.
// LINES are drawn where the points run in one direction (a route, an edge, a
// seam). Digits are what the lens shows when it reads a figure as data.
export const RAMP = ' ·:-=+*#%@';
export const TONES = ' .:-=+*#%@';
export const LINES = '-/|\\';
export const DIGITS = '0123456789';
export const SCRAMBLE = '·:-=+*#%@01';
