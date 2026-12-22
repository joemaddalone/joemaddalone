/**
 * 00. Agua Dulce Sky Hub
 * Features:
 * - Sun-bleached desert horizon plate
 * - Lone motionless cloud (shifts subtly if idle; blurs if you point directly at it)
 * - "Don't look up" cursor physics near top edge of the stage
 * - Three embedded visual thresholds into Haywood's, Gordy's Home, and Jupiter's Claim
 */

import { el, svgEl } from "../dom.js";
import { audio } from "../audio.js";
import { isSkyUnlocked } from "../state.js";

function createCloudSvg() {
  return svgEl("svg", { viewBox: "0 0 260 110", width: "240", height: "102", "aria-hidden": "true" }, [
    svgEl("defs", {}, [
      svgEl("filter", { id: "cloud-soft", x: "-20%", y: "-20%", width: "140%", height: "140%" }, [
        svgEl("feGaussianBlur", { stdDeviation: "4.5" })
      ]),
      svgEl("linearGradient", { id: "cloud-grad", x1: "0", y1: "0", x2: "0", y2: "1" }, [
        svgEl("stop", { offset: "0%", "stop-color": "#fbf7ee", "stop-opacity": "0.92" }),
        svgEl("stop", { offset: "72%", "stop-color": "#dcd6c8", "stop-opacity": "0.78" }),
        svgEl("stop", { offset: "100%", "stop-color": "#94908a", "stop-opacity": "0.45" })
      ])
    ]),
    svgEl("g", { filter: "url(#cloud-soft)" }, [
      svgEl("ellipse", { cx: "126", cy: "62", rx: "86", ry: "18", fill: "url(#cloud-grad)" }),
      svgEl("ellipse", { cx: "92", cy: "48", rx: "42", ry: "24", fill: "url(#cloud-grad)" }),
      svgEl("ellipse", { cx: "144", cy: "44", rx: "48", ry: "26", fill: "url(#cloud-grad)" }),
      svgEl("ellipse", { cx: "178", cy: "56", rx: "34", ry: "17", fill: "url(#cloud-grad)" }),
      svgEl("ellipse", { cx: "128", cy: "71", rx: "66", ry: "8", fill: "rgba(96, 98, 108, 0.24)" })
    ])
  ]);
}

