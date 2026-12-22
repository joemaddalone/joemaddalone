/**
 * Three.js + Custom GLSL Sculpted 3D Occulonimbus edoequus Engine (Option A)
 * Faithful 3-stage matte-linen organic anatomy:
 * - uUnfurl = 0.0: Smooth eccentric matte bone-ivory saucer with dark recessed underside mouth
 * - uUnfurl = 0.5: Inflated, ribbed, fenestrated parachute bell + billowing lateral silk wings
 * - uUnfurl = 1.0: Towering vertical gossamer veil/skirt beneath a scalloped radial crown
 *                  with an understated recessed sea-green square aperture at its center
 */

import * as THREE from "../../vendor/three.module.min.js";

// --- GLSL: Volumetric FBM Nocturnal Storm Cloud Shader ---
const CLOUD_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CLOUD_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uSeed;
  uniform float uLightning;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float radial = length(centered);
    vec2 uv = vUv * 3.2 + vec2(uTime * 0.02 + uSeed, -uTime * 0.015 + uSeed * 0.7);
    float n = fbm(uv + vec2(fbm(uv * 1.35 - uTime * 0.018)));

    float edgeFade = smoothstep(0.56, 0.14, radial);
    float cloudMask = smoothstep(0.38, 0.84, n) * edgeFade;

    vec3 deepNight = vec3(0.035, 0.055, 0.095);
    vec3 moonlight = vec3(0.24, 0.32, 0.42);
    vec3 dustyMist = vec3(0.42, 0.39, 0.34);

    vec3 col = mix(deepNight, moonlight, smoothstep(0.36, 0.78, n));
    col += dustyMist * smoothstep(0.68, 0.92, n) * 0.22;
    col += vec3(0.55, 0.72, 0.86) * uLightning * smoothstep(0.52, 0.88, n) * 0.55;

    gl_FragColor = vec4(col, cloudMask * uOpacity);
  }
