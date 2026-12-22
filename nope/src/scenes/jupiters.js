/**
 * 03. Jupiter's Claim — Full Gold Rush Park, Founder Bio & Wishing Well
 * Tabs:
 * - 01. PARK MAP (illustrated SVG park map + 5 interactive hotspots)
 * - 02. FOUNDER: JUPE (Ricky "Jupe" Park bio + private backroom latch)
 * - 03. WISHING WELL (3-coin tintype photo booth + VIP stub unlock)
 * Unlockable Revival Broadsheet overlay (Star Lasso Experience).
 */

import { clearEl, el } from "../dom.js";
import { audio } from "../audio.js";
import { markWorldUnlocked } from "../state.js";
import {
  JUPITER_TABS,
  PARK_HOTSPOTS,
  JUPE_FOUNDER_DATA,
  STAR_LASSO_BROADSHEET
} from "../data/jupitersData.js";
import {
  BACKROOM_STAGES,
  BACKROOM_ROOM,
  BACKROOM_LETTERS,
  BACKROOM_BIOS,
  BACKROOM_ARCHIVE_NOTE
} from "../data/backroomData.js";

// Session-level state (persists across visits during the session)
let coinsDropped = 0;
let platesCaptured = 0;
let capturedTintypes = [];
let hasVipStub = false;
let broadsheetUnlocked = false;

export function isJupitersUnlocked() {
  return broadsheetUnlocked;
}

function createParkMapImage() {
  return el("img", {
    src: "./src/assets/jupiters/park-map.jpg",
    alt: "Hand-illustrated vintage Gold Rush souvenir park map of Jupiter's Claim",
    className: "park-map-img"
  });
}

