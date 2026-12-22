/**
 * 01. Haywood's Hollywood Horses — Expanded 35mm Darkroom & Family Legacy Archive
 * Three optical light-table trays over a persistent scrubbable Plate 626 filmstrip:
 * - TRAY 01: 1878–Present Family Tree & Uncredited Black Pioneers ("Restore Credit" Plate 626)
 * - TRAY 02: Ranch Stables (Lucky, Ghost, Clover, Jean Jacket) + Flippable Draggable Call Sheet
 * - TRAY 03: Field Archive (Gazette Clipping + Draggable Optical Loupe + Debris Evidence Tag)
 */

import { clearEl, el } from "../dom.js";
import { audio } from "../audio.js";
import { markWorldUnlocked } from "../state.js";
import { HAYWOOD_LINEAGE, HAYWOOD_HORSES, HAYWOOD_FIELD_DOCS, HAYWOOD_SEALED_DOC } from "../data/haywoodsData.js";
import { makeDraggable } from "../components/draggable.js";
import { createFilmstripDeck } from "../components/filmstrip.js?v=5";
import { createOpticalLoupe } from "../components/loupe.js";
import { createClippedPolaroid } from "../components/polaroid.js";

const TRAYS = [
  { id: "lineage", label: "01. 1878 LINEAGE" },
  { id: "stables", label: "02. RANCH STABLES" },
  { id: "archive", label: "03. FIELD ARCHIVE" }
];

// Persist sealed Plate 626 supplement unlock across visits during the session
let sealedDocUnlocked = false;

