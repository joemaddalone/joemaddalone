/**
 * 03. Jupiter's Claim — The $50,000 Private Backroom.
 * Three stages: PRIVATE ROOM -> CORRESPONDENCE ARCHIVE -> FOUNDER BIOS.
 *
 * Letters are INVENTED correspondence (fiction). Bios are short summaries of
 * real, publicly documented history. Keep tone respectful; the Heaven's Gate
 * file in particular concerns a real tragedy.
 */

export const BACKROOM_STAGES = [
  { id: "room", label: "I. THE ROOM" },
  { id: "archive", label: "II. CORRESPONDENCE" },
  { id: "bios", label: "III. THE FOUNDERS" }
];

export const BACKROOM_ROOM = {
  heading: "THE PRIVATE BACKROOM",
  admission: "ADMISSION: $50,000 // CASH OR CERTIFIED CHECK // NO CAMERAS",
  intro: [
    "A windowless room behind Jupe's office. Wood paneling, one bare bulb, a card table. The Gordy's Home memorabilia is along the left wall. Nobody who pays comes for the memorabilia.",
    "On the right wall is a steel filing cabinet with a brass padlock. The top drawer is labeled in marker: OUTGOING — RETURNED — NOT DELIVERABLE.",
    "Jupe will tell you the price covers the room, the drawer, and \"one honest conversation.\" He has never been seen to deliver the conversation."
  ],
  shoeNote: "PRIVATE COLLECTION NOTE: 'THE SHOE STOOD STRAIGHT UP FOR SIX MINUTES.'",
  cabinetCaption: "Nine folders in the top drawer. Each holds a single typed letter, a stamped envelope, and a notice from the postal service."
};

/**
 * Letters. All fictional. Postmarks/dates deliberately unreliable: several
 * recipients were dead before the sender's career began or before the park
 * opened. The archive note calls this out but does not explain it.
 */