export function mountJupiters(root, { navigate }) {
  audio.setAmbient("jupiters");

  let activeTab = "map";
  let selectedHotspotId = "main-st";
  let backroomStage = null; // null | "room" | "archive" | "bios"
  let selectedLetterId = BACKROOM_LETTERS[0].id;
  let selectedBioId = BACKROOM_BIOS[0].id;
  let tabCleanup = null;

  const scene = el("div", { className: "jupiters-scene" });

  // --- Top Marquee Bar ---
  const tabButtons = JUPITER_TABS.map((tab) =>
    el("button", {
      type: "button",
      className: "jupiters-tab-btn",
      dataset: { tab: tab.id },
      text: tab.label,
      onClick: () => switchTab(tab.id)
    })
  );

  const starLassoBtn = el("button", {
    type: "button",
    className: "jupiters-tab-btn jupiters-star-btn",
    text: "★ STAR LASSO",
    onClick: () => openBroadsheet()
  });

  const topbar = el("div", { className: "jupiters-topbar" }, [
    el("div", { className: "jupiters-brand" }, [
      el("div", { className: "jupiters-title", text: "★ JUPITER'S CLAIM ★" }),
      el("div", {
        className: "jupiters-sub",
        text: "AGUA DULCE GOLD RUSH PARK // EST. 2001"
      })
    ]),
    el("div", { className: "jupiters-tabs", role: "tablist" }, [...tabButtons, starLassoBtn])
  ]);

  const tabStage = el("div", { className: "jupiters-tab-stage" });

  const bottomStrip = el("div", { className: "jupiters-bottom" }, [
    el("span", {
      className: "jupiters-footer-note",
      text: "BEST VIEWED AT 800x600 // MACROMEDIA FLASH PLAYER 6"
    }),
    el("button", {
      type: "button",
      className: "flip-btn",
      text: "← RETURN TO AGUA DULCE SKY",
      onClick: () => navigate("sky", "iris")
    })
  ]);

  scene.appendChild(topbar);
  scene.appendChild(tabStage);
  scene.appendChild(bottomStrip);
  root.appendChild(scene);

  // --- Broadsheet Overlay ---
  let broadsheetNode = null;

  function closeBroadsheet() {
    if (broadsheetNode) {
      broadsheetNode.remove();
      broadsheetNode = null;
      audio.playClick(400, 0.03);
    }
  }

  function openBroadsheet() {
    if (broadsheetNode) return;
    audio.playClick(660, 0.03);

    const broadsheetArt = el("img", {
      src: "./src/assets/jupiters/star-lasso-poster.jpg",
      alt: "Vintage woodblock print illustration of a lassoed star and cloud over a horse in a carnival tent",
      className: "broadsheet-art-img"
    });

    broadsheetNode = el("div", {
      className: "broadsheet-overlay",
      role: "dialog",
      "aria-label": "The Star Lasso Experience Revival Broadsheet"
    }, [
      el("div", { className: "broadsheet-poster" }, [
        el("div", { className: "broadsheet-kicker", text: STAR_LASSO_BROADSHEET.kicker }),
        el("div", { className: "broadsheet-rule" }),
        el("div", { className: "broadsheet-headline" }, [
          el("span", { className: "broadsheet-hl-top", text: "YOU WON'T BELIEVE" }),
          el("span", { className: "broadsheet-hl-big", text: "YOUR EYES!" })
        ]),
        el("div", { className: "broadsheet-subhead" }, [
          el("span", { className: "manicule", "aria-hidden": "true", text: "☞" }),
          el("span", { text: "THE STAR LASSO EXPERIENCE" }),
          el("span", { className: "manicule", "aria-hidden": "true", text: "☜" })
        ]),
        broadsheetArt,
        el("div", { className: "broadsheet-presenter", text: "PRESENTED LIVE BY RICKY \"JUPE\" PARK" }),
        el("ul", { className: "broadsheet-bullets" }, [
          el("li", {}, [
            el("span", { className: "manicule-lg", "aria-hidden": "true", text: "☞" }),
            el("span", { text: "LIVE FEEDING OF THE VISITORS AT DUSK — ROWS A–D SKY VIEW!" })
          ]),
          el("li", {}, [
            el("span", { className: "manicule-lg", "aria-hidden": "true", text: "☞" }),
            el("span", { text: "FEATURING HAYWOOD'S PRIZED STUNT HORSE: LUCKY!" })
          ]),
          el("li", {}, [
            el("span", { className: "manicule-lg", "aria-hidden": "true", text: "☞" }),
            el("span", { text: "STRICTLY 40 VIP SEATS — BRING YOUR CAMERAS!" })
          ])
        ]),
        el("div", { className: "broadsheet-footer-row" }, [
          el("div", { className: "broadsheet-stub", text: "ADMIT ONE // SEAT #14 OF 40 • PARK FAMILY & MARY JO ELLIOT" }),
          el("button", {
            type: "button",
            className: "flip-btn broadsheet-close",
            text: "CLOSE ✕",
            onClick: () => closeBroadsheet()
          })
        ])
      ])
    ]);

    scene.appendChild(broadsheetNode);
  }

  // --- Tab Switching ---
  function switchTab(tabId) {
    activeTab = tabId;
    backroomStage = null;
    audio.playClick(520, 0.025);
    tabButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === tabId);
    });
    starLassoBtn.classList.remove("is-active");
    renderActiveTab();
  }

  function renderActiveTab() {
    if (typeof tabCleanup === "function") {
      tabCleanup();
      tabCleanup = null;
    }
    clearEl(tabStage);
    if (activeTab === "founder" && backroomStage) {
      renderBackroom();
    } else if (activeTab === "founder") {
      renderFounderTab();
    } else if (activeTab === "well") {
      renderWellTab();
    } else {
      renderMapTab();
    }
  }

  // --- TAB 1: PARK MAP ---
  function renderMapTab() {
    clearEl(tabStage);

    const selected =
      PARK_HOTSPOTS.find((h) => h.id === selectedHotspotId) || PARK_HOTSPOTS[0];

    const pins = PARK_HOTSPOTS.map((h) => {
      const pin = el(
        "button",
        {
          type: "button",
          className: `map-pin pin-${h.id}${h.id === selected.id ? " is-active" : ""}${h.isArena ? " is-arena" : ""}`,
          dataset: { hotspot: h.id },
          "aria-label": h.name,
          onClick: () => {
            selectedHotspotId = h.id;
            audio.playClick(560, 0.02);
            renderMapTab();
          }
        },
        [
          el("span", { className: "map-pin-dot" }),
          el("span", { className: "map-pin-label", text: h.name })
        ]
      );
      return pin;
    });

    const mapWrap = el("div", { className: "park-map-wrap" }, [createParkMapImage(), ...pins]);

    // Inspector content
    const inspectorChildren = [
      el("div", { className: "map-inspector-tag", text: selected.tag }),
      el("div", { className: "map-inspector-title", text: selected.name }),
      el("p", { className: "map-inspector-body", text: selected.body || selected.lockedBody })
    ];

    if (selected.isArena) {
      if (broadsheetUnlocked) {
        inspectorChildren.push(
          el("button", {
            type: "button",
            className: "map-action-btn",
            text: "[OPEN STAR LASSO BROADSHEET ★]",
            onClick: () => openBroadsheet()
          })
        );
      } else if (hasVipStub) {
        inspectorChildren.push(
          el("button", {
            type: "button",
            className: "map-action-btn is-gold",
            text: "[PRESENT VIP TICKET STUB → PART CURTAINS ★]",
            onClick: () => {
              broadsheetUnlocked = true;
              markWorldUnlocked("jupiters");
              audio.playCoinDrop();
              audio.playLowPulse();
              starLassoBtn.classList.add("is-visible");
              window.dispatchEvent(
                new CustomEvent("nope:unlock", { detail: { world: "jupiters" } })
              );
              openBroadsheet();
              renderMapTab();
            }
          })
        );
      } else {
        inspectorChildren.push(
          el("button", {
            type: "button",
            className: "map-action-btn",
            text: "[GO TO WISHING WELL →]",
            onClick: () => switchTab("well")
          })
        );
      }
    } else if (selected.actionTab) {
      inspectorChildren.push(
        el("button", {
          type: "button",
          className: "map-action-btn",
          text: "[OPEN WISHING WELL BOOTH →]",
          onClick: () => switchTab(selected.actionTab)
        })
      );
    } else if (selected.jumpTo) {
      inspectorChildren.push(
        el("button", {
          type: "button",
          className: "map-action-btn",
          text: selected.jumpTo === "gordys"
            ? "[CROSS-LINK: GORDY'S HOME ARCHIVE →]"
            : "[CROSS-LINK: HAYWOOD'S RANCH →]",
          onClick: () => {
            audio.playCoinDrop();
            navigate(selected.jumpTo, selected.jumpTo === "gordys" ? "ntsc" : "shutter");
          }
        })
      );
    }

    const inspector = el("aside", { className: "map-inspector" }, [
      el("div", { className: "map-inspector-head", text: "PARK DIRECTORY // SELECT A PIN" }),
      ...inspectorChildren
    ]);

    tabStage.appendChild(el("div", { className: "map-layout" }, [mapWrap, inspector]));
  }

  // --- TAB 2: FOUNDER: JUPE ---
  function renderFounderTab() {
    clearEl(tabStage);

    const latchBtn = el("button", {
      type: "button",
      className: "founder-latch-btn",
      text: "PRIVATE BACKROOM ($50,000)",
      onClick: () => {
        audio.playLowPulse();
        audio.playClick(300, 0.04);
        backroomStage = "room";
        renderBackroom();
      }
    });

    const portraitFrame = el("div", { className: "founder-portrait-frame" }, [
      el("div", { className: "founder-photo-wrap" }, [
        el("img", {
          src: "./src/assets/jupiters/jupe-portrait.jpg",
          alt: "Vintage 2001 Kodachrome publicity portrait of Ricky 'Jupe' Park at Jupiter's Claim",
          className: "founder-portrait-img"
        })
      ]),
      el("div", {
        className: "founder-portrait-caption",
        text: "JUPE // HOST OF JUPITER'S CLAIM"
      }),
      latchBtn
    ]);

    const credits = el("ul", { className: "founder-credits" }, JUPE_FOUNDER_DATA.credits.map((c) =>
      el("li", { text: c })
    ));

    const bioCol = el("div", { className: "founder-bio-col" }, [
      el("div", { className: "founder-name", text: JUPE_FOUNDER_DATA.name }),
      el("div", { className: "founder-tagline", text: JUPE_FOUNDER_DATA.tagline }),
      ...JUPE_FOUNDER_DATA.paragraphs.map((p) => el("p", { className: "founder-p", text: p })),
      el("div", { className: "founder-credits-head", text: "TV & PARK CREDITS" }),
      credits
    ]);

    tabStage.appendChild(
      el("div", { className: "founder-layout" }, [portraitFrame, bioCol])
    );
  }

  // --- BACKROOM: ROOM -> CORRESPONDENCE ARCHIVE -> FOUNDER BIOS ---
  function setBackroomStage(stage) {
    backroomStage = stage;
    audio.playClick(380, 0.03);
    renderBackroom();
  }

  function renderBackroom() {
    clearEl(tabStage);

    const stageNav = el("div", { className: "backroom-stages", role: "tablist" }, [
      ...BACKROOM_STAGES.map((st) =>
        el("button", {
          type: "button",
          className: `backroom-stage-btn${st.id === backroomStage ? " is-active" : ""}`,
          text: st.label,
          onClick: () => setBackroomStage(st.id)
        })
      ),
      el("button", {
        type: "button",
        className: "backroom-exit-btn",
        text: "✕ LEAVE BACKROOM",
        onClick: () => {
          backroomStage = null;
          audio.playClick(300, 0.03);
          renderActiveTab();
        }
      })
    ]);

    let body;
    if (backroomStage === "archive") body = buildArchive();
    else if (backroomStage === "bios") body = buildBios();
    else body = buildRoom();

    tabStage.appendChild(el("div", { className: "backroom-wrap" }, [stageNav, body]));
  }

  function buildRoom() {
    return el("div", { className: "backroom-panel backroom-room" }, [
      el("div", { className: "backroom-kicker", text: BACKROOM_ROOM.admission }),
      el("div", { className: "backroom-title", text: BACKROOM_ROOM.heading }),
      ...BACKROOM_ROOM.intro.map((p) => el("p", { className: "founder-p", text: p })),
      el("div", { className: "founder-easter-note", text: BACKROOM_ROOM.shoeNote }),
      el("p", { className: "backroom-caption", text: BACKROOM_ROOM.cabinetCaption }),
      el("div", { className: "backroom-actions" }, [
        el("button", {
          type: "button",
          className: "map-action-btn is-gold",
          text: "[OPEN THE FILING CABINET →]",
          onClick: () => {
            audio.playCoinDrop();
            setBackroomStage("archive");
          }
        }),
        el("button", {
          type: "button",
          className: "map-action-btn",
          text: "[CROSS-LINK: GORDY'S HOME ARCHIVE →]",
          onClick: () => {
            audio.playClick(340, 0.04);
            navigate("gordys", "ntsc");
          }
        })
      ])
    ]);
  }

  function buildArchive() {
    const letter =
      BACKROOM_LETTERS.find((l) => l.id === selectedLetterId) || BACKROOM_LETTERS[0];

    const folders = BACKROOM_LETTERS.map((l) =>
      el("button", {
        type: "button",
        className: `backroom-folder${l.id === letter.id ? " is-active" : ""}`,
        onClick: () => {
          selectedLetterId = l.id;
          audio.playClick(450, 0.025);
          renderBackroom();
        }
      }, [
        el("span", { className: "backroom-folder-org", text: l.org }),
        el("span", { className: "backroom-folder-to", text: `TO: ${l.recipient}` })
      ])
    );

    const paper = el("div", { className: "backroom-letter" }, [
      el("div", { className: "backroom-letterhead", text: "JUPITER'S CLAIM // AGUA DULCE, CA" }),
      el("div", { className: "backroom-addr", text: `${letter.recipient} — ${letter.address}` }),
      el("div", { className: "backroom-postmark", text: letter.postmark }),
      el("p", { className: "backroom-salutation", text: letter.salutation }),
      ...letter.body.map((p) => el("p", { className: "founder-p", text: p })),
      el("p", { className: "backroom-closing", text: letter.closing }),
      el("p", { className: "backroom-signature", text: letter.signature }),
      el("p", { className: "backroom-ps", text: letter.ps }),
      el("div", { className: "backroom-stamp", text: letter.stamp }),
      el("div", { className: "founder-easter-note", text: letter.archiveNote })
    ]);

    return el("div", { className: "backroom-panel backroom-archive" }, [
      el("div", { className: "backroom-kicker", text: BACKROOM_ARCHIVE_NOTE }),
      el("div", { className: "backroom-archive-grid" }, [
        el("div", { className: "backroom-folders" }, folders),
        paper
      ]),
      el("div", { className: "backroom-actions" }, [
        el("button", {
          type: "button",
          className: "map-action-btn is-gold",
          text: "[WHO WERE THEY? → FOUNDER BIOS]",
          onClick: () => {
            selectedBioId = letter.id;
            setBackroomStage("bios");
          }
        })
      ])
    ]);
  }

  function buildBios() {
    const bio = BACKROOM_BIOS.find((b) => b.id === selectedBioId) || BACKROOM_BIOS[0];

    const picks = BACKROOM_BIOS.map((b) =>
      el("button", {
        type: "button",
        className: `backroom-folder${b.id === bio.id ? " is-active" : ""}`,
        onClick: () => {
          selectedBioId = b.id;
          audio.playClick(450, 0.025);
          renderBackroom();
        }
      }, [
        el("span", { className: "backroom-folder-org", text: b.group }),
        el("span", { className: "backroom-folder-to", text: b.name })
      ])
    );

    const facts = el("dl", { className: "backroom-facts" },
      bio.facts.flatMap(([k, v]) => [
        el("dt", { text: k }),
        el("dd", { text: v })
      ])
    );

    const sheet = el("div", { className: "founder-bio-col backroom-bio" }, [
      el("div", { className: "founder-name", text: bio.name }),
      el("div", { className: "founder-tagline", text: `${bio.group} // ${bio.years} // ${bio.tagline}` }),
      facts,
      ...bio.paragraphs.map((p) => el("p", { className: "founder-p", text: p })),
      el("div", {
        className: "backroom-caption",
        text: "REAL-WORLD SUMMARY. The correspondence in this archive is invented."
      }),
      el("button", {
        type: "button",
        className: "map-action-btn",
        text: "[← BACK TO THE LETTER]",
        onClick: () => {
          selectedLetterId = bio.id;
          setBackroomStage("archive");
        }
      })
    ]);

    return el("div", { className: "backroom-panel backroom-bios" }, [
      el("div", { className: "backroom-archive-grid" }, [
        el("div", { className: "backroom-folders" }, picks),
        sheet
      ])
    ]);
  }

  // --- TAB 3: WISHING WELL (TIMED SKY-CATCH TINTYPE MINI-GAME) ---
  function renderWellTab() {
    clearEl(tabStage);

    const PLATE_CONFIGS = [
      {
        label: "PLATE I // DRIFTING SHADOW",
        speed: 0.72,
        wobble: 0.25,
        radius: 34,
        hitThreshold: 44,
        hitText: "TINTYPE #001 DEVELOPED — UNIDENTIFIED SHADOW OVER SHAFT!"
      },
      {
        label: "PLATE II // FAST CROSSWIND",
        speed: 1.18,
        wobble: 0.58,
        radius: 28,
        hitThreshold: 38,
        hitText: "TINTYPE #002 DEVELOPED — DARK DISC DETECTED ABOVE WELL!"
      },
      {
        label: "PLATE III // ANOMALY PASS",
        speed: 1.62,
        wobble: 0.92,
        radius: 24,
        hitThreshold: 34,
        hitText: "COIN JAMMED! A BENT 'STAR LASSO VIP STUB' FELL OUT OF THE RETURN SLOT!"
      }
    ];

    const COIN_FALL_MS = 420;
    let coinDropping = false;
    let coinDropStart = 0;
    let rafId = null;
    let t = Math.random() * 10;
    let lastNow = performance.now();
    let entityX = 160;
    let entityY = 92;

    const canvas = el("canvas", {
      className: "well-canvas",
      width: "320",
      height: "184",
      "aria-label": "Wishing Well upward shaft viewfinder"
    });
    const ctx = canvas.getContext("2d");

    const flash = el("div", { className: "well-flash" });
    const statusBadge = el("div", {
      className: "well-status-badge",
      text: hasVipStub
        ? "CHUTE JAMMED // 3 OF 3 PLATES EXPOSED"
        : `${PLATE_CONFIGS[platesCaptured].label}`
    });
    const spentBadge = el("div", {
      className: "well-spent-badge",
      text: `COINS: $${(coinsDropped * 0.25).toFixed(2)}`
    });

    const lens = el("div", { className: "well-lens well-lens-game" }, [
      canvas,
      statusBadge,
      spentBadge,
      flash
    ]);

    const readout = el("div", {
      className: "well-readout",
      text: hasVipStub
        ? "VIP STUB RECOVERED FROM COIN RETURN. PRESENT IT AT THE STAR LASSO ARENA."
        : "TIMING TIP: THE QUARTER TAKES A BEAT TO FALL — LEAD THE SHADOW INTO THE CROSSHAIR!"
    });

    const filmStrip = el("div", { className: "well-tintype-strip" });

    function renderTintypeStrip() {
      clearEl(filmStrip);
      for (let i = 0; i < 3; i++) {
        const snap = capturedTintypes[i];
        const slot = el("div", {
          className: `well-plate-slot${snap ? " is-captured" : ""}`
        }, [
          snap
            ? el("img", {
                src: snap,
                alt: `Developed sepia tintype plate ${i + 1}`,
                className: "well-plate-thumb"
              })
            : el("div", {
                className: "well-plate-empty",
                text: `PLATE 0${i + 1}`
              }),
          el("span", {
            className: "well-plate-cap",
            text: snap ? `EXPOSED #0${i + 1}` : "UNEXPOSED"
          })
        ]);
        filmStrip.appendChild(slot);
      }
    }
    renderTintypeStrip();

    const stubBtn = el("button", {
      type: "button",
      className: "map-action-btn is-gold well-stub-btn",
      text: "[TAKE VIP STUB → GO TO STAR LASSO ARENA]",
      onClick: () => {
        audio.playCoinDrop();
        selectedHotspotId = "arena";
        switchTab("map");
      }
    });
    if (!hasVipStub) {
      stubBtn.setAttribute("hidden", "hidden");
    }

    function captureSepiaThumb(ex, ey, hit) {
      const thumb = document.createElement("canvas");
      thumb.width = 96;
      thumb.height = 60;
      const tCtx = thumb.getContext("2d");
      tCtx.fillStyle = "#2b1c10";
      tCtx.fillRect(0, 0, 96, 60);
      const sx = (ex / 320) * 96;
      const sy = (ey / 184) * 60;
      const g = tCtx.createRadialGradient(48, 30, 4, 48, 30, 32);
      g.addColorStop(0, "#d8bd8a");
      g.addColorStop(1, "#3b2412");
      tCtx.fillStyle = g;
      tCtx.beginPath();
      tCtx.arc(48, 30, 26, 0, Math.PI * 2);
      tCtx.fill();
      if (hit) {
        tCtx.fillStyle = "rgba(22, 12, 6, 0.85)";
        tCtx.beginPath();
        tCtx.ellipse(sx, sy, 10, 6, -0.15, 0, Math.PI * 2);
        tCtx.fill();
        tCtx.fillStyle = "rgba(180, 235, 195, 0.7)";
        tCtx.fillRect(sx - 2, sy - 1, 4, 2);
      }
      tCtx.strokeStyle = "rgba(244, 223, 174, 0.35)";
      tCtx.strokeRect(2, 2, 92, 56);
      return thumb.toDataURL("image/png");
    }

    function resolveShutter() {
      coinDropping = false;
      flash.classList.add("is-flashing");
      window.setTimeout(() => flash.classList.remove("is-flashing"), 90);

      if (hasVipStub) {
        audio.playClick(340, 0.04);
        readout.textContent = `COIN #${coinsDropped} — CHUTE JAMMED. KEEP YOUR EYES ON THE GROUND.`;
        return;
      }

      const cfg = PLATE_CONFIGS[platesCaptured];
      const cx = 160;
      const cy = 92;
      const dist = Math.hypot(entityX - cx, entityY - cy);
      const isHit = dist <= cfg.hitThreshold;

      if (isHit) {
        platesCaptured += 1;
        capturedTintypes.push(captureSepiaThumb(entityX, entityY, true));
        renderTintypeStrip();
        audio.playProjectorClack();
        audio.playLowPulse();
        readout.textContent = cfg.hitText;
        readout.classList.remove("is-miss");
        readout.classList.add("is-hit");

        if (platesCaptured >= 3) {
          hasVipStub = true;
          stubBtn.removeAttribute("hidden");
          statusBadge.textContent = "CHUTE JAMMED // 3 OF 3 PLATES EXPOSED";
        } else {
          statusBadge.textContent = PLATE_CONFIGS[platesCaptured].label;
        }
      } else {
        audio.playClick(240, 0.05);
        readout.textContent =
          dist < cfg.hitThreshold + 26
            ? "SO CLOSE! CLIPPED THE EDGE — LEAD THE SHADOW SLIGHTLY MORE."
            : "MISS — EMPTY SKY. TIME THE 420MS COIN DROP AS IT APPROACHES CENTER!";
        readout.classList.remove("is-hit");
        readout.classList.add("is-miss");
      }
    }

    function dropQuarter() {
      if (coinDropping) return;
      coinsDropped += 1;
      spentBadge.textContent = `COINS: $${(coinsDropped * 0.25).toFixed(2)}`;
      coinDropping = true;
      coinDropStart = performance.now();
      audio.playCoinDrop();
      if (!hasVipStub) {
        readout.classList.remove("is-hit", "is-miss");
        readout.textContent = "QUARTER FALLING DOWN SHAFT...";
      }
    }

    const coinBtn = el("button", {
      type: "button",
      className: "coin-btn",
      text: "★ DROP COIN (25¢) [SPACE] ★",
      onClick: dropQuarter
    });

    function drawWellFrame(now) {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const cfg = PLATE_CONFIGS[Math.min(platesCaptured, PLATE_CONFIGS.length - 1)];
      t += dt * cfg.speed;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const apertureR = 76;

      // Sweeping figure-8 / Lissajous sky pass across the shaft opening
      entityX = cx + Math.sin(t * 1.45) * 86 + Math.cos(t * 2.7) * (16 * cfg.wobble);
      entityY = cy + Math.sin(t * 2.15) * (34 + 14 * cfg.wobble);

      // Dark wooden mine shaft walls
      ctx.fillStyle = "#120905";
      ctx.fillRect(0, 0, w, h);

      // Concentric wooden shaft rings
      for (let r = 112; r >= apertureR; r -= 12) {
        ctx.strokeStyle = `rgba(98, 62, 28, ${0.14 + (112 - r) * 0.005})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Clip to circular sky opening
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, apertureR, 0, Math.PI * 2);
      ctx.clip();

      // Sun-bleached Agua Dulce sky gradient
      const skyGrad = ctx.createRadialGradient(cx, cy - 12, 8, cx, cy, apertureR);
      skyGrad.addColorStop(0, "#d7c39a");
      skyGrad.addColorStop(0.65, "#9c7e54");
      skyGrad.addColorStop(1, "#4a331c");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(cx - apertureR, cy - apertureR, apertureR * 2, apertureR * 2);

      // Moving shadow / sky anomaly
      const dist = Math.hypot(entityX - cx, entityY - cy);
      const inSweetSpot = dist <= cfg.hitThreshold;

      ctx.save();
      ctx.translate(entityX, entityY);
      ctx.rotate(Math.sin(t) * 0.18);

      // Outer hazy cloud silhouette
      const shadowGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, cfg.radius * 1.25);
      shadowGrad.addColorStop(0, "rgba(18, 11, 7, 0.94)");
      shadowGrad.addColorStop(0.65, "rgba(38, 22, 12, 0.72)");
      shadowGrad.addColorStop(1, "rgba(38, 22, 12, 0)");
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, cfg.radius * 1.25, cfg.radius * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle emerald eye slit on Plate III or when centered
      if (platesCaptured >= 2 || inSweetSpot) {
        ctx.fillStyle = inSweetSpot ? "rgba(149, 230, 190, 0.82)" : "rgba(149, 230, 190, 0.25)";
        ctx.fillRect(-5, -2, 10, 4);
      }
      ctx.restore();

      // Falling quarter glint animation during the 420ms coin drop
      if (coinDropping) {
        const p = Math.min(1, (now - coinDropStart) / COIN_FALL_MS);
        const coinR = Math.max(2, 14 * (1 - p * 0.85));
        const coinY = cy + 68 * (1 - p);
        ctx.save();
        ctx.translate(cx, coinY);
        ctx.scale(Math.cos(p * Math.PI * 6), 1);
        ctx.fillStyle = "#f2c94c";
        ctx.beginPath();
        ctx.arc(0, 0, coinR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p >= 1) {
          resolveShutter();
        }
      }

      ctx.restore();

      // Optical camera crosshair reticle
      const reticleColor = hasVipStub
        ? "rgba(212, 154, 42, 0.65)"
        : inSweetSpot
          ? "rgba(149, 230, 190, 0.92)"
          : "rgba(251, 230, 155, 0.55)";
      ctx.strokeStyle = reticleColor;
      ctx.lineWidth = inSweetSpot ? 2 : 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, cfg.hitThreshold * 0.62, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 16, cy);
      ctx.lineTo(cx - 6, cy);
      ctx.moveTo(cx + 6, cy);
      ctx.lineTo(cx + 16, cy);
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx, cy - 6);
      ctx.moveTo(cx, cy + 6);
      ctx.lineTo(cx, cy + 16);
      ctx.stroke();

      // Outer aperture rim
      ctx.strokeStyle = "#a47528";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, apertureR, 0, Math.PI * 2);
      ctx.stroke();

      rafId = window.requestAnimationFrame(drawWellFrame);
    }
    rafId = window.requestAnimationFrame(drawWellFrame);

    function onWellKeyDown(e) {
      if (e.code === "Space" && !broadsheetNode) {
        e.preventDefault();
        dropQuarter();
      }
    }
    window.addEventListener("keydown", onWellKeyDown);

    tabCleanup = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onWellKeyDown);
    };

    const wellBooth = el("div", { className: "well-booth" }, [
      el("div", { className: "well-booth-head", text: "THE WISHING WELL PHOTO BOOTH (FLASH v5.0)" }),
      lens,
      readout,
      coinBtn,
      filmStrip,
      stubBtn
    ]);

    const wellCopy = el("div", { className: "jupiters-flyer" }, [
      el("span", { className: "jupiters-badge", text: "25¢ TINTYPE SOUVENIR" }),
      el("p", {
        text: "Drop a quarter down the old mine shaft for an authentic sepia tintype souvenir! Every coin takes a split second to trip the bottom shutter switch."
      }),
      el("p", {
        text: "Expose 3 clean plates of whatever keeps crossing above the shaft. Three solid exposures usually jam the coin return—inspect any bent paper that drops out."
      })
    ]);

    tabStage.appendChild(el("div", { className: "jupiters-body" }, [wellBooth, wellCopy]));
  }

  // --- Initial Render ---
  if (broadsheetUnlocked) {
    starLassoBtn.classList.add("is-visible");
  }
  switchTab("map");
  audio.playClick(520, 0.02);

  return () => {
    if (typeof tabCleanup === "function") {
      tabCleanup();
      tabCleanup = null;
    }
    closeBroadsheet();
  };
}
