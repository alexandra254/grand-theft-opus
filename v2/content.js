// Grand Theft Opus — Edition 1 content.
// Edit this file to make a new edition. Everything here is fictional demo content.
// Screens are copies of Hogwarts (Payam's Opus1 test school) captures; demo cast: Minnie & D. Major, Bea Natural.
window.GTO_CONTENT = {
  edition: "Edition 1 · Welcome to Opus City",

  // Running order. The host presses Next to move through it.
  script: [
    { t: "lobby" },
    { t: "map", to: "calendar" },
    { t: "bluff", q: 0 },
    { t: "bluff", q: 1 },
    { t: "map", to: "dashboard" },
    { t: "majority" },
    { t: "map", to: "profile" },
    { t: "missions" },
    { t: "quip" },
    { t: "map", to: "vault" },
    { t: "heist" },
    { t: "podium" }
  ],

  // Opus City. The left avenue follows the order of the icons in Opus1's left menu,
  // and the highway across the top is the search bar.
  districts: [
    { id: "calendar", icon: "calendar", name: "Calendar Downtown", note: "1st icon in Opus1's left menu" },
    { id: "profile", icon: "person", name: "The Profile Block", note: "2nd icon" },
    { id: "people", icon: "people", name: "People Park", note: "3rd icon" },
    { id: "cityhall", icon: "gear", name: "City Hall", note: "Settings · HQ only", locked: true },
    { id: "reporting", icon: "chart", name: "Reporting Tower", note: "where Credits reports live" },
    { id: "dashboard", icon: "grid", name: "Dashboard Plaza", note: "6th icon" }
  ],

  bluffs: [
    {
      q: "A family cancels with more than 48 hours' notice. What does Opus1 do all by itself?",
      truth: "Issues the makeup Credit automatically",
      truthRe: "credit|token|make ?up",
      learn: {
        title: "Opus1 issues the Credit for you",
        body: "Cancel with notice as a Client cancellation and the Credit appears on the student's profile, valid one year from the day you cancelled. Don't add a second one by hand.",
        img: "../m1/s5.jpg",
        tag: "Tested in Hogwarts"
      },
      house: ["Emails the teacher a sad trombone sound", "Books the makeup at the worst possible time", "Asks the family to fill in a 12-page form"]
    },
    {
      q: "On Payam's Opus1 calendars, a light purple block means…",
      truth: "A paid Teacher Break — not bookable",
      truthRe: "break",
      learn: {
        title: "Light purple = paid Teacher Break",
        body: "Payam's standard at every school: Teacher Breaks are light purple so you can tell them apart from grey unavailable time. Never book over one.",
        swatch: true,
        tag: "Payam standard"
      },
      house: ["The teacher is feeling regal today", "A recital is happening", "Someone spilled grape juice on the calendar"]
    }
  ],

  majority: {
    q: "Which Opus1 upgrade would you miss most if it vanished tomorrow?",
    options: [
      { t: "Credits issued automatically", learn: "Cancel with notice and Opus1 creates the Credit, with its expiry date, on the student's profile." },
      { t: "Colour-coded calendar", learn: "Lessons, availability and light-purple Teacher Breaks are easy to tell apart at a glance." },
      { t: "One search bar for everything", learn: "The search bar sits across the top of every screen — the Highway in Opus City." },
      { t: "A Credits page per student", learn: "'See all credits' on a profile lists every Credit, with active-only on or off." },
      { t: "Payroll worked out from the calendar", learn: "Opus1 calculates pay from the calendar and pay rates. Better tools, same job: you still review it before it's final." },
      { t: "Staff Comments on profiles", learn: "Internal notes live in Staff Comments. Payam doesn't use Client Comments at any school." }
    ]
  },

  quipPrompts: [
    "Invent a ridiculous feature Opus1 should add next.",
    "A completely fictional reason a piano cancelled its own lesson.",
    "Name a new level of the Payam Method, above Post Diploma.",
    "Give our parent portal an unnecessarily dramatic name.",
    "An achievement a director could unlock in Opus City.",
    "The name of the getaway car in McOpusface's heist.",
    "A fake loading-screen tip for Grand Theft Opus.",
    "What the Opus1 search bar would say if it could talk."
  ],
  quipHouse: [
    "McOpusface's answer: \"Auto-cancel everything. For efficiency.\"",
    "McOpusface's answer: \"The Mezzo-Forte Mobile.\"",
    "McOpusface's answer: \"Have you tried turning the piano off and on again?\""
  ],

  heist: {
    q: "Minnie's lesson on Wed, Dec 2 was cancelled with notice on Nov 27. Her new Credit is valid until…",
    options: ["Nov 27, 2027 — one year from the day it was cancelled", "Dec 2, 2027 — one year from the lesson", "Dec 31, 2026 — end of the year", "Jan 1, 2027 — 30 days later"],
    answer: 0,
    learn: "Tested in Hogwarts: a Credit is valid for one year from the day the lesson was cancelled."
  },

  missions: [
    {
      id: "m1",
      title: "The Cancellation Job",
      district: "calendar",
      brief: "It's Friday. D. Major emails: Minnie can't make Wednesday's 4:40 lesson with Bea Natural. That's more than 48 hours' notice. Cancel it the right way.",
      steps: [
        { img: "../m1/s1.jpg", prompt: "Open Minnie's Wednesday lesson.", target: [116, 353, 778, 396], hint: "Click the lesson block itself (Minnie Major, 4:40 PM).", wrong: [] },
        { img: "../m1/s2.jpg", prompt: "Start the cancellation — just this one lesson.", target: [554, 353, 675, 374], hint: "Look along the bottom of the window for the cancel button.",
          wrong: [
            { box: [259, 353, 422, 374], fb: "That changes every future lesson. To cancel just this one, use Cancel Appointment." },
            { box: [427, 353, 549, 374], fb: "Details shows information only. Look for Cancel Appointment." },
            { box: [623, 379, 675, 400], fb: "Update saves edits to this lesson; it doesn't cancel it." },
            { box: [157, 353, 254, 374], fb: "Override Color only changes how the lesson looks." }
          ] },
        { img: "../m1/s3.jpg", prompt: "Choose the cancellation type.", target: [166, 112, 634, 134], hint: "The family gave more than 48 hours of notice.",
          wrong: [
            { box: [166, 135, 634, 157], img: "../m1/w2.jpg", fb: "Not this one. Five days' notice makes it a Client cancellation. Late cancellation is for under 48 hours." },
            { box: [166, 158, 634, 180], img: "../m1/w1.jpg", fb: "Staff cancellation is only for when we can't teach. The family cancelled." }
          ] },
        { img: "../m1/s4.jpg", prompt: "The summary says a credit will be issued. Finish the cancellation.", target: [475, 409, 638, 430], hint: "Check the summary line, then the red button at the bottom right.",
          wrong: [
            { box: [406, 176, 441, 193], img: "../m1/w3.jpg", fb: "Turning on Don't issue credit(s) turns the summary red: No credit will be issued. Leave it off." },
            { box: [166, 176, 201, 193], fb: "Leave Remove from calendar off. The lesson stays on the calendar, shown as cancelled." }
          ] },
        { img: "../m1/s5.jpg", prompt: "Check that the Credit was issued.", target: [660, 248, 724, 260], hint: "Look at the Credits card on the right — find 'See all credits'.", wrong: [
            { box: [732, 248, 782, 260], fb: "Add credit would give Minnie a second one. Opus1 already issued it." }
          ] }
      ],
      after: { img: "../m1/s6.jpg", text: "There it is: one makeup Credit, valid until Nov 27, 2027 — one year from the day you cancelled. Opus1 did it for you." }
    },
    {
      id: "m2",
      title: "The Credit Check",
      district: "reporting",
      brief: "Minnie's dad asks how many makeup Credits she has left. Then you want to see every unused Credit at the school.",
      steps: [
        { img: "../m2/s1.jpg", prompt: "You're on Minnie's profile. Where can you see all of her Credits?", target: [658, 242, 724, 257], hint: "Look in the Credits card's header.",
          wrong: [
            { box: [732, 242, 782, 257], fb: "Add credit creates a new one. You only want to look." },
            { box: [626, 366, 660, 380], fb: "Never delete a Credit to check it." }
          ] },
        { img: "../m2/s2.jpg", prompt: "Include used and expired Credits too.", target: [75, 55, 111, 70], hint: "The switch at the top: 'Show only active credits'.",
          wrong: [
            { box: [616, 146, 650, 161], fb: "Delete removes the Credit. Never delete to check." },
            { box: [656, 146, 693, 161], fb: "Update changes the Credit (like its expiry) and needs approval." }
          ] },
        { img: "../m2/s3.jpg", prompt: "Now the whole school, in Reporting › Credits. Filter to Credits that haven't been used yet.", target: [245, 177, 354, 199], hint: "One of the filters is about status.",
          wrong: [
            { box: [704, 260, 775, 282], fb: "Export CSV downloads a file. You just want to filter the list." },
            { box: [75, 177, 231, 199], fb: "That filters by date. You want Credits that are still unused." }
          ] },
        { img: "../m2/s4.jpg", prompt: "Pick the right status.", target: [246, 208, 354, 230], hint: "Not used yet means…",
          wrong: [
            { box: [246, 232, 354, 253], fb: "Used means the makeup has already been booked." },
            { box: [246, 255, 354, 276], fb: "Expired Credits passed their valid-until date." }
          ] }
      ],
      after: { img: "../m2/s3.jpg", text: "Unused = Credits still waiting to be booked. Opus1 also offers Used, Expired, Deleted and Invalid." }
    }
  ],

  names: ["Agent Allegro", "Captain Coda", "Doctor Dolce", "Fermata Phantom", "Legato Legend", "Maestro Mischief", "Presto Bandit", "Rubato Rogue", "Sforzando Shadow", "Staccato Sneak", "Tempo Tycoon", "The Arpeggiator", "Trill Seeker", "Vivace Viper", "Treble Maker", "Bass Clef Boss", "Key Change Kid", "The Downbeat", "Cadenza Crook", "Sharp Operator", "Natural Talent", "Chord Breaker", "Grand Staff General", "Whole Note Wizard"],
  emoji: ["🦊", "🐙", "🦉", "🐯", "🦄", "🐸", "🐼", "🦩", "🐢", "🦖", "🐝", "🦔", "🐳", "🦜", "🐌", "🦦", "🐧", "🦁", "🐨", "🦝", "🐲", "🦚", "🐞", "🦈", "🎹", "🎷", "🎺", "🎻", "🥁", "🎸", "🪇", "🎼", "🕶️", "🎩", "💎", "🚀", "🛸", "🏎️", "🚁", "🛵", "🌵", "🍕", "🌮", "🍩", "🧁", "🍉", "⚡", "🔥", "🌈", "🎲", "🧲", "🪐"]
};