export function mountHaywoods(root, { navigate }) {
  audio.setAmbient("haywoods");

  let activeTray = "lineage";
  let selectedPersonId = "alistair";
  let creditRestored = false;
  let selectedHorseId = "lucky";
  let trayCleanups = [];

  // Header with authentic Haywood's logo + 3-Tray switcher
  const logoImg = el("img", {
    src: "./src/assets/haywoods/logo.jpg",
    alt: "Haywood's Hollywood Horses official logo",
    className: "haywoods-logo-img"
  });

  const trayButtons = TRAYS.map((t) =>
    el("button", {
      type: "button",
      className: `tray-tab${t.id === activeTray ? " is-active" : ""}`,
      dataset: { tray: t.id },
      text: t.label,
      onClick: () => switchTray(t.id)
    })
  );

  const header = el("div", { className: "haywoods-topbar" }, [
    el("div", { className: "haywoods-brand-block" }, [
      el("div", { className: "haywoods-logo-wrap" }, [logoImg]),
      el("div", {}, [
        el("div", { className: "haywoods-title", text: "HAYWOOD'S HOLLYWOOD HORSES" }),
        el("div", {
          className: "haywoods-subtitle",
          text: "EST. 1878 // ONLY BLACK-OWNED HOLLYWOOD HORSE TRAINERS"
        })
      ])
    ]),
    el("div", { className: "tray-tabs", role: "tablist" }, trayButtons)
  ]);

  const trayStage = el("div", { className: "haywoods-tray-stage" });
  const filmstrip = createFilmstripDeck();

  const scene = el("div", { className: "haywoods-scene" }, [
    header,
    trayStage,
    filmstrip.node
  ]);

  root.appendChild(scene);

  function clearTrayCleanups() {
    trayCleanups.forEach((fn) => fn && fn());
    trayCleanups = [];
  }

  function switchTray(trayId) {
    if (trayId === activeTray && trayStage.childNodes.length > 0) return;
    activeTray = trayId;
    audio.playProjectorClack();
    trayButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tray === trayId);
    });
    renderActiveTray();
  }

  // ---------- TRAY 01: 1878 LINEAGE & UNCREDITED PIONEERS ----------
  function renderLineageTray() {
    clearEl(trayStage);

    const alistair = HAYWOOD_LINEAGE[0];
    const otisSr = HAYWOOD_LINEAGE[1];
    const oj = HAYWOOD_LINEAGE[2];
    const em = HAYWOOD_LINEAGE[3];

    function makeNodeBtn(person, extraClass = "") {
      return el(
        "button",
        {
          type: "button",
          className: `tree-node${person.id === selectedPersonId ? " is-selected" : ""}${extraClass ? " " + extraClass : ""}`,
          onClick: () => {
            selectedPersonId = person.id;
            audio.playClick(520, 0.02);
            renderLineageTray();
          }
        },
        [
          el("span", { className: "tree-era", text: person.era }),
          el("span", { className: "tree-name", text: person.name }),
          el("span", { className: "tree-stamp", text: person.stamp })
        ]
      );
    }

    const treeCol = el("div", { className: "lineage-tree-col" }, [
      el("div", { className: "lineage-kicker", text: "FAMILY LINEAGE // 1878 — PRESENT" }),
      makeNodeBtn(alistair, "node-founder"),
      el("div", { className: "tree-connector", "aria-hidden": "true" }),
      makeNodeBtn(otisSr),
      el("div", { className: "tree-branch-connector", "aria-hidden": "true" }),
      el("div", { className: "tree-siblings" }, [makeNodeBtn(oj), makeNodeBtn(em)])
    ]);

    const current = HAYWOOD_LINEAGE.find((p) => p.id === selectedPersonId) || alistair;

    // Plate 626 "Restore Credit" interactive plaque
    const creditPlaque = el("div", {
      className: `credit-plaque${creditRestored ? " is-restored" : ""}`
    }, [
      el("div", { className: "credit-plaque-top" }, [
        el("span", {
          text: creditRestored
            ? "PLATE 626 (1878) // CREDIT RESTORED"
            : "EADWEARD MUYBRIDGE — PLATE 626 (1878)"
        }),
        el("button", {
          type: "button",
          className: "flip-btn",
          text: creditRestored ? "ARCHIVE VIEW ↺" : "RESTORE CREDIT ★",
          onClick: () => {
            creditRestored = !creditRestored;
            audio.playProjectorClack();
            renderLineageTray();
          }
        })
      ]),
      el("div", { className: "credit-line" }, [
        el("span", { className: "credit-label", text: "PHOTOGRAPHER: " }),
        el("span", { text: "EADWEARD MUYBRIDGE" })
      ]),
      el("div", { className: "credit-line" }, [
        el("span", { className: "credit-label", text: "JOCKEY / PERFORMER: " }),
        el("span", {
          className: creditRestored ? "credit-restored-name" : "credit-erased-name",
          text: creditRestored
            ? "ALISTAIR E. HAYWOOD (FIRST SCREEN STUNTMAN)"
            : "[UNNAMED BLACK JOCKEY — UNCREDITED]"
        })
      ])
    ]);

    const personPolaroid = current.photo
      ? createClippedPolaroid({
          src: current.photo,
          alt: `Archival portrait of ${current.name}`,
          caption: current.photoCaption || current.name
        })
      : null;

    const detailCol = el("div", { className: "lineage-detail-col" }, [
      el("div", { className: "lineage-detail-card" }, [
        el("div", { className: "lineage-detail-head" }, [
          el("div", { className: "lineage-detail-name", text: current.name }),
          el("div", { className: "lineage-detail-role", text: `${current.era} // ${current.role}` })
        ]),
        el("div", { className: "lineage-detail-split" }, [
          el("div", { className: "lineage-detail-text" }, [
            ...current.bio.map((p) => el("p", { className: "lineage-bio-p", text: p })),
            el("div", { className: "lineage-quote", text: current.legacyNote })
          ]),
          personPolaroid
        ])
      ]),
      creditPlaque
    ]);

    trayStage.appendChild(el("div", { className: "lineage-layout" }, [treeCol, detailCol]));
  }

  // ---------- TRAY 02: RANCH STABLES + FLIPPABLE CALL SHEET ----------
  function renderStablesTray() {
    clearEl(trayStage);

    const horse = HAYWOOD_HORSES.find((h) => h.id === selectedHorseId) || HAYWOOD_HORSES[0];
    let flipped = false;

    const stableRows = HAYWOOD_HORSES.map((h) =>
      el("button", {
        type: "button",
        className: `stable-row${h.id === horse.id ? " is-selected" : ""}`,
        onClick: () => {
          selectedHorseId = h.id;
          audio.playClick(480, 0.02);
          renderStablesTray();
        }
      }, [
        el("div", { className: "stable-row-top" }, [
          el("span", { className: "stable-name", text: h.name }),
          el("span", { className: `stable-pill tone-${h.statusTone}`, text: h.status })
        ]),
        el("div", { className: "stable-coat", text: h.coat })
      ])
    );

    const stableList = el("div", { className: "stables-list-col" }, [
      el("div", { className: "lineage-kicker", text: "NOTABLE RANCH HORSES // CLICK TO INSPECT" }),
      ...stableRows
    ]);

    const flipBtn = el("button", {
      type: "button",
      className: "flip-btn",
      text: "FLIP SHEET ↻"
    });
    const sheetBody = el("div");

    function renderSheetBody() {
      clearEl(sheetBody);
      if (!flipped) {
        const mediaEl = horse.hasPhoto
          ? el("img", {
              src: "./src/assets/haywood-horse-portrait.jpg",
              alt: `Archival ranch portrait of ${horse.name}`,
              className: "callsheet-thumb"
            })
          : el("div", { className: "callsheet-no-photo" }, [
              el("span", { text: horse.name }),
              el("span", { className: "no-photo-sub", text: "NO PRINT ON FILE" })
            ]);

        const specs = el("div", { className: "callsheet-specs" }, [
          el("div", { text: `ANIMAL: ${horse.name}` }),
          el("div", { text: `HANDLER: ${horse.handler}` }),
          el("div", { text: `STATUS: ${horse.status}` }),
          el("div", { text: `CALL: ${horse.callTime}` }),
          el("div", { text: `RULE: ${horse.safetyRule}` })
        ]);
        sheetBody.appendChild(el("div", { className: "callsheet-photo-row" }, [mediaEl, specs]));
      } else {
        const nodes = horse.backNotes.map((line, idx) =>
          el("p", { className: idx > 0 ? "handwritten-note" : "", text: line })
        );
        if (horse.jumpTo) {
          nodes.push(
            el("button", {
              type: "button",
              className: "dossier-jump-btn",
              text: "TRACE SALE → JUPITER'S CLAIM [REEL 03]",
              onClick: () => {
                audio.playCoinDrop();
                navigate(horse.jumpTo, "lasso");
              }
            })
          );
        }
        sheetBody.appendChild(el("div", { className: "callsheet-back" }, nodes));
      }
    }

    flipBtn.addEventListener("click", () => {
      flipped = !flipped;
      audio.playClick(460, 0.03);
      flipBtn.textContent = flipped ? "FRONT ↺" : "FLIP SHEET ↻";
      renderSheetBody();
    });

    renderSheetBody();

    const callSheet = el("article", { className: "artifact-card callsheet-card stables-callsheet" }, [
      el("div", { className: "callsheet-top" }, [
        el("span", { className: "callsheet-stamp", text: `CALL SHEET // ${horse.name}` }),
        flipBtn
      ]),
      sheetBody
    ]);

    const wrap = el("div", { className: "stables-layout" }, [stableList, callSheet]);
    trayStage.appendChild(wrap);
    trayCleanups.push(makeDraggable(callSheet, trayStage));
  }

  // ---------- TRAY 03: FIELD ARCHIVE (4 HAYWOOD DOCS + SEALED REDACTED DOC + LOUPE) ----------
  function renderArchiveTray() {
    clearEl(trayStage);

    const totalDocs = HAYWOOD_FIELD_DOCS.length + 1;
    const statusBadge = el("div", {
      className: "archive-status-bar",
      text: `HAYWOOD RANCH FIELD ARCHIVE // SWEEP OPTICAL LOUPE OVER DOCUMENTS — EXAMINED: 0 / ${totalDocs}`
    });
    trayStage.appendChild(statusBadge);

    const loupeTargets = [];

    for (const doc of HAYWOOD_FIELD_DOCS) {
      let bodyEl;
      if (doc.rows) {
        bodyEl = el(
          "ul",
          { className: "ledger-list" },
          doc.rows.map((r) => el("li", { text: r }))
        );
      } else {
        bodyEl = el("p", { className: "field-doc-body" }, [
          doc.bodyBefore,
          el("span", { className: "redacted-bar", text: doc.redacted }),
          doc.bodyAfter
        ]);
      }

      const card = el("article", { className: `artifact-card field-doc doc-${doc.type}` }, [
        el("div", { className: "field-doc-kicker", text: doc.kicker }),
        el("h3", { className: "field-doc-title", text: doc.title }),
        bodyEl,
        doc.footer ? el("div", { className: "field-doc-footer", text: doc.footer }) : null
      ]);

      trayStage.appendChild(card);
      loupeTargets.push({ id: doc.id, node: card, reveals: doc.reveals });
      trayCleanups.push(makeDraggable(card, trayStage));
    }

    // 5th Document: Fully Redacted Sealed File unlocked by clicking Frame 11
    const sealedCard = el("article", {
      className: `artifact-card field-doc doc-sealed${sealedDocUnlocked ? " is-unlocked" : ""}`
    });

    function populateSealedCard() {
      clearEl(sealedCard);
      sealedCard.classList.toggle("is-unlocked", sealedDocUnlocked);

      if (!sealedDocUnlocked) {
        sealedCard.appendChild(
          el("div", { className: "field-doc-kicker", text: HAYWOOD_SEALED_DOC.kickerLocked })
        );
        sealedCard.appendChild(
          el("h3", { className: "field-doc-title", text: HAYWOOD_SEALED_DOC.titleLocked })
        );
        const bars = el("div", { className: "sealed-redaction-block", "aria-label": "Fully redacted text" }, [
          el("div", { className: "sealed-bar w-95" }),
          el("div", { className: "sealed-bar w-88" }),
          el("div", { className: "sealed-bar w-92" }),
          el("div", { className: "sealed-bar w-74" }),
          el("div", { className: "sealed-bar w-90" }),
          el("div", { className: "sealed-bar w-60" })
        ]);
        sealedCard.appendChild(bars);
        sealedCard.appendChild(
          el("div", {
            className: "field-doc-footer",
            text: "LOCKED NEGATIVE // INSPECT WITH OPTICAL LOUPE"
          })
        );
      } else {
        sealedCard.appendChild(
          el("div", { className: "field-doc-kicker", text: HAYWOOD_SEALED_DOC.kickerUnlocked })
        );
        sealedCard.appendChild(
          el("h3", { className: "field-doc-title", text: HAYWOOD_SEALED_DOC.titleUnlocked })
        );
        HAYWOOD_SEALED_DOC.paragraphs.forEach((p) => {
          sealedCard.appendChild(el("p", { className: "field-doc-body sealed-p", text: p }));
        });
      }
    }

    populateSealedCard();
    trayStage.appendChild(sealedCard);

    const sealedTarget = {
      id: HAYWOOD_SEALED_DOC.id,
      node: sealedCard,
      reveals: sealedDocUnlocked
        ? HAYWOOD_SEALED_DOC.unlockedReveals
        : HAYWOOD_SEALED_DOC.lockedReveals
    };
    loupeTargets.push(sealedTarget);
    trayCleanups.push(makeDraggable(sealedCard, trayStage));

    const loupe = createOpticalLoupe(trayStage, loupeTargets, (found, total) => {
      statusBadge.textContent =
        found === total
          ? `HAYWOOD RANCH FIELD ARCHIVE // ALL ${total} DOCUMENTS EXAMINED — PATTERN CONFIRMED`
          : `HAYWOOD RANCH FIELD ARCHIVE // SWEEP OPTICAL LOUPE OVER DOCUMENTS — EXAMINED: ${found} / ${total}`;
    });
    trayStage.appendChild(loupe.node);
    trayCleanups.push(loupe.cleanup);

    // Enable Frame 11 anomaly highlight + unlock click ONLY on Field Archive tray
    filmstrip.setAnomalyMode(true, () => {
      if (sealedDocUnlocked) return;
      sealedDocUnlocked = true;
      markWorldUnlocked("haywoods");
      audio.playLowPulse();
      audio.playProjectorClack();
      sealedTarget.reveals = HAYWOOD_SEALED_DOC.unlockedReveals;
      populateSealedCard();
      sealedCard.style.zIndex = "34";
      loupe.inspect();
    });
  }

  function renderActiveTray() {
    clearTrayCleanups();
    if (activeTray === "lineage") {
      filmstrip.setAnomalyMode(false);
      renderLineageTray();
    } else if (activeTray === "stables") {
      filmstrip.setAnomalyMode(false);
      renderStablesTray();
    } else {
      renderArchiveTray();
    }
  }

  renderActiveTray();

  return () => {
    clearTrayCleanups();
  };
}
