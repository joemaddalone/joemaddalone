/**
 * Minimal, safe WebVTT parser for authentic 1998 EIA-608 closed-caption playback.
 */

function parseTimestamp(ts) {
  const parts = ts.trim().split(":");
  if (parts.length === 3) {
    const [h, m, s] = parts;
    return Number(h) * 3600 + Number(m) * 60 + Number(s);
  }
  if (parts.length === 2) {
    const [m, s] = parts;
    return Number(m) * 60 + Number(s);
  }
  return 0;
}

export function parseVtt(rawText) {
  const cues = [];
  const blocks = rawText.replace(/\r\n/g, "\n").split(/\n\n+/);

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length || lines[0] === "WEBVTT") continue;

    const arrowIdx = lines.findIndex((l) => l.includes("-->"));
    if (arrowIdx === -1) continue;

    const [startRaw, endRaw] = lines[arrowIdx].split("-->");
    const start = parseTimestamp(startRaw);
    const end = parseTimestamp(endRaw.trim().split(/\s+/)[0]);
    const text = lines.slice(arrowIdx + 1).join(" ").trim();

    if (text) {
      cues.push({ start, end, text });
    }
  }
  return cues;
}

export function findActiveCue(cues, timeSec) {
  for (let i = 0; i < cues.length; i++) {
    if (timeSec >= cues[i].start && timeSec <= cues[i].end) {
      return cues[i].text;
    }
  }
  return "";
}
