// Grand Theft Opus — campaign content (Edition 2). Edit this file to change the story, rounds and missions.
// All people are fictional. Screens are copies of Payam's Opus1 test school (Hogwarts) with private details blanked.
// Fact tags: "Tested" = verified in Hogwarts · "Help centre" = Opus1 documentation, not tested by us · "Payam" = Payam standard.
// Anything still pending is never scored and is labelled as such.
window.GTO_CONTENT = {
  edition: "Edition 2 · Same Token. New Home.",

  /* ---------------- cast ---------------- */
  cast: {
    claire: { name: "Claire de Lune", role: "School Director · your handler", color: "#24e3c8", emoji: "🌙", side: "ally" },
    anita: { name: "Anita Break", role: "Director of Operations · money questions go here", color: "#ffc83a", emoji: "☕", side: "ally" },
    opus: { name: "Opus McOpusface", role: "Built Opus City. Knows every setting. Shares some of them.", color: "#a78bfa", emoji: "🎩", side: "wild" },
    paige: { name: "Paige Turner", role: "Education and curriculum · levels and categories", color: "#7dd3fc", emoji: "📖", side: "ally" },
    subrina: { name: "Subrina Staccato", role: "The fixer. Arrives when the sirens start.", color: "#3ee08f", emoji: "🛵", side: "ally" },
    chopin: { name: "Chopin Broccoli", role: "Payam FM, nights · 'The Broccoli Hour'", color: "#86efac", emoji: "🥦", side: "ally" },
    lou: { name: "Lou \"The Notebook\" Lombardo", role: "Runs a shadow schedule from a spiral notebook. Calendars leave records.", color: "#f97316", emoji: "📒", side: "rival" },
    dorian: { name: "Dorian Sharpe", role: "Smooth. Generous with other people's tokens. Loves a duplicate.", color: "#f43f5e", emoji: "💼", side: "rival" },
    roxy: { name: "Roxy Fortissimo", role: "Treats every warning as a suggestion. Has never read a pop-up.", color: "#ec4899", emoji: "🎸", side: "rival" },
    gary: { name: "Gary Helpwell", role: "Former regional administrator. Retired early. Extremely helpful.", color: "#eab308", emoji: "🧢", side: "rival" }
  },

  /* ---------------- the running order ---------------- */
  // opt:true = optional step the host can skip to keep to time.
  script: [
    { t: "lobby" },
    { t: "cine", id: "intro" },
    { t: "rapid", set: "tokens" },
    { t: "map", to: "calendar" },
    { t: "missions", ids: ["streets", "cancel"], time: 420 },
    { t: "bluff", q: 0 },
    { t: "map", to: "clients" },
    { t: "missions", ids: ["count"], time: 240 },
    { t: "majority", opt: true },
    { t: "map", to: "exchange" },
    { t: "missions", ids: ["cashin"], time: 270 },
    { t: "quip", opt: true },
    { t: "map", to: "stats" },
    { t: "missions", ids: ["trail"], time: 210 },
    { t: "bluff", q: 1, opt: true },
    { t: "cine", id: "heist" },
    { t: "missions", ids: ["heist"], time: 420 },
    { t: "wager" },
    { t: "podium" }
  ],

  /* ---------------- Opus City ---------------- */
  districts: [
    { id: "calendar", name: "Calendar Downtown", area: "Opus1 calendar", icon: "calendar" },
    { id: "clients", name: "Client Heights", area: "Student & family profiles", icon: "person" },
    { id: "staff", name: "Staff Quarter", area: "Teacher availability · coming soon", icon: "people", soon: true },
    { id: "exchange", name: "The Exchange", area: "Booking with makeup tokens", icon: "swap" },
    { id: "stats", name: "Stats Tower", area: "Reporting & dashboard", icon: "chart" },
    { id: "cityhall", name: "City Hall", area: "Final heist · settings are HQ only", icon: "gear" }
  ],
  radio: [
    "You're listening to Payam FM. Traffic on the Search Highway is light. Lou's notebook is, as always, heavy.",
    "Payam FM, nights. If your calendar says 'cancelled', that's not a bug. That's a record. Keep it.",
    "This is Chopin Broccoli. Tonight's request: a director who reads the summary line before clicking the red button. Beautiful.",
    "Payam FM. Reminder: makeup tokens are for makeup lessons. Not tuition. Not a lottery. Not Dorian.",
    "Weather over Stats Tower: clear, with a chance of numbers. Dashboard updates every few hours, so don't panic."
  ],

  /* ---------------- cinematics ---------------- */
  cine: {
    intro: {
      kicker: "Grand Theft Opus", title: "Same Token. New Home.",
      sub: "Opus City runs on makeup tokens. Opus1 just calls them Credits. Families never need to know that.",
      call: { who: "claire", lines: [
        "Welcome to Opus City. New software, same school.",
        "In Opus1, a makeup token shows up as a Credit. When you talk to families, it's still a makeup token. Always.",
        "Some people in this town will offer you shortcuts. Don't take them. I'll be in touch."
      ] }
    },
    heist: {
      kicker: "City Hall · Final job", title: "The Big One",
      sub: "One family. One request. Every skill you've picked up tonight.",
      call: { who: "opus", lines: [
        "It's me. Don't say my name on this line.",
        "D. Major emailed on Friday: Minnie's sick for Wednesday's lesson. They want a makeup next Tuesday with Bea.",
        "Do it clean, from the calendar to the family's reply. Everyone in town will try to help. That's the problem."
      ] }
    }
  },

  /* ---------------- "Same token. New home." rapid round ---------------- */
  rapid: {
    tokens: {
      title: "Same Token. New Home.", sub: "Fast answers. Opus1 says one thing; families hear another.", secs: 14,
      items: [
        { ctx: "opus", word: "Credits", prompt: "Inside Opus1, makeup tokens are displayed as…", options: ["Credits", "Discounts", "Tokens"], a: 0,
          why: "Opus1 calls them Credits. Same token, new home." },
        { ctx: "family", word: "Credits: 3", prompt: "Opus1 shows 3 Credits. D. Major asks how many makeup tokens Minnie has. You say:", options: ["“Minnie has 3 makeup tokens.”", "“Minnie has 3 credits.”", "“You have 3 credits on your account.”"], a: 0,
          why: "To families, they stay makeup tokens. “Credits” sounds like money off tuition." },
        { ctx: "opus", word: "Where?", prompt: "A parent asks about makeup tokens. Where do you look in Opus1?", options: ["Credits on the student's profile", "Invoices", "Discounts on the subscription"], a: 0,
          why: "The Credits card on the student's profile, or See all credits." },
        { ctx: "family", word: "Tuition?", prompt: "A family asks to use their makeup tokens toward next month's tuition. You…", options: ["Explain tokens are for makeup lessons and offer to book one", "Convert them to a tuition discount", "Add a Discount for each token"], a: 0,
          why: "Payam standard: makeup tokens are only for makeup lessons. Tuition changes are a separate, financial matter." },
        { ctx: "money", word: "Approved", prompt: "Leadership approved a tuition reduction for a family. What applies?", options: ["The approved financial procedure — ask Anita if unsure", "Issue them makeup tokens instead", "Tell them they have credits"], a: 0,
          why: "Money and makeup tokens never mix. Financial adjustments follow their own approved process; not every one is the same Opus1 tool." },
        { ctx: "opus", word: "Monetary Credits", prompt: "On the Opus1 dashboard, does the “Monetary Credits” tile count makeup tokens?", options: ["No — makeup tokens are Service Credits", "Yes, it's the same thing", "Only on weekends"], a: 0,
          why: "Tested in Hogwarts: the dashboard shows Service Credits and Monetary Credits separately. Makeup tokens are Service Credits." }
      ]
    }
  },

  /* ---------------- bluffs ---------------- */
  bluffs: [
    {
      q: "A family cancels with more than 48 hours' notice. You cancel it correctly. What does Opus1 do all by itself?",
      truth: "Issues the makeup token (as a Credit) automatically",
      truthRe: "credit|token|make ?up",
      learn: { title: "Opus1 issues the token for you", body: "Cancel it as a Client cancellation and the makeup token appears on the student's profile as a Credit, valid one year from the day you cancelled. Don't add another by hand.", img: "../shots/profile-credits.jpg", tag: "Tested in Hogwarts" },
      house: ["Emails the teacher a sad trombone", "Books the makeup at 6 a.m. on a Sunday", "Asks the family to complete a 12-page form"]
    },
    {
      q: "Opus1's Credits report can filter by Unused, Used, Expired, Deleted… and one more status. What is it?",
      truth: "Invalid",
      truthRe: "invalid",
      learn: { title: "The fifth status is “Invalid”", body: "Unused, Used, Expired, Deleted and Invalid. Exactly what lands a token in Invalid is still being tested, so if you see one, ask Operations rather than guessing.", img: "../shots/report-status.jpg", tag: "Seen in Hogwarts · meaning still being tested" },
      house: ["Haunted", "Pending Lou's approval", "Emotionally unavailable"]
    }
  ],

  majority: {
    q: "Which Opus1 upgrade would you miss most if it vanished tomorrow?",
    options: [
      { t: "Makeup tokens issued automatically", learn: "Cancel with notice as a Client cancellation and Opus1 creates the token, with its expiry, on the profile." },
      { t: "Cancelled lessons stay visible on the calendar", learn: "A cancelled lesson shows as “(canceled)” and greyed, and the rest of the series stays booked. That's your record." },
      { t: "Book a makeup straight from the token", learn: "Press Use on the token: Opus1 opens Book Appointment with the makeup service and student already filled in." },
      { t: "Every token in one list", learn: "See all credits shows every token with its expiry date; switch off “active only” to see the history." },
      { t: "Payroll worked out from the calendar", learn: "Opus1 calculates pay from the calendar and pay rates (help centre). Better tools, same job: you still review it." },
      { t: "One search bar on every screen", learn: "The search bar across the top of every screen: Opus City's Search Highway." }
    ]
  },

  quipPrompts: [
    "Name a ridiculous feature Opus1 should add next.",
    "The name of Lou Lombardo's spiral notebook.",
    "A Payam FM song title that would play during a booking emergency.",
    "Dorian Sharpe's business card slogan.",
    "A fake loading-screen tip for Grand Theft Opus.",
    "What the Opus1 search bar would say if it could talk.",
    "An achievement a director could unlock in Opus City.",
    "Roxy Fortissimo's reason for ignoring a red warning."
  ],
  quipHouse: [
    "Opus McOpusface's answer: “An undo button. For people.”",
    "Opus McOpusface's answer: “The Mezzo-Forte Mobile.”",
    "Opus McOpusface's answer: “Have you tried turning the piano off and on again?”"
  ],

  wager: {
    q: "Minnie's lesson on Wed, Dec 2 was cancelled with notice on Nov 27. Her makeup token is valid until…",
    options: ["Nov 27, 2027 — one year from the day it was cancelled", "Dec 2, 2027 — one year from the lesson", "Dec 31, 2026 — end of the year", "Never expires"],
    answer: 0,
    learn: "Tested in Hogwarts: valid for one year from the day the lesson was cancelled."
  },

  /* ---------------- missions ----------------
     Steps: click step {img, prompt, target, hint, tip, wrong:[...]}
       wrong: {box, fb, lvl 0-2, img?}            lvl = wanted stars added (0 harmless, 1 reversible, 2 wrong decision)
              {box, danger:{who, line}, fb}         dangerous: warning first; "Do it anyway" = 5 stars + the fixer explains
              {box, neutral:true, fb}               not scored (e.g. notification switches, policy pending)
     {call:{who, lines, options:[{t, ok, fb}]}}     an incoming call with a tempting shortcut
     {choice:{prompt, options:[{t, ok, fb}]}}       a decision, e.g. what to tell the family
     Coordinates are pixels on the screenshot. */
  missions: [
    {
      id: "streets", district: "calendar", title: "Know Your Streets", base: 300,
      brief: { who: "claire", lines: ["First day in Calendar Downtown. Learn the streets before you drive them."] },
      steps: [
        { img: "../shots/cal-day.jpg", prompt: "Whose day are you looking at? Tap the teacher's name.", target: [380, 145, 520, 168], hint: "The column header above the time slots.",
          tip: "Day view, by teacher: one column per teacher.", wrong: [{ box: [370, 66, 470, 92], fb: "That's the date. Look for the teacher's column header.", lvl: 0 }] },
        { img: "../shots/cal-day.jpg", prompt: "Find an open block where Bea could teach a makeup lesson.", target: [116, 370, 778, 475], hint: "Look for a block marked (Available).",
          tip: "(Available) blocks list the services the teacher is set up for. This one includes the makeup service.", wrong: [{ box: [116, 477, 778, 500], fb: "That's Minnie's lesson. It's already booked.", lvl: 0 }] },
        { img: "../shots/cal-day.jpg", prompt: "Now find Minnie Major's lesson.", target: [116, 477, 778, 500], hint: "Bottom of the screen: Piano Private Lessons (Intermediate).",
          wrong: [{ box: [116, 370, 778, 475], fb: "That's availability, not a lesson.", lvl: 0 }] },
        { img: "../shots/cal-day.jpg", prompt: "Switch to the week view to see Bea's whole week.", target: [662, 71, 710, 90], hint: "Top right: Month · Week · Day.",
          wrong: [{ box: [607, 71, 661, 90], fb: "That's Month. Try the one next to it.", lvl: 0 }, { box: [146, 71, 197, 90], fb: "Today jumps to today's date. You want the week view.", lvl: 0 }] }
      ],
      after: { img: "../shots/cal-day.jpg", text: "Streets learned. Lessons, availability, views: you can read the calendar now." }
    },
    {
      id: "cancel", district: "calendar", title: "The Cancellation Job", base: 400,
      brief: { who: "claire", lines: ["Friday. D. Major emails: Minnie can't make Wednesday's 4:40 with Bea. That's more than 48 hours' notice.", "Cancel that one lesson. Only that one."] },
      steps: [
        { img: "../shots/cal-lesson.jpg", prompt: "Open Minnie's Wednesday lesson.", target: [116, 353, 778, 396], hint: "Click the lesson block (Minnie Major, 4:40 PM).",
          wrong: [{ box: [116, 245, 778, 350], fb: "That's Bea's availability, not the lesson.", lvl: 0 }] },
        { img: "../shots/appt.jpg", prompt: "Start the cancellation — this lesson only.", target: [554, 353, 675, 374], hint: "The red button along the bottom.",
          wrong: [
            { box: [259, 353, 422, 374], danger: { who: "gary", line: "Change Recurring Schedule! Sort out the whole series while you're in there. Saves time." }, fb: "Change Recurring Schedule changes every future lesson in the series. To cancel one lesson, use Cancel Appointment." },
            { box: [427, 353, 549, 374], fb: "Details shows information only. Look for Cancel Appointment.", lvl: 0 },
            { box: [623, 379, 675, 400], fb: "Update saves edits to the lesson. It doesn't cancel it.", lvl: 1 },
            { box: [157, 353, 254, 374], fb: "Override Color only changes how it looks. Opus1 colours lessons itself.", lvl: 1 },
            { box: [131, 170, 166, 190], fb: "That switch applies changes to future visits. Leave it off for a one-time change.", lvl: 1 }
          ] },
        { img: "../shots/cancel-type.jpg", prompt: "Choose the cancellation type.", target: [166, 112, 634, 134], hint: "The family gave more than 48 hours' notice.",
          tip: "Notice is measured from when the family first contacted us (Payam).",
          wrong: [
            { box: [166, 135, 634, 157], img: "../shots/wrong-late.jpg", fb: "Five days' notice makes it a Client cancellation. Late cancellation is for under 48 hours.", lvl: 2 },
            { box: [166, 158, 634, 180], img: "../shots/wrong-staff.jpg", fb: "Staff cancellation is for when we can't teach. The family cancelled, so the reason would be wrong.", lvl: 2 }
          ] },
        { img: "../shots/cancel-ready.jpg", prompt: "Read the summary line, then finish the cancellation.", target: [475, 409, 638, 430], hint: "The summary should say a credit will be issued. Then the red button.",
          wrong: [
            { box: [406, 176, 441, 193], img: "../shots/wrong-nocredit.jpg", danger: { who: "roxy", line: "Ooh, a switch! Flip it. Red text is just a vibe." }, fb: "“Don't issue credit(s)” turns the summary red: No credit will be issued. Minnie would lose the makeup token she's owed." },
            { box: [166, 176, 201, 193], danger: { who: "gary", line: "Just pop it off the calendar. Tidier. Nobody'll know." }, fb: "Payam keeps cancelled lessons on the calendar, shown as cancelled: that's the record. What else this switch changes is still being tested, so it's off-limits." },
            { box: [166, 208, 201, 226], neutral: true, fb: "Notification settings: Payam's standard is still being decided. Leave them as they are." }
          ] },
        { img: "../shots/cal-after.jpg", prompt: "Back on the calendar. Prove it worked: tap the cancelled lesson.", target: [447, 233, 778, 277], hint: "Look for “(canceled)”.",
          tip: "Shown as “(canceled)” and greyed, the slot opens up, and next week's lessons stay booked (tested).", wrong: [{ box: [116, 125, 446, 410], fb: "That's Bea's availability. Find the cancelled lesson.", lvl: 0 }] },
        { img: "../shots/profile-credits.jpg", prompt: "On Minnie's profile: open her full list of tokens to check the new one landed.", target: [660, 248, 724, 260], hint: "Credits card header: See all credits.",
          wrong: [{ box: [732, 248, 782, 260], danger: { who: "dorian", line: "Add credit. Go on — one more. Families love a spare." }, fb: "Opus1 already issued the token. Adding another gives Minnie two makeup tokens for one missed lesson." },
                  { box: [627, 369, 657, 383], danger: { who: "roxy", line: "Delete it and see what happens!" }, fb: "Delete removes Minnie's makeup token. Never delete to check something." }] }
      ],
      after: { img: "../shots/credits-list.jpg", text: "One makeup token, valid until Nov 27, 2027. Opus1 calls it a Credit; to D. Major it's still a makeup token." }
    },
    {
      id: "count", district: "clients", title: "The Token Count", base: 350,
      brief: { who: "claire", lines: ["D. Major's on the phone. “How many makeup tokens does Minnie have?”", "Find out. Then answer like a human."] },
      steps: [
        { img: "../shots/profile-credits-b.jpg", prompt: "You're on Minnie's profile. Open all of her tokens.", target: [658, 242, 724, 257], hint: "Credits card header.",
          wrong: [{ box: [732, 242, 782, 257], danger: { who: "dorian", line: "Add credit while you're there. Call it customer service." }, fb: "Add credit creates a new token. You only need to look." },
                  { box: [626, 366, 660, 380], danger: { who: "roxy", line: "Delete! It's the fastest button." }, fb: "Delete removes the token. Never delete to check." }] },
        { img: "../shots/credits-active.jpg", prompt: "Include used and expired tokens too.", target: [75, 55, 111, 70], hint: "The switch: Show only active credits.",
          wrong: [{ box: [616, 146, 650, 161], fb: "Delete removes the token. Never delete to check.", lvl: 2 }, { box: [656, 146, 693, 161], fb: "Update changes the token (like its expiry). That needs a reason and approval.", lvl: 1 }] },
        { img: "../shots/credits-active.jpg", prompt: "Open the token's details.", target: [699, 146, 735, 161], hint: "One of the four small buttons.",
          wrong: [{ box: [740, 146, 766, 161], fb: "Use books a lesson with it. Not yet — just look.", lvl: 1 }] },
        { img: "../shots/credit-details.jpg", prompt: "When does it expire? Tap the date.", target: [437, 41, 556, 54], hint: "“valid until…”", tip: "One year from the day the lesson was cancelled (tested).",
          wrong: [{ box: [306, 41, 432, 54], fb: "That's when it was created. Look for valid until.", lvl: 0 }] },
        { choice: { prompt: "Opus1 shows one Credit, valid until Nov 27, 2027. What do you tell D. Major?", options: [
          { t: "“Minnie has one makeup token. It's good until November 27, 2027.”", ok: true, fb: "Same token, new home. Families hear makeup tokens." },
          { t: "“Minnie has one credit on her account.”", ok: false, fb: "“Credit on her account” sounds like money off tuition. Say makeup token." },
          { t: "“Opus1 shows one Service Credit, 1 visit, active.”", ok: false, fb: "Correct, but that's software-speak. Translate it for the family." }
        ] } }
      ],
      after: { img: "../shots/credit-details.jpg", text: "Found, checked, and explained in family language. That's the whole job." }
    },
    {
      id: "cashin", district: "exchange", title: "Cash In", base: 400,
      brief: { who: "claire", lines: ["D. Major wants to use Minnie's makeup token next Tuesday at 4:40 with Bea.", "Book it from the token itself. That's how Opus1 knows it's a makeup."] },
      steps: [
        { img: "../shots/profile-credits.jpg", prompt: "Start the booking from Minnie's makeup token.", target: [750, 369, 775, 383], hint: "One of the small buttons on the token card.",
          tip: "Use opens Book Appointment with the makeup service and Minnie already filled in (tested).",
          wrong: [{ box: [732, 248, 782, 260], danger: { who: "dorian", line: "Add a fresh credit and book with that. Keep the old one as a souvenir." }, fb: "That would create a second token. Book with the one she already has: press Use." },
                  { box: [627, 369, 657, 383], fb: "Delete removes the token she wants to use.", lvl: 2 },
                  { box: [709, 369, 745, 383], fb: "Details only shows information. You want to book.", lvl: 0 }] },
        { call: { who: "lou", lines: ["Kid. Lou Lombardo. Why fill in forms?", "Write Minnie in my notebook for Tuesday. Off the books. Faster."], options: [
          { t: "“Thanks, Lou. It's going in Opus1.”", ok: true, fb: "Bookings live in Opus1, or the token isn't redeemed and nobody else can see the lesson." },
          { t: "“Pencil her in, Lou.”", ok: false, fb: "Off-system bookings don't redeem the token, don't show on the calendar and don't pay the teacher correctly." }
        ] } },
        { img: "../shots/book.jpg", prompt: "Check the service is the makeup service. Tap it.", target: [88, 122, 540, 143], hint: "The Service field at the top.",
          tip: "Piano Private Makeup Lesson (Intermediate): the makeup version of Minnie's own lesson. Paige Turner approves.",
          wrong: [{ box: [66, 305, 100, 320], fb: "Recurring would book a weekly series. A makeup is one visit.", lvl: 2 }] },
        { img: "../shots/book.jpg", prompt: "Who's teaching? Tap the teacher.", target: [555, 150, 742, 192], hint: "Under Staff.", wrong: [{ box: [555, 252, 742, 290], fb: "That's the student. Look under Staff.", lvl: 0 }] },
        { img: "../shots/book.jpg", prompt: "Everything matches. Continue the booking.", target: [654, 342, 778, 363], hint: "The button on the right.",
          wrong: [{ box: [350, 342, 524, 363], fb: "The waitlist is for when there's no slot. This one's free.", lvl: 1 }, { box: [528, 342, 650, 363], fb: "Hold reserves the slot without booking it.", lvl: 1 }, { box: [66, 305, 100, 320], fb: "Recurring would book a weekly series. A makeup is one visit.", lvl: 2 }] },
        { img: "../shots/quote.jpg", prompt: "Check the quote: is the makeup token being used? Tap the line that proves it.", target: [170, 390, 690, 418], hint: "Look in the Quote box.",
          tip: "“Service credit(s) applied: −1 credit(s)”. The token pays for the lesson. The plan says Single Visit (Credit Only).",
          wrong: [{ box: [644, 130, 695, 150], fb: "No card needed: this visit is paid with the makeup token.", lvl: 1 }, { box: [155, 162, 190, 178], neutral: true, fb: "Notification settings: Payam's standard is still being decided. Leave them as they are." }] }
      ],
      after: { img: "../shots/quote.jpg", text: "The token pays for the visit (−1 credit). The final confirmation click on this screen hasn't been verified in Hogwarts yet, so your host will show it in Opus1." }
    },
    {
      id: "trail", district: "stats", title: "Paper Trail", base: 350,
      brief: { who: "anita", lines: ["Someone says Minnie's token was issued. Someone always says something.", "Don't trust. Verify. Stats Tower has the receipts."] },
      steps: [
        { img: "../shots/report-credits.jpg", prompt: "Reporting › Credits. Find Minnie's token in the list.", target: [66, 352, 785, 393], hint: "The table under the filters.",
          wrong: [{ box: [704, 260, 775, 282], fb: "Export downloads a file. You just need to look.", lvl: 0 }] },
        { img: "../shots/report-credits.jpg", prompt: "When does it expire? Tap the date in the Valid column.", target: [466, 355, 514, 388], hint: "The column headed Valid.",
          wrong: [{ box: [66, 355, 138, 388], fb: "That's the creation date.", lvl: 0 }] },
        { img: "../shots/dash-credits.jpg", prompt: "Dashboard. Which tile counts makeup tokens?", target: [193, 35, 353, 100], hint: "Makeup tokens are a service, not money.",
          tip: "Service Credits = makeup tokens. Monetary Credits = money. Opus1 keeps them apart, and so do we.",
          wrong: [{ box: [555, 35, 715, 100], fb: "Monetary Credits are money. Makeup tokens are Service Credits.", lvl: 2 }, { box: [25, 125, 715, 175], fb: "That's a money amount. Makeup tokens aren't money.", lvl: 2 }] },
        { img: "../shots/dash-credits.jpg", prompt: "Any tokens about to run out? Tap the tile that tells you.", target: [547, 185, 725, 250], hint: "Bottom row.",
          wrong: [{ box: [25, 185, 185, 250], fb: "That's how many were issued recently.", lvl: 0 }] }
      ],
      after: { img: "../shots/dash-credits.jpg", text: "Receipts checked. And now you know: the dashboard refreshes every few hours, so brand-new changes can take a while to appear (help centre)." }
    },
    {
      id: "heist", district: "cityhall", title: "The Big One", base: 700, heist: true,
      brief: { who: "opus", lines: ["Minnie: sick Wednesday. Family emailed Friday. Makeup wanted next Tuesday, 4:40, with Bea.", "Cancel it right. Prove the token landed. Book with it. Tell the family. In that order."] },
      steps: [
        { img: "../shots/cal-lesson.jpg", prompt: "Open Wednesday's lesson.", target: [116, 353, 778, 396], hint: "Minnie Major, 4:40.", wrong: [{ box: [116, 245, 778, 350], fb: "That's availability.", lvl: 0 }] },
        { img: "../shots/appt.jpg", prompt: "Cancel this lesson only.", target: [554, 353, 675, 374], hint: "Red button.",
          wrong: [{ box: [259, 353, 422, 374], danger: { who: "gary", line: "Recurring schedule! Fix the lot. You're welcome." }, fb: "That changes the whole series. Cancel Appointment changes one lesson." }, { box: [623, 379, 675, 400], fb: "Update doesn't cancel.", lvl: 1 }] },
        { call: { who: "gary", lines: ["Gary Helpwell here. Quick tip from an old pro.", "Skip the cancel window. Remove it from the calendar and book the makeup on top. Two minutes, tops."], options: [
          { t: "“Appreciate it, Gary. Doing it properly.”", ok: true, fb: "A proper cancellation creates the makeup token and keeps the record." },
          { t: "“Two minutes? Sold.”", ok: false, fb: "No cancellation means no makeup token and no record. Then there's nothing to book the makeup with." }
        ] } },
        { img: "../shots/cancel-type.jpg", prompt: "Cancellation type?", target: [166, 112, 634, 134], hint: "They emailed Friday for Wednesday.",
          wrong: [{ box: [166, 135, 634, 157], img: "../shots/wrong-late.jpg", fb: "Friday to Wednesday is more than 48 hours: Client cancellation.", lvl: 2 }, { box: [166, 158, 634, 180], img: "../shots/wrong-staff.jpg", fb: "We didn't cancel. The family did.", lvl: 2 }] },
        { img: "../shots/cancel-ready.jpg", prompt: "Summary says a credit will be issued. Finish.", target: [475, 409, 638, 430], hint: "Red button, bottom right.",
          wrong: [{ box: [406, 176, 441, 193], img: "../shots/wrong-nocredit.jpg", danger: { who: "roxy", line: "Flip it! What's the worst that could happen?" }, fb: "No credit will be issued: Minnie loses her makeup token." },
                  { box: [166, 176, 201, 193], danger: { who: "gary", line: "Off the calendar. Clean desk, clean mind." }, fb: "Cancelled lessons stay on the calendar as the record. What else this switch changes is still being tested." },
                  { box: [166, 208, 201, 226], neutral: true, fb: "Notification settings: Payam's standard is still being decided." }] },
        { img: "../shots/cal-after.jpg", prompt: "Verify on the calendar.", target: [447, 233, 778, 277], hint: "(canceled)", wrong: [] },
        { img: "../shots/profile-credits.jpg", prompt: "Token landed. Book the makeup straight from it.", target: [750, 369, 775, 383], hint: "Small button on the token card.",
          wrong: [{ box: [732, 248, 782, 260], danger: { who: "dorian", line: "Add one more for luck. I insist." }, fb: "That's a duplicate token: compensation twice for one missed lesson." }] },
        { img: "../shots/book.jpg", prompt: "Makeup service? Tap to confirm.", target: [88, 122, 540, 143], hint: "Service field.", wrong: [{ box: [66, 305, 100, 320], fb: "A makeup isn't recurring.", lvl: 2 }] },
        { img: "../shots/book.jpg", prompt: "Continue the booking.", target: [654, 342, 778, 363], hint: "Right-hand button.", wrong: [{ box: [528, 342, 650, 363], fb: "Hold doesn't book.", lvl: 1 }] },
        { img: "../shots/quote.jpg", prompt: "Prove the token pays for it.", target: [170, 390, 690, 418], hint: "Inside the Quote.", wrong: [{ box: [644, 130, 695, 150], fb: "No card: the token covers it.", lvl: 1 }] },
        { choice: { prompt: "Last step. Your reply to D. Major:", options: [
          { t: "“All set! Minnie's makeup is Tuesday, Dec 8 at 4:40 with Bea, using one of her makeup tokens. Feel better, Minnie!”", ok: true, fb: "Clear, warm, and in family language." },
          { t: "“We've applied a credit to your account for Tuesday.”", ok: false, fb: "“Credit to your account” sounds like money. Say makeup token." },
          { t: "“Opus1 Credit redeemed via Single Visit (Credit Only).”", ok: false, fb: "Accurate, but nobody wants to read that. Translate it." }
        ] } }
      ],
      after: { img: "../shots/cal-after.jpg", text: "Clean job. Cancelled properly, token verified, makeup booked with it, family told in plain English." }
    }
  ],

  names: ["Agent Allegro", "Captain Coda", "Doctor Dolce", "Fermata Phantom", "Legato Legend", "Maestro Mischief", "Presto Bandit", "Rubato Rogue", "Sforzando Shadow", "Staccato Sneak", "Tempo Tycoon", "The Arpeggiator", "Trill Seeker", "Vivace Viper", "Treble Maker", "Bass Clef Boss", "Key Change Kid", "The Downbeat", "Cadenza Crook", "Sharp Operator", "Natural Talent", "Chord Breaker", "Grand Staff General", "Whole Note Wizard"],
  emoji: ["🦊", "🐙", "🦉", "🐯", "🦄", "🐸", "🐼", "🦩", "🐢", "🦖", "🐝", "🦔", "🐳", "🦜", "🐌", "🦦", "🐧", "🦁", "🐨", "🦝", "🐲", "🦚", "🐞", "🦈", "🎹", "🎷", "🎺", "🎻", "🥁", "🎸", "🪇", "🎼", "🕶️", "🎩", "💎", "🚀", "🛸", "🏎️", "🚁", "🛵", "🌵", "🍕", "🌮", "🍩", "🧁", "🍉", "⚡", "🔥", "🌈", "🎲", "🧲", "🪐"]
};
