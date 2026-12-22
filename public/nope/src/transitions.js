/**
 * Full-stage optical transitions between worlds.
 * Supported types: "iris", "shutter", "ntsc", "lasso"
 */

export function runTransition(layerEl, type, onMidpoint) {
  const cls = `tx-${type}`;
  layerEl.className = "transition-layer is-active " + cls;

  const midpointMs = type === "shutter" ? 180 : 250;
  const endMs = type === "shutter" ? 440 : 560;

  window.setTimeout(() => {
    if (typeof onMidpoint === "function") {
      onMidpoint();
    }
  }, midpointMs);

  window.setTimeout(() => {
    layerEl.className = "transition-layer";
  }, endMs);
}
