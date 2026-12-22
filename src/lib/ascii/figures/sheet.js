import { LinearFilter, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Texture } from 'three';

// A photograph printed in two inks. Its sheet (scripts/gen_sheets.py) holds the
// photo, its tones, the subject's mask and a soft relief; the relief lets the
// figure turn a few degrees and catch a light that follows the pointer.

const PANEL = /* glsl */ `
  uniform sampler2D uSheet;
  vec3 panel(vec2 uv, vec2 corner) {
    return texture2D(uSheet, corner + clamp(uv, 0.004, 0.996) * 0.5).rgb;
  }
`;

const VERTEX = /* glsl */ `
  uniform float uRelief;
  varying vec2 vUv;
  ${PANEL}
  void main() {
    vUv = uv;
    float depth = panel(uv, vec2(0.5, 0.0)).r;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, (depth - 0.5) * uRelief, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uPresence;
  uniform float uPhoto;
  uniform vec2 uLight;
  uniform float uContrast;
  varying vec2 vUv;
  ${PANEL}
  void main() {
    float mask = panel(vUv, vec2(0.0, 0.0)).r;
    if (mask < 0.1) discard;
    if (uPhoto > 0.5) {
      gl_FragColor = vec4(panel(vUv, vec2(0.0, 0.5)), smoothstep(0.1, 0.8, mask));
      return;
    }
    float tone = panel(vUv, vec2(0.5, 0.5)).r;
    vec2 e = vec2(0.012, 0.0);
    vec2 slope = vec2(panel(vUv - e.xy, vec2(0.5, 0.0)).r - panel(vUv + e.xy, vec2(0.5, 0.0)).r,
                      panel(vUv - e.yx, vec2(0.5, 0.0)).r - panel(vUv + e.yx, vec2(0.5, 0.0)).r);
    tone = clamp(0.47 + (tone - 0.47) * uContrast + dot(slope, uLight) * 1.2 * tone, 0.0, 1.0);
    gl_FragColor = vec4(tone, 0.0, uPresence, mask);
  }
`;

export function sheetFigure(image, { relief, sway, frame, contrast = 1 }) {
  const sheet = new Texture(image);
  sheet.minFilter = LinearFilter;
  sheet.magFilter = LinearFilter;
  sheet.generateMipmaps = false;
  sheet.needsUpdate = true;

  const material = new ShaderMaterial({
    uniforms: {
      uSheet: { value: sheet },
      uRelief: { value: relief },
      uPresence: { value: 1 },
      uPhoto: { value: 0 },
      uLight: { value: [0, 0] },
      uContrast: { value: contrast },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    blending: NoBlending,
  });
  const scene = new Scene();
  const mesh = new Mesh(new PlaneGeometry(2, 2, 120, 120), material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);

  return {
    scene,
    camera,
    update({ time, width, height, pointerX, pointerY, presence }) {
      const aspect = width / Math.max(height, 1);
      camera.left = -aspect;
      camera.right = aspect;
      camera.updateProjectionMatrix();
      const { scale, x = 0, y = 0 } = frame(aspect);
      mesh.scale.setScalar(scale);
      mesh.position.set(x, y, 0);
      mesh.rotation.y = Math.sin(time * 0.45) * sway * 0.6 + pointerX * sway;
      mesh.rotation.x = Math.sin(time * 0.31 + 1) * sway * 0.18 + pointerY * sway * 0.4;
      material.uniforms.uPresence.value = presence;
      material.uniforms.uLight.value = [
        pointerX * 1.4 + Math.sin(time * 0.6) * 0.7,
        -pointerY * 1.2 + 0.35,
      ];
    },
    photo(on) {
      material.uniforms.uPhoto.value = on ? 1 : 0;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
      sheet.dispose();
    },
  };
}
