/**
 * THE BAD MIRACLE — Main Optical Stage Controller (Slice 01 Prototype)
 */

import { clearEl, el } from "./dom.js";
import { audio } from "./audio.js";
import { runTransition } from "./transitions.js";
import { runApertureSwallow } from "./transitions/apertureSwallow.js";
import { subscribeDiscovery, unlockAllForTesting } from "./state.js";
import { mountPreloader } from "./preloader.js?v=11";
import { mountSkyHub } from "./scenes/skyHub.js?v=5";
import { mountHaywoods } from "./scenes/haywoods.js?v=13";
import { mountGordys } from "./scenes/gordys.js?v=13";
import { mountJupiters } from "./scenes/jupiters.js?v=3";
import { mountSkyDeep } from "./scenes/skyDeep.js?v=5";
import { mountOprahShot } from "./scenes/oprahShot.js?v=11";
import { REELS } from "./data/artifacts.js";

const sceneRoot = document.getElementById("scene-root");
const stageFrame = document.getElementById("stage-frame");
const viewport = document.getElementById("stage-viewport");
const transitionLayer = document.getElementById("transition-layer");
const hudReelLabel = document.getElementById("hud-reel-label");
const hudCoords = document.getElementById("hud-coords");
const hudStatus = document.getElementById("hud-status");
const hudFrame = document.getElementById("hud-frame");
const reticle = document.getElementById("reticle-center");
const reelButtons = Array.from(document.querySelectorAll(".reel-btn"));
const grainCanvas = document.getElementById("grain-canvas");

const SCENE_MAP = {
  sky: mountSkyHub,
  haywoods: mountHaywoods,
  gordys: mountGordys,
  jupiters: mountJupiters,
  skyDeep: mountSkyDeep,
  oprah: mountOprahShot
};

let currentSceneId = null;
let currentCleanup = null;
let isTransitioning = false;

function updateHudForScene(sceneId) {
  const reel = REELS.find((r) => r.id === sceneId);
  if (reel) {
    hudReelLabel.textContent = `${reel.code} : ${reel.name}`;
  }
  reelButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.scene === sceneId);
  });
}

function mountSceneImmediate(sceneId, extraContext = {}) {
  if (typeof currentCleanup === "function") {
    currentCleanup();
    currentCleanup = null;
  }
  clearEl(sceneRoot);
  currentSceneId = sceneId;
  updateHudForScene(sceneId);
  const mountFn = SCENE_MAP[sceneId];
  if (mountFn) {
    currentCleanup = mountFn(sceneRoot, {
      navigate,
      triggerSkyEvent,
      collapseToArchive,
      openOprahShot,
      returnToSky,
      returnToArchive: collapseToArchive,
      ...extraContext
    });
  }
}

function openOprahShot() {
  if (isTransitioning || currentSceneId === "oprah") return;
  isTransitioning = true;
  const flash = el("div", { className: "oprah-flash-breach", "aria-hidden": "true" });
  document.body.appendChild(flash);
  document.body.classList.add("is-sky-expanded");
  stageFrame.style.transform = "";
  document.title = "THE OPRAH SHOT // PUBLIC FORENSIC RELEASE (2026)";
  mountSceneImmediate("oprah");
  window.setTimeout(() => {
    flash.remove();
    isTransitioning = false;
  }, 400);
}

function returnToSky() {
  if (isTransitioning || currentSceneId === "skyDeep") return;
  isTransitioning = true;
  document.body.classList.add("is-sky-expanded");
  stageFrame.style.transform = "";
  document.title = "THE BAD MIRACLE // OCCULONIMBUS EDOEQUUS";
  mountSceneImmediate("skyDeep");
  isTransitioning = false;
}

function triggerSkyEvent() {
  if (isTransitioning || currentSceneId === "skyDeep") return;
  isTransitioning = true;
  runApertureSwallow({
    stageFrame,
    hudReelLabel,
    hudStatus,
    onRevealSky: (skyEngine, threeMount) => {
      mountSceneImmediate("skyDeep", { skyEngine, threeMount });
      isTransitioning = false;
    }
  });
}

