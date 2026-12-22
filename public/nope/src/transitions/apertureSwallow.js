/**
 * Seamless 35mm Celluloid Melt & Ingestion Transition into 3D Three.js Sky.
 * Zero hard cuts, zero abrupt UI swaps, zero white-flash crutch:
 * 1. Mounts the live 3D Three.js storm + unfurling organism BEHIND the 2002 stage immediately.
 * 2. Jams the 35mm gate on the 2002 stage (micro-jitter + EMP power-down).
 * 3. Burns an organic, molten 35mm celluloid hole directly through the cloud's exact screen
 *    coordinates using a synced radial mask on `.surround` + glowing molten blister Canvas edge,
 *    while the 2002 UI warps & gets ingested inward into the live 3D organism behind it.
 * 4. Once the 2002 stage is completely devoured, fades in the whisper-quiet 04. THE SKY overlay
 *    atop the already-running Three.js 3D world.
 */

import { el } from "../dom.js";
import { audio } from "../audio.js";
import { SkyThreeEngine } from "../three/skyEngine.js";

export function runApertureSwallow({ stageFrame, hudReelLabel, hudStatus, onRevealSky }) {
  const origTitle = document.title;
  document.title = "--- // 400M EMP";
  audio.playEmpPowerDown();

  if (hudReelLabel) hudReelLabel.textContent = "NO SIGNAL // 400M EMP RADIUS";
  if (hudStatus) hudStatus.textContent = "OFFLINE";

  const surround = document.getElementById("app");
  const cloudEl = document.querySelector(".lone-cloud");
  const skyScene = document.querySelector(".sky-scene");

  // Exact screen center of the stationary cloud where the celluloid burn erupts
  let originX = window.innerWidth * 0.5;
  let originY = window.innerHeight * 0.34;
  if (cloudEl) {
    const cRect = cloudEl.getBoundingClientRect();
    originX = cRect.left + cRect.width / 2;
    originY = cRect.top + cRect.height / 2;
  }

  // 1. Ignite the live 3D Three.js world BEHIND the 2002 UI immediately
  const threeMount = el("div", { className: "three-sky-mount is-behind-2002" });
  document.body.appendChild(threeMount);
  const engine = new SkyThreeEngine(threeMount);
  engine.setMode("rupture");

  // Put `.surround` in a dedicated stacking layer above `.three-sky-mount` so the mask reveals 3D
  if (surround) {
    surround.classList.add("is-melting-out");
  }
  if (skyScene) {
    skyScene.classList.add("is-inhaling");
  }

  // Molten 35mm celluloid blister edge canvas
  const burnCanvas = el("canvas", { className: "melt-burn-canvas", "aria-hidden": "true" });
  document.body.appendChild(burnCanvas);
  const bCtx = burnCanvas.getContext("2d");
  burnCanvas.width = window.innerWidth;
  burnCanvas.height = window.innerHeight;

  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  ) + 120;

  let rafId = null;
  let startTs = null;
  let vortexStarted = false;
  let finished = false;

  // Draw an organic, molten, wobbly 35mm film-burn blister perimeter at radius `r`
  function drawBurnEdge(r, elapsed, fadeOut) {
    const w = burnCanvas.width;
    const h = burnCanvas.height;
    bCtx.clearRect(0, 0, w, h);
    if (r <= 2 || fadeOut <= 0.01) return;

    const t = elapsed * 0.004;
    const steps = 96;

    bCtx.save();
    bCtx.globalAlpha = fadeOut;
    bCtx.translate(originX, originY);

    // Build organic charred/molten ring path
    function traceWobblyRing(radiusOffset, amp) {
      bCtx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const wobble =
          Math.sin(a * 5 + t * 1.4) * amp +
          Math.cos(a * 11 - t * 2.1) * (amp * 0.45) +
          Math.sin(a * 19 + t * 0.9) * (amp * 0.2);
        const rad = Math.max(1, r + radiusOffset + wobble);
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) bCtx.moveTo(x, y);
        else bCtx.lineTo(x, y);
      }
      bCtx.closePath();
    }

    // Outer charred dark-sepia film blister halo (softened like real scorching celluloid)
    bCtx.filter = "blur(9px)";
    traceWobblyRing(20, 16);
    bCtx.strokeStyle = "rgba(24, 9, 3, 0.94)";
    bCtx.lineWidth = 42;
    bCtx.stroke();

    // Molten amber-orange celluloid burn band
    bCtx.filter = "blur(4px)";
    traceWobblyRing(6, 12);
    bCtx.strokeStyle = "rgba(232, 122, 28, 0.9)";
    bCtx.lineWidth = 16;
    bCtx.stroke();

    // White-hot inner gate-burn lip
    bCtx.filter = "blur(1.2px)";
    traceWobblyRing(-2, 9);
    bCtx.strokeStyle = "rgba(255, 248, 224, 0.96)";
    bCtx.lineWidth = 4;
    bCtx.stroke();
    bCtx.filter = "none";

    bCtx.restore();
  }

  function step(ts) {
    if (!startTs) startTs = ts;
    const elapsed = ts - startTs;

    // Phase A (0..520ms): 35mm gate jam micro-jitter on the 2002 stage
    if (elapsed < 520) {
      const jx = (Math.random() - 0.5) * 6;
      const jy = (Math.random() - 0.5) * 4;
      if (stageFrame) {
        stageFrame.style.filter = `sepia(${(elapsed / 520 * 0.65).toFixed(2)}) contrast(${(1 + elapsed / 520 * 0.35).toFixed(2)})`;
        stageFrame.style.marginLeft = `${jx.toFixed(1)}px`;
        stageFrame.style.marginTop = `${jy.toFixed(1)}px`;
      }
    }

    // Phase B (520..2950ms): Organic celluloid burn expands through the cloud + ingests 2002 UI
    if (elapsed >= 520) {
      if (!vortexStarted) {
        vortexStarted = true;
        audio.playApertureVortex();
        engine.triggerLightning(0.85);
      }

      const rawP = Math.min(1, (elapsed - 520) / 2400);
      // Slow blister ignite -> accelerating ingestion sweep
      const ease = rawP < 0.25
        ? Math.pow(rawP / 0.25, 2) * 0.14
        : 0.14 + Math.pow((rawP - 0.25) / 0.75, 2.15) * 0.86;

      const r = ease * maxRadius;
      const feather = 26 + ease * 48;

      if (surround) {
        const maskVal = `radial-gradient(circle at ${originX.toFixed(1)}px ${originY.toFixed(1)}px, transparent ${r.toFixed(1)}px, black ${(r + feather).toFixed(1)}px)`;
        surround.style.maskImage = maskVal;
        surround.style.webkitMaskImage = maskVal;
      }

      // Gently warp/ingest the remaining 2002 frame inward as it melts away
      if (stageFrame) {
        stageFrame.style.marginLeft = "0px";
        stageFrame.style.marginTop = "0px";
        const blurPx = (ease * 5).toFixed(1);
        stageFrame.style.filter = `sepia(${(0.65 + ease * 0.35).toFixed(2)}) contrast(1.35) blur(${blurPx}px)`;
      }

      const edgeFade = rawP > 0.85 ? Math.max(0, 1 - (rawP - 0.85) / 0.15) : 1;
      drawBurnEdge(r, elapsed, edgeFade);

      // Phase C (2950ms): 2002 UI is completely devoured -> seamlessly hand off to 04. THE SKY
      if (rawP >= 1 && !finished) {
        finished = true;
        burnCanvas.remove();

        if (surround) {
          surround.classList.remove("is-melting-out");
          surround.style.maskImage = "";
          surround.style.webkitMaskImage = "";
        }
        if (stageFrame) {
          stageFrame.style.filter = "";
          stageFrame.style.transform = "";
        }

        threeMount.classList.remove("is-behind-2002");
        document.body.classList.add("is-sky-expanded");
        engine.setMode("organism");
        document.title = "OCCULONIMBUS EDOEQUUS // THE SKY";

        if (typeof onRevealSky === "function") {
          onRevealSky(engine, threeMount);
        }
        return;
      }
    }

    rafId = window.requestAnimationFrame(step);
  }

  rafId = window.requestAnimationFrame(step);

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    burnCanvas.remove();
    if (surround) {
      surround.classList.remove("is-melting-out");
      surround.style.maskImage = "";
      surround.style.webkitMaskImage = "";
    }
    if (stageFrame) {
      stageFrame.style.filter = "";
      stageFrame.style.marginLeft = "";
      stageFrame.style.marginTop = "";
    }
    if (document.title === "--- // 400M EMP") {
      document.title = origTitle;
    }
  };
}
