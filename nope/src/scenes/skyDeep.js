/**
 * 04. THE BAD MIRACLE // THE SKY — Live Three.js 3D Cinematic World
 * Sits directly atop the persistent full-bleed Three.js WebGL engine:
 * - Movement I: 3D-projected anatomical reticles, live GLSL Hunting Disc <-> Full Unfurl morph,
 *   and real 3D Hitchcock dolly-zoom Predator Optics gaze pull.
 * - Movement II: Full-screen Prestige documentary sequence over wide-orbiting 3D organism.
 * - Movement III: EMP blackout + Hand-Crank 65mm shutter capturing a LIVE WebGL sepia snapshot
 *   of the 3D organism (or optional Unity Spark iframe cartridge).
 */

import { clearEl, el } from "../dom.js";
import { audio } from "../audio.js";
import { SkyThreeEngine } from "../three/skyEngine.js";
import {
  SIMULATION_CARTRIDGE,
  SPECIMEN_CALLOUTS,
  SPACE_ANIMAL_ARCHIVE
} from "../data/skyData.js";

const MOVEMENTS = [
  { id: "organism", label: "I. THE ORGANISM" },
  { id: "archive", label: "II. SPACE ANIMALS" },
  { id: "shot", label: "III. THE IMPOSSIBLE SHOT" }
];

// 3D world anchor points on the sculpted Occulonimbus anatomy
const CALLOUT_3D = {
  aperture: [0, 1.5, 1.2],
  cloak: [-2.8, 2.3, 0.2],
  emp: [3.2, 1.8, -0.2],
  ribbons: [-1.8, -1.5, 0.9]
};

