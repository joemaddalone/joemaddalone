/**
 * Client-Side Hybrid Semantic Vector + Lexical Search Engine
 * Loads precomputed 24D LSA SVD vectors and vocabulary projection weights
 * from assets/data/disclosure/ and runs real cosine similarity in <5ms.
 */

let cachedBundle = null;
let loadPromise = null;
const pageCache = new Map();

const TOKEN_RE = /[a-zA-Z][a-zA-Z0-9\-]{2,}/g;

export async function loadDisclosureBundle() {
  if (cachedBundle) return cachedBundle;
  if (loadPromise) return loadPromise;

  loadPromise = Promise.all([
    fetch("./src/assets/data/disclosure/index.json").then((r) => r.json()),
    fetch("./src/assets/data/disclosure/vector_model.json").then((r) => r.json()),
    fetch("./src/assets/data/disclosure/visuals.json").then((r) => r.json()),
    fetch("./src/assets/data/disclosure/videos.json").then((r) => r.json())
  ]).then(([indexData, vectorModel, visualsData, videosData]) => {
    const recordMap = new Map();
    for (const rec of indexData.records) {
      rec._searchStr = [
        rec.title,
        rec.agency,
        rec.location,
        rec.type,
        rec.date,
        rec.blurb,
        (rec.keywords || []).join(" ")
      ]
        .join(" ")
        .toLowerCase();
      recordMap.set(rec.id, rec);
    }

    cachedBundle = {
      stats: indexData.stats,
      records: indexData.records,
      recordMap,
      vectorModel,
      visuals: visualsData.items || [],
      videos: videosData
    };
    return cachedBundle;
  });

  return loadPromise;
}

export async function loadRecordPages(recordId) {
  if (pageCache.has(recordId)) return pageCache.get(recordId);
  const resp = await fetch(`./src/assets/data/disclosure/pages/${encodeURIComponent(recordId)}.json`);
  if (!resp.ok) throw new Error(`Failed to load pages for ${recordId}`);
  const data = await resp.json();
  pageCache.set(recordId, data);
  return data;
}

function projectQueryVector(tokens, vectorModel) {
  const dims = vectorModel.dims || 24;
  const terms = vectorModel.terms || {};
  const qVec = new Float64Array(dims);
  let matchedTerms = 0;

  const tf = new Map();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) || 0) + 1);
  }

  for (const [term, count] of tf.entries()) {
    const entry = terms[term];
    if (!entry) continue;
    matchedTerms++;
    const idf = entry[0];
    const weight = (1 + Math.log(count)) * idf;
    for (let d = 0; d < dims; d++) {
      qVec[d] += weight * entry[d + 1];
    }
  }

  if (matchedTerms === 0) return null;

  let norm = 0;
  for (let d = 0; d < dims; d++) norm += qVec[d] * qVec[d];
  norm = Math.sqrt(norm);
  if (norm < 1e-9) return null;

  for (let d = 0; d < dims; d++) qVec[d] /= norm;
  return qVec;
}

function cosineDot(qVec, docVec) {
  if (!qVec || !docVec) return 0;
  let sum = 0;
  const len = Math.min(qVec.length, docVec.length);
  for (let i = 0; i < len; i++) {
    sum += qVec[i] * docVec[i];
  }
  return Math.max(0, sum);
}

export function searchDisclosure(bundle, query, filters = {}) {
  const { agency = "ALL", type = "ALL", era = "ALL", visualsOnly = false } = filters;
  const qRaw = (query || "").trim().toLowerCase();
  const tokens = qRaw ? (qRaw.match(TOKEN_RE) || []) : [];

  const qVec = tokens.length > 0 ? projectQueryVector(tokens, bundle.vectorModel) : null;

  const results = [];
  for (const rec of bundle.records) {
    if (agency !== "ALL" && rec.agency !== agency) continue;
    if (type !== "ALL" && rec.type !== type) continue;
    if (visualsOnly && (!rec.visualPages || rec.visualPages.length === 0)) continue;
    if (era !== "ALL") {
      const y = rec.year || 0;
      if (era === "1944-1969" && (y < 1940 || y > 1969)) continue;
      if (era === "1970-1999" && (y < 1970 || y > 1999)) continue;
      if (era === "2000-2025" && y < 2000) continue;
    }

    if (!qRaw) {
      results.push({ rec, score: 1, semantic: 0, lexical: 0 });
      continue;
    }

    const semantic = qVec ? cosineDot(qVec, rec.vec) : 0;

    let lexical = 0;
    if (rec.title.toLowerCase().includes(qRaw)) lexical += 0.65;
    if (rec._searchStr.includes(qRaw)) lexical += 0.25;
    if (tokens.length > 0) {
      let hits = 0;
      for (const tok of tokens) {
        if (rec._searchStr.includes(tok)) hits++;
      }
      lexical += (hits / tokens.length) * 0.55;
    }
    lexical = Math.min(1, lexical);

    const score = qVec ? semantic * 0.62 + lexical * 0.38 : lexical;
    if (score >= 0.08) {
      results.push({ rec, score, semantic, lexical });
    }
  }

  if (qRaw) {
    results.sort((a, b) => b.score - a.score);
  } else {
    // Default ordering: prioritize records with visuals & recent years, then alphabetical
    results.sort((a, b) => {
      const av = (a.rec.visualPages?.length || 0) > 0 ? 1 : 0;
      const bv = (b.rec.visualPages?.length || 0) > 0 ? 1 : 0;
      if (av !== bv) return bv - av;
      return (b.rec.year || 0) - (a.rec.year || 0);
    });
  }

  return results;
}