function collapseToArchive() {
  if (isTransitioning) return;
  document.body.classList.remove("is-sky-expanded");
  document.title = "THE BAD MIRACLE // AGUA DULCE ARCHIVE 02";
  hudStatus.replaceChildren(el("span", { className: "rec-dot" }), "LIVE");
  fitStageToViewport();
  navigate("sky", "iris");
}

function navigate(sceneId, transitionType = "iris") {
  if (isTransitioning || sceneId === currentSceneId) return;
  if (!SCENE_MAP[sceneId]) return;

  isTransitioning = true;
  runTransition(transitionLayer, transitionType, () => {
    mountSceneImmediate(sceneId);
  });

  window.setTimeout(() => {
    isTransitioning = false;
  }, 560);
}

// Footer alignment pips + per-reel completion indicators + Sky anomaly state
const hudPips = document.getElementById("hud-pips");
const skyReelBtn = document.querySelector('.reel-btn[data-scene="sky"]');

const WORLD_HINTS = {
  haywoods: {
    locked: "01.HAYWOOD — UNLOCK PENDING: Inspect Field Archive filmstrip anomaly",
    unlocked: "01.HAYWOOD — ARCHIVE UNLOCKED ✓"
  },
  gordys: {
    locked: "02.GORDY — UNLOCK PENDING: Unlock restricted tapes in Cast Binder",
    unlocked: "02.GORDY — ARCHIVE UNLOCKED ✓"
  },
  jupiters: {
    locked: "03.JUPITER — UNLOCK PENDING: Win VIP stub at Wishing Well & open Star Lasso",
    unlocked: "03.JUPITER — ARCHIVE UNLOCKED ✓"
  }
};

const hudPipsCount = el("span", { className: "hud-pips-count", text: "0/3" });
if (hudPips) {
  hudPips.appendChild(hudPipsCount);
}

const pipEntries = ["haywoods", "gordys", "jupiters"].map((worldId) => {
  const pip = el("span", {
    className: "hud-pip",
    dataset: { world: worldId },
    title: WORLD_HINTS[worldId].locked
  });
  if (hudPips) hudPips.appendChild(pip);
  const btn = document.querySelector(`.reel-btn[data-scene="${worldId}"]`);
  const dot = btn ? btn.querySelector(".reel-status-dot") : null;
  return { worldId, pip, btn, dot };
});

const prevUnlocked = new Set();
let wasSkyReady = false;
subscribeDiscovery((snap) => {
  if (hudPipsCount) {
    hudPipsCount.textContent = `${snap.count}/${snap.total}`;
  }
  if (hudPips) {
    hudPips.classList.toggle("is-complete", snap.skyReady);
    hudPips.title = snap.skyReady
      ? "All 3 archives unlocked — return to 00.SKY and look up at the cloud"
      : `Archive keys unlocked: ${snap.count} of ${snap.total} (complete all 3 reels to align 00.SKY)`;
  }

  pipEntries.forEach(({ worldId, pip, btn, dot }) => {
    const isUnlocked = Boolean(snap[worldId]);
    const justUnlocked = isUnlocked && !prevUnlocked.has(worldId);
    if (isUnlocked) prevUnlocked.add(worldId);

    pip.classList.toggle("is-lit", isUnlocked);
    pip.title = isUnlocked ? WORLD_HINTS[worldId].unlocked : WORLD_HINTS[worldId].locked;

    if (btn) {
      btn.classList.toggle("is-unlocked", isUnlocked);
      btn.title = isUnlocked ? WORLD_HINTS[worldId].unlocked : WORLD_HINTS[worldId].locked;
      if (dot) {
        dot.textContent = isUnlocked ? "✓" : "";
      }
      if (justUnlocked) {
        btn.classList.remove("just-unlocked");
        void btn.offsetWidth;
        btn.classList.add("just-unlocked");
      }
    }
  });

  if (skyReelBtn) {
    skyReelBtn.textContent = snap.skyReady ? "00.SKY [ANOMALY]" : "00.SKY";
    skyReelBtn.classList.toggle("is-anomaly", snap.skyReady);
    skyReelBtn.title = snap.skyReady
      ? "All 3 archives aligned — click 00.SKY and look up at the cloud"
      : `00.SKY — Unlock all 3 archives (${snap.count}/${snap.total}) to align the cloud`;
  }
  if (snap.skyReady && !wasSkyReady) {
    audio.playLowPulse();
  }
  wasSkyReady = snap.skyReady;
});

