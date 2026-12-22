/**
 * Haywood's Hollywood Horses — Lineage, Uncredited Pioneers, Horses, and Field Archive.
 * Grounded in assets/haywoods/characters.txt & assets/people/jean-jacket.txt.
 */

export const HAYWOOD_LINEAGE = [
  {
    id: "alistair",
    era: "1878",
    name: "Alistair E. Haywood",
    role: "Great-Great-Great-Grandfather // Jockey on Plate 626",
    stamp: "UNCREDITED IN 1878",
    photo: "./src/assets/people/portraits/alistair-haywood.svg",
    photoCaption: "A. E. Haywood — 1878",
    isUncredited: true,
    bio: [
      "Long before Hollywood existed as a studio town, Eadweard Muybridge's 1878 motion study 'The Horse in Motion' (Plate 626) proved a horse lifts all four hooves off the ground — creating the very first assembly of photographs into a motion picture.",
      "History remembered Muybridge and the horse. It erased the Black jockey in the saddle. The Haywood family preserves his name: Alistair E. Haywood — cinema's first stuntman, animal wrangler, and screen performer."
    ],
    legacyNote: "Every frame of modern cinema rides on uncredited Black labor behind the camera, in the saddle, and on the backlot."
  },
  {
    id: "otis-sr",
    era: "1968–2022",
    name: "Otis Haywood Sr.",
    role: "Patriarch & Master Horse Wrangler",
    stamp: "DECEASED // FALLING DEBRIS",
    photo: "./src/assets/people/portraits/otis-haywood-sr.jpg",
    photoCaption: "Otis Sr. — Ranch",
    isUncredited: false,
    bio: [
      "Longtime owner and steady hand of Haywood's Hollywood Horses in Agua Dulce, keeping the only Black-owned Hollywood horse-training ranch alive across decades of shifting studio politics.",
      "Killed in the north pasture after metallic debris — a nickel and keys regurgitated from a cloudless patch of sky — fell at bullet velocity over the ranch."
    ],
    legacyNote: "\"Some animals ain't fit to be trained.\" — Ranch wall ledger."
  },
  {
    id: "oj",
    era: "PRESENT",
    name: "Otis \"OJ\" Haywood Jr.",
    role: "Head Wrangler & Ranch Steward",
    stamp: "ACTIVE // NORTH PASTURE",
    photo: "./src/assets/people/portraits/oj-haywood.jpeg",
    photoCaption: "O.J. Haywood",
    isUncredited: false,
    bio: [
      "Quiet, fiercely observant son of Otis Sr. who steps up to run the ranch after his father's death. Speaks more fluently to horses than to Hollywood studio executives.",
      "First to recognize that the anomaly hiding inside the stationary cloud behaves not like a machine, but like a territorial predator — and names it after the one ranch horse that refused to be broken."
    ],
    legacyNote: "Rule #1 on set and in the canyon: respect the animal, and don't look it in the eye."
  },
  {
    id: "em",
    era: "PRESENT",
    name: "Emerald \"Em\" Haywood",
    role: "Co-Manager & Family Legacy Keeper",
    stamp: "ACTIVE // CAMERA READY",
    photo: "./src/assets/people/portraits/em-haywood.jpeg",
    photoCaption: "Emerald Haywood",
    isUncredited: false,
    bio: [
      "Charismatic, sharp-tongued sister of OJ who refuses to let the Haywood name be cropped out of cinema history a second time.",
      "Delivers the Plate 626 safety & lineage speech on every commercial set — insisting every crew member know who rode the very first frame of film."
    ],
    legacyNote: "\"Did you know that the very first assembly of photographs to create a motion picture was a two-second clip of a Black man on a horse?\""
  }
];

