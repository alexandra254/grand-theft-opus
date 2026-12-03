// Grand Theft Opus — campaign content (Edition 3). Teach → Try → Check → Apply.
// Every question names the teaching it depends on (needs:), and tools/lint.js checks the order.
// Fact sources: "Tested" = verified in Hogwarts · "Opus1 menu" = read from Opus1's own navigation · "Payam" = Payam standard.
// Nothing pending is scored. All people are fictional; screens are Hogwarts copies with private details blanked.
window.GTO_CONTENT = {
  edition: "Edition 3 · Learn the city, then run it",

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

  /* ---------------- running order ---------------- */
  script: [
    { t: "lobby" },
    { t: "chapter", n: 1, title: "Welcome to Opus1", goal: "Know your way around the screen before you touch anything.", area: "calendar" },
    { t: "teach", deck: "shell" },
    { t: "quiz", set: "shell" },
    { t: "chapter", n: 2, title: "Read the calendar", goal: "Tell lessons from availability, and know what every button in a lesson does.", area: "calendar" },
    { t: "teach", deck: "lesson" },
    { t: "missions", ids: ["streets"] },
    { t: "quiz", set: "calendar" },
    { t: "chapter", n: 3, title: "Makeup tokens", goal: "What a makeup token is, what it isn't, and what to call it.", area: "clients" },
    { t: "teach", deck: "tokens" },
    { t: "quiz", set: "tokens" },
    { t: "chapter", n: 4, title: "Cancel one lesson", goal: "Cancel it correctly so the makeup token is issued and the series stays intact.", area: "calendar" },
    { t: "bluff", q: 0 },
    { t: "teach", deck: "cancel" },
    { t: "missions", ids: ["cancel"] },
    { t: "quip", opt: true },
    { t: "chapter", n: 5, title: "Find and explain tokens", goal: "Read a student's tokens and explain them in family language.", area: "clients" },
    { t: "teach", deck: "profile" },
    { t: "missions", ids: ["count"] },
    { t: "chapter", n: 6, title: "Book a makeup", goal: "Book the makeup from the token itself, so Opus1 uses it.", area: "calendar" },
    { t: "teach", deck: "booking" },
    { t: "missions", ids: ["cashin"] },
    { t: "quiz", set: "booking" },
    { t: "majority", opt: true },
    { t: "wager" },
    { t: "podium" }
  ],

  /* ---------------- teaching decks (host advances; numbers on the screenshot match the list) ---------------- */
  teach: {
    shell: { title: "The Opus1 screen", slides: [
      { img: "shots/cal-day.jpg", title: "Six menus down the left", text: "Every Opus1 screen has the same frame. The dark strip on the left holds six menu icons, top to bottom: Calendar, Clients, Staff, Settings, Stats and Reporting. Each opens a list of pages.", nav: true, marks: [
        { x: 25, y: 67, n: 1, t: "The Calendar icon: Day View - By Staff, Week View, Month View…" }] },
      { img: "shots/cal-day.jpg", title: "Search sits on top of every screen", text: "Looking for a family or student? Start with the search box. It's on every screen.", marks: [{ x: 626, y: 21, n: 1, t: "Search: type a name" }] },
      { img: "shots/cal-day.jpg", title: "The calendar, by teacher", text: "This is Day View - By Staff: one column per teacher, one day at a time.", marks: [
        { x: 419, y: 76, n: 1, t: "The date you're viewing" }, { x: 171, y: 80, n: 2, t: "Today, and the arrows to move day by day" }, { x: 678, y: 80, n: 3, t: "Month · Week · Day" }, { x: 450, y: 157, n: 4, t: "The teacher's column" }] }
    ] },
    lesson: { title: "Lessons and the lesson window", slides: [
      { img: "shots/cal-lesson.jpg", title: "Availability vs lessons", text: "A pale block marked (Available) is time the teacher can teach, with the services they're set up for. A coloured block with a student's name is a booked lesson.", marks: [
        { x: 300, y: 252, n: 1, t: "(Available) Bea Natural: free time, and what she can teach" }, { x: 300, y: 362, n: 2, t: "A booked lesson: Minnie Major, 4:40, Piano Private Lessons (Intermediate)" }] },
      { img: "shots/appt.jpg", title: "Click a lesson to open its window", text: "Each button does something different. Know them before you click.", marks: [
        { x: 205, y: 363, n: 1, t: "Override Color: only changes how it looks on the calendar" }, { x: 340, y: 363, n: 2, t: "Change Recurring Schedule: changes every future lesson in the series" },
        { x: 488, y: 363, n: 3, t: "Appointment Details: information only" }, { x: 614, y: 363, n: 4, t: "Cancel Appointment: cancels this one lesson" }, { x: 649, y: 389, n: 5, t: "Update: saves edits to this lesson" },
        { x: 148, y: 180, n: 6, t: "Apply change(s) to future visits: leave off for a one-time change" }] }
    ] },
    tokens: { title: "Makeup tokens, and the policy behind them", slides: [
      { title: "Tuition reserves a weekly time", text: "Monthly tuition pays for the student's regular weekly lesson time: one lesson per scheduled week. When a family cancels, tuition doesn't change — the time was still held for them.", tag: "Payam" },
      { title: "Notice earns a makeup token", text: "With at least 48 hours' notice, a family cancellation earns one makeup token. A makeup token is the right to one makeup lesson. It is valid for one year. It is not money, and it never comes off tuition.", tag: "Payam" },
      { title: "Money is a different conversation", text: "Tuition changes, refunds and balances are financial matters. Directors don't turn tokens into money or discounts; anything unusual goes to Operations (Anita Break).", tag: "Payam" },
      { img: "shots/profile-credits.jpg", title: "Same token. New home.", text: "Opus1 lists makeup tokens as Credits, on the student's profile. With families, always say makeup tokens: “credit” sounds like money off the bill.", tag: "Tested in Hogwarts", marks: [{ x: 692, y: 254, n: 1, t: "See all credits: Minnie's full list of makeup tokens" }, { x: 762, y: 376, n: 2, t: "Use: book a makeup with this token" }] }
    ] },
    cancel: { title: "The cancel window", slides: [
      { img: "shots/cancel-type.jpg", title: "Pick who cancelled, and when", text: "The type decides what happens next. More than 48 hours' notice from the family: Client cancellation.", tag: "Tested", marks: [
        { x: 400, y: 123, n: 1, t: "Client cancellation: the family, with notice" }, { x: 400, y: 146, n: 2, t: "Client late cancellation: under 48 hours (token outcome still being tested)" }, { x: 400, y: 169, n: 3, t: "Staff cancellation: when we can't teach" }] },
      { img: "shots/cancel-ready.jpg", title: "Read the summary line before you click", text: "With the right settings, the summary says a credit will be issued: that's the makeup token. Then Continue with cancellation.", tag: "Tested", marks: [
        { x: 556, y: 419, n: 1, t: "Continue with cancellation" }, { x: 423, y: 184, n: 2, t: "Don't issue credit(s): leave off" }, { x: 183, y: 184, n: 3, t: "Remove from calendar: leave off" }] },
      { img: "shots/wrong-nocredit.jpg", title: "If the summary turns red, stop", text: "“No credit will be issued” means Don't issue credit(s) is switched on. The family would lose the makeup token they're owed.", tag: "Tested" },
      { img: "shots/cal-after.jpg", title: "After: shown as cancelled", text: "The lesson stays on the calendar marked (canceled) and greyed — that's your record. The rest of the weekly series stays booked.", tag: "Tested", marks: [{ x: 610, y: 255, n: 1, t: "(canceled) Piano Private Lessons" }] }
    ] },
    profile: { title: "The student profile", slides: [
      { img: "shots/profile-credits-b.jpg", title: "Credits card on the profile", text: "Each token shows the makeup service, the reason, the expiry date and how many visits it's worth.", tag: "Tested", marks: [
        { x: 691, y: 249, n: 1, t: "See all credits" }, { x: 757, y: 249, n: 2, t: "Add credit: creates a new token (not for checking)" }, { x: 643, y: 373, n: 3, t: "Delete: removes the token (never to check)" }] },
      { img: "shots/credits-active.jpg", title: "The full list", text: "“Show only active credits” hides used and expired tokens. Switch it off to see the history.", tag: "Tested", marks: [{ x: 93, y: 62, n: 1, t: "Show only active credits" }, { x: 717, y: 153, n: 2, t: "Details" }, { x: 633, y: 153, n: 3, t: "Delete: removes the token" }] }
    ] },
    booking: { title: "Booking a makeup with a token", slides: [
      { img: "shots/profile-credits.jpg", title: "Start from the token", text: "Press Use on the token. That's how Opus1 knows the lesson is a makeup paid by that token.", tag: "Tested", marks: [{ x: 762, y: 376, n: 1, t: "Use" }] },
      { img: "shots/book.jpg", title: "Book Appointment opens pre-filled", text: "The makeup service and the student are already filled in. Pick the teacher, date and time, then continue.", tag: "Tested", marks: [
        { x: 300, y: 132, n: 1, t: "Service: the makeup version of the student's lesson" }, { x: 650, y: 171, n: 2, t: "Staff" }, { x: 650, y: 271, n: 3, t: "Client" }, { x: 83, y: 312, n: 4, t: "Recurring: leave off for a makeup" }, { x: 716, y: 352, n: 5, t: "Book Appointment" }] },
      { img: "shots/quote.jpg", title: "The quote proves the token pays", text: "Single Visit (Credit Only), and “Service credit(s) applied: −1 credit(s)”.", tag: "Tested", marks: [{ x: 430, y: 404, n: 1, t: "−1 credit(s): the token pays for this visit" }] }
    ] }
  },

  /* ---------------- checks and scenarios (30 s checks, 60 s scenarios; host can extend) ---------------- */
  quiz: {
    shell: { title: "Check: the Opus1 screen", needs: ["shell"], items: [
      { kind: "check", prompt: "You need to find a family's profile. Where's the quickest place to start?", options: ["The search box at the top of the screen", "Calendar › Month View", "Settings › Business", "Reporting › Subscriptions"], a: 0,
        why: "Search is on every screen. Clients › All Clients also works, but search is fastest." },
      { kind: "check", prompt: "Which left-menu group holds Week View?", options: ["Calendar (with the Day Views and Month View)", "Clients", "Reporting", "Stats"], a: 0,
        why: "All calendar views live together under the Calendar menu." }
    ] },
    calendar: { title: "Check: the calendar", needs: ["lesson"], items: [
      { kind: "check", prompt: "A pale block reads “(Available) Bea Natural” with service names under it. What is it?", options: ["Time Bea can teach, and the services she's set up for", "A lesson already booked with Bea", "A break Bea has blocked off", "A slot held for a trial"], a: 0,
        why: "(Available) blocks are open time. Booked lessons show the student's name." },
      { kind: "check", prompt: "In the lesson window, which button changes every future lesson in the series?", options: ["Change Recurring Schedule", "Update", "Appointment Details", "Override Color"], a: 0,
        why: "Change Recurring Schedule works on the whole series. For one lesson, stay in this lesson's own buttons." },
      { kind: "scenario", prompt: "D. Major emails on Friday: Minnie can't come this Wednesday, but every other week is fine. In the lesson window, you…", options: ["Use Cancel Appointment on this Wednesday's lesson only", "Use Change Recurring Schedule to remove Wednesday", "Type “cancelled” in the Note and press Update", "Use Override Color to grey it out"], a: 0,
        why: "Cancel Appointment cancels just that lesson and keeps the rest of the series. A note or a colour change doesn't cancel anything." }
    ] },
    tokens: { title: "Check: makeup tokens", needs: ["tokens"], items: [
      { kind: "check", prompt: "A family cancels with three days' notice. What do they receive?", options: ["One makeup token, for one makeup lesson", "A reduction on next month's tuition", "Nothing: tuition already covers the week", "A refund for that lesson"], a: 0,
        why: "Notice of 48 hours or more earns a makeup token. Tuition stays the same because the weekly time was held." },
      { kind: "check", prompt: "Where do makeup tokens appear in Opus1?", options: ["As Credits on the student's profile", "As Discounts on the subscription", "As a negative line on the next invoice", "Under Settings › Promotions"], a: 0,
        why: "Same token, new home: Opus1 calls them Credits." },
      { kind: "scenario", prompt: "D. Major: “We're travelling for two weeks next month. Can we put Minnie's makeup tokens toward that month's tuition instead?”", options: [
          "Explain that tokens are for makeup lessons and tuition holds Minnie's weekly time, and offer to book her makeups when they're back",
          "“Of course — I'll take two lessons off next month's bill.”",
          "“I'll ask Operations to turn her tokens into a tuition discount.”",
          "“Tokens expire anyway, so let's call it even.”"], a: 0,
        why: "Tokens are only for makeup lessons; they never come off tuition. Tuition changes are a separate, financial matter.",
        reply: "“Safe travels! Minnie's makeup tokens are for makeup lessons, and her tuition keeps her Wednesday spot for when you're back. Let me know which days suit after the trip and I'll book her makeups.”" },
      { kind: "scenario", prompt: "Opus1 shows Minnie has 2 Credits. D. Major asks: “Do we have any credit on our account?” You say:", options: [
          "“Minnie has 2 makeup tokens for makeup lessons. Your tuition account is separate — happy to check it too.”",
          "“Yes, you have 2 credits on your account.”",
          "“Yes, worth two lessons off your tuition.”",
          "“No, you don't have any credit.”"], a: 0,
        why: "“Credits” is Opus1's word. To a family, “credit on your account” means money. Name the makeup tokens, and keep tuition separate.",
        reply: "“Minnie has 2 makeup tokens — each one is a makeup lesson. Would you like me to book one?”" }
    ] },
    booking: { title: "Scenario: off the books", needs: ["booking"], items: [
      { kind: "scenario", prompt: "Bea Natural messages: “I'll just see Minnie on Thursday at 5 for her makeup — you can put it in the system later.”", options: [
          "Book it in Opus1 first, using Minnie's token, then confirm with Bea",
          "“Sure — I'll add it to Opus1 afterwards.”",
          "“Fine, as long as the family agrees.”",
          "“Keep a note of it and we'll sort it out at month-end.”"], a: 0,
        why: "Makeups are booked by staff in Opus1. Booking from the token uses it, puts the lesson on the calendar and on Bea's schedule, so nobody double-books the slot or loses track of the token.",
        reply: "“Thanks Bea! I've booked Minnie's makeup in Opus1 for Thursday at 5:00 — you'll see it on your schedule now.”" }
    ] }
  },

  bluffs: [
    { q: "Prediction time. A family cancels with more than 48 hours' notice and you cancel it correctly. What does Opus1 then do all by itself?", truth: "Issues the makeup token (as a Credit) automatically", truthRe: "credit|token|make ?up",
      learn: { title: "Opus1 issues the token for you", body: "Cancel it as a Client cancellation and the token appears on the student's profile, valid one year from the day you cancelled. Next: how to cancel it correctly.", img: "shots/profile-credits.jpg", tag: "Tested in Hogwarts" },
      house: ["Emails the teacher a sad trombone", "Books the makeup at 6 a.m. on a Sunday", "Asks the family to complete a 12-page form"] }
  ],

  majority: { q: "Which Opus1 upgrade will save you the most time?", options: [
    { t: "Makeup tokens issued automatically", learn: "Cancel correctly and Opus1 creates the token, with its expiry, on the profile." },
    { t: "Cancelled lessons stay visible", learn: "A cancelled lesson shows as (canceled) and the series stays booked: a clear record." },
    { t: "Book a makeup straight from the token", learn: "Press Use and Book Appointment opens with the makeup service and student filled in." },
    { t: "Every token in one list", learn: "See all credits shows each token and its expiry; switch off “active only” for the history." },
    { t: "One search box on every screen", learn: "Search across the top of every screen." } ] },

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

  wager: { q: "Minnie's lesson on Wed, Dec 2 was cancelled with notice on Nov 27. Her makeup token is valid until…", options: ["Nov 27, 2027 — one year from the day it was cancelled", "Dec 2, 2027 — one year from the lesson", "Dec 31, 2026 — end of the year", "It never expires"], answer: 0,
    learn: "Tested in Hogwarts: valid for one year from the day the lesson was cancelled." },

  /* ---------------- missions ----------------
     Click step {img, prompt, target, hint, tip, wrong:[...], spot?}. spot:true = a reading task ("Spot it"), not an Opus1 action.
     After a correct click the next step's screen is the real result of that click (verified sequence).
     wrong: {box, fb, lvl 0-2, img?} · {box, danger:{line}, fb} (warning first) · {box, neutral:true, fb} (not scored).
     {choice:{prompt, options:[{t, ok, fb}]}} = a decision. */
  missions: [
    { id: "streets", area: "calendar", title: "Open the right lesson", base: 250, guided: true,
      brief: "Practice run: find Minnie Major's Wednesday lesson and read it.",
      steps: [
        { img: "shots/cal-lesson.jpg", prompt: "Find Minnie Major's lesson and open it.", target: [116, 353, 778, 396], hint: "The coloured block with Minnie's name, at 4:40.",
          wrong: [{ box: [116, 245, 778, 350], fb: "That's Bea's availability, not a lesson. Look for a student's name.", lvl: 0 }] },
        { img: "shots/appt.jpg", spot: true, prompt: "Spot it: which button would cancel only this lesson? Tap it (nothing will be cancelled).", target: [554, 353, 675, 374], hint: "The red one.",
          tip: "Cancel Appointment cancels this lesson only. You'll use it for real in chapter 4.",
          wrong: [{ box: [259, 353, 422, 374], fb: "Change Recurring Schedule would change every future lesson in the series.", lvl: 1 }, { box: [623, 379, 675, 400], fb: "Update saves edits; it doesn't cancel.", lvl: 0 }, { box: [157, 353, 254, 374], fb: "Override Color only changes how the lesson looks.", lvl: 0 }, { box: [427, 353, 549, 374], fb: "Appointment Details shows information only.", lvl: 0 }] }
      ] },
    { id: "cancel", area: "calendar", title: "The Cancellation Job", base: 400,
      brief: "Friday. D. Major emails: Minnie can't make Wednesday's 4:40 with Bea. That's more than 48 hours' notice. Cancel that lesson only.",
      steps: [
        { img: "shots/cal-lesson.jpg", prompt: "Open Minnie's Wednesday lesson.", target: [116, 353, 778, 396], hint: "Minnie Major, 4:40 PM.", wrong: [{ box: [116, 245, 778, 350], fb: "That's availability, not the lesson.", lvl: 0 }] },
        { img: "shots/appt.jpg", prompt: "Start the cancellation — this lesson only.", target: [554, 353, 675, 374], hint: "Along the bottom of the window.",
          wrong: [
            { box: [259, 353, 422, 374], danger: { line: "Change Recurring Schedule? What could possibly go wrong?" }, fb: "Change Recurring Schedule changes every future lesson in the series. For one lesson, use Cancel Appointment." },
            { box: [427, 353, 549, 374], fb: "Appointment Details shows information only.", lvl: 0 },
            { box: [623, 379, 675, 400], fb: "Update saves edits to the lesson. It doesn't cancel it.", lvl: 1 },
            { box: [157, 353, 254, 374], fb: "Override Color only changes how the lesson looks.", lvl: 1 },
            { box: [131, 170, 166, 190], fb: "That switch applies changes to future visits. Leave it off for a one-time change.", lvl: 1 }] },
        { img: "shots/cancel-type.jpg", prompt: "Choose the cancellation type.", target: [166, 112, 634, 134], hint: "The family gave more than 48 hours' notice.",
          wrong: [
            { box: [166, 135, 634, 157], img: "shots/wrong-late.jpg", fb: "Five days' notice makes it a Client cancellation. Late cancellation is for under 48 hours.", lvl: 2 },
            { box: [166, 158, 634, 180], img: "shots/wrong-staff.jpg", fb: "Staff cancellation is for when we can't teach. The family cancelled, so the reason would be wrong.", lvl: 2 }] },
        { img: "shots/cancel-ready.jpg", prompt: "Read the summary line, then finish the cancellation.", target: [475, 409, 638, 430], hint: "The summary should say a credit will be issued. Then the red button.",
          wrong: [
            { box: [406, 176, 441, 193], img: "shots/wrong-nocredit.jpg", danger: { line: "A switch that says “Don't”. Flip it. What could possibly go wrong?" }, fb: "Don't issue credit(s) turns the summary red: No credit will be issued. Minnie would lose the makeup token she's owed." },
            { box: [166, 176, 201, 193], danger: { line: "Remove from calendar. Tidier, surely?" }, fb: "Payam keeps cancelled lessons on the calendar, shown as cancelled: that's the record. What else this switch changes is still being tested, so leave it off." },
            { box: [166, 208, 201, 226], neutral: true, fb: "Notification settings: Payam's standard is still being decided. Leave them as they are." }] },
        { img: "shots/cal-after.jpg", spot: true, prompt: "Back on the calendar. Spot it: tap the lesson you just cancelled.", target: [447, 233, 778, 277], hint: "Look for “(canceled)”.", tip: "Shown as (canceled) and greyed. The rest of Minnie's weekly series stays booked.",
          wrong: [{ box: [116, 125, 446, 410], fb: "That's Bea's availability.", lvl: 0 }] },
        { img: "shots/profile-credits.jpg", prompt: "On Minnie's profile, open her full list of tokens to check the new one.", target: [660, 248, 724, 260], hint: "Credits card header.",
          wrong: [{ box: [732, 248, 782, 260], danger: { line: "Add credit. One more never hurt anyone. Probably." }, fb: "Opus1 already issued the token. Adding another gives Minnie two makeup tokens for one missed lesson." },
                  { box: [627, 369, 657, 383], fb: "Delete removes Minnie's makeup token. Never delete to check something.", lvl: 2 }] }
      ] },
    { id: "count", area: "clients", title: "The Token Count", base: 350,
      brief: "D. Major calls: “How many makeup tokens does Minnie have, and how long are they good for?”",
      steps: [
        { img: "shots/profile-credits-b.jpg", prompt: "You're on Minnie's profile. Open all of her tokens.", target: [658, 242, 724, 257], hint: "Credits card header.",
          wrong: [{ box: [732, 242, 782, 257], danger: { line: "Add credit while you're there. Customer service!" }, fb: "Add credit creates a new token. You only need to look." }, { box: [626, 366, 660, 380], fb: "Delete removes the token. Never delete to check.", lvl: 2 }] },
        { img: "shots/credits-active.jpg", prompt: "Include used and expired tokens too.", target: [75, 55, 111, 70], hint: "The switch: Show only active credits.",
          wrong: [{ box: [616, 146, 650, 161], fb: "Delete removes the token. Never delete to check.", lvl: 2 }, { box: [656, 146, 693, 161], fb: "Update changes the token, like its expiry. That needs a reason and approval.", lvl: 1 }] },
        { img: "shots/credits-active.jpg", prompt: "Open the token's details.", target: [699, 146, 735, 161], hint: "One of the four small buttons.", wrong: [{ box: [740, 146, 766, 161], fb: "Use would start booking a lesson with it. Just look for now.", lvl: 1 }] },
        { img: "shots/credit-details.jpg", spot: true, prompt: "Spot it: when does it expire? Tap the date.", target: [437, 41, 556, 54], hint: "“valid until…”", tip: "Valid one year from the day the lesson was cancelled.",
          wrong: [{ box: [306, 41, 432, 54], fb: "That's when it was created. Look for valid until.", lvl: 0 }] },
        { choice: { prompt: "Opus1 shows one Credit, valid until Nov 27, 2027. What do you tell D. Major?", options: [
          { t: "“Minnie has one makeup token. It's good until November 27, 2027.”", ok: true, fb: "Family language: makeup token, with the date." },
          { t: "“Minnie has one credit on your account.”", ok: false, fb: "“Credit on your account” sounds like money. Say makeup token." },
          { t: "“Opus1 shows one Service Credit, 1 visit, active.”", ok: false, fb: "Accurate, but that's software-speak. Translate it for the family." }] } }
      ] },
    { id: "cashin", area: "calendar", title: "Cash In", base: 400,
      brief: "D. Major wants to use Minnie's makeup token next Tuesday at 4:40 with Bea. Book it from the token.",
      steps: [
        { img: "shots/profile-credits.jpg", prompt: "Start the booking from Minnie's makeup token.", target: [750, 369, 775, 383], hint: "One of the small buttons on the token card.",
          wrong: [{ box: [732, 248, 782, 260], danger: { line: "Make a fresh credit and book with that. Keep the old one as a souvenir." }, fb: "That creates a second token. Book with the one she already has: press Use." },
                  { box: [627, 369, 657, 383], fb: "Delete removes the token she wants to use.", lvl: 2 }, { box: [709, 369, 745, 383], fb: "Details only shows information.", lvl: 0 }] },
        { img: "shots/book.jpg", spot: true, prompt: "Book Appointment opened. Spot it: is this the makeup service? Tap the service.", target: [88, 122, 540, 143], hint: "The Service field at the top.",
          tip: "The makeup version of Minnie's lesson, filled in from the token.",
          wrong: [{ box: [66, 305, 100, 320], fb: "Recurring would book a weekly series. A makeup is one visit.", lvl: 2 }] },
        { img: "shots/book.jpg", prompt: "Teacher, date and time are right. Continue the booking.", target: [654, 342, 778, 363], hint: "The button on the right.",
          wrong: [{ box: [350, 342, 524, 363], fb: "The waitlist is for when there's no slot.", lvl: 1 }, { box: [528, 342, 650, 363], fb: "Hold reserves the slot without booking it.", lvl: 1 }, { box: [66, 305, 100, 320], fb: "Recurring would book a weekly series. A makeup is one visit.", lvl: 2 }] },
        { img: "shots/quote.jpg", spot: true, prompt: "Spot it: which line proves the token pays for this lesson?", target: [170, 390, 690, 418], hint: "Inside the Quote box.",
          tip: "Service credit(s) applied: −1 credit(s). The token covers it.",
          wrong: [{ box: [644, 130, 695, 150], fb: "No card needed: this visit is paid with the makeup token.", lvl: 1 }, { box: [155, 162, 190, 178], neutral: true, fb: "Notification settings: Payam's standard is still being decided." }] }
      ],
      after: "The final confirmation on this screen hasn't been verified in Hogwarts yet, so your host will show it in Opus1." },
    { id: "trail", area: "reporting", title: "Paper Trail (side mission)", base: 300,
      brief: "Optional: check the token in Reporting › Credits and on the Stats dashboard.",
      steps: [
        { img: "shots/report-credits.jpg", spot: true, prompt: "Reporting › Credits. Spot it: when does Minnie's token expire? Tap the date.", target: [466, 355, 514, 388], hint: "The Valid column.", wrong: [{ box: [66, 355, 138, 388], fb: "That's the creation date.", lvl: 0 }] },
        { img: "shots/dash-credits.jpg", spot: true, prompt: "Stats › Dashboard. Which tile counts makeup tokens?", target: [193, 35, 353, 100], hint: "A service, not money.", tip: "Service Credits = makeup tokens. Monetary Credits = money.",
          wrong: [{ box: [555, 35, 715, 100], fb: "Monetary Credits are money. Makeup tokens are Service Credits.", lvl: 1 }] }
      ] }
  ],

  // Assets still needed (for the next capture session). Shown to the host in the testing panel.
  missing: [
    "High-resolution recapture of every screen (1440×900 window, lossless): current captures are 800×500 JPEG",
    "Week View before/after cancelling, showing the rest of the series still booked",
    "A demo student with several tokens (different dates, used, expired) for genuine verification",
    "Token details showing the source lesson for one of several tokens",
    "Booking confirmation, the booked makeup on the calendar (makeup colour), and the token marked Used",
    "Client search → results → profile"
  ],

  names: ["Agent Allegro", "Captain Coda", "Doctor Dolce", "Fermata Phantom", "Legato Legend", "Maestro Mischief", "Presto Bandit", "Rubato Rogue", "Sforzando Shadow", "Staccato Sneak", "Tempo Tycoon", "The Arpeggiator", "Trill Seeker", "Vivace Viper", "Treble Maker", "Bass Clef Boss", "Key Change Kid", "The Downbeat", "Cadenza Crook", "Sharp Operator", "Natural Talent", "Chord Breaker", "Grand Staff General", "Whole Note Wizard"],
  emoji: ["🦊", "🐙", "🦉", "🐯", "🦄", "🐸", "🐼", "🦩", "🐢", "🦖", "🐝", "🦔", "🐳", "🦜", "🐌", "🦦", "🐧", "🦁", "🐨", "🦝", "🐲", "🦚", "🐞", "🦈", "🎹", "🎷", "🎺", "🎻", "🥁", "🎸", "🪇", "🎼", "🕶️", "🎩", "💎", "🚀", "🛸", "🏎️", "🚁", "🛵", "🌵", "🍕", "🌮", "🍩", "🧁", "🍉", "⚡", "🔥", "🌈", "🎲", "🧲", "🪐"]
};
