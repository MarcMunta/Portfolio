import { GLYPHS } from './glyphs';

// A cell of the finest print samples 4 x 6 pixels of its scene.
export const SUB_X = 4;
export const SUB_Y = 6;
export const MAX_QUIET = 14;
const COUNT = GLYPHS.length;

export const QUAD = /* glsl */ `
  in vec3 position;
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const NOISE = /* glsl */ `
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
`;

// Turns the pictures of the scenes into characters.
//
// Two scenes can share the screen while one takes over from the other. The
// line between them travels with the page, torn by noise, and the characters
// next to it swell: cells join in blocks of 2, 4, 8 and 16 that print a single
// character each. Seen from afar it is a wave of type that carries the change.
export const CELLS = /* glsl */ `
  precision highp float;
  precision highp int;
  layout(location = 0) out vec4 outGlyph;
  layout(location = 1) out vec4 outInk;
  uniform sampler2D uUpper;
  uniform sampler2D uLower;
  uniform sampler2D uShapes;
  uniform vec2 uGrid;
  uniform float uTime;
  uniform float uEdge;
  uniform float uTear;
  uniform float uReach;
  uniform float uSwell;
  uniform vec2 uCoarse;
  uniform vec2 uShimmer;
  uniform vec3 uGroundUpper;
  uniform vec3 uGroundLower;
  uniform vec3 uCrest;
  uniform float uLoose;
  uniform vec2 uWhole;
  uniform int uQuiets;
  uniform vec4 uQuiet[${MAX_QUIET}];
  uniform float uKeep[${MAX_QUIET}];
  ${NOISE}

  float side(vec2 cell) {
    float torn = cloud(cell * vec2(0.026, 0.05) + vec2(3.0, uTime * 0.07)) - 0.5;
    return cell.y - uEdge + torn * uTear * 2.0;
  }

  float level(vec2 cell) {
    float from = side(cell);
    float near = 1.0 - smoothstep(0.0, uReach, abs(from));
    float coarse = from > 0.0 ? uCoarse.y : uCoarse.x;
    float grain = cloud(cell * vec2(0.05, 0.09) + 11.0) - 0.5;
    return max(near * uSwell, coarse + grain * min(coarse, 1.4) * 1.6);
  }

  // Text asks for quiet: characters step aside around it.
  float quiet(vec2 cell) {
    float open = 1.0;
    float ragged = (hash(cell + 2.0) - 0.5) * 6.0 * (1.0 - max(uWhole.x, uWhole.y));
    for (int i = 0; i < ${MAX_QUIET}; i++) {
      if (i >= uQuiets) break;
      vec2 away = max(uQuiet[i].xy - cell, cell - uQuiet[i].zw);
      float gap = max(away.x * 0.55, away.y);
      open = min(open, mix(uKeep[i], 1.0, smoothstep(-0.5, 4.5, gap + ragged * 0.5)));
    }
    return open;
  }

  // How far a colour is from the ground, as a share of how far it could go.
  float distanceFrom(vec3 away, vec3 ground) {
    vec3 room = mix(ground, 1.0 - ground, step(vec3(0.0), away));
    vec3 share = abs(away) / max(room, vec3(0.12));
    return clamp(max(share.r, max(share.g, share.b)), 0.0, 1.0);
  }

  void main() {
    vec2 cell = vec2(floor(gl_FragCoord.x), uGrid.y - 1.0 - floor(gl_FragCoord.y));

    float size = 1.0;
    float step2 = 0.0;
    vec2 origin = cell;
    for (int l = 4; l >= 1; l--) {
      float s = exp2(float(l));
      vec2 block = floor(cell / s) * s;
      if (level(block + s * 0.5) >= float(l)) {
        size = s;
        step2 = float(l);
        origin = block;
        break;
      }
    }

    vec2 centre = origin + size * 0.5;
    float from = side(centre);
    bool lower = from > 0.0;
    vec3 ground = lower ? uGroundLower : uGroundUpper;
    float shimmer = lower ? uShimmer.y : uShimmer.x;

    vec3 region[6];
    vec3 colour = vec3(0.0);
    float glow = 0.0;
    for (int i = 0; i < 6; i++) region[i] = vec3(0.0);
    ivec2 limit = ivec2(uGrid) * ivec2(${SUB_X}, ${SUB_Y});
    for (int y = 0; y < ${SUB_Y}; y++) {
      for (int x = 0; x < ${SUB_X}; x++) {
        vec2 at = (origin + (vec2(x, y) + 0.5) / vec2(${SUB_X}.0, ${SUB_Y}.0) * size) * vec2(${SUB_X}.0, ${SUB_Y}.0);
        ivec2 texel = clamp(ivec2(int(at.x), limit.y - 1 - int(at.y)), ivec2(0), limit - 1);
        vec4 s = lower ? texelFetch(uLower, texel, 0) : texelFetch(uUpper, texel, 0);
        region[(y / 2) * 2 + x / 2] += s.rgb * 0.25;
        colour += s.rgb / 24.0;
        glow += s.a / 24.0;
      }
    }

    float beat = floor(uTime * 7.0 + hash(centre) * 7.0);
    float ink[6];
    float peak = 0.0;
    for (int i = 0; i < 6; i++) {
      float d = distanceFrom(region[i] - ground, ground);
      ink[i] = pow(d, 0.62);
      ink[i] *= 1.0 + (hash(centre + float(i) * 3.1 + beat * 1.7) - 0.5) * shimmer;
      peak = max(peak, ink[i]);
    }
    vec3 away = colour - ground;
    float strength = pow(distanceFrom(away, ground), 0.62);

    float open = quiet(centre);
    // Characters leave one by one, except from a figure that has to stay whole.
    bool whole = (lower ? uWhole.y : uWhole.x) > 0.5;
    if (!whole && hash(centre + 9.0) > open + 0.02) open = 0.0;
    strength *= open;

    // The crest of the wave, where one scene breaks into the next.
    float crest = uSwell > 0.0 ? 1.0 - smoothstep(0.0, uReach * 0.62, abs(from)) : 0.0;
    float drawn = hash(centre * 1.7 + floor(uTime * 3.0 + hash(centre) * 5.0));
    bool struck = crest > 0.02 && drawn < crest * 0.9;

    if (peak < 0.05 && !struck) {
      outGlyph = vec4(0.0, 0.0, step2 / 8.0, lower ? 1.0 : 0.0);
      outInk = vec4(ground, 0.0);
      return;
    }

    // Differences inside a cell are exaggerated, so an edge picks a character
    // that leans on one side instead of an even grey one.
    vec3 a = vec3(ink[0], ink[1], ink[2]);
    vec3 b = vec3(ink[3], ink[4], ink[5]);
    a = pow(a / max(peak, 0.01), vec3(1.5)) * peak;
    b = pow(b / max(peak, 0.01), vec3(1.5)) * peak;
    int best = 0;
    float nearest = 1e9;
    for (int k = 0; k < ${COUNT}; k++) {
      vec3 da = a - texelFetch(uShapes, ivec2(k, 0), 0).xyz;
      vec3 db = b - texelFetch(uShapes, ivec2(k, 1), 0).xyz;
      // Near ties are drawn by lot, or flat areas would repeat one letter.
      float d = dot(da, da) + dot(db, db) + hash(centre + float(k) * 1.37) * uLoose * peak;
      if (d < nearest) {
        nearest = d;
        best = k;
      }
    }

    vec3 tint = clamp(ground + away / max(pow(distanceFrom(away, ground), 0.62), 0.04), 0.0, 1.0);
    if (struck) {
      best = 1 + int(hash(centre + beat) * ${COUNT - 1}.0);
      float pull = 0.35 + 0.65 * hash(centre + 4.0);
      tint = mix(tint, uCrest, max(pull, 1.0 - strength * 2.0));
      strength = max(strength, crest * pull * (0.12 + 0.88 * open));
      glow = 0.0;
    }
    outGlyph = vec4(float(best) / 255.0, strength, step2 / 8.0, lower ? 1.0 : 0.0);
    outInk = vec4(tint, clamp(glow * open, 0.0, 1.0));
  }
