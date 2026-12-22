/**
 * LEVEL 05: THE OPRAH SHOT — 2026 Full Disclosure Vector Explorer & 3D Forensic Lab
 * Unlocked upon completing the 65mm Impossible Shot and clicking "CAVEAT EMPTOR".
 *
 * 5 Views:
 *   1. vault   — Hybrid 24D Semantic Vector Search + Split-Screen OCR & Scan Reader
 *   2. map     — Interactive 2D Semantic Vector Constellation (116 declassified records)
 *   3. visuals — 161 Curated Photographs, Composite Sketches, Diagrams, Charts & Maps
 *   4. videos  — Local Video Vault + 9 Official PURSUE DVIDS Unresolved UAP Cases
 *   5. lab     — Live 4-Mode Three.js / GLSL 3D Shader Forensic Lab + Media Breach Feed
 */

import { clearEl, el } from "../dom.js";
import { audio } from "../audio.js";
import {
  FORENSIC_MODES,
  OPRAH_TICKER_ITEMS,
  PLATE_EXIF,
  VIRAL_FEED
} from "../data/oprahData.js";
import { createForensicEngine } from "../three/forensicEngine.js";
import {
  loadDisclosureBundle,
  loadRecordPages,
  searchDisclosure
} from "../components/disclosureVector.js";

const AGENCY_CLASS = {
  "Department of War": "is-ag-dow",
  "FBI": "is-ag-fbi",
  "NASA": "is-ag-nasa",
  "Department of State": "is-ag-state"
};

function agencyClass(agency) {
  return AGENCY_CLASS[agency] || "is-ag-other";
}

const QUICK_QUERIES = [
  "Apollo 11",
  "metallic sphere",
  "Gulf of Aden",
  "composite sketch",
  "flying disc 1949",
  "radar track",
  "Syria",
  "infrared"
];

