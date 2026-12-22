/**
 * Reusable Paperclipped Archival Polaroid Component
 * Used on Haywood's Lineage dossiers and Gordy's Home Cast & Talent dossiers.
 */

import { el, svgEl } from "../dom.js";

function createPaperclipSvg() {
  return svgEl(
    "svg",
    {
      class: "polaroid-paperclip",
      viewBox: "0 0 36 74",
      "aria-hidden": "true"
    },
    [
      svgEl("path", {
        d: "M12 18 L12 52 C12 62, 26 62, 26 52 L26 14 C26 4, 8 4, 8 14 L8 46 C8 52, 18 52, 18 46 L18 20",
        fill: "none",
        stroke: "#23252a",
        "stroke-width": "4.5",
        "stroke-linecap": "round"
      }),
      svgEl("path", {
        d: "M12 18 L12 52 C12 62, 26 62, 26 52 L26 14 C26 4, 8 4, 8 14 L8 46 C8 52, 18 52, 18 46 L18 20",
        fill: "none",
        stroke: "#cfd4dc",
        "stroke-width": "2.2",
        "stroke-linecap": "round"
      })
    ]
  );
}

export function createClippedPolaroid({ src, alt, caption }) {
  return el("figure", { className: "clipped-polaroid" }, [
    createPaperclipSvg(),
    el("div", { className: "clipped-polaroid-photo" }, [
      el("img", {
        src,
        alt,
        className: "clipped-polaroid-img"
      })
    ]),
    el("figcaption", { className: "clipped-polaroid-cap", text: caption })
  ]);
}