`;

// Stamps the characters, with a wash of their own ink underneath so that masses
// have weight, and lets the lights of the scene bleed a little on dark grounds.
export const SCREEN = /* glsl */ `
  precision highp float;
  precision highp int;
  out vec4 outColour;
  uniform sampler2D uGlyph;
  uniform sampler2D uInk;
  uniform sampler2D uSmall;
  uniform sampler2D uLarge;
  uniform sampler2D uPhoto;
  uniform vec2 uGrid;
  uniform vec2 uCell;
  uniform vec2 uView;
  uniform vec2 uWash;
  uniform vec2 uGlow;
  uniform vec3 uGroundUpper;
  uniform vec3 uGroundLower;
  uniform vec3 uLens;
  uniform vec4 uPhotoMap;

  vec3 light(vec2 at) {
    vec4 s = texture(uInk, vec2(at.x / uGrid.x, 1.0 - at.y / uGrid.y));
    return s.rgb * s.a;
  }

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uView.y - gl_FragCoord.y);
    vec2 at = p / uCell;
    vec2 cell = floor(at);
    vec4 mark = texelFetch(uGlyph, ivec2(int(cell.x), int(uGrid.y) - 1 - int(cell.y)), 0);
    vec3 ink = texelFetch(uInk, ivec2(int(cell.x), int(uGrid.y) - 1 - int(cell.y)), 0).rgb;
    float size = exp2(floor(mark.b * 8.0 + 0.5));
    vec2 inner = (at - floor(cell / size) * size) / size;
    bool lower = mark.a > 0.5;
    vec3 ground = lower ? uGroundLower : uGroundUpper;

    float stamp = 0.0;
    if (mark.g > 0.0) {
      float glyph = floor(mark.r * 255.0 + 0.5);
      if (size < 1.5) {
        stamp = texture(uSmall, vec2((glyph + inner.x) / ${COUNT}.0, 1.0 - inner.y)).r;
      } else {
        float shrink = log2(80.0 / (uCell.x * size));
        vec2 inside = vec2(clamp(inner.x, 0.02, 0.98), inner.y);
        stamp = textureLod(uLarge, vec2((glyph + inside.x) / ${COUNT}.0, 1.0 - inside.y), max(shrink, 0.0)).r;
        stamp = smoothstep(0.12, 0.72, stamp);
      }
    }
    float wash = (lower ? uWash.y : uWash.x) * mark.g * (size < 1.5 ? 1.0 : 0.5);
    float cover = clamp(wash + (1.0 - wash) * stamp * (0.35 + 0.75 * mark.g), 0.0, 1.0) * step(0.001, mark.g);
    vec3 colour = mix(ground, ink, cover);

    float glow = lower ? uGlow.y : uGlow.x;
    if (glow > 0.0) {
      vec3 bleed = vec3(0.0);
      for (int i = 0; i < 8; i++) {
        float turn = float(i) * 0.785398;
        vec2 way = vec2(cos(turn), sin(turn) * 0.5625);
        bleed += light(at + way * 1.8) * 0.09 + light(at + way * 4.6) * 0.045;
      }
      colour += bleed * glow * (1.0 - colour) * (1.0 - cover * 0.6);
    }

    // The lens shows the photograph the portrait is printed from.
    if (uLens.z > 0.5) {
      float d = distance((cell + 0.5) * uCell, uLens.xy);
      if (d < uLens.z) {
        vec2 uv = uPhotoMap.xy + p * uPhotoMap.zw;
        vec4 photo = vec4(texture(uPhoto, vec2(uv.x * 0.5, 0.5 + clamp(uv.y, 0.0, 1.0) * 0.5)).rgb,
                          texture(uPhoto, vec2(uv.x * 0.5, clamp(uv.y, 0.0, 1.0) * 0.5)).r);
        float inside = step(0.01, uv.x) * step(uv.x, 0.99) * step(0.01, uv.y) * step(uv.y, 0.99);
        float rim = 1.0 - smoothstep(uLens.z - uCell.y * 3.0, uLens.z - uCell.y, d);
        colour = mix(colour, photo.rgb, photo.a * rim * inside);
      }
    }
    outColour = vec4(colour, 1.0);
  }
`;
