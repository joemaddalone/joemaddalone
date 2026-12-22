/**
 * Hyper-Modern 2026 3D Shader Forensic Engine (Three.js r170)
 * Renders Occulonimbus edoequus in 4 real-time analytical modes:
 *   1. optical  — Studio-lit high-contrast 65mm matte-linen specimen + metric cage
 *   2. lidar    — Custom GLSL 3D Point-Cloud depth scan
 *   3. thermal  — Custom GLSL FLIR infrared heat signature
 *   4. xray     — Custom GLSL Fresnel translucent biostructure
 */

import * as THREE from "../../vendor/three.module.min.js";

function buildSpecimenGeometry() {
  // Sculpted organic radially-ribbed dome + fluted mantle (high-res for LiDAR & shaders)
  const geo = new THREE.SphereGeometry(2.1, 88, 56);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = Math.hypot(v.x, v.z);
    const angle = Math.atan2(v.z, v.x);
    const normY = v.y / 2.1; // -1..1

    // Flatten into a broad, undulating saucer/jellyfish bell
    let y = normY * 0.72;
    // Recessed ventral aperture cavity underneath
    if (normY < -0.15) {
      const cavity = Math.exp(-r * r * 1.45) * 0.58;
      y += cavity;
    }

    // Organic radial linen folds & fluted rim scallops
    const rimFactor = Math.max(0, 1 - Math.abs(normY) * 1.35);
    const fold =
      Math.sin(angle * 10) * 0.11 * rimFactor +
      Math.cos(angle * 5 + normY * 2.4) * 0.08 * rimFactor;
    const radialScale = 1.28 + fold + (normY < 0 ? 0.12 * rimFactor : 0);

    pos.setXYZ(i, v.x * radialScale, y + Math.sin(angle * 10) * 0.045 * rimFactor, v.z * radialScale);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildVeilGeometry() {
  // Unfurled cathedral ribbons / outer translucent mantle
  const geo = new THREE.ConeGeometry(3.4, 3.6, 72, 24, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const t = (1.8 - y) / 3.6; // 0 at top, 1 at bottom skirt
    const wave = Math.sin(angle * 12 + t * 4.0) * 0.28 * t;
    const flare = 0.78 + t * 0.52 + wave;
    pos.setXYZ(i, x * flare, y - 1.35, z * flare);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createForensicEngine(container) {
  const width = container.clientWidth || 640;
  const height = container.clientHeight || 540;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
  camera.position.set(0, 1.4, 7.6);
  camera.lookAt(0, -0.1, 0);

  // Studio lights for Optical 65mm mode
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(5, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x2563eb, 1.3);
  rimLight.position.set(-6, 3, -5);
  scene.add(rimLight);

  const underLight = new THREE.PointLight(0xef4444, 1.2, 12);
  underLight.position.set(0, -2.5, 1.5);
  scene.add(underLight);

  scene.add(new THREE.AmbientLight(0xdbe4f0, 0.72));

  // Root specimen group
  const specimenGroup = new THREE.Group();
  scene.add(specimenGroup);

  const bellGeo = buildSpecimenGeometry();
  const veilGeo = buildVeilGeometry();

  // Shared uniforms for shaders
  const sharedUniforms = {
    uTime: { value: 0 },
    uSlice: { value: 1.0 } // 0..1 vertical cross-section clip
  };

  // 1. OPTICAL MATERIAL (Matte ivory linen + subtle wireframe cage)
  const opticalMat = new THREE.MeshStandardMaterial({
    color: 0xe6e1d6,
    roughness: 0.76,
    metalness: 0.06,
    side: THREE.DoubleSide
  });

  const opticalVeilMat = new THREE.MeshStandardMaterial({
    color: 0xd7d1c4,
    roughness: 0.85,
    metalness: 0.02,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide
  });

  // 2. THERMAL FLIR SHADER (Cold indigo -> electric magenta -> white-hot core aperture)
  const thermalMat = new THREE.ShaderMaterial({
    uniforms: sharedUniforms,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec3 vPos;
      varying vec3 vNormal;
      void main() {
        vPos = position;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSlice;
      varying vec3 vPos;
      varying vec3 vNormal;

      vec3 flirRamp(float t) {
        vec3 c0 = vec3(0.05, 0.06, 0.24);
        vec3 c1 = vec3(0.45, 0.08, 0.62);
        vec3 c2 = vec3(0.95, 0.26, 0.16);
        vec3 c3 = vec3(1.00, 0.86, 0.24);
        vec3 c4 = vec3(1.00, 0.99, 0.95);
        if (t < 0.28) return mix(c0, c1, t / 0.28);
        if (t < 0.56) return mix(c1, c2, (t - 0.28) / 0.28);
        if (t < 0.82) return mix(c2, c3, (t - 0.56) / 0.26);
        return mix(c3, c4, clamp((t - 0.82) / 0.18, 0.0, 1.0));
      }

      void main() {
        float cutY = mix(-3.2, 2.2, uSlice);
        if (vPos.y > cutY) discard;

        float distCore = length(vec2(vPos.x, vPos.z)) * 0.34;
        float pulse = sin(uTime * 2.6 - distCore * 5.0) * 0.08;
        float heat = clamp(1.05 - distCore + (vPos.y < 0.0 ? 0.22 : -0.1) + pulse, 0.0, 1.0);
        // Subtle contour bands
        float band = smoothstep(0.0, 0.03, abs(fract(heat * 8.0) - 0.5));
        vec3 col = flirRamp(heat) * (0.9 + 0.1 * band);
        gl_FragColor = vec4(col, 0.96);
      }
    `,
    transparent: true
  });

  // 3. X-RAY / MRI FRESNEL SHADER
  const xrayMat = new THREE.ShaderMaterial({
    uniforms: sharedUniforms,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSlice;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        float cutY = mix(-3.2, 2.2, uSlice);
        if (vPos.y > cutY) discard;

        float fresnel = pow(1.0 - abs(dot(vNormal, vViewDir)), 2.2);
        float scan = smoothstep(0.86, 1.0, sin(vPos.y * 14.0 - uTime * 3.0) * 0.5 + 0.5);
        vec3 baseCol = mix(vec3(0.08, 0.45, 0.95), vec3(0.55, 0.96, 1.0), fresnel);
        vec3 col = baseCol * (0.28 + fresnel * 1.15 + scan * 0.45);
        gl_FragColor = vec4(col, clamp(0.18 + fresnel * 0.78 + scan * 0.25, 0.0, 0.95));
      }
    `
  });

  // 4. LIDAR POINT CLOUD MATERIAL
  const lidarMat = new THREE.ShaderMaterial({
    uniforms: sharedUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform float uSlice;
      varying float vElev;
      varying float vVisible;
      void main() {
        float cutY = mix(-3.2, 2.2, uSlice);
        vVisible = position.y <= cutY ? 1.0 : 0.0;
        vElev = clamp((position.y + 2.4) / 4.2, 0.0, 1.0);
        vec3 p = position;
        p.y += sin(uTime * 1.8 + position.x * 2.2 + position.z * 2.2) * 0.025;
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(16.0 / -mvPos.z, 1.8, 5.2);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying float vElev;
      varying float vVisible;
      void main() {
        if (vVisible < 0.5) discard;
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        vec3 lowCol = vec3(0.95, 0.32, 0.22);
        vec3 midCol = vec3(0.18, 0.86, 0.68);
        vec3 hiCol  = vec3(0.24, 0.52, 1.00);
        vec3 col = vElev < 0.5
          ? mix(lowCol, midCol, vElev * 2.0)
          : mix(midCol, hiCol, (vElev - 0.5) * 2.0);
        gl_FragColor = vec4(col, (1.0 - d * 1.8) * 0.92);
      }
    `
  });

  const bellMesh = new THREE.Mesh(bellGeo, opticalMat);
  const veilMesh = new THREE.Mesh(veilGeo, opticalVeilMat);
  veilMesh.scale.set(0.01, 0.01, 0.01);
  veilMesh.visible = false;

  const bellPoints = new THREE.Points(bellGeo, lidarMat);
  const veilPoints = new THREE.Points(veilGeo, lidarMat);
  bellPoints.visible = false;
  veilPoints.visible = false;

  // Precision metric wireframe rings around specimen
  const cageGroup = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(3.25, 3.28, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x2563eb,
    transparent: true,
    opacity: 0.26,
    side: THREE.DoubleSide
  });
  const eqRing = new THREE.Mesh(ringGeo, ringMat);
  eqRing.rotation.x = Math.PI / 2;
  cageGroup.add(eqRing);

  const vertRing = new THREE.Mesh(ringGeo, ringMat.clone());
  vertRing.material.opacity = 0.14;
  cageGroup.add(vertRing);

  specimenGroup.add(bellMesh, veilMesh, bellPoints, veilPoints, cageGroup);

  let mode = "optical";
  let unfurl = 0.25;
  let targetRotY = 0;
  let targetRotX = 0.22;
  let curRotY = 0;
  let curRotX = 0.22;
  let disposed = false;
  let rafId = null;
  const clock = new THREE.Clock();

  function setMode(nextMode) {
    mode = nextMode;
    const isLidar = mode === "lidar";
    bellMesh.visible = !isLidar;
    veilMesh.visible = !isLidar && unfurl > 0.04;
    bellPoints.visible = isLidar;
    veilPoints.visible = isLidar && unfurl > 0.04;

    if (mode === "optical") {
      bellMesh.material = opticalMat;
      veilMesh.material = opticalVeilMat;
      ringMat.color.setHex(0x2563eb);
    } else if (mode === "thermal") {
      bellMesh.material = thermalMat;
      veilMesh.material = thermalMat;
      ringMat.color.setHex(0xf97316);
    } else if (mode === "xray") {
      bellMesh.material = xrayMat;
      veilMesh.material = xrayMat;
      ringMat.color.setHex(0x38bdf8);
    } else if (mode === "lidar") {
      ringMat.color.setHex(0x10b981);
    }
  }

  function setUnfurl(val) {
    unfurl = Math.max(0, Math.min(1, val));
    const s = 0.01 + unfurl * 0.99;
    veilMesh.scale.set(s, s, s);
    veilPoints.scale.set(s, s, s);
    const show = unfurl > 0.04;
    veilMesh.visible = mode !== "lidar" && show;
    veilPoints.visible = mode === "lidar" && show;
  }

  function setSlice(val) {
    sharedUniforms.uSlice.value = Math.max(0.08, Math.min(1, val));
  }

  function setPointer(nx, ny) {
    targetRotY = nx * 1.15;
    targetRotX = 0.18 + ny * 0.55;
  }

  function onResize() {
    if (disposed) return;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 540;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener("resize", onResize);

  setUnfurl(unfurl);
  setMode("optical");

  function animate() {
    if (disposed) return;
    const elapsed = clock.getElapsedTime();
    sharedUniforms.uTime.value = elapsed;

    curRotY += (targetRotY - curRotY) * 0.07;
    curRotX += (targetRotX - curRotX) * 0.07;

    specimenGroup.rotation.y = elapsed * 0.22 + curRotY;
    specimenGroup.rotation.x = curRotX;
    specimenGroup.position.y = Math.sin(elapsed * 1.1) * 0.12;
    cageGroup.rotation.z = elapsed * 0.08;

    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(animate);
  }
  rafId = window.requestAnimationFrame(animate);

  return {
    setMode,
    setUnfurl,
    setSlice,
    setPointer,
    dispose() {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      bellGeo.dispose();
      veilGeo.dispose();
      ringGeo.dispose();
      opticalMat.dispose();
      opticalVeilMat.dispose();
      thermalMat.dispose();
      xrayMat.dispose();
      lidarMat.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.remove();
      }
    }
  };
}
