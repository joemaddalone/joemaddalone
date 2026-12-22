/**
 * Preloader Overture:
 * Actual 1878 Eadweard Muybridge Plate 626 galloping horse frames (actual_frames.jpg)
 * gliding across the progress rule -> 98% stutter -> upright red sneaker drop ->
 * iris-wipe into Agua Dulce sky hub.
 */

import { el } from "./dom.js";
import { audio } from "./audio.js";

const COLS = [
  { x: 20, w: 181 },
  { x: 210, w: 183 },
  { x: 401, w: 183 },
  { x: 593, w: 185 }
];
const ROWS = [
  { y: 17, h: 117 },
  { y: 141, h: 118 },
  { y: 266, h: 119 }
];

export function mountPreloader(root, onComplete) {
  let finished = false;
  let pct = 0;
  let rafTimer = null;

  const horseCanvas = el("canvas", {
    className: "preloader-horse-canvas",
    width: "92",
    height: "58",
    "aria-hidden": "true"
  });
  const ctx = horseCanvas.getContext("2d");

  const sheetImg = new Image();
  let sheetReady = false;
  sheetImg.addEventListener("load", () => {
    sheetReady = true;
    drawFrame(0);
  });
  sheetImg.src = "./src/assets/haywoods/actual_frames.jpg";

  function drawFrame(idx) {
    const w = horseCanvas.width;
    const h = horseCanvas.height;
    ctx.fillStyle = "#16120d";
    ctx.fillRect(0, 0, w, h);
    if (!sheetReady) return;
    // Use frames 0..10 (the 11 active gallop poses; frame 12 is standing still)
    const frameIdx = idx % 11;
    const col = COLS[frameIdx % 4];
    const row = ROWS[Math.floor(frameIdx / 4)];
    ctx.drawImage(sheetImg, col.x, row.y, col.w, row.h, 0, 0, w, h);
  }

  const pctLabel = el("span", { text: "BUFFERING 000KB // 00%" });
  const statusLabel = el("span", { text: "PLATE 626 : MOTION STUDY" });

  const skipBtn = el("button", {
    type: "button",
    className: "preloader-skip",
    text: "ENTER ARCHIVE [AUDIO ON]",
    onClick: () => finishNow()
  });

  const track = el("div", { className: "preloader-track" }, [horseCanvas]);
  const meta = el("div", { className: "preloader-meta" }, [pctLabel, statusLabel]);
  const scene = el("div", { className: "preloader-scene" }, [track, meta, skipBtn]);

  root.appendChild(scene);

  function finishNow() {
    if (finished) return;
    finished = true;
    window.clearInterval(rafTimer);
    audio.ensureUnlocked();
    audio.playProjectorClack();
    onComplete();
  }

  let gallopTick = 0;
  rafTimer = window.setInterval(() => {
    if (finished) return;
    gallopTick += 1;

    if (pct < 98) {
      pct = Math.min(98, pct + (pct > 82 ? 2 : 5));
      const kb = Math.round((pct / 100) * 184);
      pctLabel.textContent = `BUFFERING ${String(kb).padStart(3, "0")}KB // ${String(pct).padStart(2, "0")}%`;

      drawFrame(gallopTick);
      const trackWidth = Math.max(180, track.clientWidth - 104);
      const x = (pct / 100) * trackWidth;
      horseCanvas.style.transform = `translateX(${x.toFixed(1)}px)`;
    } else {
      // 98% stutter -> 100% ready -> wait for user click to unlock audio & enter stage
      window.clearInterval(rafTimer);
      statusLabel.textContent = "SIGNAL STUTTER // 98%";

      window.setTimeout(() => {
        if (finished) return;
        pctLabel.textContent = "BUFFERING 184KB // 100%";
        statusLabel.textContent = "APERTURE READY — CLICK TO ENTER";
        skipBtn.classList.add("is-ready");
        skipBtn.focus();
      }, 420);
    }
  }, 65);

  return () => {
    finished = true;
    window.clearInterval(rafTimer);
  };
}
