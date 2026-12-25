import { OrthographicCamera, Scene } from 'three';

import { applyPaint, backdrop, clamp, createPaint, disposeOf, mix, smooth, texture } from './common';

// Marc's portrait, always flat and in its own colours: nothing here bends or
// displaces it. The only movement is the camera's, which goes in through the
// pupil when the page opens and comes back out of it when it ends.

// The pupil on the right of the picture, from the middle of the photograph.
const EYE = [0.1115, 0.0886];
// Where his hair ends and his chin starts, on the same scale.
const CROWN = 0.43;
const CHIN = -0.2;
const DEEPEST = Math.log(19);

const FRAGMENT = /* glsl */ `
  uniform sampler2D uSheet;
  uniform vec2 uCentre;
  uniform vec2 uPivot;
  uniform float uSize;
  uniform vec2 uLight;
  uniform float uDepth;
  uniform float uGather;
  uniform vec3 uFade;
  vec3 panel(vec2 uv, vec2 corner) {
    return texture2D(uSheet, corner + clamp(uv, 0.003, 0.997) * 0.5).rgb;
  }
  void main() {
    vec2 q = vAt * vec2(uAspect, 1.0) * 0.5;
    vec2 local = uPivot + (q - uCentre) / uSize;
    vec2 uv = local + 0.5;

    // Behind him, columns of type fall slowly.
    float column = floor(q.x * 150.0);
    float fall = noise(vec2(column * 3.7, q.y * 5.0 + uTime * (0.1 + 0.22 * hash(vec2(column, 3.0)))));
    float veil = cloud(q * 2.2 + vec2(uTime * 0.03, 0.0));
    float rain = smoothstep(0.62, 0.96, fall) * smoothstep(0.3, 0.75, veil);
    float halo = exp(-dot(local - vec2(0.0, 0.12), local - vec2(0.0, 0.12)) * 5.0);
    vec3 colour = mix(uGround, ramp(uPrint > 0.5 ? 0.3 : 0.75), rain * (0.16 + 0.24 * halo) * (1.0 - uDepth));

    bool inside = uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0;
    float mask = inside ? panel(uv, vec2(0.0, 0.0)).r : 0.0;
    // The photograph was cut at the shoulders: there, and where the text
    // starts, the figure fades into the ground little by little, never in pieces.
    mask *= smoothstep(0.0, 1.0, min(min(uv.x, 1.0 - uv.x) * 7.0, uv.y * 9.0 + uFade.z));
    mask *= mix(1.0, smoothstep(uFade.y, uFade.x, q.y), uFade.z);
    if (mask > 0.02) {
      vec3 photo = panel(uv, vec2(0.0, 0.5));
      float tone = panel(uv, vec2(0.5, 0.5)).r;
      float relief = panel(uv, vec2(0.5, 0.0)).r;
      float level = dot(photo, vec3(0.299, 0.587, 0.114));
      vec2 e = vec2(0.02, 0.0);
      vec2 slope = vec2(panel(uv - e.xy, vec2(0.5, 0.0)).r - panel(uv + e.xy, vec2(0.5, 0.0)).r,
                        panel(uv - e.yx, vec2(0.5, 0.0)).r - panel(uv + e.yx, vec2(0.5, 0.0)).r);
      float light = dot(slope, uLight);
      vec3 skin = photo;
      if (uPrint < 0.5) {
        // His hair and shirt are black on black: the strands are lifted and a
        // light from the side draws the edge of the figure.
        skin += max(0.0, tone * 0.52 - level) * vec3(1.0, 0.84, 0.7);
        skin *= 1.02 + light * 0.9;
        float rim = smoothstep(0.62, 0.05, relief) * max(0.0, light) * 2.6;
        skin += rim * vec3(0.34, 0.31, 0.29) * (1.0 - smoothstep(0.2, 0.5, level));
        // And no part of the figure is as dark as the room, or it would read as
        // a hole. The eyes are the exception: they need their black.
        float features = smoothstep(1.25, 0.8, length((local - vec2(0.035, 0.01)) / vec2(0.135, 0.17)));
        vec3 least = uGround + vec3(0.112, 0.1, 0.098) * (0.75 + 0.6 * relief + 0.5 * light) * (1.0 - 0.9 * features);
        skin = max(skin, least);
      } else {
        // Characters lay more ink than the tone asks for; the paper gives it back.
        skin = pow(skin, vec3(0.84)) * (1.0 + light * 0.4);
      }
      colour = mix(colour, clamp(skin, 0.0, 1.0), mask);
    }
    // Deep inside the eye the light goes down.
    colour = mix(colour, uGround, uDepth);
    colour = mix(uGround, colour, uGather);
    gl_FragColor = vec4(colour, 0.0);
  }
`;