export function mountOprahShot(root, { returnToSky, returnToArchive }) {
  audio.setAmbient("silent");

  let activeView = "vault";
  let bundle = null;
  let query = "";
  let agencyFilter = "ALL";
  let eraFilter = "ALL";
  let visualsOnly = false;
  let selectedRecordId = null;
  let pinnedMapRecordId = null;
  let activePageIdx = 0;
  let activeVisualCat = "ALL";
  let visualQuery = "";

  let forensicEngine = null;
  let labMode = "optical";
  let labTab = "feed";
  let viewsCount = 14820419;
  let viewsTimer = null;
  let viewCleanup = null;

  const shell = el("div", { className: "oprah-shell" });

  // 1. Live Breaking News Ticker
  const tickerItems = [...OPRAH_TICKER_ITEMS, ...OPRAH_TICKER_ITEMS].map((txt) =>
    el("span", { className: "oprah-ticker-item" }, [
      el("span", { className: "oprah-ticker-dot", "aria-hidden": "true" }),
      txt
    ])
  );
  const ticker = el("div", { className: "oprah-ticker", "aria-label": "Breaking Media Wire" }, [
    el("span", { className: "oprah-ticker-live", text: "LIVE WIRE" }),
    el("div", { className: "oprah-ticker-viewport" }, [
      el("div", { className: "oprah-ticker-track" }, tickerItems)
    ])
  ]);

  // 2. Top Editorial Header Bar
  const viewCounterEl = el("span", {
    className: "oprah-views-num",
    text: viewsCount.toLocaleString("en-US")
  });
  const corpusBadge = el("span", {
    className: "oprah-subtitle",
    text: "INDEXING PURSUE DISCLOSURE CORPUS…"
  });

  const topBar = el("header", { className: "oprah-topbar" }, [
    el("div", { className: "oprah-brand-group" }, [
      el("span", { className: "oprah-pill-alert", text: "FULL DISCLOSURE // 2026" }),
      el("h1", { className: "oprah-title", text: "THE OPRAH SHOT" }),
      corpusBadge
    ]),
    el("div", { className: "oprah-top-metrics" }, [
      el("div", { className: "oprah-metric-box" }, [
        el("span", { className: "oprah-metric-label", text: "GLOBAL STREAMS" }),
        viewCounterEl
      ]),
      el("div", { className: "oprah-nav-actions" }, [
        el("button", {
          type: "button",
          className: "oprah-nav-btn",
          text: "← THE SKY",
          onClick: () => {
            audio.playGlassTap();
            returnToSky();
          }
        }),
        el("button", {
          type: "button",
          className: "oprah-nav-btn oprah-nav-btn-dark",
          text: "2002 ARCHIVE",
          onClick: () => {
            audio.playGlassTap();
            returnToArchive();
          }
        })
      ])
    ])
  ]);

  // 3. Command View Switcher
  const VIEW_DEFS = [
    { id: "vault", label: "01. DISCLOSURE VAULT" },
    { id: "map", label: "02. VECTOR MAP" },
    { id: "visuals", label: "03. VISUAL EVIDENCE" },
    { id: "videos", label: "04. VIDEO VAULT" },
    { id: "lab", label: "05. 3D FORENSIC LAB" }
  ];

  const viewButtons = VIEW_DEFS.map((v) =>
    el("button", {
      type: "button",
      className: `oprah-view-btn${v.id === activeView ? " is-active" : ""}`,
      dataset: { view: v.id },
      text: v.label,
      onClick: () => switchView(v.id)
    })
  );

  const randomBtn = el("button", {
    type: "button",
    className: "oprah-view-btn oprah-random-btn",
    text: "↻ RANDOM FILE",
    onClick: () => {
      if (!bundle || !bundle.records.length) return;
      const pick = bundle.records[Math.floor(Math.random() * bundle.records.length)];
      audio.playGlassTap();
      openRecordInVault(pick.id, 0);
    }
  });

  const commandBar = el("nav", { className: "oprah-command-bar", "aria-label": "Disclosure Views" }, [
    ...viewButtons,
    randomBtn
  ]);
  const workspace = el("main", { className: "oprah-workspace" });

  // Lightbox overlay for inspecting full-res document scans & photos
  const lightbox = el("div", { className: "oprah-lightbox", hidden: true });
  function openLightbox(imgSrc, caption, recordId = null, pageNum = 1) {
    clearEl(lightbox);
    lightbox.hidden = false;
    const actions = [];
    if (recordId) {
      actions.push(
        el("button", {
          type: "button",
          className: "oprah-nav-btn oprah-nav-btn-dark",
          text: "OPEN RECORD & OCR →",
          onClick: () => {
            lightbox.hidden = true;
            openRecordInVault(recordId, pageNum - 1);
          }
        })
      );
    }
    actions.push(
      el("button", {
        type: "button",
        className: "oprah-nav-btn",
        text: "CLOSE [ESC]",
        onClick: () => {
          lightbox.hidden = true;
        }
      })
    );

    lightbox.appendChild(
      el("div", { className: "oprah-lightbox-card" }, [
        el("div", { className: "oprah-lightbox-head" }, [
          el("span", { className: "oprah-lightbox-cap", text: caption || "DECLASSIFIED SCAN" }),
          el("div", { className: "oprah-lightbox-actions" }, actions)
        ]),
        el("div", { className: "oprah-lightbox-img-wrap" }, [
          el("img", { src: imgSrc, alt: caption || "Declassified scan", className: "oprah-lightbox-img" })
        ])
      ])
    );
  }

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });

  function onKeyDown(e) {
    if (e.key === "Escape" && !lightbox.hidden) {
      lightbox.hidden = true;
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "/") {
      const inp = workspace.querySelector(".oprah-search-input");
      if (inp) {
        e.preventDefault();
        inp.focus();
        inp.select();
      }
      return;
    }
    if (activeView === "vault" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      const btn = workspace.querySelector(
        e.key === "ArrowLeft" ? ".oprah-pager-prev" : ".oprah-pager-next"
      );
      if (btn) {
        e.preventDefault();
        btn.click();
      }
    }
  }
  window.addEventListener("keydown", onKeyDown);

  const statusRail = el("footer", { className: "oprah-status-rail" }, [
    el("span", { text: "PURSUE RELEASE 01 + NARA RG-615 // 116 RECORDS • 4,153 OCR PAGES • 169 VISUALS • 16 FILMS" }),
    el("span", { text: "/ SEARCH • ←/→ FLIP PAGES • CLICK SCAN TO ZOOM • ESC CLOSE" })
  ]);

  shell.appendChild(ticker);
  shell.appendChild(topBar);
  shell.appendChild(commandBar);
  shell.appendChild(workspace);
  shell.appendChild(statusRail);
  shell.appendChild(lightbox);
  root.appendChild(shell);

  function cleanupActiveView() {
    if (typeof viewCleanup === "function") {
      viewCleanup();
      viewCleanup = null;
    }
    if (forensicEngine) {
      forensicEngine.dispose();
      forensicEngine = null;
    }
    clearEl(workspace);
  }

  function switchView(viewId) {
    activeView = viewId;
    audio.playGlassTap();
    viewButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.view === viewId));
    renderActiveView();
  }

  function openRecordInVault(recordId, pageIdx = 0) {
    selectedRecordId = recordId;
    activePageIdx = Math.max(0, pageIdx);
    activeView = "vault";
    viewButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.view === "vault"));
    renderActiveView();
  }

  // =========================================================================
  // VIEW 01: DISCLOSURE VAULT (SEMANTIC VECTOR SEARCH + OCR & SCAN READER)
  // =========================================================================
  function renderVaultView() {
    if (!bundle) {
      workspace.appendChild(el("div", { className: "oprah-loading", text: "LOADING 24D VECTOR INDEX & 4,153 OCR PAGES…" }));
      return;
    }

    const searchInput = el("input", {
      type: "search",
      className: "oprah-search-input",
      placeholder: "Semantic vector search across 116 PURSUE records / 4,153 pages (e.g. 'metallic orb', 'Apollo 11', 'radar')…",
      value: query,
      "aria-label": "Semantic search disclosure records"
    });

    const chipRow = el(
      "div",
      { className: "oprah-chip-row" },
      QUICK_QUERIES.map((q) =>
        el("button", {
          type: "button",
          className: "oprah-query-chip",
          text: q,
          onClick: () => {
            query = q;
            searchInput.value = q;
            audio.playGlassTap();
            renderResults();
          }
        })
      )
    );

    const agencies = ["ALL", "Department of War", "FBI", "NASA", "Department of State"];
    const agencyBtns = agencies.map((ag) =>
      el("button", {
        type: "button",
        className: `oprah-filter-pill${agencyFilter === ag ? " is-active" : ""}`,
        dataset: { agency: ag },
        text: ag === "ALL" ? "ALL AGENCIES" : ag.toUpperCase(),
        onClick: () => {
          agencyFilter = ag;
          audio.playGlassTap();
          agencyBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.agency === ag));
          renderResults();
        }
      })
    );

    const visToggle = el("button", {
      type: "button",
      className: `oprah-filter-pill${visualsOnly ? " is-active" : ""}`,
      text: "HAS PHOTOS / SKETCHES",
      onClick: () => {
        visualsOnly = !visualsOnly;
        visToggle.classList.toggle("is-active", visualsOnly);
        audio.playGlassTap();
        renderResults();
      }
    });

    const eras = [
      { id: "ALL", label: "ALL ERAS" },
      { id: "1944-1969", label: "1944–1969" },
      { id: "1970-1999", label: "1970–1999" },
      { id: "2000-2025", label: "2000–2025" }
    ];
    const eraBtns = eras.map((er) =>
      el("button", {
        type: "button",
        className: `oprah-filter-pill${eraFilter === er.id ? " is-active" : ""}`,
        dataset: { era: er.id },
        text: er.label,
        onClick: () => {
          eraFilter = er.id;
          audio.playGlassTap();
          eraBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.era === er.id));
          renderResults();
        }
      })
    );

    const resultsCount = el("div", { className: "oprah-results-count" });
    const resultsList = el("div", { className: "oprah-results-list" });
    const readerPane = el("section", { className: "oprah-reader-pane", "aria-label": "Document OCR & Scan Reader" });

    function renderResults() {
      clearEl(resultsList);
      const hits = searchDisclosure(bundle, query, { agency: agencyFilter, era: eraFilter, visualsOnly });
      resultsCount.textContent = query.trim()
        ? `${hits.length} SEMANTIC MATCHES FOR “${query.trim().toUpperCase()}” (24D COSINE + LEXICAL)`
        : `${hits.length} DECLASSIFIED RECORDS // ${bundle.stats.pages.toLocaleString("en-US")} OCR PAGES INDEXED`;

      if (hits.length === 0) {
        resultsList.appendChild(
          el("div", {
            className: "oprah-empty-state",
            text: "No matching records. Try broader terms like 'radar', 'sphere', 'Apollo', or clear filters."
          })
        );
        return;
      }

      if (!selectedRecordId || !hits.some((h) => h.rec.id === selectedRecordId)) {
        selectedRecordId = hits[0].rec.id;
        activePageIdx = 0;
        renderReader(selectedRecordId);
      }

      hits.slice(0, 80).forEach(({ rec, score }) => {
        const isSel = rec.id === selectedRecordId;
        const matchPct = query.trim() ? `${Math.min(99, Math.round(score * 100))}% MATCH` : `${rec.pages} PG`;

        const card = el(
          "button",
          {
            type: "button",
            className: `oprah-doc-card${isSel ? " is-selected" : ""}`,
            onClick: () => {
              selectedRecordId = rec.id;
              activePageIdx = 0;
              audio.playGlassTap();
              Array.from(resultsList.children).forEach((c) => c.classList.remove("is-selected"));
              card.classList.add("is-selected");
              renderReader(rec.id);
            }
          },
          [
            rec.thumb
              ? el("img", { src: rec.thumb, alt: "", className: "oprah-doc-thumb", loading: "lazy" })
              : el("div", { className: "oprah-doc-thumb oprah-doc-thumb-empty", text: "DOC" }),
            el("div", { className: "oprah-doc-info" }, [
              el("div", { className: "oprah-doc-meta" }, [
                el("span", {
                  className: `oprah-agency-dot ${agencyClass(rec.agency)}`
                }),
                el("span", { className: "oprah-doc-agency", text: rec.agency.toUpperCase() }),
                el("span", { className: "oprah-doc-year", text: rec.date || "UNDATED" }),
                el("span", { className: "oprah-doc-score", text: matchPct })
              ]),
              el("div", { className: "oprah-doc-title", text: rec.title }),
              el("div", { className: "oprah-doc-blurb", text: rec.blurb }),
              el(
                "div",
                { className: "oprah-doc-tags" },
                (rec.keywords || []).slice(0, 5).map((kw) => el("span", { className: "oprah-kw-tag", text: kw }))
              )
            ])
          ]
        );
        resultsList.appendChild(card);
      });
    }

    async function renderReader(recordId) {
      clearEl(readerPane);
      const rec = bundle.recordMap.get(recordId);
      if (!rec) return;

      readerPane.appendChild(el("div", { className: "oprah-loading", text: `DECRYPTING ${rec.title}…` }));

      try {
        const docData = await loadRecordPages(recordId);
        if (selectedRecordId !== recordId) return; // Stale async guard
        clearEl(readerPane);

        const pages = docData.pages || [];
        if (activePageIdx >= pages.length) activePageIdx = 0;

        const pageCounter = el("span", { className: "oprah-page-counter" });
        const scanImg = el("img", { className: "oprah-reader-scan-img", alt: "Declassified page scan" });
        const scanWrap = el("div", { className: "oprah-reader-scan-wrap" }, [scanImg]);
        const ocrPre = el("pre", { className: "oprah-reader-ocr" });
        const tagStrip = el("div", { className: "oprah-reader-tags" });

        function renderHighlightedOcr(targetPre, rawText, qStr) {
          clearEl(targetPre);
          const text = rawText || "[NO EXTRACTABLE TEXT ON THIS PAGE — SEE SCAN]";
          const terms = (qStr || "")
            .trim()
            .toLowerCase()
            .match(/[a-z0-9\-]{3,}/g);
          if (!terms || terms.length === 0) {
            targetPre.textContent = text;
            return;
          }
          const unique = Array.from(new Set(terms)).slice(0, 6);
          const escaped = unique.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
          const rx = new RegExp(`(${escaped.join("|")})`, "gi");
          let lastIdx = 0;
          let m;
          let hits = 0;
          while ((m = rx.exec(text)) !== null && hits < 120) {
            if (m.index > lastIdx) {
              targetPre.appendChild(document.createTextNode(text.slice(lastIdx, m.index)));
            }
            targetPre.appendChild(el("mark", { className: "oprah-ocr-hit", text: m[0] }));
            lastIdx = m.index + m[0].length;
            hits++;
          }
          if (lastIdx < text.length) {
            targetPre.appendChild(document.createTextNode(text.slice(lastIdx)));
          }
        }

        // If user came from a search query and activePageIdx is 0, auto-jump to first matching page
        if (activePageIdx === 0 && query.trim()) {
          const qTerms = query.trim().toLowerCase().match(/[a-z0-9\-]{3,}/g) || [];
          if (qTerms.length > 0) {
            const matchIdx = pages.findIndex((p) => {
              const lower = (p.text || "").toLowerCase();
              return qTerms.some((t) => lower.includes(t));
            });
            if (matchIdx > 0) activePageIdx = matchIdx;
          }
        }

        function showPage(idx) {
          activePageIdx = Math.max(0, Math.min(pages.length - 1, idx));
          const p = pages[activePageIdx];
          if (!p) return;
          pageCounter.textContent = `PAGE ${p.page} OF ${pages.length}`;
          if (p.img) {
            scanImg.src = p.img;
            scanWrap.hidden = false;
          } else {
            scanWrap.hidden = true;
          }
          renderHighlightedOcr(ocrPre, p.text, query);
          clearEl(tagStrip);
          (p.cats || []).forEach((c) => {
            tagStrip.appendChild(el("span", { className: "oprah-kw-tag is-cat", text: c.replace(/_/g, " ") }));
          });
        }

        scanWrap.addEventListener("click", () => {
          const p = pages[activePageIdx];
          if (p && p.img) {
            openLightbox(p.img, `${rec.title} — Page ${p.page}`);
          }
        });

        const prevBtn = el("button", {
          type: "button",
          className: "oprah-nav-btn oprah-pager-prev",
          text: "‹ PREV",
          onClick: () => {
            audio.playGlassTap();
            showPage(activePageIdx - 1);
          }
        });
        const nextBtn = el("button", {
          type: "button",
          className: "oprah-nav-btn oprah-pager-next",
          text: "NEXT ›",
          onClick: () => {
            audio.playGlassTap();
            showPage(activePageIdx + 1);
          }
        });

        // Related vector neighbors bar
        const neighbors = (rec.related || [])
          .map((n) => ({ ...n, target: bundle.recordMap.get(n.id) }))
          .filter((n) => n.target);

        const neighborRow = el("div", { className: "oprah-neighbors-box" }, [
          el("div", { className: "oprah-neighbors-label", text: "NEAREST 24D VECTOR NEIGHBORS (COSINE SIMILARITY)" }),
          el(
            "div",
            { className: "oprah-neighbors-list" },
            neighbors.map((n) =>
              el("button", {
                type: "button",
                className: "oprah-neighbor-pill",
                text: `${Math.round(n.score * 100)}% • ${n.target.title}`,
                onClick: () => {
                  audio.playGlassTap();
                  openRecordInVault(n.id, 0);
                }
              })
            )
          )
        ]);

        const copyBtn = el("button", {
          type: "button",
          className: "oprah-nav-btn",
          text: "COPY CITE",
          onClick: () => {
            const p = pages[activePageIdx];
            const cite = `${rec.agency} — ${rec.title} (${rec.date || "Undated"}, Page ${p ? p.page : 1}/${pages.length}) [PURSUE / NARA Disclosure Archive]`;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(cite).catch(() => {});
            }
            audio.playGlassTap();
            copyBtn.textContent = "COPIED ✓";
            window.setTimeout(() => {
              copyBtn.textContent = "COPY CITE";
            }, 1400);
          }
        });

        readerPane.appendChild(
          el("div", { className: "oprah-reader-header" }, [
            el("div", { className: "oprah-reader-meta-top" }, [
              el("span", { className: "oprah-doc-agency", text: `${rec.agency} // ${rec.date || "UNDATED"}` }),
              rec.location ? el("span", { className: "oprah-doc-loc", text: rec.location }) : null,
              rec.dvidsId ? el("span", { className: "oprah-dvids-badge", text: `DVIDS #${rec.dvidsId}` }) : null
            ]),
            el("h2", { className: "oprah-reader-title", text: rec.title }),
            el("div", { className: "oprah-reader-pager" }, [
              prevBtn,
              pageCounter,
              nextBtn,
              el("button", {
                type: "button",
                className: "oprah-nav-btn",
                text: "VECTOR MAP ↗",
                onClick: () => {
                  pinnedMapRecordId = rec.id;
                  switchView("map");
                }
              }),
              copyBtn,
              el("span", { className: "oprah-pager-hint", text: "←/→ FLIP • CLICK SCAN" })
            ])
          ])
        );

        readerPane.appendChild(
          el("div", { className: "oprah-reader-split" }, [
            el("div", { className: "oprah-reader-left" }, [scanWrap, tagStrip]),
            el("div", { className: "oprah-reader-right" }, [ocrPre])
          ])
        );

        if (neighbors.length > 0) {
          readerPane.appendChild(neighborRow);
        }

        showPage(activePageIdx);
      } catch (err) {
        clearEl(readerPane);
        readerPane.appendChild(el("div", { className: "oprah-empty-state", text: String(err) }));
      }
    }

    let debounce = null;
    searchInput.addEventListener("input", () => {
      query = searchInput.value;
      window.clearTimeout(debounce);
      debounce = window.setTimeout(renderResults, 110);
    });

    const leftPane = el("section", { className: "oprah-vault-left" }, [
      el("div", { className: "oprah-search-box" }, [
        searchInput,
        chipRow,
        el("div", { className: "oprah-filter-row" }, [...agencyBtns, visToggle]),
        el("div", { className: "oprah-filter-row" }, eraBtns)
      ]),
      resultsCount,
      resultsList
    ]);

    workspace.appendChild(el("div", { className: "oprah-vault-layout" }, [leftPane, readerPane]));
    renderResults();
    if (selectedRecordId) {
      renderReader(selectedRecordId);
    }
  }

  // =========================================================================
  // VIEW 02: INTERACTIVE 2D SEMANTIC VECTOR CONSTELLATION MAP
  // =========================================================================
  function renderVectorMapView() {
    if (!bundle) return;

    const mapSearch = el("input", {
      type: "search",
      className: "oprah-search-input oprah-map-search",
      placeholder: "Filter constellation by semantic concept (e.g. 'Apollo', 'Middle East', 'radar', 'sketch')…",
      value: query
    });

    const canvas = el("canvas", { className: "oprah-vmap-canvas" });
    const tooltip = el("div", { className: "oprah-vmap-tooltip", hidden: true });

    const AGENCY_COLORS = {
      "Department of War": "#2563eb",
      "FBI": "#dc2626",
      "NASA": "#059669",
      "Department of State": "#d97706"
    };

    const legend = el(
      "div",
      { className: "oprah-vmap-legend" },
      Object.keys(AGENCY_COLORS).map((agency) =>
        el("span", { className: "oprah-legend-item" }, [
          el("span", { className: `oprah-agency-dot ${agencyClass(agency)}` }),
          agency
        ])
      )
    );

    const wrap = el("div", { className: "oprah-vmap-wrap" }, [
      el("div", { className: "oprah-vmap-toolbar" }, [
        mapSearch,
        legend
      ]),
      el("div", { className: "oprah-vmap-stage" }, [canvas, tooltip])
    ]);
    workspace.appendChild(wrap);

    const ctx = canvas.getContext("2d");
    let hoveredRec = pinnedMapRecordId ? bundle.recordMap.get(pinnedMapRecordId) || null : null;
    pinnedMapRecordId = null;
    let activeMatches = new Set(bundle.records.map((r) => r.id));

    function updateMatches() {
      const hits = searchDisclosure(bundle, mapSearch.value, {});
      activeMatches = new Set(hits.map((h) => h.rec.id));
      drawMap();
    }

    function getNodePos(rec, w, h) {
      const pad = 54;
      return {
        x: pad + rec.xy[0] * (w - pad * 2),
        y: pad + (1 - rec.xy[1]) * (h - pad * 2)
      };
    }

    function drawMap() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 960;
      const h = canvas.clientHeight || 540;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle architectural coordinate grid
      ctx.strokeStyle = "rgba(15, 23, 42, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = 60; gx < w; gx += 80) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 60; gy < h; gy += 80) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Draw semantic edges + cosine % labels for hovered record
      if (hoveredRec) {
        const p0 = getNodePos(hoveredRec, w, h);
        // Subtle glowing halo around hovered node
        ctx.strokeStyle = "rgba(37, 99, 235, 0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p0.x, p0.y, 16, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = "600 12px monospace";
        (hoveredRec.related || []).forEach((n) => {
          const target = bundle.recordMap.get(n.id);
          if (!target) return;
          const p1 = getNodePos(target, w, h);
          ctx.strokeStyle = `rgba(37, 99, 235, ${(0.24 + n.score * 0.65).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          const mx = (p0.x + p1.x) * 0.5;
          const my = (p0.y + p1.y) * 0.5;
          ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
          ctx.fillText(`${Math.round(n.score * 100)}%`, mx + 4, my - 3);
        });
      }

      // Corner telemetry watermark
      ctx.fillStyle = "rgba(100, 116, 139, 0.65)";
      ctx.font = "600 12px monospace";
      ctx.fillText(
        `${activeMatches.size} / ${bundle.records.length} RECORDS ACTIVE // 24D LSA SVD PROJECTION`,
        16,
        h - 14
      );

      // Draw all 116 document nodes
      for (const rec of bundle.records) {
        const { x, y } = getNodePos(rec, w, h);
        const isMatch = activeMatches.has(rec.id);
        const isHov = hoveredRec && hoveredRec.id === rec.id;
        const r = isHov ? 9 : Math.min(8, 4.2 + Math.log2(rec.pages + 1) * 0.7);
        const col = AGENCY_COLORS[rec.agency] || "#64748b";

        ctx.globalAlpha = isMatch ? (isHov ? 1 : 0.86) : 0.14;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        if (isHov) {
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    function onMove(e) {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let closest = null;
      let minDist = 18;
      for (const rec of bundle.records) {
        const p = getNodePos(rec, rect.width, rect.height);
        const d = Math.hypot(mx - p.x, my - p.y);
        if (d < minDist) {
          minDist = d;
          closest = rec;
        }
      }
      if (closest !== hoveredRec) {
        hoveredRec = closest;
        drawMap();
      }
      if (hoveredRec) {
        tooltip.hidden = false;
        tooltip.style.left = `${Math.min(rect.width - 280, Math.max(12, mx + 14))}px`;
        tooltip.style.top = `${Math.min(rect.height - 110, Math.max(12, my + 14))}px`;
        clearEl(tooltip);
        tooltip.appendChild(el("div", { className: "oprah-vmap-tt-meta", text: `${hoveredRec.agency} • ${hoveredRec.date || "UNDATED"} • ${hoveredRec.pages} PG` }));
        tooltip.appendChild(el("div", { className: "oprah-vmap-tt-title", text: hoveredRec.title }));
        tooltip.appendChild(el("div", { className: "oprah-vmap-tt-hint", text: "CLICK NODE TO OPEN FULL OCR & SCANS" }));
        canvas.style.cursor = "pointer";
      } else {
        tooltip.hidden = true;
        canvas.style.cursor = "crosshair";
      }
    }

    function onClick() {
      if (hoveredRec) {
        audio.playGlassTap();
        openRecordInVault(hoveredRec.id, 0);
      }
    }

    mapSearch.addEventListener("input", () => {
      query = mapSearch.value;
      updateMatches();
    });
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("click", onClick);
    window.addEventListener("resize", drawMap);

    updateMatches();

    viewCleanup = () => {
      window.removeEventListener("resize", drawMap);
    };
  }

  // =========================================================================
  // VIEW 03: VISUAL EVIDENCE GALLERY (161 PHOTOS, SKETCHES, DIAGRAMS, MAPS)
  // =========================================================================
  function renderVisualsView() {
    if (!bundle) return;

    const cats = [
      { id: "ALL", label: `ALL (${bundle.visuals.length})` },
      { id: "photograph", label: "PHOTOGRAPHS" },
      { id: "sketch", label: "SKETCHES" },
      { id: "diagram", label: "DIAGRAMS" },
      { id: "chart_or_graph", label: "CHARTS" },
      { id: "map", label: "MAPS" }
    ];

    const grid = el("div", { className: "oprah-visuals-grid" });

    const catBtns = cats.map((c) =>
      el("button", {
        type: "button",
        className: `oprah-filter-pill${activeVisualCat === c.id ? " is-active" : ""}`,
        dataset: { cat: c.id },
        text: c.label,
        onClick: () => {
          activeVisualCat = c.id;
          audio.playGlassTap();
          catBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.cat === c.id));
          renderGrid();
        }
      })
    );

    const visSearch = el("input", {
      type: "search",
      className: "oprah-search-input oprah-vis-search",
      placeholder: "Filter 169 visuals by title, agency, or year (e.g. 'NARA', '1949', 'FBI', 'Mexico')…",
      value: visualQuery
    });

    function renderGrid() {
      clearEl(grid);
      const vq = visualQuery.trim().toLowerCase();
      const items = bundle.visuals.filter((v) => {
        if (activeVisualCat !== "ALL" && v.category !== activeVisualCat) return false;
        if (!vq) return true;
        return `${v.title} ${v.agency} ${v.caption} ${v.year || ""}`.toLowerCase().includes(vq);
      });

      items.forEach((v) => {
        grid.appendChild(
          el(
            "button",
            {
              type: "button",
              className: "oprah-vis-card",
              onClick: () => {
                audio.playGlassTap();
                openLightbox(v.img, `${v.title} (Page ${v.page}) — ${v.caption}`, v.recordId, v.page);
              }
            },
            [
              el("div", { className: "oprah-vis-img-wrap" }, [
                el("img", { src: v.img, alt: v.caption || v.title, className: "oprah-vis-img", loading: "lazy" }),
                el("span", { className: "oprah-vis-cat-badge", text: v.category.replace(/_/g, " ").toUpperCase() })
              ]),
              el("div", { className: "oprah-vis-meta" }, [
                el("div", { className: "oprah-vis-title", text: v.title }),
                el("div", { className: "oprah-vis-sub", text: `${v.agency} • PG ${v.page}` })
              ])
            ]
          )
        );
      });
    }

    visSearch.addEventListener("input", () => {
      visualQuery = visSearch.value;
      renderGrid();
    });

    workspace.appendChild(
      el("div", { className: "oprah-visuals-wrap" }, [
        el("div", { className: "oprah-vmap-toolbar" }, [
          el("div", { className: "oprah-filter-row" }, catBtns),
          visSearch
        ]),
        grid
      ])
    );
    renderGrid();
  }

  // =========================================================================
  // VIEW 04: VIDEO VAULT (LOCAL VIDEOS + 9 DVIDS UNRESOLVED UAP CASES)
  // =========================================================================
  function renderVideosView() {
    if (!bundle) return;
    const { local = [], dvidsRefs = [] } = bundle.videos || {};

    const sections = [];

    if (local.length > 0) {
      sections.push(
        el("div", { className: "oprah-section-head", text: `NATIONAL ARCHIVES (NARA) & LOCAL DECLASSIFIED FILMS (${local.length} REELS)` }),
        el(
          "div",
          { className: "oprah-video-grid" },
          local.map((vid) => {
            const vidAttrs = {
              src: vid.src,
              controls: true,
              preload: "metadata",
              className: "oprah-video-player"
            };
            if (vid.poster) vidAttrs.poster = vid.poster;
            const videoEl = el("video", vidAttrs);
            videoEl.addEventListener("play", () => audio.setDuck(true));
            videoEl.addEventListener("pause", () => audio.setDuck(false));
            videoEl.addEventListener("ended", () => audio.setDuck(false));

            return el("article", { className: "oprah-video-card" }, [
              videoEl,
              el("div", { className: "oprah-video-body" }, [
                el("div", { className: "oprah-doc-meta" }, [
                  el("span", { className: "oprah-nara-badge", text: vid.era || "NARA ARCHIVE" }),
                  vid.sizeMb ? el("span", { className: "oprah-doc-year", text: `${vid.sizeMb} MB` }) : null
                ]),
                el("h3", { className: "oprah-video-title", text: vid.title }),
                vid.blurb ? el("p", { className: "oprah-feed-copy", text: vid.blurb }) : null
              ])
            ]);
          })
        )
      );
    } else {
      sections.push(
        el("div", { className: "oprah-video-drop-banner" }, [
          el("strong", { text: "LOCAL VIDEO VAULT READY — " }),
          "Drop downloaded .mp4 / .webm files into ",
          el("code", { text: "src/assets/disclosure/videos/" }),
          " and run ",
          el("code", { text: "python3 scripts/build_disclosure_index.py" }),
          " to mount native scrubbable players here automatically."
        ])
      );
    }

    sections.push(
      el("div", { className: "oprah-section-head", text: `OFFICIAL PURSUE DVIDS UNRESOLVED UAP VIDEO CASES (${dvidsRefs.length})` }),
      el(
        "div",
        { className: "oprah-dvids-grid" },
        dvidsRefs.map((ref) =>
          el("article", { className: "oprah-dvids-card" }, [
            ref.poster
              ? el("img", { src: ref.poster, alt: "", className: "oprah-dvids-poster", loading: "lazy" })
              : null,
            el("div", { className: "oprah-dvids-body" }, [
              el("div", { className: "oprah-doc-meta" }, [
                el("span", { className: "oprah-dvids-badge", text: `DVIDS #${ref.dvidsId}` }),
                el("span", { className: "oprah-doc-year", text: ref.date || "UNDATED" })
              ]),
              el("h3", { className: "oprah-feed-head", text: ref.title }),
              el("p", { className: "oprah-feed-copy", text: ref.blurb }),
              el("button", {
                type: "button",
                className: "oprah-nav-btn oprah-nav-btn-dark",
                text: "READ DECLASSIFIED MISSION REPORT →",
                onClick: () => {
                  audio.playGlassTap();
                  openRecordInVault(ref.recordId, 0);
                }
              })
            ])
          ])
        )
      )
    );

    workspace.appendChild(el("div", { className: "oprah-videos-wrap" }, sections));
  }

  // =========================================================================
  // VIEW 05: 3D SHADER FORENSIC LAB + MEDIA BREACH FEED
  // =========================================================================
  function renderLabView() {
    const viewportWrap = el("div", { className: `oprah-lab-viewport is-mode-${labMode}` });
    const canvasHost = el("div", { className: "oprah-lab-canvas-host" });
    const curModeInfo = FORENSIC_MODES.find((m) => m.id === labMode) || FORENSIC_MODES[0];
    const modeBadge = el("div", { className: "oprah-lab-badge", text: curModeInfo.badge });
    const modeReadout = el("div", { className: "oprah-lab-readout", text: curModeInfo.readout });

    const modeButtons = FORENSIC_MODES.map((m) =>
      el("button", {
        type: "button",
        className: `oprah-mode-btn${m.id === labMode ? " is-active" : ""}`,
        dataset: { mode: m.id },
        text: m.label,
        onClick: () => selectMode(m.id)
      })
    );

    const unfurlSlider = el("input", {
      type: "range",
      className: "oprah-slider",
      min: "0",
      max: "100",
      value: "25",
      "aria-label": "Specimen Unfurl"
    });
    const sliceSlider = el("input", {
      type: "range",
      className: "oprah-slider",
      min: "15",
      max: "100",
      value: "100",
      "aria-label": "Cross-Section Slice"
    });

    const labControls = el("div", { className: "oprah-lab-controls" }, [
      el("div", { className: "oprah-mode-row" }, modeButtons),
      el("div", { className: "oprah-slider-row" }, [
        el("label", { className: "oprah-slider-group" }, [el("span", { text: "UNFURL" }), unfurlSlider]),
        el("label", { className: "oprah-slider-group" }, [el("span", { text: "SLICE" }), sliceSlider])
      ])
    ]);

    viewportWrap.appendChild(canvasHost);
    viewportWrap.appendChild(modeBadge);
    viewportWrap.appendChild(
      el("div", { className: "oprah-lab-hud-bot" }, [
        modeReadout,
        el("span", { className: "oprah-lab-hint", text: "MOVE POINTER TO ORBIT SPECIMEN" })
      ])
    );

    const leftCol = el("section", { className: "oprah-lab-col", "aria-label": "3D Forensic Lab" }, [
      viewportWrap,
      labControls
    ]);

    const tabDefs = [
      { id: "feed", label: "LIVE FEED" },
      { id: "plate", label: "65MM PLATE" },
      { id: "verdict", label: "CAVEAT EMPTOR" }
    ];
    const tabBody = el("div", { className: "oprah-tab-body" });
    const tabButtons = tabDefs.map((t) =>
      el("button", {
        type: "button",
        className: `oprah-tab-btn${t.id === labTab ? " is-active" : ""}`,
        dataset: { tab: t.id },
        text: t.label,
        onClick: () => {
          labTab = t.id;
          audio.playGlassTap();
          tabButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.tab === t.id));
          renderTab();
        }
      })
    );

    function renderTab() {
      clearEl(tabBody);
      if (labTab === "feed") {
        VIRAL_FEED.forEach((item) => {
          tabBody.appendChild(
            el("article", { className: `oprah-feed-card is-tone-${item.tone}` }, [
              el("div", { className: "oprah-feed-meta" }, [
                el("span", { className: "oprah-feed-outlet", text: item.outlet }),
                el("span", { className: "oprah-feed-tag", text: item.tag }),
                el("span", { className: "oprah-feed-time", text: item.time })
              ]),
              el("h2", { className: "oprah-feed-head", text: item.headline }),
              el("p", { className: "oprah-feed-copy", text: item.body })
            ])
          );
        });
      } else if (labTab === "plate") {
        tabBody.appendChild(
          el("div", { className: "oprah-plate-panel" }, [
            el("figure", { className: "oprah-plate-figure" }, [
              el("img", {
                src: "./src/assets/sky/impossible-shot.jpg",
                alt: "Authenticated 65mm Impossible Shot of Occulonimbus edoequus",
                className: "oprah-plate-img"
              }),
              el("figcaption", {
                className: "oprah-plate-cap",
                text: "EXHIBIT A // 65MM MECHANICAL EXPOSURE — AGUA DULCE, CA (VERIFIED)"
              })
            ]),
            el(
              "dl",
              { className: "oprah-exif-list" },
              PLATE_EXIF.map((row) =>
                el("div", { className: "oprah-exif-row" }, [
                  el("dt", { text: row.key }),
                  el("dd", { text: row.value })
                ])
              )
            )
          ])
        );
      } else {
        tabBody.appendChild(
          el("div", { className: "oprah-verdict-panel" }, [
            el("div", { className: "oprah-verdict-kicker", text: "EPILOGUE // 1878 → 2026" }),
            el("h2", {
              className: "oprah-verdict-quote",
              text: "“We didn't just capture the bad miracle. We broadcast it.”"
            }),
            el("p", {
              className: "oprah-verdict-p",
              text: "In 1878, a Black jockey rode across twelve camera shutters and was erased from the credit. In 1998, a sitcom studio mistook a wild animal for a prop. In 2002, a theme park sold tickets to look at the sky."
            }),
            el("p", {
              className: "oprah-verdict-p",
              text: "Now the proof belongs to the Haywoods — and to the entire planet. Every feed, every satellite, every declassified archive is open."
            }),
            el("div", { className: "oprah-verdict-stamp", text: "CAVEAT EMPTOR // DO NOT LOOK IT IN THE EYE" })
          ])
        );
      }
    }

    const rightCol = el("aside", { className: "oprah-feed-col", "aria-label": "Media Breach Wire" }, [
      el("div", { className: "oprah-tab-bar", role: "tablist" }, tabButtons),
      tabBody
    ]);

    workspace.appendChild(el("div", { className: "oprah-grid" }, [leftCol, rightCol]));
    renderTab();

    forensicEngine = createForensicEngine(canvasHost);
    forensicEngine.setMode(labMode);

    function selectMode(modeId) {
      labMode = modeId;
      audio.playGlassTap();
      forensicEngine.setMode(modeId);
      const info = FORENSIC_MODES.find((m) => m.id === modeId) || FORENSIC_MODES[0];
      modeBadge.textContent = info.badge;
      modeReadout.textContent = info.readout;
      viewportWrap.className = `oprah-lab-viewport is-mode-${modeId}`;
      modeButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.mode === modeId));
    }

    unfurlSlider.addEventListener("input", () => forensicEngine.setUnfurl(Number(unfurlSlider.value) / 100));
    sliceSlider.addEventListener("input", () => forensicEngine.setSlice(Number(sliceSlider.value) / 100));

    function onPointerMove(e) {
      const rect = viewportWrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (nx >= -1.2 && nx <= 1.2 && ny >= -1.2 && ny <= 1.2) {
        forensicEngine.setPointer(nx, ny);
      }
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    viewCleanup = () => window.removeEventListener("pointermove", onPointerMove);
  }

  function renderActiveView() {
    cleanupActiveView();
    if (activeView === "vault") renderVaultView();
    else if (activeView === "map") renderVectorMapView();
    else if (activeView === "visuals") renderVisualsView();
    else if (activeView === "videos") renderVideosView();
    else renderLabView();
  }

  // Live streaming counter tick
  viewsTimer = window.setInterval(() => {
    viewsCount += 113 + Math.floor(Math.random() * 480);
    viewCounterEl.textContent = viewsCount.toLocaleString("en-US");
  }, 420);

  // Boot & load vectorized disclosure corpus
  renderActiveView();
  loadDisclosureBundle()
    .then((b) => {
      bundle = b;
      corpusBadge.textContent = `${b.stats.records} RECORDS // ${b.stats.pages.toLocaleString("en-US")} OCR PAGES // ${b.stats.vectorDims}D VECTOR INDEX`;
      renderActiveView();
    })
    .catch((err) => {
      corpusBadge.textContent = `CORPUS LOAD ERROR: ${err.message}`;
    });

  return () => {
    cleanupActiveView();
    window.removeEventListener("keydown", onKeyDown);
    if (viewsTimer) window.clearInterval(viewsTimer);
    if (shell.parentNode) shell.remove();
  };
}