export function mountSkyHub(root, { navigate, triggerSkyEvent }) {
  audio.setAmbient("sky");

  const shadowPass = el("div", { className: "sky-shadow-pass", "aria-hidden": "true" });
  const note = el("div", {
    className: "sky-note",
    text: "AGUA DULCE, CA // 34.4961 N — DO NOT LOOK DIRECTLY UP"
  });

  // Motionless cloud with gaze-avoidance + idle whisper
  const cloudWhisper = el("div", {
    className: "cloud-whisper",
    text: "CLOUD HAS NOT MOVED IN 11 DAYS"
  });
  const cloud = el("div", {
    className: "lone-cloud",
    role: "button",
    tabindex: "0",
    "aria-label": "Stationary cloud"
  }, [createCloudSvg(), cloudWhisper]);

  // Threshold 1: Actual dark bay horse standing in the desert (filmstrip effect on hover)
  const horseImg = el("img", {
    src: "./src/assets/sky/desert-horse.png",
    alt: "Dark bay horse standing in the Agua Dulce desert",
    className: "desert-horse-img"
  });
  const horseFilmstripFx = el("div", { className: "horse-filmstrip-fx", "aria-hidden": "true" }, [
    el("div", { className: "horse-sprockets horse-sprockets-top" }),
    el("div", { className: "horse-frame-gate" }, [
      el("span", { className: "horse-frame-code", text: "35MM // PLATE 626" })
    ]),
    el("div", { className: "horse-sprockets horse-sprockets-bot" })
  ]);
  const btnHaywoods = el("button", {
    type: "button",
    className: "stage-threshold threshold-haywoods",
    onPointerEnter: () => audio.playProjectorClack(),
    onClick: () => {
      audio.playProjectorClack();
      navigate("haywoods", "shutter");
    }
  }, [
    el("div", { className: "desert-horse-wrap" }, [
      el("div", { className: "desert-ground-shadow shadow-horse", "aria-hidden": "true" }),
      horseImg,
      horseFilmstripFx
    ]),
    el("span", { className: "threshold-tag", text: "01 // HAYWOOD'S HOLLYWOOD HORSES" })
  ]);

  // Threshold 2: Literal 1990s CRT TV lying in the desert foreground (animates on hover)
  const tvImg = el("img", {
    src: "./src/assets/sky/desert-tv.png",
    alt: "Weathered 1990s CRT television lying in the desert displaying color bars",
    className: "desert-tv-img"
  });
  const btnGordys = el("button", {
    type: "button",
    className: "stage-threshold threshold-gordys",
    onPointerEnter: () => audio.playClick(380, 0.025),
    onClick: () => {
      audio.playClick(320, 0.04);
      navigate("gordys", "ntsc");
    }
  }, [
    el("div", { className: "desert-tv-wrap" }, [
      el("div", { className: "desert-ground-shadow shadow-tv", "aria-hidden": "true" }),
      tvImg,
      el("div", { className: "desert-tv-scan", "aria-hidden": "true" })
    ]),
    el("span", { className: "threshold-tag", text: "02 // GORDY'S HOME [CH 03]" })
  ]);

  // Threshold 3: Jupiter's Claim weathered roadside wooden billboard on the horizon
  const billboardImg = el("img", {
    src: "./src/assets/sky/desert-billboard.png",
    alt: "Weathered wooden roadside billboard reading Jupiter's Claim",
    className: "desert-billboard-img"
  });
  const btnJupiters = el("button", {
    type: "button",
    className: "stage-threshold threshold-jupiters",
    onPointerEnter: () => audio.playClick(520, 0.02),
    onClick: () => {
      audio.playCoinDrop();
      navigate("jupiters", "lasso");
    }
  }, [
    el("div", { className: "desert-billboard-wrap" }, [
      el("div", { className: "desert-ground-shadow shadow-billboard", "aria-hidden": "true" }),
      billboardImg
    ]),
    el("span", { className: "threshold-tag", text: "03 // JUPITER'S CLAIM" })
  ]);

  const scene = el("div", { className: "sky-scene" }, [
    shadowPass,
    note,
    cloud,
    btnHaywoods,
    btnGordys,
    btnJupiters
  ]);

  root.appendChild(scene);

  // "Don't look directly at it" gaze physics
  let lastDisturb = 0;
  function onPointerMove(e) {
    const rect = scene.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / rect.height;

    if (relY < 0.18) {
      scene.classList.add("is-gaze-disturbed");
      if (Date.now() - lastDisturb > 2400) {
        lastDisturb = Date.now();
        audio.playLowPulse();
      }
    } else {
      scene.classList.remove("is-gaze-disturbed");
    }

    // Peripheral reveal vs direct gaze blur on the cloud
    const cRect = cloud.getBoundingClientRect();
    const dx = e.clientX - (cRect.left + cRect.width / 2);
    const dy = e.clientY - (cRect.top + cRect.height / 2);
    const dist = Math.hypot(dx, dy);

    if (dist < 75) {
      if (skyReady) {
        cloud.classList.remove("is-looked-at");
        cloud.classList.add("show-whisper");
      } else {
        cloud.classList.add("is-looked-at");
        cloud.classList.remove("show-whisper");
      }
    } else if (dist < 185) {
      cloud.classList.remove("is-looked-at");
      cloud.classList.add("show-whisper");
    } else {
      cloud.classList.remove("is-looked-at");
      cloud.classList.remove("show-whisper");
    }
  }

  scene.addEventListener("pointermove", onPointerMove);

  // Phase 3 Concept A ("The Aperture Swallow") trigger once all 3 worlds are unlocked
  const skyReady = isSkyUnlocked();
  function onSkyCloudActivated() {
    if (typeof triggerSkyEvent === "function") {
      triggerSkyEvent();
    }
  }
  function onCloudKeydown(e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSkyCloudActivated();
    }
  }

  if (skyReady) {
    scene.classList.add("is-sky-unlocked");
    note.textContent = "AGUA DULCE, CA // ALL 3 ARCHIVES ALIGNED — THE CLOUD IS WATCHING";
    cloudWhisper.textContent = "IT IS LOOKING BACK — CLICK TO LOOK UP";
    cloud.classList.add("is-clickable");
    cloud.addEventListener("click", onSkyCloudActivated);
    cloud.addEventListener("keydown", onCloudKeydown);
  }

  // Idle drift: after 18s without leaving, cloud imperceptibly shifts
  let driftPhase = 0;
  const idleTimer = window.setInterval(() => {
    driftPhase += 1;
    const shiftX = Math.sin(driftPhase * 0.7) * 6;
    const shiftY = Math.cos(driftPhase * 0.5) * 2;
    cloud.style.transform = `translate(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px)`;
  }, 6000);

  return () => {
    scene.removeEventListener("pointermove", onPointerMove);
    cloud.removeEventListener("click", onSkyCloudActivated);
    cloud.removeEventListener("keydown", onCloudKeydown);
    window.clearInterval(idleTimer);
  };
}
