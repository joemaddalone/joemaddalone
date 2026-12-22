/**
 * Cursor-scrubbed 35mm horse motion filmstrip using the actual 1878 Eadweard Muybridge
 * Plate 626 frames (assets/haywoods/actual_frames.jpg, 4x3 grid).
 * - Mouseout unhighlights all frames cleanly.
 * - Only on Tray 03 (Field Archive), Frame 11 displays a slight persistent highlight
 *   on the cloud anomaly in the upper sky and becomes clickable to unlock the sealed file.
 */

import { el } from "../dom.js";
import { audio } from "../audio.js";

const TOTAL_FRAMES = 12;
const ANOMALY_INDEX = 10; // Frame 11 (1-indexed)

// Exact inner crop coordinates (x, y, w, h) for the 4x3 grid in actual_frames.jpg (800x485)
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

export function createFilmstripDeck() {
  const frameReadout = el("span", { text: "SCRUB HORIZONTALLY TO ANIMATE" });
  const hint = el("span", { text: "PLATE 626 (1878) // ALISTAIR E. HAYWOOD — 24FPS" });
  const bar = el("div", { className: "filmstrip-bar" }, [frameReadout, hint]);
  const canvas = el("canvas", {
    className: "filmstrip-canvas",
    width: "860",
    height: "92",
    "aria-label": "Scrubbable 35mm Muybridge Plate 626 filmstrip"
  });

  const deck = el("div", { className: "filmstrip-deck" }, [bar, canvas]);
  const ctx = canvas.getContext("2d");

  let activeFrame = -1;
  let anomalyEnabled = false;
  let onAnomalyClick = null;

  const sheetImg = new Image();
  let sheetReady = false;
  sheetImg.addEventListener("load", () => {
    sheetReady = true;
    render();
  });
  sheetImg.src = "./src/assets/haywoods/actual_frames.jpg";

  function updateReadout() {
    if (activeFrame < 0) {
      frameReadout.textContent = "SCRUB HORIZONTALLY TO ANIMATE";
      return;
    }
    const showAnomaly = anomalyEnabled && activeFrame === ANOMALY_INDEX;
    const extra = showAnomaly ? " — [ANOMALY IN SKY — CLICK FRAME 11]" : "";
    frameReadout.textContent = `FRAME ${String(activeFrame + 1).padStart(2, "0")} / ${TOTAL_FRAMES}${extra}`;
  }

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#0e0b08";
    ctx.fillRect(0, 0, w, h);

    const frameW = w / TOTAL_FRAMES;

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const x = i * frameW;
      const isActive = i === activeFrame;
      const isAnomalyFrame = anomalyEnabled && i === ANOMALY_INDEX;

      // Sprocket holes top & bottom (only highlight on active hover)
      ctx.fillStyle = isActive ? "#d4a44c" : "#3a3025";
      ctx.fillRect(x + 8, 4, 10, 6);
      ctx.fillRect(x + frameW - 18, 4, 10, 6);
      ctx.fillRect(x + 8, h - 10, 10, 6);
      ctx.fillRect(x + frameW - 18, h - 10, 10, 6);

      const bx = x + 4;
      const by = 15;
      const bw = frameW - 8;
      const bh = h - 30;

      // Frame exposure box
      ctx.fillStyle = "#1c1610";
      ctx.fillRect(bx, by, bw, bh);

      if (sheetReady) {
        const col = COLS[i % 4];
        const row = ROWS[Math.floor(i / 4)];
        ctx.save();
        ctx.globalAlpha = isActive ? 1.0 : 0.78;
        ctx.drawImage(sheetImg, col.x, row.y, col.w, row.h, bx, by, bw, bh);
        ctx.restore();
      }

      // Frame border (only highlight on active hover)
      ctx.strokeStyle = isActive ? "#e5c685" : "rgba(230, 210, 175, 0.24)";
      ctx.lineWidth = isActive ? 1.8 : 1;
      ctx.strokeRect(bx, by, bw, bh);

      // Only show the subtly highlighted cloud anomaly on Frame 11 when on Field Archive
      if (isAnomalyFrame) {
        ctx.save();
        const cx = x + frameW / 2;
        const cy = by + 11;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 20);
        grad.addColorStop(0, "rgba(255, 246, 210, 0.72)");
        grad.addColorStop(1, "rgba(255, 246, 210, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 21, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isActive ? "#fffaf0" : "#f3ebd4";
        ctx.strokeStyle = "rgba(92, 68, 44, 0.45)";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 12, 4, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 4.5, cy - 2, 5.5, 3, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 3.5, cy - 2, 6.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function getFrameFromPointer(clientX) {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.floor(ratio * TOTAL_FRAMES);
  }

  function updateFromPointer(clientX) {
    const next = getFrameFromPointer(clientX);
    if (next !== activeFrame) {
      activeFrame = next;
      audio.playProjectorClack();
      updateReadout();
      render();
    }
    canvas.style.cursor = anomalyEnabled && next === ANOMALY_INDEX ? "pointer" : "ew-resize";
  }

  canvas.addEventListener("pointermove", (e) => updateFromPointer(e.clientX));
  canvas.addEventListener("pointerleave", () => {
    if (activeFrame !== -1) {
      activeFrame = -1;
      canvas.style.cursor = "ew-resize";
      updateReadout();
      render();
    }
  });
  canvas.addEventListener("pointerdown", (e) => {
    const idx = getFrameFromPointer(e.clientX);
    updateFromPointer(e.clientX);
    if (anomalyEnabled && idx === ANOMALY_INDEX && typeof onAnomalyClick === "function") {
      onAnomalyClick();
    }
  });

  render();

  return {
    node: deck,
    setAnomalyMode(enabled, clickHandler = null) {
      anomalyEnabled = Boolean(enabled);
      onAnomalyClick = clickHandler;
      updateReadout();
      render();
    }
  };
}
