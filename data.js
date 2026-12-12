/* ==========================================================================
   INBLOOM'27 site content
   --------------------------------------------------------------------------
   Everything people read on the site lives in this file. Edit the values
   here and the pages re-render on reload; you never need to touch app.js.

   Placeholders: any item with `placeholder: true` gets a dashed "TBC"
   stamp on the page. Set it to false (or delete the key) once the real
   detail is in.
   ========================================================================== */

window.INBLOOM = {

  config: {
    fest: "INBLOOM'27",
    tagline: "Qala Se Kirdaar Tak",
    theme: "The Indian Cinema",
    dateLabel: "12 & 13 February 2027",
    start: "2027-02-12T00:00:00+05:30",          // countdown target (IST)
    organiser: "Student Welfare Office",
    institution: "CHRIST (Deemed to be University)",
    campus: "Pune Lavasa Campus",
    location: "Lavasa, Maharashtra",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=CHRIST+University+Pune+Lavasa+Campus",

    // PLACEHOLDERS: replace with the official details
    email: "",            // e.g. swo.inbloom@...   (left empty = shows placeholder)
    instagram: "",        // full URL, e.g. https://instagram.com/...
    instagramHandle: "",  // e.g. @inbloom.lavasa
    phone: "1800 123 2009",   // campus helpline, as printed on the INBLOOM'25 and '26 posters
    website: "https://lavasa.christuniversity.in",

    feeNote: "Registration fee: to be announced by the SWO.",
    paymentNote: "UPI ID / QR code and payment instructions will be added here once the SWO confirms them.",

    // Website visibility for everyone: "live" or "soon" (coming-soon page).
    // Organisers can also switch this in the console (Settings) for signed-in visitors.
    siteMode: "live",
    soonMsg: "INBLOOM'27 is almost here. The full site goes live soon.",
    regOpen: true,
    regClosedMsg: "Registrations are closed right now. Check back soon.",

    // Registration form. Fees are in rupees (0 = free). Leave upiId empty until
    // the SWO's official UPI ID is confirmed. Organisers can also change all of
    // this in the console (Registration form).
    registration: {
      methods: { cc: true, prnc: true },   // cc = contingent, prnc = non-contingent (individual)
      teamMin: 1, teamMax: 20,             // team size for individual team entries
      ccMax: 100,                          // largest contingent allowed
      perEventMax: 3,                      // most teams/entries one contingent can send to a single event
      elig: "all", domains: [],            // "college" + domains like ["example.edu"] to allow only college email
      feeReg: 0,                           // per person, registration only (rupees, 0 = not announced yet)
      feeAcc: 0,                           // per person, registration + accommodation
      accOn: true,                         // offer the registration + accommodation package
      upiId: "", upiName: ""
    },

    // Where registrations are sent. Leave empty and the form runs in preview
    // mode (entries are kept only in the visitor's own browser).
    // Point this at a Google Apps Script web app, Formspree, or your own API
    // that accepts a JSON POST.
    registrationEndpoint: ""
  },

  announcements: [
    "INBLOOM'27 runs on 12 and 13 February 2027 at CHRIST (Deemed to be University), Pune Lavasa Campus. Dates subject to change",
    "Theme for this year: The Indian Cinema. Qala Se Kirdaar Tak, from artistry to identity",
    "INBLOOM'27 events aren't out yet, so the site shows last year's INBLOOM'26 lineup for now",
    "Registration opening date to be announced by the Student Welfare Office [placeholder]",
    "Follow the official Instagram for updates [handle to be added]"
  ],

  /* Home page film strip: Indian cinema, old to new */
  eras: [
    { year: "1913", title: "Silent beginnings", text: "Raja Harishchandra, the first full-length Indian feature film, reaches the screen.", icon: "projector", a: "#6b6156", b: "#2b2620", f: "grayscale(1)" },
    { year: "1931", title: "The talkies arrive", text: "Alam Ara brings spoken dialogue and songs to Indian cinema.", icon: "music", a: "#8a6a43", b: "#3d2a17", f: "sepia(.85)" },
    { year: "1950s", title: "The golden age", text: "Black-and-white classics, big social stories and songs people still hum.", icon: "reel", a: "#7a5a3a", b: "#2e2230", f: "sepia(.35)" },
    { year: "1970s", title: "Masala years", text: "Action, comedy, romance and drama in one ticket. The angry young man walks in.", icon: "bolt", a: "#e0611f", b: "#6b1519" },
    { year: "1990s", title: "Romance and music", text: "Family sagas, mustard fields, railway-platform goodbyes and soundtracks on cassette.", icon: "heart", a: "#d6457c", b: "#6b1519" },
    { year: "2000s", title: "The multiplex era", text: "More screens, and room for smaller, braver stories.", icon: "popcorn", a: "#2a63c4", b: "#163a8a" },
    { year: "Today", title: "Pan-India and streaming", text: "Films that travel across every language, and a cinema hall in every pocket.", icon: "screen", a: "#0f8b8d", b: "#0f2560" },
    { year: "2027", title: "INBLOOM'27", text: "Your scene. 12 and 13 February (subject to change), Pune Lavasa Campus.", icon: "star", now: true }
  ],

  categories: [
    { id: "dance", name: "Dance", blurb: "Solo freestyle, duets and a full theme group dance. Bring the formations.",
      guidelines: [
        "Costumes must be decent. Anything that isn't leads to disqualification.",
        "Send your songs at least 48 hours before the event to dance.lavasa@christuniversity.in. Late songs aren't accepted and can get you disqualified.",
        "For duet and group events, one member sends the team's details and becomes the team's point of contact.",
        "No dialogue during the performance.",
        "Original choreography by students is strongly encouraged, and so are props."
      ] },
    { id: "music", name: "Music", blurb: "Bands, solo voices and solo instruments, from Hindustani to indie.",
      guidelines: [
        "You're responsible for your own instruments in transit and for keeping them safe. Drums are the exception.",
        "Tell the organisers about every technical need at least 7 days before the competition.",
        "Original compositions and covers are both allowed.",
        "Attire must follow the University Code of Conduct.",
        "Harassment or disruptive behaviour leads to strict action.",
        "Going over time means a score deduction or disqualification.",
        "Buzzers: the first at 5 minutes left, the second at 1 minute left, the third at time out."
      ] },
    { id: "media", name: "Media", blurb: "Photo stories, short videos and short films. Your camera, your cut.",
      guidelines: [
        "Open to students from all participating colleges.",
        "Everything must be original. AI-generated content, plagiarism, stock footage or reused old work means disqualification.",
        "Submit before the deadlines the organisers give you.",
        "You handle your own shooting, editing and production.",
        "Keep it right for a college audience: no profanity, hate speech, sensitive political messaging or discriminatory themes.",
        "Read the theme, Akaar: Shape Your Own Story, any way you like.",
        "The judges' decision is final, and the committee can reject entries that don't meet the guidelines.",
        "Questions: swomediacreation.lavasa@christuniversity.in"
      ] },
    { id: "theatre", name: "Theatre", blurb: "Solo, duo and group theatre, from a two-minute act to a full nukkad natak." },
    { id: "literary", name: "Literary", blurb: "Spoken drama, three-voice storytelling and a word game that bites back." },
    { id: "debate", name: "Debate", blurb: "British Parliamentary debate. Motions on the spot, seven minutes a speaker." },
    { id: "art", name: "Art & Creative", blurb: "Wordless comics and mini tattoos. Small canvases, big stories." },
    { id: "fashion", name: "Fashion", blurb: "A full ramp show, then a one-on-one ramp battle.",
      guidelines: [
        "Costumes must be decent and not revealing. Transparent or inappropriate attire isn't allowed.",
        "Submit background music or audio 48 hours before the performance. Late submissions aren't accepted.",
        "For group entries, one team member submits all the details.",
        "No spoken dialogue. The show has to work on visuals and styling alone."
      ] },
    { id: "prm", name: "PR & Marketing", blurb: "Pitch the useless, sell a feeling, remix an ad into a horror film." },
    { id: "finance", name: "Finance", blurb: "Quizzes, live trading and an investment committee to win over." }
  ],

  /* ------------------------------------------------------------------------
     EVENTS: for now this is the INBLOOM'26 lineup, taken from the 2026
     brochure, until the INBLOOM'27 list is ready. Each one carries
     edition: "INBLOOM'26" so the site labels it as last year's.
     day: 0 = date to be announced, 1 = 12 Feb 2027, 2 = 13 Feb 2027
     time / end: 24h "HH:MM", or "" while timings are to be announced
     ------------------------------------------------------------------------ */
  events: [
    e26("DAN-01", "dance", "Sila", { sub: "Solo Dance", format: "Solo, freestyle, 2 rounds", teamSize: "1",
      description: "Freestyle in any form or style. Two rounds: your own piece first, then a soundtrack you hear for the first time on stage.",
      rules: ["Music: up to 3 songs, mixed", "Time limit: 3 minutes, plus 1 minute to set up",
        "Round 1, Free Expression: freestyle in any form or style. Judges look for clear body shapes, flow and musicality",
        "Round 2, Impromptu Soundtrack: a random track plays on the spot. Adapt and shape your movement to it, with spontaneity, control and creativity"] }),
    e26("DAN-02", "dance", "Dhun", { sub: "Duet Dance", format: "Duo, 2 rounds", teamSize: "2",
      description: "Two dancers, one shape. Show how two identities come together as one aakar.",
      rules: ["Music: up to 3 songs, mixed", "Time limit: 4 minutes, plus 2 minutes to set up",
        "Round 1, Shared Aakar: a duet built on symmetry and contrast, using mirroring and different shapes, levels and energies",
        "Round 2, Impromptu Prop Round: perform with one prop, picked at random for you by the opposing team. Build joint shapes, transitions and formations around it"] }),
    e26("DAN-03", "dance", "Tarang", { sub: "Theme Group Dance", format: "Group, 1 round", teamSize: "15 to 18",
      description: "The big one. A full team moving in coordinated formations, with room for a few moments of individual expression.",
      rules: ["Music: up to 7 songs, mixed", "Time limit: 5 to 7 minutes", "Perform as a team in coordinated formations",
        "Show symmetry, patterns and group precision", "Include at least one open formation for individual expression and key moments"] }),

    e26("MUS-01", "music", "Akaar: Sonic Collective", { sub: "Battle of Bands", format: "Battle of Bands", teamSize: "6 to 8, including instrumentalists",
      description: "Battle of the Bands. Bring the full band and ten minutes to make them count.",
      rules: ["Performance time: 10 minutes", "Setup time: 5 minutes", "Song choice and costumes must follow University policies",
        "Metal songs are not allowed", "Teams must stick strictly to the time limit",
        "Judged on dynamics, stage presence, creativity and song selection, mastery of lyrics, pronunciation and diction, tempo, and overall performance"] }),
    e26("MUS-02", "music", "Swarakriti", { sub: "One Stage, Many Worlds", format: "Solo vocal", teamSize: "1",
      description: "Hindustani, Carnatic, Western classical, pop, rock, jazz, indie, folk. Every vocal tradition shares one stage with no genre divisions. What counts is how you shape your own musical aakar.",
      rules: ["Solo vocal performances only", "Any language, any genre, any tradition", "One piece that represents your musical identity", "Time limit: 3 to 4 minutes"] }),
    e26("MUS-03", "music", "Taal & Tan", { sub: "An Instrumental Story", format: "Solo instrumental", teamSize: "1",
      description: "Sitar, violin, guitar, flute, keyboard, mridangam, drums, saxophone and more. Classical or contemporary, the focus is on how you shape sound through hands, breath, rhythm and feeling.",
      rules: ["Solo instrumental performances", "Any instrument, any style", "Original compositions or reinterpretations allowed", "Time limit: 3 to 4 minutes"] }),

    e26("MED-01", "media", "Frame Your Story", { sub: "Storyboard Photography", format: "Storyboard photography, solo", teamSize: "1",
      description: "Tell a short visual story in 3 to 5 photographs, in sequence. It should reflect some side of Akaar: emotion, identity, transformation, culture or personal expression.",
      rules: ["Shoot every photo within the event window (2 to 3 hours)", "Minimum 3 photos, maximum 5",
        "Basic editing is fine: colour correction, brightness, contrast, cropping", "No heavy manipulation, compositing or AI elements",
        "Submit the photos in order, as a collage or as a sequence with optional captions"] }),
    e26("MED-02", "media", "Shape Shift Cinema", { sub: "Videography", format: "Videography, duo", teamSize: "2",
      description: "A 45 to 60 second video with a clear shift in mood, perspective, emotion or visual style. The shift should show identity changing or evolving.",
      rules: ["Duration: 45 to 60 seconds", "Any camera: phone, DSLR or mirrorless", "Original footage only. No stock clips or AI visuals",
        "Use copyright-free music or original audio", "Submit as MP4, named TeamName_College_ShapeShiftCinema"] }),
    e26("MED-03", "media", "Akaar Frames", { sub: "Short Film Challenge (Online)", format: "Short film, online", teamSize: "2 to 6", venue: "Online",
      description: "A 10 to 15 minute short film built around one shape: circle, triangle, square, wave or free flow. The shape guides the theme, the visuals or the character arc as your protagonist's aakar changes.",
      rules: ["Duration: 10 to 15 minutes, including credits", "The chosen shape must appear as a symbolic or visual motif",
        "Original script and footage only", "No AI, stock visuals or copyrighted music. Use copyright-free or original audio",
        "Submit as MP4, named TeamName_College_AkaarFrames"] }),

    e26("THE-01", "theatre", "Sculpt", { format: "Solo, 1 round", teamSize: "1",
      description: "Spontaneous theatre. You get one abstract prop or one abstract word, and five minutes to give it a form and a full story.",
      rules: ["You receive a single abstract prop (a piece of cloth, an empty frame, a coil of wire) or a single abstract word (like Residue, Echo or Fissure)",
        "5 minutes to prepare backstage. No writing, and no practising out loud with others",
        "The performance on stage must run exactly 2 minutes", "The story must be fully told and reach an ending within that time"] }),
    e26("THE-02", "theatre", "Synapse", { format: "Duo, 1 round", teamSize: "2",
      description: "Two performers, one high-stakes moment in a relationship: a couple falling in love, a teacher and student in conflict, a parent and child facing a reckoning.",
      rules: ["Time limit: 5 to 8 minutes", "Tell it through dialogue, mime or both",
        "For at least one continuous minute, the two characters must stay in physical contact (a sustained touch, grasp or shared posture), and that contact has to add to the scene's emotional aakar"] }),
    e26("THE-03", "theatre", "Rangmanch", { sub: "Group Theatre Event", format: "Short skit, nukkad natak, or thematic / experimental", teamSize: "5 to 15",
      description: "Performers from every discipline turning a space into a story. Register in one of three categories: short skit, nukkad natak (street play), or a thematic or experimental group performance.",
      rules: ["Short skit: 8 to 12 minutes", "Nukkad natak: 10 to 15 minutes", "Thematic or experimental performance: 10 to 12 minutes",
        "Language: English or Hindi", "Basic props are allowed, and so is recorded or live music", "No elaborate sets or heavy stage setups"] }),

    e26("LIT-01", "literary", "Unscripted", { sub: "The Spoken Drama Experiment (Online)", format: "Solo, online", teamSize: "1", venue: "Online",
      description: "Everyone gets the same situation, then a different identity filter: the villain of the story, a motivational speaker, a Bollywood hero or heroine, and more. Same story, and no two performances alike.",
      rules: ["Every participant gets one shared situation", "Each participant then gets a different identity filter",
        "1 minute to prepare, 1 minute to perform", "Judged on creativity, narrative strength and oratory skill"] }),
    e26("LIT-02", "literary", "Akriti", { sub: "Three Voices, One Story", format: "Team of 3", teamSize: "3",
      description: "One story told through three perspectives, the Mind, the Heart and the Voice, which come together on stage.",
      rules: ["Original content only", "5 minutes to write the script, 6 minutes to perform",
        "The Mind: logical, reflective narration. The Heart: emotional, poetic expression. The Voice: an assertive response and transformation",
        "All three perform together in the final 30 to 45 seconds", "The acts must follow that order", "Language: English",
        "Give a title and a one-line premise before you perform"] }),
    e26("LIT-03", "literary", "One Word Too Far", { format: "Team oratory game", teamSize: "3",
      description: "Talk for a minute on a topic without saying any of the banned words, while the other teams wait to buzz you.",
      rules: ["3 participants per team, with the speaker and spotter roles rotating each round",
        "The speaker talks for 60 seconds and must avoid every banned word", "Opposing teams act as spotters and can buzz straight away",
        "Banned words include every grammatical form: plurals, tenses and so on", "Language: English. No notes, prompts or outside help",
        "Too many fillers, stalling or repetition can attract penalties", "The judges' call on a buzz is final"] }),

    e26("DEB-01", "debate", "Ace of Debates", { format: "British Parliamentary", teamSize: "2 speakers per team",
      description: "British Parliamentary debate. Four teams of two in each round, with motions announced on the spot.",
      rules: ["Each round has four teams: Opening Government, Opening Opposition, Closing Government and Closing Opposition",
        "Adjudicator policy: N=N", "Motions are announced at the start of each round, followed by 20 minutes of preparation",
        "Devices and internet are allowed during preparation only, never during a debate round",
        "7 minutes per speaker, with a 15-second grace period", "Points of Information can be offered after the first minute and before the last minute",
        "Each round is judged by three adjudicators: one chief and two panel adjudicators",
        "Equity Officers attend every round to make sure the Equity Policy is followed", "The adjudication panel's decision is final"] }),

    e26("ART-01", "art", "Silent Comic Strip", { format: "On the spot, hand-drawn", teamSize: "Not stated in the 2026 brochure",
      description: "A 4-panel comic with no words at all. Expressions, movement, shapes and visual cues tell the whole story. Theme: Becoming Myself, a wordless story of transformation and growth.",
      rules: ["Exactly 4 panels", "No text: no speech bubbles, captions, sound effects or written dialogue",
        "Hand-drawn artwork only, no collage or printed elements", "Artwork must be original and made during the event", "Time limit: 60 minutes"] }),
    e26("ART-02", "art", "Akaar Tattoo Trail", { format: "On the spot, temporary body art", teamSize: "Solo or team",
      description: "Mini temporary tattoos with symbolic designs about identity, freedom, growth, strength, dreams or transformation. Big stories in small symbols.",
      rules: ["Tattoos must be mini-sized, 2 to 3 inches at most", "Designs must be original and made on the spot",
        "Draw on yourself or on a volunteer, with their clear consent", "Only skin-safe materials approved by the committee",
        "No offensive, political or inappropriate imagery", "Time limit: 30 minutes", "One entry per participant or team"] }),

    e26("FAS-01", "fashion", "Celeste", { sub: "Realm of Cosmic Expression", format: "Group fashion show, 2 rounds", teamSize: "6 to 10",
      description: "A ramp show on celestial bodies, time and space: the Sun and Moon, galaxies, comets and everything cosmic. Then a face-off on the runway.",
      rules: ["Performance: 4 to 7 minutes",
        "Round 1, Main Performance: costumes must show at least 6 to 10 celestial inspirations (for example Sun, Moon, Saturn, Eclipse, Milky Way, Nebula, Comet Tail, Supernova, Black Hole)",
        "Use at least 3 different formations", "Music should follow the cosmic storyline, and creative transitions are encouraged",
        "Props are allowed: ribbons, LED sticks, reflective fabric and the like",
        "Round 2, The Impromptu Ramp Battle: a runway face-off that tests confidence, stage presence and personal style"] }),

    e26("PRM-01", "prm", "The Absurd Auction", { sub: "Shape the Useless into the Priceless", format: "Duo, stand-up meets Shark Tank", teamSize: "2",
      description: "Shape the useless into the priceless. You get a completely useless or broken object and have to sell it to the room as a luxury item.",
      rules: ["Each pair gets a useless or broken object: a shoe with no sole, a melted candle, a blank sheet of paper",
        "Give it a deep, artistic or magical identity, with a product name and a backstory", "Pitch it to the audience as a luxury product",
        "From the brief: a broken brick isn't debris, it's The Foundation of Dreams, a DIY Starter Kit"] }),
    e26("PRM-02", "prm", "The Mood Merchant", { sub: "Sell the Feeling, Not the Object (Online)", format: "Solo, online", teamSize: "1", venue: "Online",
      description: "Sell the feeling, not the object. Part monologue, part slam poetry, part pitch.",
      rules: ["Draw a chit with an abstract idea, like Nostalgia, The Smell of Rain, Monday Morning Blues or First Love",
        "Treat that emotion as a real product and give it an aakar: packaging, a price and a slogan", "Then pitch it as if it's sitting on a shelf"] }),
    e26("PRM-03", "prm", "Genre-Bender", { sub: "The Ad-Mad Remix", format: "Group, live advertisement", teamSize: "3 to 5",
      description: "A live ad for an everyday product, say spicy noodles, performed in a genre you're handed on the spot. Same product, completely different show.",
      rules: ["Genres include Bollywood melodrama, horror movie, Shakespearean tragedy and Gen-Z TikTok dance",
        "Sell the product while sticking strictly to your genre", "Perform live, with acting, music or movement"] }),

    e26("FIN-01", "finance", "Capital Clash", { format: "3-round finance challenge", teamSize: "1 to 4",
      description: "Three rounds of finance under pressure: a rapid-fire quiz, a live trading simulation and a crossword.",
      rules: ["Round 1, Rapid Fire Finance Quiz: 25 questions (MCQs, one-word and short answers) in 10 minutes on financial basics, markets and current affairs, banking and the economy",
        "Round 2, Market Mayhem: a 40-minute virtual trading round on an automated Google Sheets system. Teams trade virtual capital while news shocks drop every 3 minutes",
        "Round 3, Financial Crossword: 20 to 25 finance clues in 10 to 12 minutes, solved individually or as a team"] }),
    e26("FIN-02", "finance", "Deal Room", { sub: "The Investment Committee Experience", format: "Case-based finance simulation", teamSize: "2 to 3",
      description: "Play investment analyst. Your team gets a real Indian listed company and has to pitch it to an investment committee.",
      rules: ["Total duration: 1.5 to 2 hours", "Round 1, Company Allocation (10 minutes): each team is given a real Indian listed company",
        "Round 2, Analysis and Preparation (45 to 60 minutes): business model, growth drivers, key risks, high-level financial health, and a final call: Invest or Do Not Invest",
        "Round 3, Investment Pitch: 5 minutes per team", "Round 4, Cross-Questioning: 5 minutes per team, as judges test your assumptions, logic and reading of risk"] })
  ],

  gallery: {
    // For now: last year's posters and the INBLOOM'26 brochure's category covers.
    // Swap in real fest photos as they come in.
    photos: [
      { src: "assets/inbloom26-poster.webp", caption: "INBLOOM'26 poster: Akaar, Shape Your Own Story" },
      { src: "assets/inbloom25-poster.webp", caption: "INBLOOM'25 poster: Welcoming You From The Streets" },
      { src: "assets/g26/dance.webp", caption: "INBLOOM'26 brochure: Dance" },
      { src: "assets/g26/music.webp", caption: "INBLOOM'26 brochure: Music" },
      { src: "assets/g26/media.webp", caption: "INBLOOM'26 brochure: Media" },
      { src: "assets/g26/theatre.webp", caption: "INBLOOM'26 brochure: Theatre" },
      { src: "assets/g26/literary.webp", caption: "INBLOOM'26 brochure: Literary" },
      { src: "assets/g26/debate.webp", caption: "INBLOOM'26 brochure: Debate" },
      { src: "assets/g26/art.webp", caption: "INBLOOM'26 brochure: Art & Creative" },
      { src: "assets/g26/fashion.webp", caption: "INBLOOM'26 brochure: Fashion" },
      { src: "assets/g26/prm.webp", caption: "INBLOOM'26 brochure: PR & Marketing" },
      { src: "assets/g26/finance.webp", caption: "INBLOOM'26 brochure: Finance" }
    ],

    highlights: [
      { caption: "Event highlight slot", placeholder: true },
      { caption: "Event highlight slot", placeholder: true },
      { caption: "Event highlight slot", placeholder: true },
      { caption: "Event highlight slot", placeholder: true }
    ],
    bts: [
      { caption: "Behind-the-scenes slot", placeholder: true },
      { caption: "Behind-the-scenes slot", placeholder: true },
      { caption: "Behind-the-scenes slot", placeholder: true },
      { caption: "Behind-the-scenes slot", placeholder: true }
    ],
    // Videos: add a YouTube / Instagram / Drive link in `url`
    videos: [
      { caption: "INBLOOM'27 promo video", url: "", placeholder: true },
      { caption: "Previous edition aftermovie", url: "", placeholder: true },
      { caption: "Teaser / announcement reel", url: "", placeholder: true }
    ]
  },

  editions: [
    { name: "INBLOOM'26", theme: "Akaar", tagline: "Shape your own story", dates: "20 & 21 Feb 2026",
      where: "Auditorium, Central Block, 10 AM", photo: "assets/inbloom26-poster.webp",
      note: "A circus big top under red stage lights, with a band playing in silhouette behind the name." },
    { name: "INBLOOM'25", theme: "Welcoming you from the streets", dates: "14 & 15 Feb 2025",
      where: "Inauguration 14 Feb, 10 AM, Auditorium, Central Block", photo: "assets/inbloom25-poster.webp",
      note: "Graffiti walls, spray cans and a dancer mid-air. The fest went full street art." }
  ],

  /* TEAM: add `name` and `photo` (path or URL) for each person */
  team: [
    { group: "Faculty coordinators", people: people(2, "Faculty Coordinator") },
    { group: "Student Welfare Office", people: people(2, "Student Welfare Office") },
    { group: "Core organising team", people: [
      p("Festival Convenor"), p("Festival Co-Convenor"), p("Head of Operations"), p("Head of Stage")
    ]},
    { group: "Event heads", people: [
      p("Event Head, Dance"), p("Event Head, Music"), p("Event Head, Theatre"), p("Event Head, Photography"),
      p("Event Head, Fine Arts"), p("Event Head, Literary"), p("Event Head, Fashion"), p("Event Head, Management & Entertainment")
    ]},
    { group: "Committee members", people: people(4, "Committee Member") }
  ],

  faqs: [
    { q: "When and where is INBLOOM'27?",
      a: "12 and 13 February 2027, at CHRIST (Deemed to be University), Pune Lavasa Campus. Dates and timings are subject to change, so check this site before you travel." },
    { q: "Why does the Events page show INBLOOM'26 events?",
      a: "The INBLOOM'27 lineup isn't ready yet. Until it is, the site shows last year's events and rules from the INBLOOM'26 brochure so you know what to expect. Names, rules, team sizes and timings can change for 2027." },
    { q: "How do I register?",
      a: "Last year you could register in three ways: as part of your college's contingent, as a non-contingent (individual) participant, or on the spot. On this site, pick Contingent or Individual on the Registration page, choose your events and confirm. Keep the ID you get handy for the help desk." },
    { q: "Who can take part?",
      a: "At INBLOOM'26, the fest was open to students enrolled in junior college, undergraduate or postgraduate programmes. The SWO will confirm the rules for 2027." },
    { q: "What do I need to carry?",
      a: "Last year every participant needed a valid college ID and a government-issued ID for verification, and had to wear their participant ID at all times on campus." },
    { q: "How do contingents work?",
      a: "Under the INBLOOM'26 rules, each contingent is led by one Contingent Leader (CL) and can have up to two Assistant Contingent Leaders (ACLs). CLs and ACLs coordinate and manage the team, so they can't compete in events. ID cards go to the CL, ACLs or a named point of contact when the contingent reports." },
    { q: "What is my college code?",
      a: "Every contingent gets a private code like CL 401, and every individual registration gets one like NC 237. You'll see it on your pass. Judges only see the event code and this code (for example DAN-03 · CL 401), never your name or college, so judging stays fair. If your college sends two teams to one event, they show up as CL 401 · A and CL 401 · B." },
    { q: "What can't I bring onto campus?",
      a: "Sharp objects, sporting equipment, alcohol and drugs. There's entry screening, and personal medicines are allowed only with a valid prescription. Look after your belongings, because the organisers aren't responsible for anything lost. (From the INBLOOM'26 security guidelines.)" },
    { q: "How do I get to Lavasa?",
      a: "Last year the fest ran buses from Swargate to Lavasa for participants. Details for 2027 will be shared once they're confirmed." },
    { q: "Is there a code of conduct?",
      a: "Yes. INBLOOM has a zero-tolerance policy on discrimination, harassment, hate speech and misconduct. A violation can mean immediate disqualification, of the whole contingent if the organising committee decides so." },
    { q: "Is there a registration fee?",
      a: "There are two packages, both priced per person: registration only, or registration with accommodation on campus. The SWO will announce the amounts, and the Registration page works out your total once they're set. [placeholder]", placeholder: true },
    { q: "Who do I contact with questions?",
      a: "Call the campus helpline on this page. The official INBLOOM'27 email and Instagram will be added soon. [placeholder]", placeholder: true }
  ]
};

/* ---- helpers used above (keep at bottom) ---- */
// An INBLOOM'26 event, shown until the INBLOOM'27 lineup is ready.
// Date, time and venue stay "to be announced" because the brochure doesn't give them.
function e26(id, category, title, o) {
  return { id, category, title, day: 0, time: "", end: "", venue: o.venue || "Venue to be announced",
    sub: o.sub || "", format: o.format, teamSize: o.teamSize, description: o.description, rules: o.rules,
    edition: "INBLOOM'26" };
}
function p(role) { return { name: "", role, photo: "" }; }
function people(n, role) { return Array.from({ length: n }, () => p(role)); }
