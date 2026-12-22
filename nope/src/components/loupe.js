/**
 * Draggable circular Optical Loupe that dynamically inspects multiple archival
 * documents on the light table, revealing hidden pencil marginalia & redacted lines.
 */

import { el } from "../dom.js";
import { audio } from "../audio.js";
import { makeDraggable } from "./draggable.js";

export function createOpticalLoupe(stageContainer, targets, onDiscover) {
  const readout = el("div", {
    className: "loupe-readout",
    text: "OPTICAL LOUPE 4x // DRAG OVER ANY DOCUMENT"
  });

  const loupe = el("div", {
    className: "optical-loupe",
    role: "region",
    "aria-label": "Draggable Optical Loupe"
  }, [readout]);

  let lastMatchedKey = "";
  const discoveredIds = new Set();

  function inspect() {
    const lRect = loupe.getBoundingClientRect();
    const cx = lRect.left + lRect.width / 2;
    const cy = lRect.top + lRect.height / 2;

    // Pick the topmost overlapping target (highest z-index, or last in DOM order)
    let matched = null;
    let bestZ = -Infinity;

    for (const t of targets) {
      const rect = t.node.getBoundingClientRect();
      const inside =
        cx >= rect.left &&
        cx <= rect.right &&
        cy >= rect.top &&
        cy <= rect.bottom;

      if (inside) {
        const z = Number(window.getComputedStyle(t.node).zIndex) || 0;
        if (z >= bestZ) {
          bestZ = z;
          matched = { target: t, rect };
        }
      }
    }

    if (matched) {
      const upperHalf = cy < matched.rect.top + matched.rect.height * 0.52;
      const lineIdx = upperHalf ? 0 : Math.min(1, matched.target.reveals.length - 1);
      const key = `${matched.target.id}:${lineIdx}`;

      loupe.classList.add("is-reading");
      readout.textContent = matched.target.reveals[lineIdx];

      if (key !== lastMatchedKey) {
        lastMatchedKey = key;
        audio.playClick(690, 0.015);
      }

      if (!discoveredIds.has(matched.target.id)) {
        discoveredIds.add(matched.target.id);
        if (typeof onDiscover === "function") {
          onDiscover(discoveredIds.size, targets.length);
        }
      }
    } else {
      lastMatchedKey = "";
      loupe.classList.remove("is-reading");
      readout.textContent = "OPTICAL LOUPE 4x // DRAG OVER ANY DOCUMENT";
    }
  }

  const cleanup = makeDraggable(loupe, stageContainer, {
    onMove: () => inspect()
  });

  return { node: loupe, cleanup, inspect };
}
