// Grand Theft Opus — campaign content, chapters 1–5 (chapters 6–7 and the finale extras are in content2.js). Teach → Try → Check → Apply.
// Every question names the teaching it depends on (needs:), and tools/lint.js checks the order.
// Fact sources: "Tested" = verified in Hogwarts · "Opus1 menu" = read from Opus1's own navigation · "Payam" = Payam standard.
// Nothing pending is scored. All people are fictional; screens are Hogwarts copies with private details blanked.
window.GTO_CONTENT = {

  cast: {
    opus: { name: "Opus McOpusface", role: "Your guide to Opus City", color: "#a78bfa", emoji: "🎩" },
    anita: { name: "Anita Break", role: "Director of Operations", color: "#ffc83a", emoji: "☕" }
  },

  // Opus1's real left menu (read from the Hogwarts navigation, Dec 3). Group names are ours; items are Opus1's own words.
  nav: [
    { id: "calendar", label: "Calendar", icon: "calendar", items: ["Day View - By Room", "Day View - By Staff", "Day View - By Service", "Week View", "Month View"] },
    { id: "clients", label: "Clients", icon: "person", items: ["All Clients", "Prospects", "Add Client…", "Proposals", "Waitlist Notification"] },
    { id: "staff", label: "Staff", icon: "people", items: ["All Staff", "Payroll", "Time Off", "Add Staff…"] },
    { id: "settings", label: "Settings", icon: "gear", items: ["Business", "Locations / Rooms", "Services", "T&C Policies"], hq: true },
    { id: "stats", label: "Stats", icon: "chart", items: ["Dashboard", "Today", "Staff", "Retention"] },
    { id: "reporting", label: "Reporting", icon: "quilt", items: ["Attendance", "Credits", "Invoices", "Subscriptions"] }
  ],

  // Natural sizes of the high-resolution captures (lossless PNG, about 2x the old 800x500 captures).
  dims: {
    "shots/hd/booked2.png": [1600, 560], "shots/hd/credits-active2.png": [1600, 560], "shots/hd/credit-details.png": [1600, 499], "shots/hd/credits-all.png": [1600, 800],
    "shots/hd/nav-calendar.png": [362, 420], "shots/hd/profile.png": [1600, 1248], "shots/hd/book-use.png": [1600, 1250], "shots/hd/book2.png": [1600, 1250], "shots/hd/quote2.png": [1600, 1250], "shots/hd/week2.png": [1600, 1250],
    "shots/hd/search.png": [1600, 624], "shots/hd/credits-all2.png": [1600, 800]
  },

  /* ---------------- running order ----------------
     Story (all in the Hogwarts test school): Cora Chord has a weekly Wednesday 3:40 piano lesson with Bea Natural.
     Earlier today a colleague cancelled Cora's Dec 16 and Dec 23 lessons for a family trip and used the Dec 16 token
     to book a makeup on Tuesday Dec 15. Now the family emails about Wednesday Dec 9; later they ask to move Dec 23 to Tuesday Dec 22. */
  script: [
    { t: "lobby" },
    { t: "chapter", n: 1, title: "Welcome to Opus1", goal: "Find your way around the screen: the menus, the calendar and the search box.", area: "calendar" },
    { t: "teach", deck: "shell" },
    { t: "missions", ids: ["map"] },
    { t: "quiz", set: "shell" },
    { t: "chapter", n: 2, title: "Read the calendar", goal: "Tell a lesson from open time, and know what each button in a lesson does before you click it.", area: "calendar" },
    { t: "teach", deck: "lesson" },
    { t: "missions", ids: ["streets"] },
    { t: "quiz", set: "calendar" },
    { t: "chapter", n: 3, title: "Makeup tokens", goal: "Explain what a makeup token is, what it isn't, and where Opus1 keeps it.", area: "clients" },
    { t: "teach", deck: "tokens" },
    { t: "quiz", set: "tokens" },
    { t: "chapter", n: 4, title: "Cancel one lesson", goal: "Cancel one lesson so the token is issued, the series stays booked, and you can prove it worked.", area: "calendar" },
    { t: "bluff", q: 0 },
    { t: "teach", deck: "cancel" },
    { t: "missions", ids: ["cancel"] },
    { t: "quip", opt: true },
    { t: "chapter", n: 5, title: "Read the token list", goal: "Work out how many makeup lessons a student really has, and which tokens can't be used.", area: "clients" },
    { t: "teach", deck: "list" },
    { t: "quiz", set: "list" },
    { t: "chapter", n: 6, title: "Book a makeup", goal: "Book the makeup from the token so Opus1 uses it, then check the calendar.", area: "calendar" },
    { t: "teach", deck: "booking" },
    { t: "missions", ids: ["cashin"] },
    { t: "quiz", set: "booking" },
    { t: "majority", opt: true },
    { t: "wager" },
    { t: "podium" },
    { t: "finale" }
  ],

  /* ---------------- teaching (host advances; numbers on the screen match the list) ---------------- */
  teach: {
    shell: { title: "The Opus1 screen", slides: [
      { img: "shots/hd/cal-day.png", title: "Menus on the left, the day across the top", tag: "Tested in Hogwarts",
        text: "Every Opus1 screen has the same frame. Six icons run down the left: Calendar, Clients, Staff, Settings, Stats and Reporting. Hover one and its pages appear. Across the top of the calendar is the day you're looking at.",
        marks: [{ x: 84, y: 112, n: 1, t: "Calendar: the top icon" }, { x: 84, y: 350, n: 2, t: "Clients, Staff, Settings, Stats, Reporting" }, { x: 183, y: 124, n: 3, t: "Previous and next day" }, { x: 344, y: 124, n: 4, t: "Today: jumps back to today" }, { x: 960, y: 151, n: 5, t: "The date you're viewing" }, { x: 1355, y: 122, n: 6, t: "Month, Week, Day" }] },
      { img: "shots/hd/nav-calendar.png", title: "Hover Calendar: the calendar pages", tag: "Tested in Hogwarts",
        text: "Day View - By Staff gives one column per teacher: where directors spend most of their time. By Room groups by room, By Service by lesson type. Week View and Month View show more days.",
        marks: [{ x: 98, y: 131, n: 1, t: "The Calendar icon" }, { x: 335, y: 172, n: 2, t: "Day View - By Staff" }, { x: 335, y: 284, n: 3, t: "Week View" }] },
      { img: "shots/hd/search.png", title: "Search is on every screen", tag: "Tested in Hogwarts",
        text: "Type a student's name in the search box at the top. Matching clients drop down; click one to open their profile.",
        marks: [{ x: 1250, y: 42, n: 1, t: "Search box" }, { x: 1250, y: 165, n: 2, t: "Matching client: click to open the profile" }] }
    ] },
    lesson: { title: "Lessons and the lesson window", slides: [
      { img: "shots/hd/cal-day.png", title: "Open time vs a booked lesson", tag: "Tested in Hogwarts",
        text: "A pale block that starts with (Available) is time the teacher can teach, listing the services they're set up for. A coloured block with a student's name is a booked lesson.",
        marks: [{ x: 700, y: 790, n: 1, t: "(Available) Bea Natural: open time" }, { x: 700, y: 890, n: 2, t: "Booked: Piano Private Lessons (Intermediate), Cora Chord, with Bea Natural" }] },
      { img: "shots/hd/appt.png", title: "Click a lesson: read it, then pick the right button", tag: "Tested in Hogwarts",
        text: "The top shows where, when and with whom; the student is near the bottom. Along the bottom, only one button cancels a single lesson, and one changes the whole series.",
        marks: [{ x: 1250, y: 243, n: 1, t: "Staff: the teacher" }, { x: 492, y: 607, n: 2, t: "Client: the student" }, { x: 604, y: 636, n: 3, t: "Attended / No Show: ticked after the lesson, never to cancel" }, { x: 680, y: 772, n: 4, t: "Change Recurring Schedule: every future lesson" }, { x: 1172, y: 772, n: 5, t: "Cancel Appointment: this one lesson" }, { x: 1374, y: 780, n: 6, t: "Update: saves edits" }] }
    ] },
    tokens: { title: "Makeup tokens, and the policy behind them", slides: [
      { title: "The deal behind makeup tokens", tag: "Payam standard", points: [
        ["🗓️", "Tuition holds the student's weekly lesson time. When a family cancels, tuition stays the same."],
        ["🎟️", "At least 48 hours' notice earns one makeup token: one makeup lesson, valid for one year. Never money, never off tuition."],
        ["☕", "Tuition changes, refunds and balances go to Operations (Anita Break). Directors don't turn tokens into money or change tuition."]] },
      { img: "shots/hd/profile.png", title: "Same token. New home.", tag: "Tested in Hogwarts",
        text: "Opus1 lists makeup tokens under Credits on the student's profile. With families, always say makeup tokens: “credit” sounds like money off the bill.",
        marks: [{ x: 1020, y: 883, n: 1, t: "Credits: this student's makeup tokens" }, { x: 1300, y: 950, n: 2, t: "One token: the makeup service it's for" }, { x: 1385, y: 883, n: 3, t: "See all credits: the full list" }] }
    ] },
    cancel: { title: "The cancel window", slides: [
      { img: "shots/hd/cancel-ready.png", title: "Cancel Appointment opens this window", tag: "Tested in Hogwarts",
        text: "Opus1 pre-selects a cancellation type. Check it matches what happened: here the family cancelled with notice, so Client cancellation is right.",
        marks: [{ x: 800, y: 185, n: 1, t: "Cancellation type: check it" }, { x: 800, y: 739, n: 2, t: "The summary: A credit will be issued to Cora Chord" }, { x: 1112, y: 838, n: 3, t: "Continue with cancellation" }] },
      { img: "shots/hd/cancel-type.png", title: "The three types", tag: "Tested in Hogwarts",
        text: "Client cancellation: the family, with notice. Client late cancellation: the family, under 48 hours. Staff cancellation: when we can't teach. In this setup, the two other types issue no token.",
        marks: [{ x: 800, y: 245, n: 1, t: "Client cancellation" }, { x: 800, y: 292, n: 2, t: "Client late cancellation" }, { x: 800, y: 339, n: 3, t: "Staff cancellation" }] },
      { img: "shots/hd/wrong-nocredit.png", title: "If the summary turns red, stop", tag: "Tested in Hogwarts",
        text: "Don't issue credit(s) switched on turns the summary red: No credit will be issued. The family would lose a token they're owed.",
        marks: [{ x: 848, y: 369, n: 1, t: "Don't issue credit(s): on" }, { x: 600, y: 732, n: 2, t: "No credit will be issued" }] }
    ] },
    list: { title: "Reading the token list", slides: [
      { img: "shots/hd/credits-all.png", title: "See all credits, with history switched on", tag: "Tested in Hogwarts",
        text: "Switch off Show only active credits to see used tokens too. Each row is one token. Read three things: the From line, the visits on the right, and whether it says (used). One cancelled lesson should give exactly one token.",
        marks: [{ x: 185, y: 194, n: 1, t: "Show only active credits: off shows history" }, { x: 568, y: 346, n: 2, t: "From: the lesson whose cancellation created it" }, { x: 1497, y: 258, n: 3, t: "1 visit: one makeup lesson left" }, { x: 600, y: 448, n: 4, t: "(used): already spent on a makeup" }, { x: 1493, y: 448, n: 5, t: "0 visit: nothing left" }] },
      { img: "shots/hd/credits-all.png", title: "Dates on every token", tag: "Tested in Hogwarts",
        text: "created at is when Opus1 issued it; valid until is when it expires: one year after the day it was created, not the lesson date. Used tokens have no buttons.",
        marks: [{ x: 580, y: 286, n: 1, t: "created at" }, { x: 828, y: 286, n: 2, t: "valid until" }, { x: 1382, y: 377, n: 3, t: "Delete, Update, Details, Use (active tokens only)" }] }
    ] },
    booking: { title: "Booking a makeup with a token", slides: [
      { img: "shots/hd/credits-all.png", title: "Start from the token", tag: "Tested in Hogwarts",
        text: "Press Use on the token you're spending, here on the full list (the profile card has the same button). That's how Opus1 knows the lesson is a makeup paid by that token.",
        marks: [{ x: 1506, y: 377, n: 1, t: "Use, on the Dec 23 token" }] },
      { img: "shots/hd/book2.png", title: "Book Appointment opens with the makeup service", tag: "Tested in Hogwarts",
        text: "The makeup service and the student are filled in from the token. You choose the teacher, location, date and time. Leave Recurring off: a makeup is one visit.",
        marks: [{ x: 606, y: 266, n: 1, t: "Service: Piano Private Makeup Lesson (Intermediate)" }, { x: 1296, y: 344, n: 2, t: "Staff" }, { x: 1296, y: 540, n: 3, t: "Client" }, { x: 166, y: 628, n: 4, t: "Recurring: off" }, { x: 1432, y: 706, n: 5, t: "Book Appointment" }] },
      { img: "shots/hd/quote2.png", title: "The quote proves the token pays", tag: "Tested in Hogwarts",
        text: "Plan: Single Visit (Credit Only). Service credit(s) applied: −1 credit(s). Enroll and Pay Now then completes the booking; there's nothing to pay.",
        marks: [{ x: 876, y: 179, n: 1, t: "Single Visit (Credit Only)" }, { x: 850, y: 812, n: 2, t: "−1 credit(s): the token covers it" }, { x: 1235, y: 982, n: 3, t: "Enroll and Pay Now" }] }
    ] }
  },

  /* ---------------- checks and scenarios (30 s checks, 60 s scenarios; host can add time) ----------------
     Each item tests something shown on an earlier slide or mission screen (see needs:). Wrong options are mistakes people really make. */
  quiz: {
    shell: { title: "Check: finding your way", needs: ["shell"], items: [
      { kind: "check", prompt: "A parent rings about their child's lesson time. What's the quickest way to open the student's profile?", options: ["Type the student's name in the search box at the top", "Hover Calendar › Month View and look for the name", "Hover Clients › Add Client…", "Hover Reporting › Attendance"], a: 0,
        why: "Search is on every screen and drops matching clients straight away. Add Client… would start a new record." },
      { kind: "check", prompt: "You want to see one day with a column for each teacher. Which page?", options: ["Calendar › Day View - By Staff", "Calendar › Week View", "Calendar › Day View - By Room", "Staff › All Staff"], a: 0,
        why: "Day View - By Staff gives one column per teacher. By Room groups by room; Week View shows seven days." }
    ] },
    calendar: { title: "Check: the calendar", needs: ["lesson"], items: [
      { kind: "check", prompt: "A pale block reads “(Available) Bea Natural” with two services listed under it. What is it?", options: ["Time Bea can teach, and the services she's set up for", "Two lessons already booked with Bea", "A trial lesson waiting for a student", "Time Bea has asked to keep free"], a: 0,
        why: "(Available) blocks are open time. A booked lesson shows the student's name." },
      { kind: "check", prompt: "In the lesson window, which button changes every future lesson in the series?", options: ["Change Recurring Schedule", "Update", "Attended / No Show", "Cancel Appointment"], a: 0,
        why: "Change Recurring Schedule works on the whole series. Cancel Appointment is for one lesson, Update saves edits, and Attended / No Show is ticked after a lesson." },
      { kind: "scenario", prompt: "The Chord family emails on Thursday: Cora can't come next Wednesday, but every other week is fine. In that lesson's window, you…", options: ["Use Cancel Appointment on that Wednesday's lesson", "Use Change Recurring Schedule to remove that Wednesday", "Tick No Show next to Cora's name so Bea knows", "Write “not coming” in the Note and press Update"], a: 0,
        why: "Cancel Appointment cancels just that lesson, issues the token and keeps the series. No Show is for a student who didn't turn up, and a note cancels nothing." }
    ] },
    tokens: { title: "Check: makeup tokens", needs: ["tokens"], items: [
      { kind: "check", prompt: "A family cancels with three days' notice. What do they get?", options: ["One makeup token, for one makeup lesson", "One makeup token, but only if Bea can't fill the slot", "Nothing: tuition already covers that week", "Next month's tuition reduced by one lesson"], a: 0,
        why: "Notice of 48 hours or more earns one makeup token, whatever happens to the slot. Tuition stays the same." },
      { kind: "check", prompt: "Where do you find a student's makeup tokens in Opus1?", options: ["Credits, on the student's profile", "The subscription's Discounts", "A negative line on the next invoice", "Settings › Promotions"], a: 0,
        why: "Same token, new home: Opus1 calls them Credits and keeps them on the profile." },
      { kind: "scenario", prompt: "Cora's parent: “We're away for two weeks next month. Can her makeup tokens go towards that month's tuition instead?”", options: [
          "Explain that tokens are for makeup lessons and tuition keeps Cora's weekly spot; offer to book her makeups when they're back",
          "“Since you told us early, I'll take two lessons off next month.”",
          "“Tokens only cover lessons, so I'm afraid those two weeks are simply lost.”",
          "“Let me ask Operations if her tokens can come off that month.”"], a: 0,
        why: "Tokens are only ever makeup lessons, so there's nothing to ask Operations about. And with notice the weeks aren't lost: each cancelled lesson earns a token. Directors don't change tuition themselves.",
        reply: "“Enjoy the trip! Cora's makeup tokens are for makeup lessons, and her tuition keeps her Wednesday spot while you're away. Tell me which days suit afterwards and I'll book her makeups.”" },
      { kind: "scenario", prompt: "Opus1 shows two Credits for Cora. Her parent asks: “Do we have any credit on our account?” You reply:", options: [
          "“Cora has two makeup tokens: two makeup lessons. Your tuition account is separate; happy to check it too.”",
          "“Yes, you have two credits on your account.”",
          "“Yes, two credits. You can use them on lessons or fees.”",
          "“Opus1 shows two Service Credits: that's two makeup lessons.”"], a: 0,
        why: "“Credit on your account” means money to a family. Name the makeup tokens and keep tuition separate. The “Service Credits” answer is accurate, but families won't recognise the software words.",
        reply: "“Cora has two makeup tokens, so two makeup lessons. Would you like me to book one?”" }
    ] },
    list: { title: "Check: reading the token list", needs: ["list"], items: [
      { kind: "scenario", img: "shots/hd/credits-all.png", prompt: "This is Cora's full list after today. How many makeup lessons can she still book?", options: ["2", "3", "1", "0"], a: 0,
        why: "Three rows, but the Dec 16 one says (used) and 0 visit. The Dec 9 and Dec 23 tokens have 1 visit each." },
      { kind: "scenario", img: "shots/hd/credits-all.png", prompt: "You cancelled Cora's Wednesday Dec 9 lesson. Which row did that cancellation create?", options: ["The one whose From line ends Dec 9, 2026", "The top row, because new tokens go first", "The (used) row, because it was just used", "The one valid until the latest date"], a: 0,
        why: "The From line names the lesson each token came from. Order and dates don't tell you; all three were created today." },
      { kind: "scenario", img: "shots/hd/credits-all.png", prompt: "Which token can't be used for a makeup, and why?", options: ["Dec 16: it's already been used (0 visit)", "Dec 23: that lesson hasn't happened yet", "None: all three are valid until Dec 3, 2027", "Dec 9: it was only created today"], a: 0,
        why: "A future lesson's token is valid from the moment the lesson is cancelled, and the valid-until date doesn't tell you whether a token is spent. Only the (used) row, with 0 visit, can't be used." },
      { kind: "scenario", img: "shots/hd/credits-all.png", prompt: "How do you confirm today's cancellation didn't create a duplicate?", options: ["Exactly one row says From … Dec 9, 2026", "Press Add credit and see whether Opus1 objects", "Check that the newest token is at the top", "Count the rows: there should be one per week"], a: 0,
        why: "One cancelled lesson, one token. Add credit would create a new one: never use it to check." }
    ] },
    booking: { title: "Check: after the booking", needs: ["booking"], items: [
      { kind: "check", img: "shots/hd/credits-active2.png", prompt: "After the booking, Cora's list with Show only active credits on looks like this. How many makeup lessons does she have left?", options: ["1", "2", "3", "0"], a: 0,
        why: "Active only hides used tokens. Dec 16 and Dec 23 are used; the Dec 9 token is the one left." }
    ] }
  },

  bluffs: [
    { q: "Prediction time. A family cancels with more than 48 hours' notice and you cancel the lesson correctly. What does Opus1 then do all by itself?", truth: "Issues the makeup token (as a Credit) automatically", truthRe: "credit|token|make ?up",
      learn: { title: "Opus1 issues the token for you", body: "Cancel it as a Client cancellation and the token appears on the student's profile, valid one year from the day you cancelled. Next: how to cancel correctly.", img: "shots/hd/profile.png", tag: "Tested in Hogwarts" },
      house: ["Emails the teacher a sad trombone", "Books the makeup at 6 a.m. on a Sunday", "Asks the family to fill in a 12-page form"] }
  ],

  majority: { q: "Which Opus1 habit will save you the most time?", options: [
    { t: "Letting Opus1 issue tokens when you cancel", learn: "Cancel as a Client cancellation and the token appears, with its expiry, on the profile." },
    { t: "Cancelled lessons staying on the calendar", learn: "A cancelled lesson shows as (canceled) and the series stays booked: a clear record." },
    { t: "Booking makeups straight from the token", learn: "Press Use and Book Appointment opens with the makeup service and student filled in." },
    { t: "Reading the full token list", learn: "See all credits with history on shows every token, where it came from and whether it's used." },
    { t: "Searching from any screen", learn: "The search box is on every screen and drops matching clients straight away." } ] },

  quipPrompts: [
    "Name a ridiculous feature Opus1 should add next.",
    "A Payam FM song title for a booking emergency.",
    "A fake loading-screen tip for Grand Theft Opus.",
    "What the Opus1 search box would say if it could talk.",
    "An achievement a director could unlock in Opus City.",
    "The worst possible name for a metronome company.",
    "A completely fictional reason a piano cancelled its own lesson.",
    "Give our parent portal an unnecessarily dramatic name."
  ],
  quipHouse: ["Opus McOpusface: “An undo button. For people.”", "Opus McOpusface: “The Mezzo-Forte Mobile.”", "Opus McOpusface: “Have you tried turning the piano off and on again?”"],

  // The ending: after the podium. Every takeaway repeats something taught and tested earlier in the game.
  finale: { title: "Opus City is yours",
    line: "Not bad, crew. The calendar's clean, the tokens add up, and nobody pressed Add credit. Probably.",
    takeaways: [
      ["🔍", "Search finds any student from any screen. Day View - By Staff gives one column per teacher."],
      ["✂️", "Cancel Appointment cancels one lesson. Choose Client cancellation and check the summary says a credit will be issued."],
      ["🎟️", "On the token list, read the From line, the visits and (used). One cancelled lesson, one token."],
      ["📅", "Book a makeup with Use on the token. The quote shows −1 credit(s): the token pays."],
      ["🗣️", "With families, say makeup lessons, not credit. A token is valid one year from the day it's created."]] },

  wager: { q: "Cora's Wednesday Dec 9 lesson was cancelled today, Dec 3. Her new makeup token is valid until…", options: ["Dec 3, 2027: one year from the day it was created", "Dec 9, 2027: one year from the lesson", "Dec 31, 2026: the end of the year", "It never expires"], answer: 0,
    learn: "Tested in Hogwarts: valid until Dec 3, 2027, one year from the day the token was created." },

  /* ---------------- missions ----------------
     Each click step's image is the real screen; after a correct click the next step shows the real result of that click.
     Coordinates are natural pixels of the high-resolution captures, measured from the page itself.
     wrong: {box, fb, lvl 0-2, img?} · {box, danger:{line}, fb, img?} (warning first) · {box, neutral:true, fb} (not scored). */
  missions: [
    { id: "map", area: "calendar", title: "Find your way", base: 200, guided: true,
      brief: "Practice run: get to Bea Natural's calendar for Wednesday.",
      steps: [
        { img: "shots/hd/cal-day.png", prompt: "Hover the Calendar icon to see its pages. (Click it here.)", target: [25, 108, 75, 155], hint: "Top icon in the dark strip on the left.",
          wrong: [{ box: [25, 196, 75, 240], fb: "That's Clients. The Calendar icon is the one above it.", lvl: 0 }, { box: [1064, 20, 1440, 64], fb: "Search finds people. You're looking for the calendar pages.", lvl: 0 }] },
        { img: "shots/hd/nav-calendar.png", prompt: "Choose the view with one column per teacher.", target: [100, 150, 362, 195], hint: "Day View - By…",
          wrong: [{ box: [100, 95, 362, 138], fb: "By Room groups by room. You want a column per teacher.", lvl: 0 }, { box: [100, 205, 362, 250], fb: "By Service groups by lesson type.", lvl: 0 }, { box: [100, 262, 362, 305], fb: "Week View shows seven days. You want one day, by teacher.", lvl: 0 }] },
        { img: "shots/hd/cal-day.png", spot: true, prompt: "Spot it: which day are you looking at? Tap the date.", target: [742, 136, 940, 170], hint: "Top middle.", tip: "Wednesday Dec 09: one day, one column for Bea Natural.",
          wrong: [{ box: [293, 142, 395, 180], fb: "Today is a button that jumps to today. The date you're viewing is in the middle.", lvl: 0 }] }
      ] },
    { id: "streets", area: "calendar", title: "Open the right lesson", base: 250, guided: true,
      brief: "Practice run: open Cora Chord's Wednesday lesson and read it.",
      steps: [
        { img: "shots/hd/cal-day.png", prompt: "Open Cora Chord's lesson.", target: [233, 847, 1555, 935], hint: "The coloured block with Cora's name.",
          wrong: [{ box: [233, 738, 1555, 845], fb: "That's Bea's open time, not a lesson. Look for a student's name.", lvl: 0 }, { box: [233, 937, 1555, 1000], fb: "More open time. The lesson has Cora's name on it.", lvl: 0 }] },
        { img: "shots/hd/appt.png", spot: true, prompt: "Spot it: who's teaching this lesson? Tap the teacher.", target: [996, 198, 1337, 290], hint: "Top right, under Staff.", tip: "Bea Natural teaches Cora's Wednesday lesson.",
          wrong: [{ box: [263, 583, 700, 667], fb: "That's the student. The teacher is under Staff, top right.", lvl: 0 }] },
        { img: "shots/hd/appt.png", spot: true, prompt: "Spot it: which button would cancel only this lesson? Tap it (nothing will happen).", target: [1107, 707, 1350, 749], hint: "Along the bottom.",
          tip: "Cancel Appointment cancels this lesson only. You'll use it for real in chapter 4.",
          wrong: [{ box: [517, 707, 844, 749], fb: "Change Recurring Schedule would change every future lesson in the series.", lvl: 1 }, { box: [1246, 759, 1350, 801], fb: "Update saves edits; it doesn't cancel.", lvl: 0 }, { box: [314, 707, 507, 749], fb: "Override Color only changes how the lesson looks.", lvl: 0 }, { box: [854, 707, 1097, 749], fb: "Appointment Details shows information only.", lvl: 0 }] }
      ] },
    { id: "cancel", area: "calendar", title: "The Cancellation Job", base: 450,
      brief: "Thursday Dec 3. Cora's parent emails: she can't make Wednesday Dec 9 at 3:40 with Bea. That's more than 48 hours' notice. (Earlier today a colleague handled Dec 16 and Dec 23.)",
      steps: [
        { img: "shots/hd/cal-day.png", prompt: "Open Cora's Wednesday Dec 9 lesson.", target: [233, 847, 1555, 935], hint: "Cora Chord, 3:40 PM.", wrong: [{ box: [233, 738, 1555, 845], fb: "That's open time, not the lesson.", lvl: 0 }] },
        { img: "shots/hd/appt.png", prompt: "Start the cancellation: this lesson only.", target: [1107, 707, 1350, 749], hint: "Along the bottom of the window.",
          wrong: [
            { box: [517, 707, 844, 749], danger: { line: "Change Recurring Schedule? What could possibly go wrong?" }, fb: "Change Recurring Schedule changes every future lesson in the series. For one lesson, use Cancel Appointment." },
            { box: [854, 707, 1097, 749], fb: "Appointment Details shows information only.", lvl: 0 },
            { box: [1246, 759, 1350, 801], fb: "Update saves edits to the lesson. It doesn't cancel it.", lvl: 1 },
            { box: [314, 707, 507, 749], fb: "Override Color only changes how the lesson looks.", lvl: 1 },
            { box: [338, 626, 582, 646], fb: "Attended and No Show are for after the lesson. This one is being cancelled in advance.", lvl: 1 },
            { box: [263, 352, 333, 384], fb: "That switch applies changes to future visits. Leave it off for a one-time change.", lvl: 1 }] },
        { img: "shots/hd/cancel-ready.png", prompt: "Opus1 pre-selected a type. Open the list to check the options.", target: [331, 161, 1269, 208], hint: "Cancellation type, at the top.",
          wrong: [{ box: [950, 817, 1275, 859], fb: "Check the type before you continue: it decides whether a token is issued.", lvl: 1 }] },
        { img: "shots/hd/cancel-type.png", prompt: "Choose the right type.", target: [331, 222, 1269, 268], hint: "The family gave more than 48 hours' notice.",
          wrong: [
            { box: [331, 269, 1269, 316], img: "shots/hd/wrong-late.png", fb: "Six days' notice makes it a Client cancellation. Late cancellation is for under 48 hours, and here the summary says no token would be issued.", lvl: 2 },
            { box: [331, 316, 1269, 362], img: "shots/hd/wrong-staff.png", fb: "Staff cancellation is for when we can't teach. The family cancelled, so the record would be wrong, and no token would be issued.", lvl: 2 }] },
        { img: "shots/hd/cancel-ready.png", prompt: "Read the summary line, then finish the cancellation.", target: [950, 817, 1275, 859], hint: "The summary should say a credit will be issued. Then the red button.",
          wrong: [
            { box: [813, 353, 883, 385], img: "shots/hd/wrong-nocredit.png", danger: { line: "A switch that says “Don't”. Flip it. What could possibly go wrong?" }, fb: "Don't issue credit(s) turns the summary red: No credit will be issued. Cora would lose the token she's owed." },
            { box: [331, 353, 401, 385], danger: { line: "Remove from calendar. Tidier, surely?" }, fb: "Payam keeps cancelled lessons on the calendar, shown as (canceled): that's the record. Leave it off." },
            { box: [331, 419, 401, 451], neutral: true, fb: "Notification settings: Payam's standard is still being decided. Leave them as they are." }] },
        { img: "shots/hd/cal-after.png", spot: true, prompt: "Back on the calendar. Spot it: tap the lesson you just cancelled.", target: [895, 847, 1555, 935], hint: "Look for “(canceled)”.", tip: "Greyed and marked (canceled). Bea's open time is back, and the rest of Cora's weekly series stays booked.",
          wrong: [{ box: [233, 738, 890, 1000], fb: "That's Bea's open time.", lvl: 0 }] },
        { img: "shots/hd/cal-after.png", prompt: "Now prove it worked. Find Cora's profile.", target: [1064, 20, 1440, 64], hint: "The quickest way to a student, from any screen.",
          wrong: [{ box: [895, 847, 1555, 935], fb: "The lesson window won't show her tokens. Go to her profile.", lvl: 0 }] },
        { img: "shots/hd/search.png", prompt: "You typed “Cora”. Open her profile.", target: [1064, 124, 1438, 206], hint: "Under Clients." },
        { img: "shots/hd/profile.png", prompt: "Open her full list of tokens.", target: [1322, 866, 1447, 900], hint: "Credits card header.",
          wrong: [{ box: [1459, 866, 1569, 900], danger: { line: "Add credit. One more never hurt anyone. Probably." }, fb: "Opus1 already issued the token. Add credit makes another: two tokens for one missed lesson." },
                  { box: [1252, 1084, 1320, 1115], fb: "Delete removes a token. Never delete to check something.", lvl: 2 }] },
        { img: "shots/hd/credits-all.png", spot: true, prompt: "Spot it: which token came from today's cancellation? Tap its From line.", target: [256, 670, 880, 712], hint: "From: … Dec 9, 2026.", tip: "Exactly one token says From … Dec 9, 2026: issued, and no duplicate.",
          wrong: [{ box: [256, 323, 885, 365], fb: "That one came from Dec 23 (this morning). Look for Dec 9.", lvl: 0 }, { box: [256, 512, 885, 554], fb: "That's the Dec 16 token, already used for a makeup.", lvl: 0 }] }
      ] },
    { id: "cashin", area: "calendar", title: "Cash In", base: 450,
      brief: "Cora's parent asks to move the cancelled Dec 23 lesson to Tuesday Dec 22 at 4:40 with Bea. Book it from the Dec 23 token.",
      steps: [
        { img: "shots/hd/credits-all.png", prompt: "You're on Cora's full token list. Start the booking from the Dec 23 token.", target: [1482, 361, 1531, 393], hint: "The Dec 23 token is the top row. One of its four buttons.",
          wrong: [{ box: [1482, 708, 1531, 739], neutral: true, fb: "That's the Dec 9 token. It would work too (any active token pays for a makeup), but the family asked about Dec 23." },
                  { box: [1399, 361, 1469, 393], fb: "Details only shows the token. Use starts the booking.", lvl: 0 }, { box: [1313, 361, 1386, 393], fb: "Update changes the token itself, like its expiry.", lvl: 1 },
                  { box: [1233, 361, 1301, 393], fb: "Delete removes the token the family wants to use.", lvl: 2 }] },
        { img: "shots/hd/book-use.png", spot: true, prompt: "Book Appointment opened from the token. Spot it: is this the makeup service? Tap the service.", target: [131, 243, 1081, 288], hint: "Service, top left.",
          tip: "Piano Private Makeup Lesson (Intermediate), filled in from the token. Next, the teacher, place and time.",
          wrong: [{ box: [131, 641, 201, 674], fb: "Recurring would book a weekly series. A makeup is one visit, so leave it off.", lvl: 1 }] },
        { img: "shots/hd/book-use.png", prompt: "Choose the teacher. (We'll fill in Bea, Hogwarts, Tue Dec 22 and 4:40 PM for you.)", target: [1106, 243, 1568, 287], hint: "The Staff field, top right.",
          wrong: [{ box: [1308, 714, 1556, 757], fb: "Teacher, location, date and time come first: Opus1 needs them before it can book.", lvl: 0 }] },
        { img: "shots/hd/book2.png", prompt: "Everything's set. Continue the booking.", target: [1308, 684, 1556, 727], hint: "The button on the right.",
          wrong: [{ box: [699, 684, 1057, 727], fb: "The waitlist is for when there's no free slot.", lvl: 1 }, { box: [1057, 684, 1308, 727], fb: "Hold reserves the slot without booking it.", lvl: 1 }, { box: [131, 611, 201, 644], fb: "Recurring would book a weekly series. A makeup is one visit.", lvl: 2 }] },
        { img: "shots/hd/quote2.png", spot: true, prompt: "Spot it: which line proves the token pays for this lesson?", target: [367, 787, 1333, 837], hint: "Inside the Quote box.",
          tip: "Service credit(s) applied: −1 credit(s). The token covers it.",
          wrong: [{ box: [1288, 258, 1390, 300], fb: "No card needed: the token pays for this visit.", lvl: 1 }, { box: [367, 707, 1333, 757], fb: "That's the visit being booked. The next line shows what pays for it.", lvl: 0 }] },
        { img: "shots/hd/quote2.png", prompt: "Complete the booking.", target: [1102, 961, 1368, 1004], hint: "Bottom right.",
          wrong: [{ box: [552, 961, 789, 1004], fb: "Send as Proposal sends the family an offer instead of booking it.", lvl: 1 }, { box: [309, 961, 430, 1004], fb: "Back returns to the booking form.", lvl: 0 },
                  { box: [809, 961, 1082, 1004], neutral: true, fb: "Enroll and Pay Later wasn't tested for makeups. Enroll and Pay Now is the tested way: there's nothing to pay." },
                  { box: [309, 326, 380, 359], neutral: true, fb: "Notification settings: Payam's standard is still being decided." }] },
        { img: "shots/hd/booked2.png", spot: true, prompt: "Spot it: tap the line that confirms the booking.", target: [560, 105, 1140, 160], hint: "The heading.", tip: "Appointment has been booked. The invoice is closed: nothing was charged." },
        { img: "shots/hd/week2.png", spot: true, prompt: "Week View. Spot it: tap Cora's makeup.", target: [613, 956, 791, 1046], hint: "Tuesday 12/22.", tip: "Piano Private Makeup Lesson on Tuesday. Wednesday's lesson stays (canceled).",
          wrong: [{ box: [893, 847, 982, 937], fb: "That's Wednesday's cancelled lesson. The makeup is on Tuesday.", lvl: 0 }, { box: [804, 956, 982, 1046], fb: "That's Minnie Major's regular Wednesday lesson.", lvl: 0 }] },
        { img: "shots/hd/credits-all2.png", spot: true, prompt: "Back on the token list. Spot it: which token did you just use?", target: [256, 323, 885, 365], hint: "Its From line names Dec 23.", tip: "The Dec 23 token now says (used) and 0 visit. Cora has one makeup lesson left: the Dec 9 token.",
          wrong: [{ box: [256, 481, 885, 523], fb: "That's the Dec 16 token, used earlier for the Dec 15 makeup.", lvl: 0 }, { box: [256, 639, 880, 681], fb: "The Dec 9 token is still active (1 visit).", lvl: 0 }] }
      ] }
  ],

  // Still needed (next Hogwarts session). Shown to the host in the testing panel.
  missing: [
    "An expired token: Opus1 won't accept a past expiry date, so it needs a token that runs out before the meeting, recaptured afterwards",
    "Other chapters (reporting, dashboard) still use the old 800×500 captures; they aren't in the opening chapters"
  ],

  names: ["Agent Allegro", "Captain Coda", "Doctor Dolce", "Fermata Phantom", "Legato Legend", "Maestro Mischief", "Presto Bandit", "Rubato Rogue", "Sforzando Shadow", "Staccato Sneak", "Tempo Tycoon", "The Arpeggiator", "Trill Seeker", "Vivace Viper", "Treble Maker", "Bass Clef Boss", "Key Change Kid", "The Downbeat", "Cadenza Crook", "Sharp Operator", "Natural Talent", "Chord Breaker", "Grand Staff General", "Whole Note Wizard"],
  emoji: ["🦊", "🐙", "🦉", "🐯", "🦄", "🐸", "🐼", "🦩", "🐢", "🦖", "🐝", "🦔", "🐳", "🦜", "🐌", "🦦", "🐧", "🦁", "🐨", "🦝", "🐲", "🦚", "🐞", "🦈", "🎹", "🎷", "🎺", "🎻", "🥁", "🎸", "🪇", "🎼", "🕶️", "🎩", "💎", "🚀", "🛸", "🏎️", "🚁", "🛵", "🌵", "🍕", "🌮", "🍩", "🧁", "🍉", "⚡", "🔥", "🌈", "🎲", "🧲", "🪐"]
};
