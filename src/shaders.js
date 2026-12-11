import * as THREE from 'three';

let _toonGrad = null;
export function getToonGradient() {
  if (_toonGrad) return _toonGrad;
  const data = new Uint8Array([
    176, 176, 176, 255,
    224, 224, 224, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  _toonGrad = tex;
  return tex;
}

export function toonMat(colorHex, extra = {}) {
  return new THREE.MeshToonMaterial({
    color: colorHex,
    gradientMap: getToonGradient(),
    ...extra,
  });
}

// Translucent X-Ray glass with crisp diagonal white reflection slashes (identical to vending machine glass!)
export function createXrayGlassMaterial(tintHex = '#9EB8D6', opacity = 0.32) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(tintHex) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      void main() {
        vUv = uv;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      void main() {
        float diag = vUv.x * 0.85 + vUv.y;
        float s1 = smoothstep(0.38, 0.40, diag) * (1.0 - smoothstep(0.47, 0.49, diag));
        float s2 = smoothstep(0.54, 0.55, diag) * (1.0 - smoothstep(0.57, 0.58, diag));
        float rim = pow(1.0 - abs(vNormalView.z), 1.6);
        vec3 col = mix(uColor, vec3(1.0), (s1 + s2) * 0.55 + rim * 0.32);
        float a = clamp(uOpacity + (s1 + s2) * 0.16 + rim * 0.12, 0.0, 0.86);
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }
    `,
  });
}

// Freestyle black ink outline hull for curved shapes
export function createInkHullMaterial(thickness = 0.025, colorHex = '#181C24') {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec3 pos = position + normal * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

// Animated Neon-Yellow Reference Highlighter Sweep Box (wipes left->right & pulses!)
export function createHighlighterMaterial(colorHex = '#E4F765') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uProgress: { value: 0.0 }, // 0..1 wipe reveal from left to right
      uPulse: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uProgress;
      uniform float uPulse;
      varying vec2 vUv;
      void main() {
        if (vUv.x > uProgress || uProgress <= 0.001) discard;
        float border = 1.0 - step(0.03, vUv.x) * step(vUv.x, uProgress - 0.03) * step(0.06, vUv.y) * step(vUv.y, 0.94);
        vec3 col = mix(uColor, uColor * 0.82, border * 0.4);
        gl_FragColor = vec4(col, 0.48 * uPulse);
        #include <colorspace_fragment>
      }
    `,
  });
}

// Flat comic concentric signal ripple rings (lavender / gold / emerald / coral)
export function createComicRippleMaterial(colorHex = '#B89EF2') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: 0.88 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        if (d > 1.0) discard;
        float w = fract(d * 3.0 - uTime * 1.15);
        float ring = step(0.73, w) * step(w, 0.92) * (1.0 - smoothstep(0.62, 1.0, d));
        if (ring < 0.01) discard;
        gl_FragColor = vec4(uColor, ring * uOpacity);
        #include <colorspace_fragment>
      }
    `,
  });
}

// Warm checkerboard studio floor shader (direct visual signature of the vending-machine reference!)
export function createCheckerFloorMaterial({
  colA = '#D88348',
  colB = '#EFE7D6',
  scale = 0.75,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColA: { value: new THREE.Color(colA) },
      uColB: { value: new THREE.Color(colB) },
      uScale: { value: scale },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColA;
      uniform vec3 uColB;
      uniform float uScale;
      varying vec3 vWorldPos;
      void main() {
        vec2 p = vWorldPos.xz * uScale;
        vec2 cell = floor(p);
        vec2 f = fract(p);
        vec3 col = mix(uColA, uColB, mod(cell.x + cell.y, 2.0));
        float grout = step(0.03, f.x) * step(0.03, f.y) * step(f.x, 0.97) * step(f.y, 0.97);
        col = mix(vec3(0.14, 0.16, 0.20), col, mix(0.70, 1.0, grout));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

// World-anchored 2-line illustrated callout badge (exact match to "0.955 in / 24.26 mm" & "electronic validator")
export function createWorldBadge({
  primary,
  sub = '',
  fill = '#F2B830',
  stroke = '#181C24',
  scale = 1.15,
} = {}) {
  const c = document.createElement('canvas');
  c.width = 780;
  c.height = 220;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  const yMain = sub ? 88 : 112;
  ctx.font = '900 60px "Montserrat", "Arial Black", Arial, sans-serif';
  ctx.lineWidth = 15;
  ctx.strokeStyle = stroke;
  ctx.strokeText(primary, 390, yMain);
  ctx.fillStyle = fill;
  ctx.fillText(primary, 390, yMain);

  if (sub) {
    ctx.font = '800 38px "Montserrat", "Arial Black", Arial, sans-serif';
    ctx.lineWidth = 11;
    ctx.strokeStyle = stroke;
    ctx.strokeText(sub, 390, 158);
    ctx.fillStyle = fill;
    ctx.fillText(sub, 390, 158);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const compact = scale * 0.50;
  const sx = compact * (780 / 220);
  sprite.scale.set(sx, compact, 1);
  sprite.userData = { sx, sy: compact };
  return sprite;
}

export function setBadgeWindow(sprite, t, startSec, endSec) {
  if (t < startSec || t > endSec) {
    sprite.visible = false;
    return;
  }
  sprite.visible = true;
  const enter = Math.min(1, (t - startSec) / 0.22);
  const exit = Math.min(1, (endSec - t) / 0.20);
  const pop = enter < 0.65 ? (enter / 0.65) * 1.15 : 1.15 - ((enter - 0.65) / 0.35) * 0.15;
  const s = pop * exit;
  sprite.scale.set(sprite.userData.sx * s, sprite.userData.sy * s, 1);
}