export function createFace({ sheets, out = false }) {
  const paint = createPaint();
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uSheet: { value: texture(sheets.marc) },
    uCentre: { value: [0, 0] },
    uPivot: { value: [0, 0] },
    uSize: { value: 1 },
    uLight: { value: [0, 0] },
    uDepth: { value: 0 },
    uGather: { value: 1 },
    // From where to where the figure fades, and how much: only above a column of text.
    uFade: { value: [0, -1, 0] },
  };
  const plate = backdrop(paint, FRAGMENT, uniforms);
  scene.add(plate);
  let map = null;
  let near = 0;

  return {
    scene,
    camera,
    wash: 0.8,
    whole: true,
    shimmer: 0.1,
    glow: 0,
    coarse: () => near ** 2.4 * 3.4,
    photoMap: () => (near < 0.05 ? map : null),
    update({ p, enter, look, time, width, height, px, py, still, intro = 1, room = 0.5, floor = 1, gone = 0 }) {
      applyPaint(paint, look, time);
      const aspect = width / height;
      const tall = aspect < 0.85;
      // Where the whole portrait sits: heights are in screens.
      // On a phone the text is underneath, so the face takes the room that is
      // left above it and nothing ever covers it. When that is too little, the
      // text pushes it up instead of making it tiny.
      const ceiling = 66 / height;
      const share = Math.max(room, 0.43);
      const size = tall ? Math.min(aspect * 1.9, Math.max(0.36, (share - ceiling) / (CROWN - CHIN))) : Math.min(1.1, aspect * 0.72);
      const centre = tall
        ? [0, 0.5 - ceiling - size * CROWN + share - room]
        : [aspect * (out ? 0.275 : 0.13), 0.5 - size * 0.535 - (out ? 0.02 : 0)];

      const travel = out ? 1 - smooth(0.05, 0.72, still ? 1 : enter * 0.45 + p * 0.55) : smooth(0.06, 1, still ? 0 : p);
      near = travel;
      const zoom = Math.exp(DEEPEST * travel ** 1.25);
      const eye = [centre[0] + EYE[0] * size, centre[1] + EYE[1] * size];
      const glide = smooth(0, 0.55, travel);
      const pivot = [mix(eye[0], 0, glide), mix(eye[1], 0, glide)];

      plate.material.uniforms.uAspect.value = aspect;
      uniforms.uPivot.value = EYE;
      uniforms.uCentre.value = pivot;
      uniforms.uSize.value = size * zoom;
      uniforms.uLight.value = [0.75 + px * 1.1 + (still ? 0 : Math.sin(time * 0.5) * 0.35), 0.35 - py * 0.6];
      uniforms.uDepth.value = smooth(0.8, 1, travel) * 0.35;
      uniforms.uGather.value = clamp(intro);
      const lift = share - room;
      uniforms.uFade.value = tall ? [0.5 - room + lift - 0.02, 0.5 - floor + lift, 1 - gone] : [0, -1, 0];

      // Screen pixels to photograph, for the lens.
      const scale = 1 / (height * size * zoom);
      map = [
        0.5 + EYE[0] - (width / 2 + pivot[0] * height) * scale,
        0.5 + EYE[1] + (height / 2 - pivot[1] * height) * scale,
        scale,
        -scale,
      ];
    },
    dispose() {
      disposeOf(scene);
      uniforms.uSheet.value.dispose();
    },
  };
}
