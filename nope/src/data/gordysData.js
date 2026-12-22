/**
 * Gordy's Home archival tapes, cast roster, and talent dossiers.
 * Grounded in assets/gordys-home/cast.txt, assets/people/gordy.txt,
 * and assets/people/ricky-park.txt.
 */

export const GORDYS_TAPES = [
  {
    id: "intro",
    channel: "CH 01",
    label: "SHOW INTRO",
    tapeCode: "TAPE 01 // OPENING CREDITS (1996)",
    src: "./src/assets/gordys-home/show-intro.mp4",
    vtt: null,
    note: "Original broadcast opening sequence featuring the Houston family & Gordy."
  },
  {
    id: "ps1",
    channel: "CH 02",
    label: "PS1 GAME AD",
    tapeCode: "TAPE 04 // PLAYSTATION® TIE-IN SPOT (1998)",
    src: "./src/assets/gordys-home/gordys-home-ps1-game.mp4",
    vtt: null,
    note: "Pulled promotional spot for the canceled Gordy's Home console tie-in. Signal degrades midway."
  },
  {
    id: "doc",
    channel: "CH 03",
    label: "THE INCIDENT",
    tapeCode: "TAPE 07 // ARCHIVAL NARRATION + CC",
    src: "./src/assets/gordys-home/gordy-documentary.mp4",
    vtt: "./src/assets/gordys-home/gordy-documentary.vtt",
    note: "Post-cancellation retrospective documenting the Season 2 'Gordy's Birthday' taping."
  },
  {
    id: "raw",
    channel: "CH 04",
    label: "STAGE 14 [RAW]",
    tapeCode: "RESTRICTED // TAPING #44 STAGE 14 FOOTAGE",
    src: "./src/assets/gordys-home/incident-footage.mp4",
    vtt: null,
    restricted: true,
    lockedByDefault: true,
    lockHint: "RESTRICTED TAPE LOCKED —> Camera Operator's LAPD witness statement.",
    note: "Unedited Stage 14 vault transfer from Season 2 'Gordy's Birthday.' Viewer discretion advised."
  },
  {
    id: "call911",
    channel: "CH 05",
    label: "911 DISPATCH",
    tapeCode: "AUDIO TAPE // 911 DISPATCH + CC (CONTENT WARNING)",
    src: "./src/assets/gordys-home/911-call.mp3",
    vtt: "./src/assets/gordys-home/911-call.vtt",
    audioOnly: true,
    restricted: true,
    lockedByDefault: true,
    lockHint: "RESTRICTED AUDIO LOCKED —> Animal Trainer's LAPD witness statement.",
    note: "Distressing real-world 911 audio reference (Travis the Chimpanzee, 2009) that partially inspired the Gordy's Home incident."
  }
];

