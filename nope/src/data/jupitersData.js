/**
 * 03. Jupiter's Claim — Park map hotspots, founder bio, and Star Lasso
 * Revival Broadsheet copy. Invented promotional ephemera is labeled as such.
 */

export const JUPITER_TABS = [
  { id: "map", label: "01. PARK MAP" },
  { id: "founder", label: "02. FOUNDER: JUPE" },
  { id: "well", label: "03. WISHING WELL" }
];

export const PARK_HOTSPOTS = [
  {
    id: "main-st",
    x: 24,
    y: 58,
    name: "MAIN STREET & SALOON",
    tag: "OPEN DAILY 10–6",
    body: "Gold panning troughs, sarsaparilla bar, and souvenir cowboy hats. Family passes $18."
  },
  {
    id: "well",
    x: 52,
    y: 66,
    name: "THE WISHING WELL",
    tag: "25¢ TINTYPE PHOTO",
    body: "Drop a quarter down the old mine shaft for an authentic sepia tintype souvenir! (Click to open Booth.)",
    actionTab: "well"
  },
  {
    id: "office",
    x: 74,
    y: 42,
    name: "JUPE'S OFFICE & BACKROOM",
    tag: "$50,000 PRIVATE VIEWING",
    body: "Personal office of Ricky 'Jupe' Park. Houses Kid Sheriff scripts and a locked backroom of Gordy's Home memorabilia.",
    jumpTo: "gordys"
  },
  {
    id: "corral",
    x: 22,
    y: 30,
    name: "HOLDING CORRAL",
    tag: "RANCH TRANSFERS",
    body: "Recent livestock acquisitions from Haywood's Hollywood Horses: Clover (transferred) and Lucky (scheduled for Friday evening).",
    jumpTo: "haywoods"
  },
  {
    id: "arena",
    x: 58,
    y: 24,
    name: "STAR LASSO ARENA",
    tag: "VIP PREVIEW ONLY",
    isArena: true,
    lockedBody: "Cordoned off behind red revival curtains. Rumored live evening spectacle. Check the Wishing Well for a stray VIP stub."
  }
];

export const JUPE_FOUNDER_DATA = {
  name: "RICKY \"JUPE\" PARK",
  tagline: "FORMER CHILD STAR • PROPRIETOR • SHOWMAN",
  credits: [
    "KID SHERIFF (1992–1995) — as Jupiter",
    "GORDY'S HOME (1996–1998) — as Mikey Houston",
    "JUPITER'S CLAIM (EST. 2001) — Founder & Host"
  ],
  paragraphs: [
    "Richard \"Ricky\" Park was a popular, cherubic child actor, best known for starring as Jupiter in the western show Kid Sheriff, where he earned the nickname \"Jupe.\" He later played Mikey Houston in the live-action sitcom Gordy's Home, revolving around a titular chimpanzee named Gordy who lives with the Houston family.",
    "In 1998, during the filming of \"Gordy's Birthday,\" the chimpanzee went feral after some balloons popped. Jupe hid underneath a table and survived the incident unscathed. Gordy then calmed down and tried to offer Jupe their usual fist bump before animal control arrived.",
    "After the show's limited run, Jupe lost his child-actor status. His hunger for the limelight persisted, so he opened \"Jupiter's Claim,\" themed around Kid Sheriff, and curated a hidden museum of Gordy's Home memorabilia. He settled in Agua Dulce, California, with his wife Amber and their three children, quietly convinced he holds a special bond over predators."
  ],
  easterEggCaption: "PRIVATE COLLECTION NOTE: 'THE SHOE STOOD STRAIGHT UP FOR SIX MINUTES.'"
};

export const STAR_LASSO_BROADSHEET = {
  kicker: "★ ONE NIGHT ONLY — LIVE AT JUPITER'S CLAIM ★",
  headline: "YOU WON'T BELIEVE YOUR EYES!",
  subhead: "RICKY 'JUPE' PARK PROUDLY PRESENTS: THE STAR LASSO EXPERIENCE",
  bullets: [
    "☞ LIVE FEEDING OF THE VISITORS AT DUSK — ROWS A–D UNOBSTRUCTED SKY VIEW!",
    "☞ FEATURING HAYWOOD'S PRIZED STUNT HORSE: LUCKY — LIVE IN THE ARENA RING!",
    "☞ STRICTLY LIMITED TO 40 VIP GUESTS — BRING YOUR CAMERAS!"
  ],
  guestStub:
    "VIP ADMIT ONE // SEAT #14 OF 40 // PARK FAMILY & SPECIAL GUEST MARY JO ELLIOT — INVENTED PROMOTIONAL EPHEMERA"
};