export const BACKROOM_LETTERS = [
  {
    id: "applewhite",
    recipient: "MARSHALL H. APPLEWHITE",
    org: "HEAVEN'S GATE",
    address: "c/o The Higher Source // Rancho Santa Fe, California",
    postmark: "POSTMARK: SMUDGED. READS EITHER '3-97' OR '3-01'.",
    stamp: "RETURNED TO SENDER — ADDRESSEE NOT AT THIS LOCATION",
    salutation: "Mr. Applewhite,",
    body: [
      "My name is Ricky Park. Most people know me as Jupe. I run a small park in Agua Dulce, California, and I am writing because I read about your group and I think we are looking at the same sky.",
      "I am not going to explain what I mean in a letter. Letters get opened by the wrong people. I will only say this: please do not make any plans to leave until you have been to my place and stood in the right row at the right hour.",
      "I think you would want to see it for yourself first. I think it would change what you ask for.",
      "There is no charge for you. Come at dusk. Sit anywhere in Rows A through D."
    ],
    closing: "Respectfully, and in a hurry,",
    signature: "Ricky \"Jupe\" Park",
    ps: "P.S. Bring your people. Bring the whole group. I mean it.",
    archiveNote: "ARCHIVE NOTE: The envelope was never opened by its recipient. Marshall Applewhite died in March 1997. Jupiter's Claim did not open until 2001. The sender was a child actor at the time of the earlier date."
  },
  {
    id: "hubbard",
    recipient: "L. RON HUBBARD",
    org: "CHURCH OF SCIENTOLOGY",
    address: "Attn: Founder // Saint Hill Manor, East Grinstead, England",
    postmark: "POSTMARK: ILLEGIBLE. STAMP IS A KID SHERIFF PROMOTIONAL SEAL.",
    stamp: "RETURNED — FORWARDING ORDER EXPIRED",
    salutation: "Dear Mr. Hubbard,",
    body: [
      "You wrote a lot of stories about what is out there. I grew up inside stories too, so I am not here to say you are wrong. I am writing to say I think you might have been close.",
      "I will not put the rest on paper. You of all people understand why some things are kept in a locked room. I keep mine in a locked room. It costs fifty thousand dollars to see it, but the offer to you is free.",
      "You wrote that a person should look for himself and not take it on faith. I am taking you at your word. Come to Jupiter's Claim and look.",
      "Park at the Wishing Well. Drop three quarters. Somebody will find you."
    ],
    closing: "Your neighbor in the West,",
    signature: "Jupe",
    ps: "P.S. I am told you wrote a lot of letters yourself. I hope you will write back. I will answer.",
    archiveNote: "ARCHIVE NOTE: L. Ron Hubbard died in January 1986. Jupe's first television credit is 1992. The park's 'Wishing Well' did not exist until 2001."
  },
  {
    id: "king",
    recipient: "DR. GEORGE KING",
    org: "THE AETHERIUS SOCIETY",
    address: "Attn: Founder // Aetherius Society Headquarters, Los Angeles, California",
    postmark: "POSTMARK: AGUA DULCE, CA. DATE FIELD BLANK.",
    stamp: "MARKED 'DELIVERED' — NO SIGNATURE, NO RETURN",
    salutation: "Dr. King,",
    body: [
      "You are the only one of these people who spent his life saying that the visitors were kind. I wanted to write to you first, and I have put it off, because I am not sure that is true where I live.",
      "I live under something. I will not say more here. If you really spoke with the Masters, they will tell you what it is and whether you should come. If they do not, come anyway.",
      "My park is a short drive from your Los Angeles headquarters and not far from the mountains you call sacred. Dusk is the best time. I will keep a seat for you.",
      "Please come in person. Do not send a delegation. I would rather one honest person than a hundred polite ones."
    ],
    closing: "With real hope,",
    signature: "Ricky Park",
    ps: "P.S. If you do come, do not look straight up for too long. Look at the ground. Watch what the animals do.",
    archiveNote: "ARCHIVE NOTE: This is the only letter marked 'delivered.' George King died in July 1997. There is no reply in the folder. There is a second envelope, unsigned, with a pressed sage leaf and no letter inside."
  },
  {
    id: "rael",
    recipient: "RAËL (CLAUDE VORILHON)",
    org: "THE RAËLIAN MOVEMENT",
    address: "Attn: Founder // c/o Raëlian Movement offices (forwarded twice)",
    postmark: "POSTMARK: VICHY, FRANCE. STAMPED OVER BY A SECOND POSTMARK: AGUA DULCE, CA.",
    stamp: "FORWARDED — FORWARDED AGAIN — RETURNED",
    salutation: "Dear Raël,",
    body: [
      "You say the makers came down, and that the people who saw them wrote the word 'gods' because they had nothing better. I have read your account of the volcano more than once.",
      "I would like to tell you something about the word 'mistaken.' I do not think it is the right one. But I am not going to argue it by mail.",
      "Come to my place in the desert. It is not a volcano, but there is a hole in the ground and a well and a lot of sky. You can bring a notebook. I will not ask you to believe anything.",
      "I only ask that you stay until dusk and do not leave before the second hour."
    ],
    closing: "With great curiosity,",
    signature: "Jupe Park",
    ps: "P.S. Your people can come too. I have forty seats and I am told the sight lines are good.",
    archiveNote: "ARCHIVE NOTE: Raël is living. This is the only letter in the folder with a reply stapled to it. The reply is a printed form letter thanking the sender for his interest and including a membership brochure. Someone has circled the word 'mistaken' in red."
  },
  {
    id: "norman",
    recipient: "RUTH NORMAN ('URIEL')",
    org: "UNARIUS ACADEMY OF SCIENCE",
    address: "Attn: Archangel Uriel // Unarius Educational Foundation, El Cajon, California",
    postmark: "POSTMARK: EL CAJON, CA — ADDRESSED IN JUPE'S HAND, MAILED FROM THE WRONG TOWN.",
    stamp: "DELIVERED — RECIPIENT DECEASED (FILED UNDER 'FUTURE')",
    salutation: "Dear Mrs. Norman,",
    body: [
      "You told your students that a fleet of ships would land and that the Space Brothers would show everyone how to be at peace. You named the year as 2001.",
      "I opened my gates in 2001. I will leave it at that, because I do not believe in coincidences and I am not sure you did either.",
      "I think you had the year right and the address a little wrong. I think the first one is not a fleet and not a landing, and that it does not bring technology or peace. But I do think it is real, and I think you would have recognized it faster than anyone.",
      "Please come, or send someone from the Academy who is willing to be disappointed and then not disappointed."
    ],
    closing: "In your debt for the year,",
    signature: "Ricky \"Jupe\" Park",
    ps: "P.S. I am told you wore a lot of beautiful gowns. Come dressed however you like. It will not matter to what is watching.",
    archiveNote: "ARCHIVE NOTE: Ruth Norman died in July 1993 and Ernest Norman in December 1971. The year she named for the landing is the year Jupiter's Claim opened. A line has been penciled in the margin of the folder: 'WHO TOLD HER THE YEAR?'"
  },
  {
    id: "uriella",
    recipient: "URIELLA (ERIKA BERTSCHINGER-EICKE)",
    org: "FIAT LUX",
    address: "Attn: Uriella // Fiat Lux, Ibach, Schwarzwald, Germany",
    postmark: "POSTMARK: AGUA DULCE, CA. ADDRESS WRITTEN IN GERMAN WITH TWO SPELLING ERRORS.",
    stamp: "NICHT ZUSTELLBAR — RETOUR AN ABSENDER",
    salutation: "Dear Uriella,",
    body: [
      "I know that you were told the ships would come for your people and carry them to a better world. I know you waited. I know it was a long wait, and that you told them the prayers had held the end back.",
      "I would like to ask you to hold off a little longer, because I believe the answer to what you were waiting for is not above your forest. It is above my desert.",
      "I am not able to explain it in a letter, and I do not think you would want me to. Come. Bring whoever you trust. We will find a seat for everyone, including the ones who sing.",
      "Please come in person. I do not know whether a real invitation has ever reached you, but this one is real."
    ],
    closing: "With respect for your patience,",
    signature: "Ricky Park (Jupe)",
    ps: "P.S. The Wishing Well will take your coins whether you believe in it or not.",
    archiveNote: "ARCHIVE NOTE: Uriella died in February 2019, aged 90. This letter is addressed to her but is dated after her death, in handwriting that matches the others. It was marked undeliverable in German by a clerk who also initialed the corner and added the word 'schade.'"
  },
  {
    id: "okawa",
    recipient: "RYUHO OKAWA",
    org: "HAPPY SCIENCE",
    address: "Attn: Master Okawa // Happy Science General Headquarters, Tokyo, Japan",
    postmark: "POSTMARK: TOKYO, 2024 — A YEAR AFTER THE ADDRESSEE'S DEATH.",
    stamp: "RETURNED — ADDRESSEE DECEASED (STAMPED BY HAND)",
    salutation: "Dear Master Okawa,",
    body: [
      "My name is Jupiter. It is a nickname from a television show, but I have grown into it. I am told you are the human form of a being with ties to the planet Venus, so I thought I should introduce myself properly to a neighbor.",
      "I am writing because I think you and I may be talking about the same thing from opposite ends of the sky. You, I am told, had your answer from a voice. Mine came from the ground and then from above, and in a bad order.",
      "I will not describe it. I will only say that I cannot tell a god from a visitor, and I suspect you could. That is why I am asking you to come and look.",
      "There is a room at the back of my office. It costs fifty thousand dollars, and for you it costs the trip."
    ],
    closing: "Your humble host,",
    signature: "Jupe",
    ps: "P.S. A lot of what you teach is about a being who watches over the whole world. Mine only watches one row of seats at a time. It is very particular.",
    archiveNote: "ARCHIVE NOTE: Ryuho Okawa died on March 2, 2023. This envelope carries a Tokyo postmark from 2024 and a handwritten line on the back in Japanese. A translator has not yet been found who will put it in writing."
  },
  {
    id: "chen",
    recipient: "HON-MING CHEN ('TEACHER CHEN')",
    org: "CHEN TAO (GOD'S SALVATION CHURCH)",
    address: "Attn: Teacher Chen // Garland, Texas (Dallas suburb)",
    postmark: "POSTMARK: AGUA DULCE, CA — MARCH 24, 1998. ONE DAY BEFORE THE BROADCAST.",
    stamp: "DELIVERED TO GARLAND, TX — SIGNED FOR BY 'A MEMBER IN WHITE'",
    salutation: "Dear Teacher Chen,",
    body: [
      "I have seen the news. I know about the white clothes and the cowboy hats, and about the television channel you said God would use.",
      "I am writing to ask you not to put all of it on one night. I have never doubted that something is up there. I have doubted that it announces itself in advance, or on a schedule, or on Channel 18.",
      "If it is no trouble, take your people out of the living room and bring them west. I would like you to see something with your own eyes instead of on a screen.",
      "There is no charge for you or any of your group. We have a lot of benches."
    ],
    closing: "Wishing you a quiet night,",
    signature: "Ricky Park",
    ps: "P.S. Whatever happens at midnight, please know that you were invited somewhere else first.",
    archiveNote: "ARCHIVE NOTE: On March 25, 1998, God did not appear on Channel 18. Chen publicly acknowledged the prophecy had failed. No harm came to members and the group did not take its own life, which was widely feared in the wake of Heaven's Gate. In the archive, this is the only letter whose margin has a small checkmark."
  },
  {
    id: "mielnik",
    recipient: "EDWARD MIELNIK",
    org: "ANTROVIS",
    address: "Attn: Edward Mielnik // Międzynarodowe Centrum Odnowy Ludzi i Ziemi 'Antrovis', Wrocław, Poland",
    postmark: "POSTMARK: WROCŁAW — 1994. THE YEAR THE ASSOCIATION WAS DISSOLVED.",
    stamp: "ADRESAT NIEZNANY — ADDRESSEE UNKNOWN",
    salutation: "Dear Mr. Mielnik,",
    body: [
      "You taught that great ships came from far away and landed near the mountain, and that the ground itself holds a kind of power. I read about your mountain and I thought: I know a place like that.",
      "My property has a hole in it, and the hole is old. I think the ground you speak of and the ground I stand on may be one conversation.",
      "I cannot put what I know in a letter. I can only ask you to come and walk the land with me before you decide what the ground is for. I would ask the same of anyone who thinks it is theirs to use.",
      "Bring your instruments if you must. They will not give you a reading. Then we can sit and talk."
    ],
    closing: "From one keeper of high ground to another,",
    signature: "Jupe Park",
    ps: "P.S. I do not know what is under your mountain. I know what is over mine.",
    archiveNote: "ARCHIVE NOTE: The Antrovis association was dissolved in 1994. A first draft of this letter is also in the folder, in which the word 'ground' has been crossed out each time and replaced with 'sky.' The second draft restores it. Nobody has said which one Jupe meant."
  }
];