export function mountSkyDeep(root, { collapseToArchive, openOprahShot, skyEngine, threeMount }) {
  audio.setAmbient("sky-deep");

  // Reuse the live Three.js engine handed over by Aperture Swallow, or create one
  let ownsMount = false;
  let mountEl = threeMount;
  let engine = skyEngine;
  if (!engine) {
    mountEl = el("div", { className: "three-sky-mount" });
    document.body.appendChild(mountEl);
    engine = new SkyThreeEngine(mountEl);
    engine.setMode("organism");
    ownsMount = true;
  }

  let activeMovement = "organism";
  let archiveIndex = 0;
  let unfurlLevel = 0.78;
  let pinProjectRaf = null;
  let movementCleanup = null;

  const vignetteLayer = el("div", { className: "cinema-vignette", "aria-hidden": "true" });
  const overlayRoot = el("div", { className: "cinema-overlay" });

  // Whisper-quiet floating bottom cinema rail
  const movementBtns = MOVEMENTS.map((m) =>
    el("button", {
      type: "button",
      className: `cinema-rail-btn${m.id === activeMovement ? " is-active" : ""}`,
      dataset: { movement: m.id },
      text: m.label,
      onClick: () => switchMovement(m.id)
    })
  );

  const exitBtn = el("button", {
    type: "button",
    className: "cinema-rail-btn cinema-exit-btn",
    text: "✕ RETURN TO 2002",
    onClick: () => {
      audio.playClick(380, 0.04);
      if (typeof collapseToArchive === "function") {
        collapseToArchive();
      }
    }
  });

  const cinemaRail = el("nav", {
    className: "cinema-rail",
    "aria-label": "Sky Movements"
  }, [...movementBtns, el("span", { className: "cinema-rail-sep", text: "|" }), exitBtn]);

  const scene = el("div", { className: "cinema-sky-world is-webgl" }, [
    vignetteLayer,
    overlayRoot,
    cinemaRail
  ]);

  root.appendChild(scene);

  function onPointerMove(e) {
    const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
    const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    engine.setPointer(nx, ny);
    const gaze = activeMovement === "organism" ? Math.max(0, 1 - Math.hypot(nx, ny) / 0.24) : 0;
    vignetteLayer.style.opacity = String((0.45 + gaze * 0.45).toFixed(3));
  }

  window.addEventListener("pointermove", onPointerMove);

  function clearMovement() {
    if (pinProjectRaf) {
      window.cancelAnimationFrame(pinProjectRaf);
      pinProjectRaf = null;
    }
    if (typeof movementCleanup === "function") {
      movementCleanup();
      movementCleanup = null;
    }
    clearEl(overlayRoot);
  }

  function switchMovement(id) {
    activeMovement = id;
    audio.playClick(520, 0.02);
    movementBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.movement === id));
    engine.setMode(id);
    clearMovement();

    if (id === "organism") {
      renderMovementOrganism();
    } else if (id === "archive") {
      renderMovementArchive();
    } else {
      renderMovementShot();
    }
  }

  // ---------- MOVEMENT I: 3D ORGANISM + LIVE 3D-PROJECTED RETICLE PINS ----------
  function renderMovementOrganism() {
    let activePin = SPECIMEN_CALLOUTS[0];

    const captionKicker = el("div", { className: "cinema-caption-kicker", text: activePin.label });
    const captionBody = el("p", { className: "cinema-caption-text", text: activePin.detail });

    const pinEntries = SPECIMEN_CALLOUTS.map((c) => {
      const btn = el("button", {
        type: "button",
        className: `cinema-reticle-pin${c.id === activePin.id ? " is-active" : ""}`,
        dataset: { pin: c.id },
        onClick: () => {
          activePin = c;
          audio.playClick(640, 0.02);
          captionKicker.textContent = c.label;
          captionBody.textContent = c.detail;
          pinEntries.forEach((p) => p.btn.classList.toggle("is-active", p.id === c.id));
        }
      }, [
        el("span", { className: "cinema-pin-ring" }),
        el("span", { className: "cinema-pin-tag", text: c.label })
      ]);
      return { id: c.id, btn, coords: CALLOUT_3D[c.id] || [0, 0, 0] };
    });

    const unfurlSlider = el("input", {
      type: "range",
      className: "cinema-unfurl-slider",
      min: "0",
      max: "100",
      value: String(Math.round(unfurlLevel * 100)),
      "aria-label": "3D Specimen Unfurl Morph"
    });
    unfurlSlider.addEventListener("input", () => {
      unfurlLevel = Number(unfurlSlider.value) / 100;
      engine.setUnfurl(unfurlLevel);
    });

    const cornerTitle = el("div", { className: "cinema-corner-title" }, [
      el("div", { className: "cinema-eyebrow", text: "LIVE 3D SPECIMEN // KELSI RUTLEDGE TAXONOMY" }),
      el("h1", { className: "cinema-h1", text: "Occulonimbus edoequus" }),
      el("div", {
        className: "cinema-sub-ital",
        text: "Move cursor to orbit in 3D. Stare into the center aperture at your own risk."
      })
    ]);

    const floatingCaption = el("div", { className: "cinema-floating-caption" }, [
      captionKicker,
      captionBody,
      el("div", { className: "cinema-unfurl-row" }, [
        el("span", { text: "HUNTING DISC" }),
        unfurlSlider,
        el("span", { text: "FULL UNFURL" })
      ])
    ]);

    overlayRoot.appendChild(cornerTitle);
    pinEntries.forEach((p) => overlayRoot.appendChild(p.btn));
    overlayRoot.appendChild(floatingCaption);

    function sync3DPins() {
      for (const p of pinEntries) {
        const pt = engine.projectToScreen(p.coords[0], p.coords[1], p.coords[2]);
        const cx = Math.min(90, Math.max(10, pt.x));
        const cy = Math.min(82, Math.max(14, pt.y));
        p.btn.style.left = `${cx.toFixed(2)}%`;
        p.btn.style.top = `${cy.toFixed(2)}%`;
      }
      pinProjectRaf = window.requestAnimationFrame(sync3DPins);
    }
    pinProjectRaf = window.requestAnimationFrame(sync3DPins);
  }

  // ---------- MOVEMENT II: SPACE ANIMALS (PRESTIGE DOCUMENTARY SEQUENCE) ----------
  function renderMovementArchive() {
    const item = SPACE_ANIMAL_ARCHIVE[archiveIndex];

    const prevBtn = el("button", {
      type: "button",
      className: "cinema-slide-arrow",
      text: "‹ PREV RECORD",
      onClick: () => {
        archiveIndex = (archiveIndex - 1 + SPACE_ANIMAL_ARCHIVE.length) % SPACE_ANIMAL_ARCHIVE.length;
        audio.playProjectorClack();
        renderMovementArchive();
      }
    });

    const nextBtn = el("button", {
      type: "button",
      className: "cinema-slide-arrow",
      text: "NEXT RECORD ›",
      onClick: () => {
        archiveIndex = (archiveIndex + 1) % SPACE_ANIMAL_ARCHIVE.length;
        audio.playProjectorClack();
        renderMovementArchive();
      }
    });

    const dots = el(
      "div",
      { className: "cinema-slide-dots" },
      SPACE_ANIMAL_ARCHIVE.map((rec, idx) =>
        el("button", {
          type: "button",
          className: `cinema-dot${idx === archiveIndex ? " is-active" : ""}`,
          "aria-label": rec.title,
          onClick: () => {
            archiveIndex = idx;
            audio.playClick(580, 0.02);
            renderMovementArchive();
          }
        })
      )
    );

    const slide = el("div", { className: "cinema-doc-slide" }, [
      el("div", { className: "cinema-doc-eyebrow", text: `${item.era}  //  ${item.category}` }),
      el("h2", { className: "cinema-doc-headline", text: item.title }),
      el("p", { className: "cinema-doc-summary", text: item.summary }),
      el("div", { className: "cinema-doc-source", text: item.sourceNote }),
      el("div", { className: "cinema-doc-nav" }, [prevBtn, dots, nextBtn])
    ]);

    clearEl(overlayRoot);
    overlayRoot.appendChild(slide);
  }

  // ---------- MOVEMENT III: 65MM EMP BLACKOUT + INTERACTIVE TRACKING & HAND-CRANK PROOF ----------
  function renderMovementShot() {
    if (SIMULATION_CARTRIDGE.unityEmbedUrl) {
      const frame = el("iframe", {
        src: SIMULATION_CARTRIDGE.unityEmbedUrl,
        className: "cinema-unity-frame",
        title: SIMULATION_CARTRIDGE.label
      });
      overlayRoot.appendChild(frame);
      return;
    }

    let crank = 0; // 0..100 flywheel RPM progress (75% = 18 FPS armed threshold)
    let exposure = 0; // 0..100 optical lock progress while armed & in gate
    let captured = false;
    let devTimer = null;
    let crankRaf = null;
    let lastPullTime = 0;
    let lastFrameTime = performance.now();
    let stalledBannerUntil = 0;
    let lastTickSfx = 0;

    // 65mm viewfinder tracking state
    const VF_W = 480;
    const VF_H = 320;
    let aimX = VF_W / 2;
    let aimY = VF_H / 2;
    let targetAimX = VF_W / 2;
    let targetAimY = VF_H / 2;
    let specimenX = VF_W / 2;
    let specimenY = VF_H / 2;
    let simTime = Math.random() * 10;
    let empSurgeUntil = 0;
    let nextEmpSurgeAt = performance.now() + 5800;
    let lightningFlash = 0;
    const keysHeld = new Set();

    // Timing window constants (lawnmower / hand-crank momentum feel)
    const GRACE_MS = 460;   // Clicks within 460ms maintain/build RPM
    const STALL_MS = 1350;  // Waiting >1.35s stalls flywheel straight to 0%
    const ARMED_RPM = 75;   // 18 / 24 FPS required to expose 65mm gate
    const GATE_RADIUS = 68; // Optical framing tolerance in viewfinder px

    const blackout = el("div", { className: "cinema-emp-blackout" });
    const readout = el("div", {
      className: "cinema-crank-readout",
      text: "AIM VIEWFINDER AT SPECIMEN + CLICK / SPACE / SCROLL TO CRANK ≥ 18 FPS"
    });

    const polaroidCanvas = el("canvas", {
      className: "cinema-polaroid-canvas cinema-viewfinder-canvas",
      width: String(VF_W),
      height: String(VF_H),
      "aria-label": "Live 65mm optical viewfinder and developing proof"
    });
    const pCtx = polaroidCanvas.getContext("2d");

    const polaroidCap = el("div", {
      className: "cinema-polaroid-cap",
      text: "65MM MECHANICAL VIEWFINDER // TRACK SPECIMEN & CRANK TO EXPOSE"
    });

    const polaroidWrap = el("div", { className: "cinema-polaroid-wrap" }, [
      polaroidCanvas,
      polaroidCap
    ]);

    const proofImg = new Image();
    proofImg.src = "./src/assets/sky/impossible-shot.jpg";

    function renderProof(dev) {
      const w = polaroidCanvas.width;
      const h = polaroidCanvas.height;
      pCtx.fillStyle = "#0e0c0a";
      pCtx.fillRect(0, 0, w, h);

      if (dev > 0 && proofImg.complete && proofImg.naturalWidth > 0) {
        pCtx.save();
        pCtx.globalAlpha = dev;
        pCtx.filter = `contrast(${(1.05 + dev * 0.12).toFixed(2)}) brightness(${(0.35 + dev * 0.68).toFixed(2)}) saturate(${(0.4 + dev * 0.45).toFixed(2)})`;
        pCtx.drawImage(proofImg, 0, 0, w, h);
        pCtx.restore();
      }
    }

    function drawViewfinder(now, inGate, isArmed, isEmp) {
      const w = VF_W;
      const h = VF_H;

      // Nocturnal storm sky
      const sky = pCtx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, isEmp ? "#1c0909" : "#070b12");
      sky.addColorStop(1, isEmp ? "#2a1210" : "#121a24");
      pCtx.fillStyle = sky;
      pCtx.fillRect(0, 0, w, h);

      // Subtle lightning illumination wash
      if (lightningFlash > 0.01) {
        pCtx.fillStyle = `rgba(210, 232, 245, ${(lightningFlash * 0.24).toFixed(3)})`;
        pCtx.fillRect(0, 0, w, h);
      }

      // Faint storm cloud bands drifting across the sky
      pCtx.fillStyle = "rgba(180, 195, 210, 0.05)";
      for (let i = 0; i < 4; i++) {
        const bx = ((simTime * (14 + i * 5) + i * 130) % (w + 180)) - 90;
        const by = 45 + i * 68;
        pCtx.beginPath();
        pCtx.ellipse(bx, by, 110, 20, 0, 0, Math.PI * 2);
        pCtx.fill();
      }

      // Draw Occulonimbus specimen gliding in nocturnal sky
      pCtx.save();
      pCtx.translate(specimenX, specimenY);
      pCtx.rotate(Math.sin(simTime * 1.1) * 0.16);

      // Outer billowing canopy / disc
      const canopyR = 54 + Math.sin(simTime * 2.4) * 5;
      const bodyGrad = pCtx.createRadialGradient(0, 0, 4, 0, 0, canopyR);
      bodyGrad.addColorStop(0, "rgba(235, 244, 238, 0.28)");
      bodyGrad.addColorStop(0.55, "rgba(90, 115, 112, 0.38)");
      bodyGrad.addColorStop(1, "rgba(12, 18, 24, 0)");
      pCtx.fillStyle = bodyGrad;
      pCtx.beginPath();
      pCtx.ellipse(0, 0, canopyR * 1.15, canopyR * 0.56, 0, 0, Math.PI * 2);
      pCtx.fill();

      // Trailing ribbon silhouette
      pCtx.strokeStyle = inGate && isArmed ? "rgba(149, 230, 190, 0.65)" : "rgba(212, 164, 76, 0.32)";
      pCtx.lineWidth = 1.6;
      pCtx.beginPath();
      pCtx.moveTo(0, 14);
      pCtx.quadraticCurveTo(
        Math.sin(simTime * 4.5) * 18,
        36,
        Math.cos(simTime * 3.2) * 14,
        56
      );
      pCtx.stroke();

      // Core dark aperture + green inner eye
      pCtx.fillStyle = "rgba(8, 12, 14, 0.92)";
      pCtx.beginPath();
      pCtx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
      pCtx.fill();

      pCtx.fillStyle = inGate && isArmed ? "rgba(149, 230, 190, 0.95)" : "rgba(149, 230, 190, 0.45)";
      pCtx.fillRect(-7, -2.5, 14, 5);
      pCtx.restore();

      // 65mm Ground-Glass 2.20:1 Framing Lines
      pCtx.strokeStyle = "rgba(244, 239, 225, 0.22)";
      pCtx.lineWidth = 1;
      pCtx.strokeRect(24, 52, w - 48, h - 104);

      // Interactive Tripod Optical Gate Reticle at (aimX, aimY)
      const gateColor = isEmp
        ? "#ff6b5e"
        : inGate && isArmed
          ? "#95e6be"
          : inGate
            ? "#f2c94c"
            : "rgba(244, 239, 225, 0.62)";

      pCtx.save();
      pCtx.translate(aimX, aimY);

      // Corner brackets of the 65mm optical gate
      const b = 34;
      const len = 11;
      pCtx.strokeStyle = gateColor;
      pCtx.lineWidth = inGate && isArmed ? 2.2 : 1.5;
      pCtx.beginPath();
      pCtx.moveTo(-b, -b + len); pCtx.lineTo(-b, -b); pCtx.lineTo(-b + len, -b);
      pCtx.moveTo(b - len, -b); pCtx.lineTo(b, -b); pCtx.lineTo(b, -b + len);
      pCtx.moveTo(-b, b - len); pCtx.lineTo(-b, b); pCtx.lineTo(-b + len, b);
      pCtx.moveTo(b - len, b); pCtx.lineTo(b, b); pCtx.lineTo(b, b - len);
      pCtx.stroke();

      // Circular exposure lock arc around the optical reticle
      if (exposure > 0.5) {
        pCtx.strokeStyle = "#95e6be";
        pCtx.lineWidth = 3;
        pCtx.beginPath();
        pCtx.arc(0, 0, 44, -Math.PI / 2, -Math.PI / 2 + (exposure / 100) * Math.PI * 2);
        pCtx.stroke();
      }

      // Center hairlines
      pCtx.strokeStyle = gateColor;
      pCtx.lineWidth = 1;
      pCtx.beginPath();
      pCtx.moveTo(-12, 0); pCtx.lineTo(-4, 0);
      pCtx.moveTo(4, 0); pCtx.lineTo(12, 0);
      pCtx.moveTo(0, -12); pCtx.lineTo(0, -4);
      pCtx.moveTo(0, 4); pCtx.lineTo(0, 12);
      pCtx.stroke();
      pCtx.restore();

      // EMP interference scanlines during surge
      if (isEmp) {
        pCtx.fillStyle = "rgba(235, 86, 72, 0.16)";
        for (let y = 0; y < h; y += 6) {
          if (((y + Math.floor(now / 25)) % 12) < 4) {
            pCtx.fillRect(0, y, w, 2);
          }
        }
      }

      // Viewfinder HUD text
      pCtx.font = "bold 10px monospace";
      pCtx.fillStyle = isEmp ? "#ff7b6e" : "rgba(244, 239, 225, 0.78)";
      pCtx.fillText(
        isEmp ? "!! 400M EMP SURGE — MECHANICAL ONLY !!" : "65MM PANAVISION // MECHANICAL GATE",
        14,
        22
      );

      pCtx.fillStyle = inGate ? "#95e6be" : "#d4a44c";
      pCtx.fillText(inGate ? "GATE: ON TARGET" : "GATE: TRACK SPECIMEN", 14, h - 14);

      pCtx.fillStyle = exposure >= 65 ? "#95e6be" : "rgba(244, 239, 225, 0.78)";
      pCtx.textAlign = "right";
      pCtx.fillText(`EXPOSURE LOCK: ${Math.round(exposure)}%`, w - 14, h - 14);
      pCtx.textAlign = "left";
    }

    const crankFps = el("span", { className: "cinema-crank-fps", text: "00 / 24 FPS" });
    const gateStatus = el("span", { className: "cinema-gate-status", text: "TRACKING: SEARCHING" });
    const crankPct = el("span", { className: "cinema-crank-pct", text: "LOCK 0%" });

    const barFill = el("div", { className: "cinema-crank-bar-fill" });
    const barTrack = el("div", {
      className: "cinema-crank-bar-track",
      role: "progressbar",
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": "0",
      "aria-label": "65mm Shutter Crank Momentum"
    }, [
      el("div", { className: "cinema-crank-armed-zone", "aria-hidden": "true" }),
      barFill
    ]);

    const expFill = el("div", { className: "cinema-exp-bar-fill" });
    const expTrack = el("div", {
      className: "cinema-exp-bar-track",
      role: "progressbar",
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": "0",
      "aria-label": "65mm Optical Exposure Lock"
    }, [expFill]);

    const crankMeter = el("div", { className: "cinema-crank-meter" }, [
      el("div", { className: "cinema-crank-meta" }, [crankFps, gateStatus, crankPct]),
      barTrack,
      expTrack
    ]);

    const crankBtn = el("button", {
      type: "button",
      className: "cinema-crank-btn",
      text: "↻ CRANK 65MM SHUTTER [SPACE / CLICK VIEWFINDER]"
    });

    const oprahBtn = el("button", {
      type: "button",
      className: "cinema-oprah-unlock-btn",
      text: "CAVEAT EMPTOR →",
      onClick: () => {
        audio.playBroadcastBreach();
        if (typeof openOprahShot === "function") {
          openOprahShot();
        }
      }
    });
    oprahBtn.hidden = true;

    function syncMeterUI(now, inGate, isArmed) {
      const pct = Math.round(crank);
      const fps = Math.round((crank / 100) * 24);
      const expPct = Math.round(exposure);

      barFill.style.width = `${crank.toFixed(1)}%`;
      barTrack.setAttribute("aria-valuenow", String(pct));
      expFill.style.width = `${exposure.toFixed(1)}%`;
      expTrack.setAttribute("aria-valuenow", String(expPct));

      crankFps.textContent = `${String(fps).padStart(2, "0")} / 24 FPS${isArmed && !captured ? " [ARMED]" : ""}`;
      gateStatus.textContent = captured
        ? "EXPOSURE: VERIFIED"
        : inGate
          ? "GATE: IN FRAME"
          : "GATE: OFF TARGET";
      gateStatus.classList.toggle("is-on-target", inGate || captured);
      crankPct.textContent = `LOCK ${expPct}%`;

      barFill.classList.toggle("is-hot", isArmed && !captured);
      barFill.classList.toggle("is-locked", captured);
      expFill.classList.toggle("is-locked", captured);

      if (!captured) {
        blackout.style.opacity = String((0.9 - (crank / 100) * 0.56).toFixed(2));
        crankMeter.classList.toggle("is-stalled", now < stalledBannerUntil);
      }
    }

    function lockExposure() {
      captured = true;
      crank = 100;
      exposure = 100;
      audio.stopCrankEngine();
      audio.playShutterLock();
      audio.playLowPulse();
      engine.triggerLightning(1.0);
      blackout.style.opacity = "0.22";
      crankMeter.classList.remove("is-stalled");
      syncMeterUI(performance.now(), true, true);
      crankBtn.disabled = true;
      crankBtn.classList.add("is-locked");
      crankBtn.textContent = "✓ EXPOSURE LOCKED — DEVELOPING PLATE";
      polaroidCap.textContent = "65MM MECHANICAL PROOF // AGUA DULCE — NIGHT";
      readout.textContent = "SHUTTER FIRED AT 24 FPS! DEVELOPING 65MM NOCTURNAL EXPOSURE...";
      polaroidWrap.classList.add("is-revealed");

      let dev = 0.06;
      devTimer = window.setInterval(() => {
        dev = Math.min(1, dev + 0.06);
        renderProof(dev);
        if (dev >= 1) {
          window.clearInterval(devTimer);
          crankBtn.textContent = "✓ THE IMPOSSIBLE SHOT";
          readout.textContent = "PROOF CAPTURED // OCCULONIMBUS EDOEQUUS VERIFIED.";
          oprahBtn.hidden = false;
        }
      }, 190);
    }

    function pullCrank(baseGain, nudgeTowardSpecimen = false) {
      if (captured) return;
      const now = performance.now();
      const elapsed = lastPullTime > 0 ? now - lastPullTime : 0;
      lastPullTime = now;

      const resistance = crank > 78 ? 0.85 : 1.0;
      const rhythmBonus = elapsed > 0 && elapsed <= GRACE_MS ? 1.1 : 1.0;
      crank = Math.min(100, crank + baseGain * resistance * rhythmBonus);

      // Gentle tripod assist if clicking the bottom button directly
      if (nudgeTowardSpecimen) {
        targetAimX += (specimenX - targetAimX) * 0.25;
        targetAimY += (specimenY - targetAimY) * 0.25;
      }

      audio.startCrankEngine();
      audio.pulseCrankPull(crank / 100);
      audio.updateCrankEngine(crank / 100);
      lightningFlash = Math.min(1, lightningFlash + 0.35);
      engine.triggerLightning(0.24 + (crank / 100) * 0.45);

      crankBtn.classList.remove("is-pulling");
      void crankBtn.offsetWidth;
      crankBtn.classList.add("is-pulling");

      stalledBannerUntil = 0;
    }

    function tickCrank(now) {
      const dt = Math.min(0.1, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      if (!captured) {
        simTime += dt;
        lightningFlash = Math.max(0, lightningFlash - dt * 2.2);

        // Periodic EMP surge hazard while actively cranking
        if (crank > 25 && now >= nextEmpSurgeAt) {
          empSurgeUntil = now + 620;
          nextEmpSurgeAt = now + 5200 + Math.random() * 2800;
          audio.playLowPulse();
        }
        const isEmp = now < empSurgeUntil;

        // Smooth figure-8 nocturnal glide for the organism inside viewfinder
        specimenX = VF_W * 0.5 + Math.sin(simTime * 0.92) * 145 + Math.cos(simTime * 1.7) * 28;
        specimenY = VF_H * 0.5 + Math.sin(simTime * 1.48) * 74;

        // Keyboard tripod pan support
        const panSpeed = 240 * dt;
        if (keysHeld.has("ArrowLeft") || keysHeld.has("KeyA")) targetAimX -= panSpeed;
        if (keysHeld.has("ArrowRight") || keysHeld.has("KeyD")) targetAimX += panSpeed;
        if (keysHeld.has("ArrowUp") || keysHeld.has("KeyW")) targetAimY -= panSpeed;
        if (keysHeld.has("ArrowDown") || keysHeld.has("KeyS")) targetAimY += panSpeed;
        targetAimX = Math.max(40, Math.min(VF_W - 40, targetAimX));
        targetAimY = Math.max(40, Math.min(VF_H - 40, targetAimY));

        // Smooth tripod head inertia
        aimX += (targetAimX - aimX) * Math.min(1, dt * 11);
        aimY += (targetAimY - aimY) * Math.min(1, dt * 11);

        // Flywheel RPM decay & stall physics
        if (crank > 0) {
          const sincePull = now - lastPullTime;
          const empDrag = isEmp ? 1.38 : 1.0;

          if (sincePull > STALL_MS) {
            crank = 0;
            lastPullTime = 0;
            stalledBannerUntil = now + 900;
            audio.stallCrankEngine();
          } else if (sincePull > GRACE_MS) {
            const overdue = (sincePull - GRACE_MS) / 1000;
            const decayRate = (44 + overdue * 60) * empDrag;
            crank = Math.max(0, crank - decayRate * dt);
            audio.updateCrankEngine(crank / 100);
            if (crank <= 0.1) {
              crank = 0;
              lastPullTime = 0;
              stalledBannerUntil = now + 900;
              audio.stallCrankEngine();
            }
          } else {
            crank = Math.max(0, crank - 4.2 * empDrag * dt);
            audio.updateCrankEngine(crank / 100);
          }
        }

        const isArmed = crank >= ARMED_RPM;
        const dist = Math.hypot(specimenX - aimX, specimenY - aimY);
        const inGate = dist <= GATE_RADIUS;

        // Exposure lock builds when BOTH armed (>=18 FPS) and tracking specimen in gate
        if (isArmed && inGate) {
          const lockRate = isEmp ? 36 : 64; // ~1.55s steady lock to capture
          exposure = Math.min(100, exposure + lockRate * dt);
          if (now - lastTickSfx > 140) {
            lastTickSfx = now;
            audio.playProjectorClack();
          }
          if (exposure >= 100) {
            lockExposure();
            crankRaf = window.requestAnimationFrame(tickCrank);
            return;
          }
        } else {
          exposure = Math.max(0, exposure - 17 * dt);
        }

        // Contextual guidance readout
        if (now < stalledBannerUntil) {
          readout.textContent = "FLYWHEEL STALLED (0%) // PUMP SPACE OR CLICK VIEWFINDER TO RESTART";
        } else if (isEmp) {
          readout.textContent = "EMP SURGE! ELECTRONICS DEAD — KEEP HAND-CRANKING 65MM GATE!";
        } else if (isArmed && inGate) {
          readout.textContent = "EXPOSING 65MM PLATE! HOLD SPECIMEN IN GATE & KEEP CRANKING!";
        } else if (isArmed && !inGate) {
          readout.textContent = "24 FPS ARMED — PAN VIEWFINDER ONTO THE SPECIMEN TO LOCK EXPOSURE!";
        } else if (inGate && crank > 0) {
          readout.textContent = "ON TARGET! CRANK FASTER ABOVE 18 FPS TO ARM SHUTTER!";
        } else {
          readout.textContent = "AIM VIEWFINDER AT SPECIMEN + CLICK / SPACE / SCROLL TO CRANK ≥ 18 FPS";
        }

        drawViewfinder(now, inGate, isArmed, isEmp);
        syncMeterUI(now, inGate, isArmed);
      }

      crankRaf = window.requestAnimationFrame(tickCrank);
    }
    crankRaf = window.requestAnimationFrame(tickCrank);

    function onViewfinderMove(e) {
      if (captured) return;
      const rect = polaroidCanvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetAimX = ((e.clientX - rect.left) / rect.width) * VF_W;
      targetAimY = ((e.clientY - rect.top) / rect.height) * VF_H;
    }

    function onViewfinderDown(e) {
      if (captured) return;
      onViewfinderMove(e);
      pullCrank(15, false);
    }

    polaroidCanvas.addEventListener("pointermove", onViewfinderMove);
    polaroidCanvas.addEventListener("pointerdown", onViewfinderDown);
    crankBtn.addEventListener("click", () => pullCrank(16, true));

    function onWheel(e) {
      if (Math.abs(e.deltaY) > 2) pullCrank(7, false);
    }

    function onKeyDown(e) {
      if (captured) return;
      if (e.code === "Space") {
        e.preventDefault();
        pullCrank(15, false);
      } else if (
        ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)
      ) {
        keysHeld.add(e.code);
      }
    }

    function onKeyUp(e) {
      keysHeld.delete(e.code);
    }

    const stage = el("div", { className: "cinema-shot-stage" }, [
      blackout,
      el("div", { className: "cinema-shot-inner" }, [
        polaroidWrap,
        el("div", { className: "cinema-crank-deck" }, [
          crankMeter,
          crankBtn,
          readout,
          oprahBtn
        ])
      ])
    ]);

    stage.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    overlayRoot.appendChild(stage);

    movementCleanup = () => {
      polaroidCanvas.removeEventListener("pointermove", onViewfinderMove);
      polaroidCanvas.removeEventListener("pointerdown", onViewfinderDown);
      stage.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      if (crankRaf) window.cancelAnimationFrame(crankRaf);
      if (devTimer) window.clearInterval(devTimer);
      audio.stopCrankEngine();
    };
  }

  renderMovementOrganism();

  return () => {
    clearMovement();
    window.removeEventListener("pointermove", onPointerMove);
    if (engine) {
      engine.dispose();
    }
    if (mountEl && (ownsMount || mountEl.parentNode)) {
      mountEl.remove();
    }
  };
}