export const HAYWOOD_HORSES = [
  {
    id: "lucky",
    name: "LUCKY",
    coat: "DARK BAY // PRIZED STUNT HORSE",
    status: "ACTIVE — SURVIVED STAR LASSO",
    statusTone: "active",
    hasPhoto: true,
    callTime: "05:30 AM — COMMERCIAL STAGE 4",
    handler: "O.J. HAYWOOD",
    safetyRule: "NO DIRECT EYE CONTACT / NO REFLECTIVE CHROME BALLS",
    backNotes: [
      "WRANGLER LOG (PENCIL — BACK OF SHEET):",
      "\"Set crew shoved a chrome reflection sphere right in Lucky's face after we explicitly warned them. Pulled him off the shoot.\"",
      "\"Later sold to Jupe on a buy-back promise — Lucky kept his head down in the arena and walked out alive.\""
    ]
  },
  {
    id: "ghost",
    name: "GHOST",
    coat: "LIGHT GREY // VETERAN RANCH HORSE",
    status: "MISSING — BOLTED INTO NIGHT",
    statusTone: "warn",
    hasPhoto: false,
    callTime: "OFF-ROSTER // NORTH CORRAL",
    handler: "OTIS SR. / O.J.",
    safetyRule: "SENSITIVE TO STATIC & POWER DIPS",
    backNotes: [
      "WRANGLER LOG (PENCIL — BACK OF SHEET):",
      "\"Ghost was the first animal on the property to feel something wrong above the ridge.\"",
      "\"Kicked clean through the corral latch at 02:14 AM when the floodlights died. Never came back to the trough.\""
    ]
  },
  {
    id: "clover",
    name: "CLOVER",
    coat: "CHESTNUT // WORKING FILM HORSE",
    status: "SOLD TO JUPITER'S CLAIM",
    statusTone: "sold",
    hasPhoto: false,
    callTime: "BILL OF SALE #09 — PARK TRANSFER",
    handler: "TRANSFERRED TO R. PARK",
    safetyRule: "BUY-BACK CLAUSE PENDING",
    jumpTo: "jupiters",
    backNotes: [
      "WRANGLER LOG (PENCIL — BACK OF SHEET):",
      "\"Had to let Clover go to Ricky Park to cover ranch feed and mortgage.\"",
      "\"Jupe said he needed more horses for a new evening show. Haven't seen Clover in the pens since Tuesday.\""
    ]
  },
  {
    id: "jean-jacket",
    name: "JEAN JACKET",
    coat: "WILD // UNTRAINED COLT",
    status: "UNTRAINABLE — NAME REASSIGNED",
    statusTone: "danger",
    hasPhoto: false,
    callTime: "PROMISED TO EMERALD",
    handler: "UNBROKEN",
    safetyRule: "DO NOT LOOK DIRECTLY UP",
    backNotes: [
      "WRANGLER LOG (PENCIL — BACK OF SHEET):",
      "\"Otis Sr. promised Em she could train Jean Jacket, then pulled her off to prep another studio shoot.\"",
      "\"OJ gave the name to the thing in the cloud. Scientific note taped to barn door: Occulonimbus edoequus.\""
    ]
  }
];