`;

// --- GLSL: Part 1 — Sculpted Matte-Linen Saucer -> Ribbed Bell -> Scalloped Crown ---
const BELL_VERT = `
  uniform float uTime;
  uniform float uUnfurl;
  uniform float uGaze;
  varying vec2 vUv;
  varying float vPhi;
  varying float vTheta;
  varying float vPleat;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    // SphereGeometry UV: uv.y = 1 at top pole, 0 at bottom rim; uv.x = 0..1 around
    float theta = uv.x * 6.2831853;
    float phi = (1.0 - uv.y) * 1.5707963; // 0 at apex, PI/2 at outer rim
    vTheta = theta;
    vPhi = phi / 1.5707963; // 0 center -> 1 rim

    // Stage weights:
    // wFurled = 1 at uUnfurl=0
    // wMid    = peaks at uUnfurl=0.5 (inflated parachute bell)
    // wTall   = 1 at uUnfurl=1.0 (scalloped crown atop vertical veil)
    float wMid = sin(uUnfurl * 3.1415926);
    float wTall = smoothstep(0.35, 1.0, uUnfurl);

    // Organic radial pleats (smooth when furled, pronounced ribbed lobes when unfurling)
    float pleatA = sin(theta * 12.0 + sin(uTime * 0.45) * 0.4);
    float pleatB = cos(theta * 6.0 - uTime * 0.25) * 0.45;
    float pleat = (pleatA + pleatB) * (0.04 + wMid * 0.52 + wTall * 0.65);
    vPleat = pleat;

    // Eccentric oval saucer silhouette when furled (slightly wider in X than Z)
    float rBase = sin(phi);
    float rFurled = rBase * 4.25;
    float yFurled = cos(phi) * 0.92 - pow(rBase, 3.0) * 0.24;

    // Inflated parachute bell at mid-unfurl (taller, billowing dome with scalloped skirt)
    float rMid = rBase * (3.6 + 0.55 * sin(phi * 2.2)) + pleat * 0.22 * rBase;
    float yMid = cos(phi) * 2.45 + 0.45 + sin(uTime * 0.9 - rBase * 3.0) * 0.08 * rBase;

    // Scalloped radial crown at full unfurl (elevated above the towering vertical veil)
    float scallop = sin(theta * 12.0) * 0.28 * pow(rBase, 2.0);
    float rCrown = rBase * (3.25 + scallop) + pleat * 0.16 * rBase;
    float yCrown = 1.95 + cos(phi) * 1.18 + sin(uTime * 1.15 - rBase * 4.0 + theta * 2.0) * 0.12 * rBase;

    // Blend smoothly across the 3 anatomical stages
    float r = mix(rFurled, rMid, clamp(uUnfurl * 2.0, 0.0, 1.0));
    r = mix(r, rCrown, wTall);

    float y = mix(yFurled, yMid, clamp(uUnfurl * 2.0, 0.0, 1.0));
    y = mix(y, yCrown, wTall);

    // Subtle organic breathing & eccentric saucer proportion
    float breath = 1.0 + sin(uTime * 0.85) * 0.018;
    float xScale = mix(1.16, 1.04, uUnfurl);
    vec3 pos = vec3(
      cos(theta) * r * xScale * breath,
      y + uGaze * 0.18,
      sin(theta) * r * breath
    );

    // Subtle seam notch at front rim when furled (authentic detail from film stills)
    float frontNotch = smoothstep(0.985, 1.0, cos(theta)) * smoothstep(0.85, 1.0, vPhi) * (1.0 - uUnfurl);
    pos.y += frontNotch * 0.08;

    // Compute smooth organic normal approximation
    vec3 radialDir = normalize(vec3(cos(theta), 0.35 + (1.0 - vPhi) * 1.4, sin(theta)));
    vec3 tangentPerturb = vec3(-sin(theta), 0.0, cos(theta)) * pleat * 0.28;
    vWorldNormal = normalize(normalMatrix * normalize(radialDir + tangentPerturb));

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const BELL_FRAG = `
  precision highp float;
  uniform float uTime;
  uniform float uUnfurl;
  uniform float uGaze;
  varying vec2 vUv;
  varying float vPhi;
  varying float vTheta;
  varying float vPleat;
  varying vec3 vWorldNormal;
  varying vec3 vViewPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewPos);

    // Soft overcast moonlight key from upper-left + warm dusty bounce from canyon below
    vec3 Lkey = normalize(vec3(-0.45, 0.85, 0.45));
    vec3 Lbounce = normalize(vec3(0.2, -0.85, 0.3));
    float diffKey = clamp(dot(N, Lkey) * 0.5 + 0.5, 0.0, 1.0);
    float diffBounce = clamp(dot(N, Lbounce), 0.0, 1.0);
    float fresnel = pow(1.0 - abs(dot(N, V)), 2.4);

    // Matte chalky bone-ivory / raw linen palette (NO neon!)
    vec3 linenLight = vec3(0.86, 0.83, 0.77);
    vec3 linenShadow = vec3(0.24, 0.26, 0.31);
    vec3 canyonWarm = vec3(0.56, 0.49, 0.40);
    vec3 moonSheen = vec3(0.76, 0.84, 0.90);

    // Subtle woven linen grain
    float weave = (hash(floor(vUv * 260.0)) - 0.5) * 0.035;
    float foldAO = smoothstep(-0.6, 0.8, vPleat) * 0.22 + 0.78;

    vec3 col = mix(linenShadow, linenLight, pow(diffKey, 1.15) * foldAO);
    col += canyonWarm * diffBounce * 0.24;
    col += moonSheen * fresnel * (0.28 + uUnfurl * 0.32);
    col += weave;

    // Dark recessed underside occlusion when viewed from below
    if (!gl_FrontFacing) {
      col *= 0.46;
      col += vec3(0.06, 0.09, 0.11) * (1.0 - vPhi);
    }

    // Fenestrated organic cutout arches during mid-unfurl (like unfurling.webp)
    float midFactor = sin(uUnfurl * 3.1415926);
    float ribWave = abs(sin(vTheta * 6.0));
    float holeBand = smoothstep(0.52, 0.68, vPhi) * smoothstep(0.95, 0.80, vPhi);
    float fenestration = smoothstep(0.28, 0.52, ribWave) * holeBand * midFactor;

    // Delicate sheer translucent edge at full unfurl
    float edgeTrans = mix(1.0, smoothstep(1.0, 0.76, vPhi), smoothstep(0.25, 0.9, uUnfurl));
    float alpha = clamp((1.0 - fenestration * 0.88) * (0.72 + edgeTrans * 0.28), 0.0, 1.0);
    if (alpha < 0.05) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

// --- GLSL: Part 2 — Towering Vertical Sheer Gossamer Veil / Skirt ---
const VEIL_VERT = `
  uniform float uTime;
  uniform float uUnfurl;
  varying vec2 vUv;
  varying float vWave;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    // CylinderGeometry uv.y = 1 at top (attached to crown), 0 at bottom hem
    float drop = 1.0 - uv.y;
    float veilActive = smoothstep(0.22, 1.0, uUnfurl);

    vec3 pos = position;
    float theta = atan(pos.z, pos.x);

    // Graceful cathedral-bell flare & billowing silk wind waves
    float flare = 1.0 + pow(drop, 1.35) * 0.85 * veilActive;
    float waveA = sin(theta * 5.0 + uTime * 0.95 - drop * 4.5) * 0.38 * drop * veilActive;
    float waveB = cos(theta * 9.0 - uTime * 1.35 + drop * 7.0) * 0.16 * drop * veilActive;
    vWave = waveA + waveB;

    pos.x = pos.x * flare + cos(theta) * vWave + sin(uTime * 0.55 - drop * 2.0) * 0.28 * drop;
    pos.z = pos.z * flare + sin(theta) * vWave;

    // Scale height from tucked inside saucer (0.01) to towering cathedral veil (1.0)
    pos.y = 1.85 - drop * (5.6 * veilActive);

    vNormal = normalize(normalMatrix * normalize(vec3(cos(theta), 0.18, sin(theta))));
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const VEIL_FRAG = `
  precision highp float;
  uniform float uUnfurl;
  varying vec2 vUv;
  varying float vWave;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    float veilActive = smoothstep(0.24, 0.95, uUnfurl);
    if (veilActive < 0.01) discard;

    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(N, V)), 1.9);

    // Sheer gossamer bridal-veil ivory with cool misty interior
    vec3 sheerIvory = vec3(0.84, 0.82, 0.78);
    vec3 coolMist = vec3(0.44, 0.54, 0.64);
    vec3 col = mix(coolMist, sheerIvory, 0.42 + fresnel * 0.55 + vWave * 0.22);

    // Soft top attachment & dissolving misty bottom hem (matches unfueld-giant.jpg)
    float topFade = smoothstep(1.0, 0.88, vUv.y);
    float bottomMist = smoothstep(0.0, 0.34, vUv.y);
    float alpha = veilActive * topFade * bottomMist * (0.24 + fresnel * 0.54);

    gl_FragColor = vec4(col, alpha);
  }
`;

