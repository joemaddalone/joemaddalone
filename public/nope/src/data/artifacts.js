/**
 * Archival content & colophon data for Slice 01.
 * Clearly distinguishes Jordan Peele's Nope (2022) film canon references
 * from original invented supplementary ephemera created for this web experience.
 */

export const REELS = [
  {
    id: "sky",
    code: "REEL 00",
    name: "AGUA DULCE SKY HUB",
    meta: "34.4961 N, 118.3256 W // OPTICAL STAGE",
    transition: "iris"
  },
  {
    id: "haywoods",
    code: "REEL 01",
    name: "HAYWOOD'S HOLLYWOOD HORSES",
    meta: "FULL SLICE // 1878 LINEAGE, STABLES, FIELD ARCHIVE",
    transition: "shutter"
  },
  {
    id: "gordys",
    code: "REEL 02",
    name: "GORDY'S HOME ARCHIVE",
    meta: "FULL SLICE // 5 TAPES, CAST ROSTER, DOSSIERS",
    transition: "ntsc"
  },
  {
    id: "jupiters",
    code: "REEL 03",
    name: "JUPITER'S CLAIM",
    meta: "FULL SLICE // PARK MAP, JUPE BIO, STAR LASSO",
    transition: "lasso"
  }
];

export const HAYWOOD_CALLSHEET = {
  title: "HAYWOOD'S HOLLYWOOD HORSES",
  subtitle: "EST. 1878 // AGUA DULCE, CA — PRODUCTION CALL SHEET (INVENTED EPHEMERA)",
  handler: "O.J. HAYWOOD",
  animal: "LUCKY (DARK BAY)",
  callTime: "05:30 AM — STAGE 4",
  safetyRule: "NO DIRECT EYE CONTACT / NO REFLECTIVE BALLS",
  backNotes: [
    "MEMO (BACK OF SHEET — PENCIL):",
    "\"Tell Emerald to stop giving the whole Muybridge speech before we unload Lucky. Client just wants the wide gallop plate.\"",
    "\"Also: check the north pasture wire before dusk. Something spooked Ghost out of the corral again. Don't look up when the power dips.\""
  ]
};

export const HAYWOOD_CLIPPING = {
  kicker: "SANTA CLARITA VALLEY GAZETTE // ARCHIVE CLIPPING (INVENTED)",
  headline: "STILL WEATHER REPORTED OVER AGUA DULCE CANYON",
  bodyBefore: "Local ranch hands along the north ridge reported unusual static interference and brief power dips late Tuesday. County weather spotters noted a single cumulus formation ",
  redacted: "STATIONARY FOR 11 DAYS",
  bodyAfter: " above the valley floor, though no storm front has been logged on regional radar.",
  loupeReveals: [
    "LOUPE MAGNIFICATION (4x): MARGIN NOTE — \"NOT A CLOUD. CHECK REEL 01 FRAME 11.\"",
    "REDACTED LINE RECOVERED: \"STATIONARY FOR 11 DAYS — ZERO WIND DRIFT.\""
  ]
};

export const COLOPHON_TEXT =
  "SLICE 01 PROTOTYPE // Inspired by Jordan Peele's Nope (2022). Canon locations and names (Haywood's Hollywood Horses, Lucky, Gordy's Home, Jupiter's Claim) are referenced alongside original invented supplementary artifacts (call sheets, clippings, broadcast teasers) clearly marked as fictional ephemera.";