export const GORDYS_CAST = [
  {
    id: "brett",
    actor: "Tom Bogan",
    role: "Brett Houston",
    billing: "THE DAD",
    status: "KILLED — 1998 INCIDENT",
    survived: false,
    photo: "./src/assets/people/portraits/tom-bogan.jpg",
    photoCaption: "Tom Bogan ('96)",
    dossier: {
      heading: "TOM BOGAN (AS BRETT HOUSTON)",
      sub: "NETWORK TALENT FILE // STATUS: DECEASED",
      paragraphs: [
        "Portrayed the bumbling suburban father Brett Houston across both seasons of Gordy's Home (1996–1998).",
        "Killed on Soundstage 14 during the live taping of Season 2's 'Gordy's Birthday' after studio balloons popped and triggered the chimpanzee's rampage."
      ]
    }
  },
  {
    id: "haley",
    actor: "Mary Joe Elliot",
    role: "Haley Houston",
    billing: "THE TEEN DAUGHTER",
    status: "KILLED — 1998 INCIDENT",
    survived: false,
    photo: "./src/assets/people/portraits/mary-joe-elliot.jpg",
    photoCaption: "Mary Joe Elliot",
    dossier: {
      heading: "MARY JOE ELLIOT (AS HALEY HOUSTON)",
      sub: "NETWORK TALENT FILE // STATUS: DECEASED",
      paragraphs: [
        "Played teen daughter Haley Houston and was widely remembered as co-star Ricky 'Jupe' Park's on-set crush.",
        "Killed during the 1998 'Gordy's Birthday' taping when Gordy snapped following the balloon release."
      ]
    }
  },
  {
    id: "animal-trainer",
    actor: "Marla Feyes",
    role: "Animal Trainer (Set Handler)",
    billing: "STAGE 14 CREW",
    status: "LAPD WITNESS STATEMENT // 911 CALLER",
    survived: false,
    isCrew: true,
    photo: "./src/assets/people/portraits/marla-reyes.svg",
    photoCaption: "Marla Feyes",
    unlockTapeId: "call911",
    unlockLabel: "UNLOCK ATTACHED EVIDENCE: CH 05 — 911 DISPATCH AUDIO →",
    dossier: {
      heading: "LAPD WITNESS STATEMENT // MARLA FEYES (ANIMAL TRAINER)",
      sub: "CASE #98-1410 — STAGE 14 INCIDENT (INVENTED EPHEMERA)",
      paragraphs: [
        "\"I warned the floor producer twice about releasing latex balloons near a live chimpanzee under hot studio lights. The moment they started popping, Gordy went into a full panic and stopped responding to every hand signal I knew.\"",
        "\"He lunged toward the stage apron when I tried to step between him and the cast. I ran out the side exit to the lot, locked myself in my car, and called 911 begging them to bring guns. Dispatch kept asking me to describe what was happening while I could still hear screaming through the stage doors.\""
      ]
    }
  },
  {
    id: "gordy",
    actor: "Gordy",
    role: "Gordy the Chimp",
    billing: "TITULAR STAR",
    status: "TERMINATED ON SET — 1998",
    survived: false,
    photo: "./src/assets/people/portraits/gordy.svg",
    photoCaption: "Gordy — Stage 14",
    dossier: {
      heading: "GORDY // TRAINED CHIMPANZEE",
      sub: "ANIMAL TALENT LOG // SEASON 1–2",
      attachment: {
        src: "./src/assets/gordys-home/lets-talk-about-the-mad-magazine-gordys-home-cover-v0-oueoixxvcbg91.webp",
        alt: "MAD Magazine No. 359 cover parodying Gordy's Home",
        caption: "MAD NO. 359 // JULY 1997"
      },
      paragraphs: [
        "One of the trained apes cast as the protagonist of Gordy's Home, famous for originating the 'exploding fist bump' with co-star Ricky 'Jupe' Park.",
        "During the 1998 Season 2 taping of 'Gordy's Birthday,' studio balloons popped against a ceiling fan and sent Gordy into a violent rampage across the living-room set.",
        "After the attack, Gordy approached Ricky beneath the table to attempt their trademark fist bump one last time before being fatally shot by animal control. Later lampooned in an SNL sketch and a MAD Magazine cover."
      ]
    }
  },
  {
    id: "margaret",
    actor: "Phyllis Mayberry",
    role: "Margaret Houston",
    billing: "THE ASTRONAUT MOM",
    status: "MAIMED / DISFIGURED — 1998 INCIDENT",
    survived: false,
    photo: "./src/assets/people/portraits/phyllis-mayberry.jpg",
    photoCaption: "Myllis Mayberry",
    dossier: {
      heading: "MYLLIS MAYBERRY (AS MARGARET HOUSTON)",
      sub: "NETWORK TALENT FILE // STATUS: SURVIVED (PERMANENTLY DISFIGURED)",
      paragraphs: [
        "Starred as Margaret Houston, the astronaut mother who brought Gordy home from space while juggling domestic sitcom life.",
        "Severely mauled and permanently disfigured during the 1998 soundstage incident. She survived the attack, though remaining network press stills were pulled from syndication immediately following cancellation."
      ]
    }
  },
  {
    id: "mikey",
    actor: "Ricky \"Jupe\" Park",
    role: "Mikey Houston",
    billing: "THE SON",
    status: "ESCAPED UNHARMED → JUPITER'S CLAIM",
    survived: true,
    photo: "./src/assets/people/portraits/ricky-park.jpg",
    photoCaption: "Ricky 'Jupe' Park",
    jumpTo: "jupiters",
    dossier: {
      heading: "RICHARD \"RICKY / JUPE\" PARK (AS MIKEY HOUSTON)",
      sub: "SURVIVOR FILE // NOW PROPRIETOR OF JUPITER'S CLAIM",
      paragraphs: [
        "Former cherubic child star of the western Kid Sheriff (where he earned the nickname 'Jupe') before playing skateboarding son Mikey Houston on Gordy's Home in 1996.",
        "The only cast member to escape the 1998 'Gordy's Birthday' massacre without physical harm. He hid beneath a draped set table, avoided direct eye contact, and watched Gordy calm down and offer their trademark exploding fist bump moments before animal control fatally shot the ape.",
        "Settled in Agua Dulce, California, where he opened the Gold Rush theme park Jupiter's Claim and privately curated a hidden museum of Gordy's Home memorabilia — later convincing himself he held a special bond over predators."
      ]
    }
  },

  {
    id: "cam-op",
    actor: "Dale Vance",
    role: "Camera Operator (Cam B)",
    billing: "STAGE 14 CREW",
    status: "LAPD WITNESS STATEMENT // FILE #98-1409",
    survived: false,
    isCrew: true,
    photo: "./src/assets/people/portraits/dale-vance.svg",
    photoCaption: "Dale Vance — Cam B",
    unlockTapeId: "raw",
    unlockLabel: "UNLOCK ATTACHED EVIDENCE: CH 04 — STAGE 14 [RAW] →",
    dossier: {
      heading: "LAPD WITNESS STATEMENT // DALE VANCE (CAMERA OPERATOR)",
      sub: "CASE #98-1409 — STAGE 14 INCIDENT (INVENTED EPHEMERA)",
      paragraphs: [
        "\"We were rolling on the birthday setup, Cam B locked on the living room sofa. The second that first helium balloon hit the ceiling fan and popped, Gordy's whole posture changed. I didn't stick around to see what happened next — I left Cam B rolling on its tripod and hauled ass straight out the Stage 14 loading bay.\"",
        "\"Didn't stop running until I hit the commissary lot. Somebody later pulled the Betacam cassette out of my rig after animal control cleared the stage. I never watched it. Don't plan to.\""
      ]
    }
  },
];