// --- GLSL: Part 3 — Billowing Lateral Silk Wings (Mid-Unfurl) ---
const WING_VERT = `
  uniform float uTime;
  uniform float uUnfurl;
  uniform float uSide;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float wingActive = sin(uUnfurl * 3.1415926);
    vec3 pos = position;
    float span = uv.x; // 0 body -> 1 outer wingtip
    pos.x *= (0.2 + wingActive * 1.15) * uSide;
    pos.y += sin(span * 4.5 - uTime * 1.4) * 0.42 * span * wingActive - span * 0.55;
    pos.z += cos(span * 5.2 + uTime * 1.1) * 0.35 * span * wingActive;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WING_FRAG = `
  precision highp float;
  uniform float uUnfurl;
  varying vec2 vUv;
  void main() {
    float wingActive = sin(uUnfurl * 3.1415926);
    if (wingActive < 0.02) discard;
    float edgeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    float tipFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.22, vUv.x);
    vec3 col = mix(vec3(0.84, 0.81, 0.75), vec3(0.56, 0.62, 0.68), vUv.x * 0.5);
    gl_FragColor = vec4(col, edgeY * tipFade * wingActive * 0.58);
  }
`;

// --- GLSL: Recessed Dark Elliptical Aperture (No Square Eye) ---
const EYE_FRAG = `
  precision highp float;
  uniform float uTime;
  uniform float uUnfurl;
  uniform float uGaze;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float rad = length(centered);

    // Clean recessed dark oval/elliptical aperture with subtle soft inner depth
    float outerRim = smoothstep(0.98, 0.72, rad);
    if (outerRim < 0.02) discard;

    float innerVoid = smoothstep(0.75, 0.35, rad);
    vec3 rimCol = vec3(0.16, 0.17, 0.19);
    vec3 voidCol = vec3(0.025, 0.03, 0.04);
    vec3 col = mix(rimCol, voidCol, innerVoid);

    gl_FragColor = vec4(col, outerRim * (0.92 - uUnfurl * 0.12));
  }