/**
 * Short bios of the real founders. Neutral and factual; dates and broad
 * claims are widely documented. Letters above are fiction; these are not.
 */
export const BACKROOM_BIOS = [
  {
    id: "applewhite",
    name: "MARSHALL HERFF APPLEWHITE",
    group: "HEAVEN'S GATE",
    years: "1931 – 1997",
    tagline: "CO-FOUNDER // 'DO' // 'THE TWO'",
    facts: [
      ["BORN", "May 17, 1931, Spur, Texas"],
      ["DIED", "March 1997, Rancho Santa Fe, California"],
      ["FOUNDED", "c. 1974–75, with Bonnie Lu Nettles"],
      ["KNOWN FOR", "UFO-based religious movement; 1997 mass suicide"]
    ],
    paragraphs: [
      "Marshall Applewhite was a music professor and the son of a Presbyterian minister. After leaving academia in the early 1970s, he met nurse Bonnie Lu Nettles in Houston, Texas. Together they developed a belief system that blended Christian themes with ideas about extraterrestrial life.",
      "They taught that human bodies were temporary vehicles and that a member could graduate to the 'Next Level,' a physical plane of existence beyond Earth, reached by spacecraft. Nettles died of cancer in 1985, and Applewhite continued to lead the group, which by the 1990s was a small community of devoted members supporting itself through web design.",
      "In March 1997, as Comet Hale-Bopp passed Earth, Applewhite and 38 followers died by suicide in a rented house near San Diego. They believed a spacecraft was traveling behind the comet. It remains one of the deadliest mass suicides in US history."
    ]
  },
  {
    id: "hubbard",
    name: "LAFAYETTE RONALD HUBBARD",
    group: "SCIENTOLOGY",
    years: "1911 – 1986",
    tagline: "AUTHOR // FOUNDER OF DIANETICS",
    facts: [
      ["BORN", "March 13, 1911, Tilden, Nebraska"],
      ["DIED", "January 24, 1986, San Luis Obispo County, California"],
      ["FOUNDED", "Dianetics (1950); Church of Scientology (1954)"],
      ["KNOWN FOR", "Science fiction writing; Scientology; 'OT III' teachings"]
    ],
    paragraphs: [
      "L. Ron Hubbard was a prolific pulp and science fiction writer in the 1930s and 1940s. In 1950 he published 'Dianetics: The Modern Science of Mental Health,' which presented a method for clearing past trauma. It became a bestseller and launched a popular movement.",
      "In 1954 followers in Los Angeles incorporated the first Church of Scientology, which expanded Dianetics into a religion. Its advanced teachings, which the Church treats as confidential and which have been widely reported and disputed, include accounts of extraterrestrial history and the spiritual nature of the human being.",
      "Hubbard withdrew from public view in the late 1970s and died in 1986. The organization remains active worldwide and has been the subject of ongoing controversy, litigation, and critical reporting, as well as strong defense from its members."
    ]
  },
  {
    id: "king",
    name: "GEORGE KING",
    group: "THE AETHERIUS SOCIETY",
    years: "1919 – 1997",
    tagline: "FOUNDER // 'PRIMARY TERRESTRIAL CHANNEL'",
    facts: [
      ["BORN", "1919, Wellington, Shropshire, England"],
      ["DIED", "July 12, 1997, Santa Barbara, California"],
      ["FOUNDED", "The Aetherius Society, London, 1955"],
      ["KNOWN FOR", "Claimed contact with the 'Cosmic Masters'; 'Operation Starlight'"]
    ],
    paragraphs: [
      "George King was an English taxi driver and student of yoga. In 1954 he reported hearing a voice that told him he would become the 'voice of the Interplanetary Parliament.' He soon began to describe contact with extraterrestrial beings he called Cosmic Masters, including one named Aetherius, said to be from Venus.",
      "He founded the Aetherius Society in London in 1955 and later moved its base to Los Angeles. The Society teaches that benevolent beings from other planets watch over Earth, and its members take part in 'spiritual pushes' and pilgrimages to mountaintops it considers sacred, including 'Operation Starlight,' which it describes as a way of storing spiritual energy for humanity.",
      "King led the Society until his death in 1997. It continues to operate in several countries, and is often cited as one of the earliest UFO-based religions."
    ]
  },
  {
    id: "rael",
    name: "RAËL (CLAUDE MAURICE MARCEL VORILHON)",
    group: "THE RAËLIAN MOVEMENT",
    years: "1946 –",
    tagline: "FOUNDER // 'LAST PROPHET'",
    facts: [
      ["BORN", "September 30, 1946, Vichy, France"],
      ["STATUS", "Living"],
      ["FOUNDED", "Raëlian Movement, France, 1976 (earlier group, 1974)"],
      ["KNOWN FOR", "The Elohim; Clonaid cloning claims (2002)"]
    ],
    paragraphs: [
      "Claude Vorilhon was a French singer-songwriter and motorsport journalist. In December 1973 he said he was contacted near a volcanic crater in central France by a being from an advanced extraterrestrial species, whom he later called the Elohim. He took the name Raël and began to teach.",
      "The Raëlian Movement holds that the Elohim created all life on Earth through DNA engineering, and that ancient people, seeing them, mistook them for gods. The movement is atheist in the traditional sense, treats science and cloning as paths to eventual human immortality, and says it has tens of thousands of members worldwide.",
      "In 2002 Clonaid, a company associated with the movement, announced the birth of the first cloned human baby. No independent evidence was ever provided, and the claim is not accepted by scientists."
    ]
  },
  {
    id: "norman",
    name: "ERNEST & RUTH NORMAN",
    group: "UNARIUS ACADEMY OF SCIENCE",
    years: "1904 – 1971 // 1900 – 1993",
    tagline: "FOUNDERS // RUTH WAS KNOWN AS 'URIEL'",
    facts: [
      ["ERNEST", "Born Nov. 11, 1904, Logan, Utah; died Dec. 6, 1971"],
      ["RUTH", "Born Aug. 18, 1900, Indianapolis, Indiana; died July 12, 1993, El Cajon, California"],
      ["FOUNDED", "1954, Los Angeles (later based in El Cajon, CA)"],
      ["KNOWN FOR", "Reincarnation and 'Space Brothers' teachings; predicted fleet landing"]
    ],
    paragraphs: [
      "Ernest Norman was a spiritual teacher and author who, with his wife Ruth, founded the group in 1954. The name Unarius is said to stand for 'Universal Articulate Interdimensional Understanding of Science.' Its teachings combine reincarnation, New Age metaphysics, and a belief in enlightened beings from other planets.",
      "After Ernest's death in 1971, Ruth led the organization and took the title Archangel Uriel. She taught that a fleet of spaceships carrying the 'Space Brothers' would land on Earth and usher in an age of peace and advanced technology. After earlier dates passed, she settled on 2001 and had land set aside for the landing.",
      "Ruth died in 1993. The Academy continues to operate, and is known for its colorful costumes, publications, and low-budget films."
    ]
  },
  {
    id: "uriella",
    name: "URIELLA (ERIKA BERTSCHINGER-EICKE)",
    group: "FIAT LUX",
    years: "1929 – 2019",
    tagline: "FOUNDER // 'PROPHETESS'",
    facts: [
      ["BORN", "February 20, 1929, Zürich, Switzerland (as Erika Hedwig Gessler)"],
      ["DIED", "February 24, 2019, aged 90"],
      ["FOUNDED", "1980, southern Black Forest, Germany"],
      ["KNOWN FOR", "Neo-revelationist UFO religion; prophecies of 'Amora'"]
    ],
    paragraphs: [
      "Erika Bertschinger-Eicke said that after a serious riding accident in 1973 she began to receive spiritual revelations, and later said she was the reincarnation of the Virgin Mary. She took the name Uriella and founded Fiat Lux, Latin for 'let there be light.'",
      "Fiat Lux blended Christian end-times teaching, channeling and reincarnation with extraterrestrial beliefs. Uriella taught that spaceships would evacuate the faithful before the Earth was transformed into a paradise called Amora. When dates she gave for catastrophe, including in 1998, passed uneventfully, she said that prayer had delayed the disasters.",
      "The movement's main communities were in the Black Forest region. It was a subject of regular German media attention until her death in 2019."
    ]
  },
  {
    id: "okawa",
    name: "RYUHO OKAWA (TAKASHI NAKAGAWA)",
    group: "HAPPY SCIENCE",
    years: "1956 – 2023",
    tagline: "FOUNDER // 'EL CANTARE'",
    facts: [
      ["BORN", "July 7, 1956, Tokushima, Japan"],
      ["DIED", "March 2, 2023"],
      ["FOUNDED", "October 6, 1986, Japan"],
      ["KNOWN FOR", "Claimed incarnation of El Cantare; films, books, a political party"]
    ],
    paragraphs: [
      "Takashi Nakagawa worked for a Japanese trading company, including a posting in New York City, before announcing in 1986 that he had begun to receive messages from spiritual beings. He took the name Ryuho Okawa and founded Happy Science the same year.",
      "Followers regard him as the human incarnation of El Cantare, a supreme being whose teachings include a connection to the planet Venus. Happy Science teaches a blend of Buddhist, Christian, and other ideas, and says it has millions of members. Okawa published several thousand books, many of them presented as 'spiritual interviews,' and founded a political party in 2009.",
      "Critics, including some journalists and former members, have described the group as a cult. The group disputes this. Okawa died in 2023."
    ]
  },
  {
    id: "chen",
    name: "HON-MING CHEN ('TEACHER CHEN')",
    group: "CHEN TAO",
    years: "FOUNDER",
    tagline: "GOD'S SALVATION CHURCH // TAIWAN & TEXAS",
    facts: [
      ["ORIGIN", "Taiwan"],
      ["FOUNDED", "1996, as a split from the Soul Light Resurgence Association"],
      ["RELOCATED", "c. 150 members moved to Garland, Texas, 1997"],
      ["KNOWN FOR", "Failed prophecy of March 1998"]
    ],
    paragraphs: [
      "Hon-Ming Chen founded Chen Tao, also called the God's Salvation Church, in 1996 after splitting from an earlier group he had helped found. His teachings mixed Taoist and Christian ideas with UFO beliefs.",
      "In 1997 about 150 members relocated from Taiwan to Garland, Texas, which Chen said was 'God's land.' He predicted that God would appear on Channel 18 television on March 25, 1998, and later in person on March 31. Because it came a year after the Heaven's Gate deaths, the group drew intense press attention.",
      "When nothing happened, Chen told reporters the prediction had been wrong and that his followers should not believe what he had said. There was no violence, and the group's national profile faded."
    ]
  },
  {
    id: "mielnik",
    name: "EDWARD MIELNIK",
    group: "ANTROVIS",
    years: "1941 –",
    tagline: "FOUNDER // ENERGY-MEDICINE PRACTITIONER",
    facts: [
      ["BORN", "1941, Poland"],
      ["BASED", "Wrocław, Poland (near Mount Ślęża)"],
      ["ACTIVE", "1980s – 1990s; registered 1990, dissolved 1994"],
      ["KNOWN FOR", "Polish UFO religion; shifting doomsday dates"]
    ],
    paragraphs: [
      "Edward Mielnik was a former boiler stoker who became an energy-medicine practitioner in the 1980s. He said that in 1983 he was visited by the Virgin Mary, who told him to save the Slavic people with help from extraterrestrials.",
      "Antrovis taught that spaceships visited Earth in the distant past, and that one landed the Slavic people near Mount Ślęża, which it treated as a center of cosmic energy. Mielnik predicted a coming global catastrophe and said that people with high 'bioenergy' would be evacuated. Dates he gave for the event shifted when they passed.",
      "The group was registered in Wrocław in 1990 and attracted some public figures. It dissolved in 1994 amid press controversy and declining credibility."
    ]
  }
];

export const BACKROOM_ARCHIVE_NOTE =
  "ARCHIVE COVER SHEET: Nine letters. One sender. Most of the dates do not agree with the people involved. Do not remove the folders from the room.";
