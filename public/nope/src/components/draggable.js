/**
 * Draggable physical artifact controller for the optical stage.
 * Keeps cards clamped inside the stage viewport and elevates z-index on grab.
 */

import { audio } from "../audio.js";

let topZ = 20;

export function makeDraggable(node, container, options = {}) {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let origLeft = 0;
  let origTop = 0;
  let scale = 1;

  function onPointerDown(e) {
    if (e.target.closest("button")) return;
    dragging = true;
    topZ += 1;
    node.style.zIndex = String(topZ);
    audio.playClick(520, 0.018);

    const rect = node.getBoundingClientRect();
    const parentRect = container.getBoundingClientRect();
    scale = parentRect.width / Math.max(1, container.offsetWidth);
    origLeft = (rect.left - parentRect.left) / scale;
    origTop = (rect.top - parentRect.top) / scale;
    startX = e.clientX;
    startY = e.clientY;

    node.style.left = `${origLeft}px`;
    node.style.top = `${origTop}px`;
    node.style.right = "auto";
    node.style.bottom = "auto";

    node.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const dx = (e.clientX - startX) / scale;
    const dy = (e.clientY - startY) / scale;
    const maxLeft = Math.max(0, container.offsetWidth - node.offsetWidth);
    const maxTop = Math.max(0, container.offsetHeight - node.offsetHeight);

    const nextLeft = Math.min(maxLeft, Math.max(0, origLeft + dx));
    const nextTop = Math.min(maxTop, Math.max(0, origTop + dy));

    node.style.left = `${nextLeft}px`;
    node.style.top = `${nextTop}px`;

    if (typeof options.onMove === "function") {
      options.onMove({ left: nextLeft, top: nextTop });
    }
  }

  function onPointerUp(e) {
    if (!dragging) return;
    dragging = false;
    node.releasePointerCapture?.(e.pointerId);
  }

  node.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  return () => {
    node.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
  };
}