`;

// --- GLSL: 3D Atmospheric Dust & Mist Particles ---
const PARTICLE_VERT = `
  attribute float aSize;
  uniform float uScale;
  varying float vDepth;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = clamp(-mvPos.z / 24.0, 0.0, 1.0);
    gl_PointSize = aSize * uScale * (16.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAG = `
  precision highp float;
  varying float vDepth;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, d);
    vec3 col = mix(vec3(0.92, 0.89, 0.82), vec3(0.54, 0.68, 0.78), vDepth);
    gl_FragColor = vec4(col, soft * (1.0 - vDepth * 0.65) * 0.62);
  }
`;

export class SkyThreeEngine {
  constructor(container) {
    this.container = container;
    this.disposed = false;
    this.rafId = null;
    this.startTime = performance.now();

    // Start mid-unfurl so the organic cathedral silhouette is immediately recognizable
    this.mode = "rupture";
    this.targetUnfurl = 0.72;
    this.currentUnfurl = 0.05;
    this.targetGaze = 0;
    this.currentGaze = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.ruptureStart = performance.now();
    this.lightningLevel = 0;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x04070e, 1);
    this.renderer.domElement.className = "three-sky-canvas";
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050912, 0.036);

    this.camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      90
    );
    this.camera.position.set(0, -1.8, 17.5);

    this.buildStormClouds();
    this.buildOrganism();
    this.buildVortexParticles();

    this.onResize = this.handleResize.bind(this);
    window.addEventListener("resize", this.onResize);

    this.animate = this.loop.bind(this);
    this.rafId = window.requestAnimationFrame(this.animate);
  }

  buildStormClouds() {
    this.cloudMaterials = [];
    const layers = [
      { z: -20, scale: 40, opacity: 0.92, seed: 1.4 },
      { z: -11, scale: 28, opacity: 0.62, seed: 5.1 },
      { z: -4, scale: 20, opacity: 0.36, seed: 8.8 },
      { z: 4.5, scale: 14, opacity: 0.24, seed: 13.2 }
    ];

    const geo = new THREE.PlaneGeometry(1, 1);
    layers.forEach((l) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: CLOUD_VERT,
        fragmentShader: CLOUD_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: l.opacity },
          uSeed: { value: l.seed },
          uLightning: { value: 0 }
        }
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, 0, l.z);
      mesh.scale.set(l.scale, l.scale * 0.65, 1);
      this.scene.add(mesh);
      this.cloudMaterials.push(mat);
    });
  }

  buildOrganism() {
    this.organismGroup = new THREE.Group();
    this.scene.add(this.organismGroup);

    // 1. Sculpted upper bell / matte-linen saucer -> ribbed bell -> scalloped crown
    const bellGeo = new THREE.SphereGeometry(1, 128, 48, 0, Math.PI * 2, 0, Math.PI / 2);
    this.bellMat = new THREE.ShaderMaterial({
      vertexShader: BELL_VERT,
      fragmentShader: BELL_FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: true,
      uniforms: {
        uTime: { value: 0 },
        uUnfurl: { value: 0.05 },
        uGaze: { value: 0 }
      }
    });
    this.bellMesh = new THREE.Mesh(bellGeo, this.bellMat);
    this.organismGroup.add(this.bellMesh);

    // 2. Towering vertical sheer gossamer veil / skirt
    const veilGeo = new THREE.CylinderGeometry(1.1, 2.3, 1.0, 96, 44, true);
    this.veilMat = new THREE.ShaderMaterial({
      vertexShader: VEIL_VERT,
      fragmentShader: VEIL_FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uUnfurl: { value: 0.05 }
      }
    });
    this.veilMesh = new THREE.Mesh(veilGeo, this.veilMat);
    this.organismGroup.add(this.veilMesh);

    // 3. Two billowing lateral silk wings (prominent during mid-unfurl)
    this.wingMats = [];
    const wingGeo = new THREE.PlaneGeometry(5.2, 1.55, 36, 8);
    wingGeo.translate(2.6, 0, 0);
    [-1, 1].forEach((side) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: WING_VERT,
        fragmentShader: WING_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uUnfurl: { value: 0.05 },
          uSide: { value: side }
        }
      });
      const mesh = new THREE.Mesh(wingGeo, mat);
      mesh.position.set(0, 0.85, 0);
      this.organismGroup.add(mesh);
      this.wingMats.push(mat);
    });

    // 4. Recessed dark underside mouth + understated emerald square eye
    const eyeGeo = new THREE.PlaneGeometry(1.65, 1.15);
    this.eyeMat = new THREE.ShaderMaterial({
      vertexShader: CLOUD_VERT,
      fragmentShader: EYE_FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uUnfurl: { value: 0.05 },
        uGaze: { value: 0 }
      }
    });
    this.eyeMesh = new THREE.Mesh(eyeGeo, this.eyeMat);
    this.eyeMesh.position.set(0, 0.15, 0.95);
    this.organismGroup.add(this.eyeMesh);
  }

  buildVortexParticles() {
    const count = 900;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    this.particleMeta = [];

    for (let i = 0; i < count; i++) {
      const r = 1.2 + Math.random() * 14.0;
      const a = Math.random() * Math.PI * 2;
      const y = -8 + Math.random() * 16;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(a) * r - 4;
      sizes[i] = 1.0 + Math.random() * 2.4;
      this.particleMeta.push({ r, a, speed: 0.3 + Math.random() * 0.8 });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    this.particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uScale: { value: Math.min(window.devicePixelRatio || 1, 2) }
      }
    });

    this.particles = new THREE.Points(geo, this.particleMat);
    this.scene.add(this.particles);
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === "rupture") {
      this.ruptureStart = performance.now();
    }
  }

  setUnfurl(val) {
    this.targetUnfurl = Math.min(1, Math.max(0, val));
  }

  setPointer(nx, ny) {
    this.mouseX = nx;
    this.mouseY = ny;
    if (this.mode === "organism") {
      const dist = Math.hypot(nx, ny);
      this.targetGaze = Math.max(0, 1 - dist / 0.22);
    } else {
      this.targetGaze = 0;
    }
  }

  triggerLightning(intensity = 1.0) {
    this.lightningLevel = Math.max(this.lightningLevel, intensity);
  }

  projectToScreen(x, y, z) {
    const v = new THREE.Vector3(x, y, z);
    v.applyMatrix4(this.organismGroup.matrixWorld);
    v.project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * 100,
      y: (-v.y * 0.5 + 0.5) * 100
    };
  }

  captureProofToCanvas(targetCanvas, devAmount = 1) {
    const ctx = targetCanvas.getContext("2d");
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    ctx.fillStyle = "#14110d";
    ctx.fillRect(0, 0, w, h);
    if (devAmount <= 0) return;

    ctx.save();
    ctx.globalAlpha = devAmount;
    ctx.filter = `sepia(0.88) contrast(1.32) brightness(${(0.55 + devAmount * 0.55).toFixed(2)})`;
    const src = this.renderer.domElement;
    const srcAspect = src.width / Math.max(1, src.height);
    const dstAspect = w / Math.max(1, h);
    let sx = 0, sy = 0, sw = src.width, sh = src.height;
    if (srcAspect > dstAspect) {
      sw = src.height * dstAspect;
      sx = (src.width - sw) / 2;
    } else {
      sh = src.width / dstAspect;
      sy = (src.height - sh) / 2;
    }
    ctx.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    ctx.restore();
  }

  handleResize() {
    if (this.disposed) return;
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  loop(now) {
    if (this.disposed) return;
    const t = (now - this.startTime) * 0.001;

    this.currentUnfurl += (this.targetUnfurl - this.currentUnfurl) * 0.045;
    this.currentGaze += (this.targetGaze - this.currentGaze) * 0.055;
    this.lightningLevel *= 0.92;
    if (Math.random() < 0.003) {
      this.lightningLevel = 0.45 + Math.random() * 0.4;
    }

    for (const mat of this.cloudMaterials) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uLightning.value = this.lightningLevel;
    }

    this.bellMat.uniforms.uTime.value = t;
    this.bellMat.uniforms.uUnfurl.value = this.currentUnfurl;
    this.bellMat.uniforms.uGaze.value = this.currentGaze;

    this.veilMat.uniforms.uTime.value = t;
    this.veilMat.uniforms.uUnfurl.value = this.currentUnfurl;

    for (const wMat of this.wingMats) {
      wMat.uniforms.uTime.value = t;
      wMat.uniforms.uUnfurl.value = this.currentUnfurl;
    }

    this.eyeMat.uniforms.uTime.value = t;
    this.eyeMat.uniforms.uUnfurl.value = this.currentUnfurl;
    this.eyeMat.uniforms.uGaze.value = this.currentGaze;

    // Position the eye at the underside mouth when furled -> center of crown when unfurled
    const eyeY = THREE.MathUtils.lerp(0.05, 1.85, smoothstepJs(0.25, 0.95, this.currentUnfurl));
    const eyeZ = THREE.MathUtils.lerp(0.35, 1.35, smoothstepJs(0.25, 0.95, this.currentUnfurl));
    this.eyeMesh.position.set(0, eyeY, eyeZ);
    this.eyeMesh.rotation.x = THREE.MathUtils.lerp(Math.PI * 0.42, 0.0, smoothstepJs(0.2, 0.85, this.currentUnfurl));

    // Gentle floating organism drift
    this.organismGroup.position.y = Math.sin(t * 0.55) * 0.16;
    this.organismGroup.rotation.y = Math.sin(t * 0.18) * 0.16;

    // Camera choreography: looks up at saucer belly when furled, pulls back for towering veil
    const lookY = THREE.MathUtils.lerp(0.35, 0.1, this.currentUnfurl);
    if (this.mode === "rupture") {
      const p = Math.min(1, (now - this.ruptureStart) / 2600);
      const ease = 1 - Math.pow(1 - p, 3);
      this.currentUnfurl = 0.04 + ease * 0.68;
      this.camera.position.set(
        Math.sin(t * 1.1) * 0.3 * (1 - p),
        -2.2 + ease * 1.3,
        16.5 - ease * 6.8
      );
      this.camera.lookAt(0, lookY, 0);
    } else if (this.mode === "organism") {
      const baseZ = THREE.MathUtils.lerp(8.4, 11.2, this.currentUnfurl);
      const baseY = THREE.MathUtils.lerp(-2.2, -0.5, this.currentUnfurl);
      const targetX = this.mouseX * 4.2;
      const targetY = baseY - this.mouseY * 2.2;
      const targetZ = baseZ - this.currentGaze * 1.8;

      this.camera.position.x += (targetX - this.camera.position.x) * 0.05;
      this.camera.position.y += (targetY - this.camera.position.y) * 0.05;
      this.camera.position.z += (targetZ - this.camera.position.z) * 0.05;

      const targetFov = 48 + this.currentGaze * 8;
      if (Math.abs(this.camera.fov - targetFov) > 0.05) {
        this.camera.fov += (targetFov - this.camera.fov) * 0.06;
        this.camera.updateProjectionMatrix();
      }
      this.camera.lookAt(0, lookY, 0);
    } else if (this.mode === "archive") {
      const targetX = Math.sin(t * 0.16) * 4.2;
      const targetY = -1.2 + Math.cos(t * 0.12) * 0.5;
      const targetZ = 12.2;
      this.camera.position.x += (targetX - this.camera.position.x) * 0.04;
      this.camera.position.y += (targetY - this.camera.position.y) * 0.04;
      this.camera.position.z += (targetZ - this.camera.position.z) * 0.04;
      this.camera.lookAt(0, 0.2, 0);
    } else if (this.mode === "shot") {
      this.camera.position.x += (0 - this.camera.position.x) * 0.06;
      this.camera.position.y += (-1.5 - this.camera.position.y) * 0.06;
      this.camera.position.z += (10.4 - this.camera.position.z) * 0.06;
      this.camera.lookAt(0, 0.2, 0);
    }

    // Update upward-drifting mist particles
    const posAttr = this.particles.geometry.attributes.position;
    const speedBoost = this.mode === "rupture" ? 3.5 : 1 + this.currentGaze * 4.0;
    for (let i = 0; i < this.particleMeta.length; i++) {
      const m = this.particleMeta[i];
      m.a += 0.0025 * m.speed * speedBoost;
      let y = posAttr.getY(i) + 0.018 * m.speed * speedBoost;
      if (y > 8) y = -8;
      posAttr.setXYZ(i, Math.cos(m.a) * m.r, y, Math.sin(m.a) * m.r - 4);
    }
    posAttr.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);
    this.rafId = window.requestAnimationFrame(this.animate);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    window.removeEventListener("resize", this.onResize);
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.remove();
    }
  }
}

function smoothstepJs(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