export const HAYWOOD_FIELD_DOCS = [
  {
    id: "ledger",
    type: "ledger",
    kicker: "HAYWOOD RANCH LEDGER // LIVESTOCK LOSSES (1974–1998)",
    title: "UNEXPLAINED PASTURE DISAPPEARANCES",
    rows: [
      "OCT 1974 — 2 COLTS (NORTH PASTURE) // GATE LATCHED",
      "AUG 1986 — 1 MARE 'SUNDOWN' // UPPER WASH",
      "NOV 1998 — 1 FOAL (CORRAL B) // POWER DIP AT DUSK"
    ],
    footer: "INVENTED ARCHIVAL EPHEMERA — OTIS HAYWOOD SR. LEDGER",
    reveals: [
      "LOUPE 4x // PENCIL MARGIN: \"FENCES INTACT EVERY TIME. NO HOOFPRINTS LEAVING THE CORRAL.\"",
      "LOUPE 4x // OTIS SR. NOTE: \"IT COMES BACK TO THIS VALLEY EVERY DOZEN YEARS.\""
    ]
  },
  {
    id: "vet",
    type: "vet",
    kicker: "L.A. COUNTY VET REPORT #114-B // AUG 1986 (INVENTED)",
    title: "ANIMAL EXAM: 'SUNDOWN' (HAYWOOD RANCH)",
    bodyBefore: "Subject recovered 400 yds north of barn. Hide shows ",
    redacted: "EXTREME VERTICAL IMPACT TRAUMA",
    bodyAfter: " and foreign metal fragments embedded along flank. Official filing: mountain lion / stray debris.",
    reveals: [
      "LOUPE 4x // REDACTED: \"INTERNAL CRUSHING — ZERO BITE MARKS OR PREDATOR CLAW LACERATIONS.\"",
      "LOUPE 4x // EXTRACTED: \"1979 SILVER HALF-DOLLAR & BELT BUCKLE — HIGH-VELOCITY DROP.\""
    ]
  },
  {
    id: "memo",
    type: "memo",
    kicker: "STUDIO INSURANCE MEMO // NIGHT SHOOT (1994)",
    title: "RE: GENERATOR FAILURE & STAMPEDE — HAYWOOD RANCH",
    bodyBefore: "Adjuster notes all three rented horses bolted simultaneously at 22:14 when arc lights failed. Wranglers cited ",
    redacted: "OVERHEAD ACOUSTIC DISTURBANCE",
    bodyAfter: " despite clear skies. Claim closed without payout.",
    reveals: [
      "LOUPE 4x // REDACTED: \"CREW REPORTED SOUND LIKE HUMAN SCREAMING INSIDE THE WIND.\"",
      "LOUPE 4x // BACK-STAMP: \"NONE OF THE HORSES WOULD RAISE THEIR HEADS FOR 14 DAYS.\""
    ]
  },
  {
    id: "debris",
    type: "debris",
    kicker: "EVIDENCE TAG #04 // NORTH PASTURE",
    title: "1x U.S. NICKEL (1982) • 1x BENT BRASS KEY",
    bodyBefore: "Recovered beside the north trough following a brief ranch blackout. Written off by county officials as ",
    redacted: "AIRCRAFT FALLOUT",
    bodyAfter: " despite zero flight traffic logged overhead.",
    reveals: [
      "LOUPE 4x // MICRO-SCORING: \"PURE VERTICAL IMPACT — DROPPED FROM OVER 2,000 FEET.\"",
      "LOUPE 4x // KEY TAG STAMP: \"HIKER TRAILHEAD LOCKER #19 — NEVER CLAIMED.\""
    ]
  }
];

export const HAYWOOD_SEALED_DOC = {
  id: "sealed-muybridge",
  kickerLocked: "SEALED FILE // 1874 SUPPLEMENT [REDACTED]",
  titleLocked: "CLASSIFICATION HOLD — FRAME 11 ANOMALY",
  kickerUnlocked: "UNSEALED // PLATE 626 HISTORICAL SUPPLEMENT (1873–1877)",
  titleUnlocked: "STANFORD, MUYBRIDGE & THE 1874 INTERRUPTION",
  lockedReveals: [
    "LOUPE 4x // INK BLEED: \"CHECK FRAME 11 ON THE 35MM FILMSTRIP BELOW.\"",
    "LOUPE 4x // NEGATIVE MARKER: \"CLICK THE CLOUD ANOMALY IN FRAME 11 TO UNSEAL.\""
  ],
  unlockedReveals: [
    "LOUPE 4x // MARGIN NOTE: \"VIOLENCE & SPECTACLE WERE THERE BEFORE FRAME ONE.\"",
    "LOUPE 4x // ARCHIVE STAMP: \"VERIFIED HISTORICAL RECORD — 1873–1877.\""
  ],
  paragraphs: [
    "Starting in 1873, former California governor and industrialist Leland Stanford first commissioned Muybridge to photograph one of his horses. The project ended up a success, capturing the horse at full speed.",
    "The work Muybridge and Stanford began was interrupted in October 1874, when Muybridge discovered his wife had had an affair with their friend. He tracked the friend down and shot him point-blank. Muybridge was arrested that night.",
    "When he went on trial for murder in February, Muybridge pleaded insanity due to a severe head injury he suffered in a stagecoach accident more than a decade prior. He was ultimately acquitted on the grounds of justifiable homicide. By 1877, Muybridge resumed his work with Stanford."
  ]
};