// Subtle procedural 35mm film grain overlay
function startFilmGrain() {
  const ctx = grainCanvas.getContext("2d");
  grainCanvas.width = 160;
  grainCanvas.height = 120;

  window.setInterval(() => {
    const img = ctx.createImageData(grainCanvas.width, grainCanvas.height);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.random() * 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, 90);
}

// Auto-unlock Web Audio on the very first user gesture (sound is ALWAYS ON)
function unlockAudioOnce() {
  audio.ensureUnlocked();
}
window.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
window.addEventListener("keydown", unlockAudioOnce, { passive: true });

// Wire HUD reel buttons
reelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.scene;
    const reel = REELS.find((r) => r.id === target);
    navigate(target, reel ? reel.transition : "iris");
  });
});

viewport.addEventListener("pointermove", (e) => {
  const rect = viewport.getBoundingClientRect();
  const scaleX = rect.width / Math.max(1, viewport.offsetWidth);
  const scaleY = rect.height / Math.max(1, viewport.offsetHeight);
  const x = Math.max(0, Math.min(999, Math.round((e.clientX - rect.left) / scaleX)));
  const y = Math.max(0, Math.min(999, Math.round((e.clientY - rect.top) / scaleY)));
  hudCoords.textContent = `X: ${String(x).padStart(3, "0")} Y: ${String(y).padStart(3, "0")}`;

  // Subtle parallax drift on center optical reticle
  const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 14;
  const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 14;
  reticle.style.transform = `translate(calc(-50% + ${nx.toFixed(1)}px), calc(-50% + ${ny.toFixed(1)}px))`;
});

// Scale the native 4:3 optical stage proportionally to ~75% of window height on desktop
function fitStageToViewport() {
  if (document.body.classList.contains("is-sky-expanded") || window.innerWidth <= 720) {
    stageFrame.style.transform = "";
    return;
  }
  const baseW = stageFrame.offsetWidth || 960;
  const baseH = stageFrame.offsetHeight || 768;
  const targetH = window.innerHeight * 0.78;
  const maxW = window.innerWidth * 0.92;
  const scale = Math.min(targetH / baseH, maxW / baseW);
  stageFrame.style.transform = `scale(${scale.toFixed(4)})`;
}

window.addEventListener("resize", fitStageToViewport);

// Keyboard shortcuts: Esc closes index or skips preloader; 0-3 jump reels; Shift+S dev unlock
window.addEventListener("keydown", (e) => {
  if (e.shiftKey && (e.key === "O" || e.key === "o")) {
    openOprahShot();
    return;
  }
  if (e.shiftKey && (e.key === "S" || e.key === "s")) {
    unlockAllForTesting();
    if (currentSceneId === "sky") {
      mountSceneImmediate("sky");
    } else if (currentSceneId && currentSceneId !== "skyDeep") {
      navigate("sky", "iris");
    }
    return;
  }
  if (e.key === "Escape") {
    if (!currentSceneId) {
      startMainStage();
    }
  } else if (e.key === "0") {
    navigate("sky", "iris");
  } else if (e.key === "1") {
    navigate("haywoods", "shutter");
  } else if (e.key === "2") {
    navigate("gordys", "ntsc");
  } else if (e.key === "3") {
    navigate("jupiters", "lasso");
  }
});

// 24fps-style running frame counter in footer
let frameCounter = 0;
window.setInterval(() => {
  frameCounter = (frameCounter + 1) % 480;
  hudFrame.textContent = `FRM ${String(frameCounter).padStart(4, "0")} / 0480`;
}, 84);

function startMainStage() {
  if (currentSceneId) return;
  hudStatus.replaceChildren(el("span", { className: "rec-dot" }), "LIVE");
  runTransition(transitionLayer, "iris", () => {
    mountSceneImmediate("sky");
  });
}

// Bootstrap
fitStageToViewport();
startFilmGrain();
currentCleanup = mountPreloader(sceneRoot, () => {
  startMainStage();
});
