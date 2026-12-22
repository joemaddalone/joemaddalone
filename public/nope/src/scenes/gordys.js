/**
 * 02. Gordy's Home — Full Broadcast Archive & Tape-Logging Bay
 * Features:
 * - 1998 NTSC CRT Monitor with 3 switchable VHS tapes (Show Intro, PS1 Game Ad, The Incident Doc)
 * - Synced EIA-608 Closed Captioning parsed from gordy-documentary.vtt
 * - 1998 Network Cast & Talent Binder (all killed except Ricky "Jupe" Park)
 * - Draggable Archival Talent Dossiers with direct threshold into Jupiter's Claim
 * - "Don't Pop the Balloon" Taping #44 easter egg
 */

import { clearEl, el } from "../dom.js";
import { audio } from "../audio.js";
import { markWorldUnlocked } from "../state.js";
import { GORDYS_TAPES, GORDYS_CAST } from "../data/gordysData.js";
import { parseVtt, findActiveCue } from "../components/vttParser.js";
import { makeDraggable } from "../components/draggable.js";
import { createClippedPolaroid } from "../components/polaroid.js";

function formatSmpte(seconds) {
  const s = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(s / 60);
  const secs = Math.floor(s % 60);
  const frames = Math.floor((s % 1) * 30);
  return `TC 00:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

// Persist unlocked evidence tapes across scene visits during the session
const unlockedTapes = new Set();

function isTapeLocked(tape) {
  return Boolean(tape.lockedByDefault && !unlockedTapes.has(tape.id));
}

export function mountGordys(root, { navigate }) {
  audio.setAmbient("gordys");

  let activeTape = GORDYS_TAPES[0];
  let ccEnabled = true;
  let vttCues = [];
  let easterEggCaption = "";
  let dossierCleanup = null;
  let activeDossierNode = null;

  // Top broadcast bay header
  const balloonBtn = el("button", {
    type: "button",
    className: "gordys-balloon-btn",
    title: "Taping #44 Prop",
    "aria-label": "Red birthday balloon prop",
    text: "● BALLOON"
  });

  const promoBadge = el("div", { className: "gordys-bay-badge" }, [
    el("span", { className: "gordys-bay-title", text: "GORDY'S HOME!" }),
    el("span", { className: "gordys-bay-sub", text: "1996–1998 // NETWORK ARCHIVE BAY" }),
    balloonBtn
  ]);

  const bayHeader = el("div", { className: "gordys-bay-header" }, [
    promoBadge,
    el("div", { className: "gordys-bay-meta" }, [
      el("span", { className: "tally-badge" }, [
        el("span", { className: "rec-dot" }),
        "STAGE 14 // ARCHIVE"
      ])
    ])
  ]);

  // CRT Monitor elements
  const videoEl = el("video", {
    className: "crt-video",
    playsinline: "true",
    preload: "metadata",
    poster: "./src/assets/gordys-set-still.jpg"
  });

  const audioScopeCanvas = el("canvas", {
    className: "crt-audio-scope",
    width: "480",
    height: "240",
    "aria-hidden": "true"
  });

  const staticBurst = el("div", { className: "crt-static-burst", "aria-hidden": "true" });
  const scanlines = el("div", { className: "ntsc-scanlines", "aria-hidden": "true" });
  const timecodeEl = el("span", { className: "crt-timecode", text: "TC 00:00:00:00 // CH 01" });
  const tapeTitleEl = el("span", { className: "crt-tape-code", text: activeTape.tapeCode });
  const ccBox = el("div", { className: "crt-cc-box", "aria-live": "polite" });

  const playOverlayBtn = el("button", {
    type: "button",
    className: "crt-play-overlay",
    text: "▶ PLAY TAPE"
  });

  const crtScreen = el("div", { className: "crt-monitor-screen" }, [
    videoEl,
    audioScopeCanvas,
    staticBurst,
    scanlines,
    el("div", { className: "crt-osd-top" }, [tapeTitleEl, timecodeEl]),
    ccBox,
    playOverlayBtn
  ]);

  // Transport & CC controls under monitor
  const btnPlay = el("button", { type: "button", className: "vhs-btn", text: "▶ PLAY" });
  const btnCc = el("button", { type: "button", className: "vhs-btn is-active", text: "CC: ON" });
  const btnMute = el("button", { type: "button", className: "vhs-btn", text: "VOL: ON" });
  const scrubInput = el("input", {
    type: "range",
    className: "vhs-scrub",
    min: "0",
    max: "1000",
    value: "0",
    "aria-label": "Tape timeline scrubber"
  });

  const transportBar = el("div", { className: "vhs-transport" }, [
    btnPlay,
    scrubInput,
    btnCc,
    btnMute
  ]);

  // 5-Channel Tape Selector (CH 04 & CH 05 start locked until discovered via crew statements)
  const tapeNoteEl = el("div", { className: "tape-note", text: activeTape.note });
  const channelButtons = GORDYS_TAPES.map((tape) => {
    const locked = isTapeLocked(tape);
    const numSpan = el("span", { className: "channel-num", text: tape.channel });
    const lblSpan = el("span", {
      className: "channel-lbl",
      text: locked ? "LOCKED" : tape.label
    });
    const btn = el("button", {
      type: "button",
      className: `channel-btn${tape.id === activeTape.id ? " is-active" : ""}${tape.restricted ? " is-restricted" : ""}${locked ? " is-locked" : ""}`,
      dataset: { tapeId: tape.id },
      onClick: () => {
        if (isTapeLocked(tape)) {
          audio.playClick(160, 0.05);
          tapeNoteEl.textContent = tape.lockHint;
          return;
        }
        loadTape(tape, true);
      }
    }, [numSpan, lblSpan]);
    btn._lblSpan = lblSpan;
    return btn;
  });

  function refreshChannelLocks() {
    channelButtons.forEach((btn) => {
      const tape = GORDYS_TAPES.find((t) => t.id === btn.dataset.tapeId);
      if (!tape) return;
      const locked = isTapeLocked(tape);
      btn.classList.toggle("is-locked", locked);
      btn._lblSpan.textContent = locked ? "LOCKED" : tape.label;
    });
  }

  const monitorBezel = el("div", { className: "crt-monitor-bezel" }, [crtScreen, transportBar]);
  const monitorColumn = el("div", { className: "gordys-monitor-col" }, [
    monitorBezel,
    el("div", { className: "channel-deck" }, channelButtons),
    tapeNoteEl
  ]);

  // Right column: 1998 Network Cast & Talent Binder
  const castButtons = GORDYS_CAST.map((member) => {
    const stampClass = member.survived
      ? "stamp-alive"
      : member.isCrew
        ? "stamp-witness"
        : "stamp-dead";
    return el("button", {
      type: "button",
      className: `cast-row${member.survived ? " is-survivor" : ""}${member.isCrew ? " is-crew" : ""}`,
      dataset: { memberId: member.id },
      onClick: () => openDossier(member)
    }, [
      el("div", { className: "cast-row-main" }, [
        el("span", { className: "cast-actor", text: member.actor }),
        el("span", { className: "cast-role", text: member.isCrew ? member.role : `as ${member.role}` })
      ]),
      el("div", {
        className: `cast-stamp ${stampClass}`,
        text: member.status
      })
    ]);
  });

  const castPanel = el("aside", { className: "gordys-cast-col" }, [
    el("div", { className: "cast-header", text: "CAST & TALENT LOG (1998)" }),
    el("div", { className: "cast-sub", text: "CLICK ANY FILE TO PULL ARCHIVAL DOSSIER" }),
    el("div", { className: "cast-list" }, castButtons),
    el("button", {
      type: "button",
      className: "cast-sky-btn",
      text: "← RETURN TO AGUA DULCE SKY [00]",
      onClick: () => navigate("sky", "iris")
    })
  ]);

  const bayBody = el("div", { className: "gordys-bay-body" }, [monitorColumn, castPanel]);
  const scene = el("div", { className: "gordys-bay-scene" }, [bayHeader, bayBody]);
  root.appendChild(scene);

  // --- Dossier Drawer/Card ---
  function closeDossier() {
    if (dossierCleanup) {
      dossierCleanup();
      dossierCleanup = null;
    }
    if (activeDossierNode) {
      activeDossierNode.remove();
      activeDossierNode = null;
    }
  }

  function openDossier(member) {
    closeDossier();
    audio.playClick(540, 0.025);

    const closeBtn = el("button", {
      type: "button",
      className: "flip-btn",
      text: "CLOSE [X]",
      onClick: () => closeDossier()
    });

    const bodyNodes = member.dossier.paragraphs.map((p) =>
      el("p", { className: "dossier-p", text: p })
    );

    if (member.jumpTo) {
      bodyNodes.push(
        el("button", {
          type: "button",
          className: "dossier-jump-btn",
          text: "OPEN JUPITER'S CLAIM FILE [REEL 03] →",
          onClick: () => {
            audio.playCoinDrop();
            navigate(member.jumpTo, "lasso");
          }
        })
      );
    }

    if (member.unlockTapeId) {
      const targetTape = GORDYS_TAPES.find((t) => t.id === member.unlockTapeId);
      const alreadyUnlocked = unlockedTapes.has(member.unlockTapeId);
      bodyNodes.push(
        el("button", {
          type: "button",
          className: "dossier-unlock-btn",
          text: alreadyUnlocked
            ? `PLAY ${targetTape.channel} — ${targetTape.label} →`
            : member.unlockLabel,
          onClick: () => {
            unlockedTapes.add(member.unlockTapeId);
            if (unlockedTapes.has("raw") && unlockedTapes.has("call911")) {
              markWorldUnlocked("gordys");
            }
            refreshChannelLocks();
            closeDossier();
            if (targetTape) {
              loadTape(targetTape, true);
            }
          }
        })
      );
    }

    let contentEl = el("div", { className: "dossier-body" }, bodyNodes);

    const sideItems = [];
    if (member.photo) {
      sideItems.push(
        createClippedPolaroid({
          src: member.photo,
          alt: `Archival portrait of ${member.actor}`,
          caption: member.photoCaption || member.actor
        })
      );
    }
    if (member.dossier.attachment) {
      const att = member.dossier.attachment;
      sideItems.push(
        el("figure", { className: "dossier-attachment" }, [
          el("img", {
            src: att.src,
            alt: att.alt,
            className: "dossier-attachment-img"
          }),
          el("figcaption", { className: "dossier-attachment-cap", text: att.caption })
        ])
      );
    }

    if (sideItems.length > 0) {
      contentEl = el("div", { className: "dossier-split" }, [
        contentEl,
        el("div", { className: "dossier-side-stack" }, sideItems)
      ]);
    }

    const card = el(
      "article",
      {
        className: `artifact-card gordys-dossier-card${sideItems.length > 0 ? " has-attachment" : ""}`
      },
      [
        el("div", { className: "dossier-head" }, [
          el("div", {}, [
            el("div", { className: "dossier-title", text: member.dossier.heading }),
            el("div", { className: "dossier-sub", text: member.dossier.sub })
          ]),
          closeBtn
        ]),
        contentEl
      ]
    );

    scene.appendChild(card);
    activeDossierNode = card;
    dossierCleanup = makeDraggable(card, scene);
  }

  // --- Tape Loading & Caption Sync ---
  function triggerStaticFlash() {
    staticBurst.classList.add("is-flashing");
    window.setTimeout(() => staticBurst.classList.remove("is-flashing"), 220);
  }

  async function loadVttIfPresent(vttUrl) {
    vttCues = [];
    if (!vttUrl) return;
    try {
      const resp = await fetch(vttUrl);
      if (resp.ok) {
        const text = await resp.text();
        vttCues = parseVtt(text);
        updateCaptionDisplay();
      }
    } catch {
      vttCues = [];
    }
  }

  function updateCaptionDisplay() {
    if (easterEggCaption) {
      ccBox.textContent = easterEggCaption;
      ccBox.classList.add("is-visible");
      return;
    }
    if (!ccEnabled || !vttCues.length) {
      ccBox.textContent = "";
      ccBox.classList.remove("is-visible");
      return;
    }
    const cueText = findActiveCue(vttCues, videoEl.currentTime);
    ccBox.textContent = cueText;
    ccBox.classList.toggle("is-visible", Boolean(cueText));
  }

  function loadTape(tape, autoPlay = false) {
    activeTape = tape;
    easterEggCaption = "";
    audio.playClick(340, 0.035);
    triggerStaticFlash();

    channelButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tapeId === tape.id);
    });
    monitorBezel.classList.toggle("is-restricted", Boolean(tape.restricted));
    audioScopeCanvas.classList.toggle("is-visible", Boolean(tape.audioOnly));
    playOverlayBtn.textContent = tape.audioOnly ? "▶ PLAY AUDIO TAPE" : "▶ PLAY TAPE";

    tapeTitleEl.textContent = tape.tapeCode;
    tapeNoteEl.textContent = tape.note;
    timecodeEl.textContent = `TC 00:00:00:00 // ${tape.channel}`;
    scrubInput.value = "0";

    videoEl.pause();
    videoEl.src = tape.src;
    videoEl.load();
    loadVttIfPresent(tape.vtt);
    updateCaptionDisplay();

    if (autoPlay) {
      videoEl.play().catch(() => {
        // Browser autoplay policy may require explicit click on play overlay
      });
    }
  }

  function togglePlay() {
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  }

  btnPlay.addEventListener("click", togglePlay);
  playOverlayBtn.addEventListener("click", togglePlay);

  btnCc.addEventListener("click", () => {
    ccEnabled = !ccEnabled;
    btnCc.textContent = ccEnabled ? "CC: ON" : "CC: OFF";
    btnCc.classList.toggle("is-active", ccEnabled);
    audio.playClick(600, 0.02);
    updateCaptionDisplay();
  });

  btnMute.addEventListener("click", () => {
    videoEl.muted = !videoEl.muted;
    btnMute.textContent = videoEl.muted ? "VOL: OFF" : "VOL: ON";
    audio.playClick(480, 0.02);
  });

  let isScrubbing = false;
  let isSeeking = false;

  function endScrub() {
    isScrubbing = false;
  }

  scrubInput.addEventListener("pointerdown", () => {
    isScrubbing = true;
  });

  window.addEventListener("pointerup", endScrub);

  function seekToSlider() {
    if (videoEl.duration && Number.isFinite(videoEl.duration)) {
      const targetTime = (Number(scrubInput.value) / 1000) * videoEl.duration;
      isSeeking = true;
      videoEl.currentTime = targetTime;
      timecodeEl.textContent = `${formatSmpte(targetTime)} // ${activeTape.channel}`;
      updateCaptionDisplay();
    }
  }

  scrubInput.addEventListener("input", seekToSlider);
  scrubInput.addEventListener("change", () => {
    seekToSlider();
    isScrubbing = false;
  });

  videoEl.addEventListener("seeked", () => {
    isSeeking = false;
    timecodeEl.textContent = `${formatSmpte(videoEl.currentTime)} // ${activeTape.channel}`;
    if (videoEl.duration && Number.isFinite(videoEl.duration)) {
      scrubInput.value = String(Math.round((videoEl.currentTime / videoEl.duration) * 1000));
    }
    updateCaptionDisplay();
  });

  videoEl.addEventListener("play", () => {
    playOverlayBtn.classList.add("is-hidden");
    btnPlay.textContent = "❚❚ PAUSE";
    audio.setDuck(true);
  });

  videoEl.addEventListener("pause", () => {
    playOverlayBtn.classList.remove("is-hidden");
    btnPlay.textContent = "▶ PLAY";
    audio.setDuck(false);
  });

  videoEl.addEventListener("ended", () => {
    playOverlayBtn.classList.remove("is-hidden");
    btnPlay.textContent = "↺ REPLAY";
    audio.setDuck(false);
  });

  videoEl.addEventListener("timeupdate", () => {
    if (isScrubbing || isSeeking) return;
    timecodeEl.textContent = `${formatSmpte(videoEl.currentTime)} // ${activeTape.channel}`;
    if (videoEl.duration && Number.isFinite(videoEl.duration)) {
      scrubInput.value = String(Math.round((videoEl.currentTime / videoEl.duration) * 1000));
    }
    updateCaptionDisplay();
  });

  // Taping #44 Balloon Pop Easter Egg
  let balloonPopped = false;
  balloonBtn.addEventListener("click", () => {
    if (balloonPopped) return;
    balloonPopped = true;
    balloonBtn.textContent = "✕ POPPED";
    balloonBtn.classList.add("is-popped");
    audio.playBalloonPop();
    triggerStaticFlash();
    crtScreen.classList.add("is-chroma-shock");
    easterEggCaption = "[STAGE 14 LOG] BALLOON RUPTURE DETECTED — THE SHOE STOOD STRAIGHT UP.";
    updateCaptionDisplay();

    window.setTimeout(() => {
      crtScreen.classList.remove("is-chroma-shock");
    }, 1100);
    window.setTimeout(() => {
      easterEggCaption = "";
      updateCaptionDisplay();
    }, 4500);
  });

  // Dispatch oscilloscope visualizer for audio-only tapes
  const scopeCtx = audioScopeCanvas.getContext("2d");
  let scopePhase = 0;
  const scopeTimer = window.setInterval(() => {
    if (!activeTape.audioOnly) return;
    const w = audioScopeCanvas.width;
    const h = audioScopeCanvas.height;
    scopeCtx.fillStyle = "#08090b";
    scopeCtx.fillRect(0, 0, w, h);

    // Subtle dispatch grid
    scopeCtx.strokeStyle = "rgba(214, 54, 40, 0.14)";
    scopeCtx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) {
      scopeCtx.beginPath();
      scopeCtx.moveTo(x, 0);
      scopeCtx.lineTo(x, h);
      scopeCtx.stroke();
    }
    scopeCtx.beginPath();
    scopeCtx.moveTo(0, h / 2);
    scopeCtx.lineTo(w, h / 2);
    scopeCtx.stroke();

    // Waveform trace
    const isPlaying = !videoEl.paused && !videoEl.ended;
    scopePhase += isPlaying ? 0.34 : 0.04;
    scopeCtx.strokeStyle = isPlaying ? "#ff6e61" : "rgba(255, 110, 97, 0.45)";
    scopeCtx.lineWidth = 1.8;
    scopeCtx.beginPath();
    for (let x = 0; x < w; x += 4) {
      const amp = isPlaying
        ? (Math.sin(x * 0.045 + scopePhase) * 24 +
           Math.sin(x * 0.13 - scopePhase * 1.9) * 14 +
           (Math.random() - 0.5) * 10)
        : Math.sin(x * 0.03 + scopePhase) * 2;
      const y = h / 2 + amp;
      if (x === 0) scopeCtx.moveTo(x, y);
      else scopeCtx.lineTo(x, y);
    }
    scopeCtx.stroke();

    scopeCtx.fillStyle = "rgba(240, 232, 215, 0.65)";
    scopeCtx.font = "10px monospace";
    scopeCtx.fillText(
      isPlaying ? "SIGNAL: 911 DISPATCH ARCHIVE // REC" : "AUDIO TAPE STANDBY // 911-CALL.WAV",
      14,
      h - 46
    );
  }, 60);

  // Load Channel 01 (Show Intro) ready on standby
  loadTape(GORDYS_TAPES[0], false);

  return () => {
    window.clearInterval(scopeTimer);
    window.removeEventListener("pointerup", endScrub);
    closeDossier();
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
    audio.setDuck(false);
  };
}
