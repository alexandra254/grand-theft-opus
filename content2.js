// Grand Theft Opus — the people of Opus City, family profiles (Chapter 6), the Bachtalk finale (Chapter 7),
// the Price Machine, secret Aura and character reactions. Loaded after content.js; everyone here is fictional.
// Prices and discounts: tested in the Hogwarts test school (Beginner 50 min $113.30, 25 min $72.10 on "Monthly Payments";
// with the "3 students + ACH" preset, $99.00 and $63.00; one discount per enrollment).
(function () {
"use strict";
const C = window.GTO_CONTENT;

C.tagline = "Learn the city, then run it";
C.host = { lobby: [
  "Welcome to Opus City! Join on your phone or laptop with the link in the chat.",
  "Pick an alias. Nobody sees your real name on the leaderboard.",
  "While we wait: answer the silly warm-up on your screen. We'll vote on them later."
] };

/* ---------- the people of Opus City ---------- */
C.people = {
  celeste: { name: "Celeste Chord", tag: "Tracks every token", color: "#24e3c8", intro: "Cora's parent. She tracks every makeup token in a colour-coded spreadsheet." },
  bea: { name: "Bea Natural", tag: "Teacher", color: "#8b5cf6", intro: "Cora's Wednesday teacher. She loves an accurate calendar." },
  lenny: { name: "Lenny Legato", tag: "Thinks tokens are money", color: "#ff3d8b", intro: "Lyric's dad. Optimistic. Believes tokens are store credit." },
  dash: { name: "Dash Major", tag: "Vibes-based calendar", color: "#ff9e3d", intro: "Minnie's dad. Rescheduling is his superpower. So is forgetting what day it is." },
  siobhan: { name: "Siobhán Fortissimo-Okonkwo", tag: "Names spelled exactly", color: "#3ee08f", intro: "New family. Her children's names are spelled exactly like that, accents and all." },
  dmitri: { name: "Dmitri Okonkwo", tag: "Second parent", color: "#3b5bdb", intro: "Siobhán's partner. Different surname, same family, wants to see the schedule too." },
  karen: { name: "Karen Bachtalk", tag: "Pays by ACH", color: "#24e3c8", intro: "Organised, lovely, pays by bank transfer." },
  jeff: { name: "Jeff Bachtalk", tag: "Not the payer", color: "#8b5cf6", intro: "Equally lovely. Karen handles billing." },
  rizz: { name: "Rizzmaninoff Bachtalk", tag: "Basically Mozart", color: "#ffc83a", intro: "Ten. Thinks he could teach the class." },
  yap: { name: "Yappachino Bachtalk", tag: "Age 4 · 67", color: "#ff9e3d", intro: "Four. Loud. Has a 67 shirt." },
  slayla: { name: "Slayla Bachtalk", tag: "Final boss", color: "#ff3d8b", intro: "Thirteen. No notes. The final boss." }
};
C.chapterCast = { 1: ["celeste", "bea"], 2: ["dash", "bea"], 3: ["lenny", "celeste"], 4: ["celeste", "bea"], 5: ["celeste"], 6: ["dash", "siobhan", "dmitri"], 7: ["karen", "jeff", "rizz", "yap"] };

/* ---------- Chapter 7 family (the finale) ---------- */
C.families = { bachtalk: {
  kicker: "Chapter 7 · The Big Score", title: "The Bachtalks", tagline: "Three children. Thursdays. One very organised spreadsheet.",
  one_more: "Karen: “Oh! And one more. Our eldest is in the car.”",
  members: [
    { id: "karen", name: "Karen Bachtalk", color: "#24e3c8", x: .16, role: "Mom · account manager · the payer", q: "Bank transfer, please! I made a spreadsheet.",
      file: { "Role": "Mom, account manager", "Pays": "By ACH (bank transfer)", "Wants": "Thursdays, all three children" }, say: "Mom. She pays, by ACH: bank transfer. Remember that." },
    { id: "jeff", name: "Jeff Bachtalk", color: "#8b5cf6", x: .34, role: "Dad · second account manager", q: "Just here for moral support. Karen handles billing.",
      file: { "Role": "Dad, account manager", "Pays": "No: Karen does", "Coffee": "Always" }, say: "Dad. Also an account manager, but he is not the payer." },
    { id: "rizz", name: "Rizzmaninoff Bachtalk", color: "#ffc83a", x: .54, role: "Age 10 · Beginner · 50 min", q: "Mozart was also ten. Probably.",
      file: { "Age": "10", "Lesson": "Beginner, 50 minutes, Thursdays", "Self-assessment": "“Basically Mozart”" }, say: "Ten. Beginner, 50 minutes on Thursdays." },
    { id: "yap", name: "Yappachino Bachtalk", color: "#ff9e3d", x: .72, role: "Age 4 · Beginner · 25 min", q: "IS THIS A PIANO?",
      file: { "Age": "4", "Lesson": "Beginner, 25 minutes, Thursdays", "Shirt": "67" }, say: "Four. Beginner, 25 minutes. Yes, the shirt says 67." }
  ],
  boss: { id: "slayla", name: "SLAYLA BACHTALK", wanted: "Spotting discount errors at 40 metres",
    file: { "Age": "13", "Lesson": "Beginner, 50 minutes, Thursdays", "Special ability": "Notices every wrong price", "Notes": "None. She has no notes." },
    q: "Three of us, Mom pays by bank. If the price is wrong, I WILL notice.",
    build: ["Karen has one more child to add.", "Tap once: she appears on every screen."],
    after: ["Three children on one account, and Karen pays by ACH.", "That's the whole puzzle: which discount, and what does it cost?", "Next: the three discount rules, then everyone prices the family on their own screen."] },
  fileOrder: ["karen", "jeff", "rizz", "yap", "slayla"]
} };

/* ---------- the Price Machine ----------
   Prices follow Payam's pricing decisions (Cameron, Dec 11, updated Dec 14) and the presets held in Hogwarts on Dec 15:
   plan price $113.30 (50 min) / $72.10 (25 min) includes the 3% card fee; ACH versions are entered to four decimals so
   each lands on an exact price. Tested in Hogwarts: plan prices and "3 students + ACH" ($99.00 / $63.00). */
const PCT = { none: 0, ach: 2.9126, s2: 5, s2a: 7.767, s3: 10, s3a: 12.6214, s4: 15, s4a: 17.4757, ff: 15, ffa: 17.4757 };
const cents = x => Math.round(Number((x * 100).toPrecision(12))) / 100;
C.price = {
  kids: [{ id: "slayla", name: "Slayla", sub: "13 · Beginner · 50 min", len: 50 }, { id: "rizz", name: "Rizzmaninoff", sub: "10 · Beginner · 50 min", len: 50 }, { id: "yap", name: "Yappachino", sub: "4 · Beginner · 25 min", len: 25 }],
  presets: [
    { id: "none", label: "No preset" }, { id: "ach", label: "ACH", pct: "2.91%" }, { id: "s2", label: "2 students", pct: "5%" }, { id: "s2a", label: "2 students + ACH", pct: "7.77%" },
    { id: "s3", label: "3 students", pct: "10%" }, { id: "s3a", label: "3 students + ACH", pct: "12.62%" }, { id: "s4", label: "4+ students", pct: "15%" }, { id: "s4a", label: "4+ students + ACH", pct: "17.48%" },
    { id: "ff", label: "Friends and family", pct: "15%" }, { id: "ffa", label: "Friends and family + ACH", pct: "17.48%" }],
  shown: Object.fromEntries(Object.entries(PCT).map(([k, p]) => [k, { 50: cents(113.3 * (1 - p / 100)), 25: cents(72.1 * (1 - p / 100)) }])),
  rules: [
    ["The card fee is already in the price", "The plan price includes 3% for card payments. A family paying by ACH (bank) gets a “+ ACH” preset, which takes it back off."],
    ["One preset per student, by family size", "Students on the same family account: 2 → 5% off, 3 → 10%, 4+ → 15%, for every student. Three children → a “3 students” preset."],
    ["Only one discount per enrollment", "Each preset already combines family size and ACH. Friends and family (15%) is its own preset and never combines with the student presets. After one, Opus1 greys out Add Discount."]],
  notLike: "In iClassPro the card fee wasn't in the price and discounts were stacked. In Opus1 the fee is built in, and one preset does the whole job.",
  brief: "Hogwarts test school prices: $113.30 for 50 minutes, $72.10 for 25 (card fee included). Karen pays by ACH. Pick one preset for each child, then lock it in.",
  idle: "Go on then. Price us. I'm watching.", stageIdle: "Slayla is watching every screen. (Not really. But act like it.)",
  mistakeLabel: { none: "No discount at all", ach: "ACH only", s2: "2 students", s2a: "2 students + ACH", s3: "3 students (the card version)", s4: "4+ students", s4a: "4+ students + ACH", ff: "Friends and family", ffa: "Friends and family + ACH", mixed: "Different presets for different children" },
  roast: {
    none: ["Girl, in THIS economy?", "Full price for three children: Karen would like a word."],
    ach: ["Imagine still not knowing how to add a sibling discount.", "ACH alone takes off the card fee but misses the 3-student discount."],
    s3: ["Mom literally said bank transfer.", "“3 students” is the card version. Karen pays by ACH, so it should be “3 students + ACH”."],
    s2: ["There are three of us. Trust me, she counts.", "Three students on one account take a 3-student preset."],
    s2a: ["There are three of us. Trust me, she counts.", "Three students on one account take a 3-student preset."],
    s4: ["Four?? Did Mom have another kid on the way here?", "4+ is for four or more students on the account."],
    s4a: ["Four?? Did Mom have another kid on the way here?", "4+ is for four or more students on the account."],
    ff: ["We are family, not friends. Allegedly.", "Friends and family is a different preset and doesn't combine with siblings. Three students take “3 students + ACH”."],
    ffa: ["We are family, not friends. Allegedly.", "Friends and family is a different preset and doesn't combine with siblings. Three students take “3 students + ACH”."],
    mixed: ["So we're not all equal now?", "Every child on the account takes the same preset: 3 students + ACH."],
    stack: ["Two discounts? That's fraud, bestie.", "One preset per enrollment. “3 students + ACH” already does both."]
  },
  win: ["Wait… you actually ate. No notes.", "3 students + ACH for all three. That's the Bachtalk price."],
  answerText: () => "3 students + ACH for all three: $99.00 per 50-min lesson (Slayla, Rizzmaninoff) and $63.00 for Yappachino's 25 min.",
  debrief: ["Three children on one account: a 3-student preset.", "Karen pays by ACH, so the + ACH version takes the card fee off too.", "One preset per enrollment: Opus1 won't let you add a second."],
  // lock = {slayla, rizz, yap} preset ids. right: all three 3 students + ACH. mistakes: what went wrong.
  grade(lock) {
    if (typeof lock === "string") { try { lock = JSON.parse(lock); } catch (e) { lock = {}; } }
    const v = ["slayla", "rizz", "yap"].map(k => (lock || {})[k] || "none"), right = v.every(x => x === "s3a");
    const wrongs = v.filter(x => x !== "s3a"), uniq = [...new Set(v)];
    const key = right ? null : uniq.length > 1 && wrongs.length < 3 ? "mixed" : wrongs[0];
    return { right, first: right, mistakes: key ? [key] : [], byKid: { slayla: v[0] === "s3a", rizz: v[1] === "s3a", yap: v[2] === "s3a" } };
  }
};

/* ---------- secret Aura from good habits inside missions (field 7 of the mission result) ---------- */
C.auraTags = {
  search: { pts: 15, why: "Searched before adding anyone" },
  spell: { pts: 15, why: "Typed every name exactly right" },
  review: { pts: 10, why: "Checked the result after saving" },
  payer: { pts: 10, why: "Caught the wrong default payer" }
};

/* ---------- running order ---------- */
const S = C.script, at = (pred) => S.findIndex(pred);
// Chapter 5 is now "Read the tokens, book the makeup": the old chapter 5 title card goes, its slides and checks lead into booking.
S.splice(at(x => x.t === "chapter" && x.n === 5), 1);
const ch6 = S.find(x => x.t === "chapter" && x.n === 6); Object.assign(ch6, { n: 5, title: "Read the tokens, book the makeup", goal: "Work out how many makeup lessons a student has, then book one from the token so Opus1 uses it." });
// Chapters 6 and 7 go in before Majority Rules.
S.splice(at(x => x.t === "majority"), 0,
  { t: "chapter", n: 6, title: "Family profiles", goal: "Add a child to the right family without creating a duplicate, with names typed exactly and both parents linked.", area: "clients" },
  { t: "teach", deck: "profiles" },
  { t: "missions", ids: ["twin", "intake"] },
  { t: "quiz", set: "profiles" },
  { t: "chapter", n: 7, title: "The Big Score", goal: "Enroll a family of three with the right payer and the right discount.", area: "clients" },
  { t: "cast", fam: "bachtalk" },
  { t: "teach", deck: "discounts" },
  { t: "myrate" },
  { t: "price" },
  { t: "missions", ids: ["bigscore"] });
S.forEach(x => { if (x.t === "quip" || x.t === "majority") delete x.opt; });
S.splice(at(x => x.t === "podium") + 1, 0, { t: "aura" }, { t: "awards" });

/* ---------- Chapter 5: token dates folded into the first slide ---------- */
const L = C.teach.list.slides;
L[0].text = "Switch off Show only active credits to see used tokens too. Each row is one token. Read the From line (the lesson it came from), the visits on the right, and whether it says (used). Three dates, three meanings: From is the lesson date, created at is when Opus1 issued it, and valid until is one year after it was created, not after the lesson.";
L[0].marks = L[0].marks.concat([{ x: 640, y: 286, n: 6, t: "created at: the day it was issued" }, { x: 890, y: 286, n: 7, t: "valid until: one year after it was created" }]);
L.splice(1, 1);
C.quiz.list.items = C.quiz.list.items.filter((_, i) => i !== 1 && i !== 3);

/* ---------- Chapter 3: Lenny asks about credit ---------- */
const tq = C.quiz.tokens.items[3];
Object.assign(tq, { who: "lenny", prompt: "Lenny Legato's daughter Lyric has two makeup tokens and nothing else on her account. Lenny asks: “Do we have any credit?” You reply:",
  options: ["“Lyric has two makeup tokens: two makeup lessons. Your tuition account is separate. Would you like me to book one?”", "“Yes! You have two credits on your account.”", "“Yes, two credits. You can use them on lessons or fees.”", "“Opus1 shows two Service Credits: that's two makeup lessons.”"],
  react: { 1: "Amazing! So next month's tuition is cheaper?", 2: "Ka-ching! Can I put them towards the recital fee?", 3: "Service… what now? Is that like store credit?" }, good: "Two makeup lessons! Book the first one, please.",
  why: "“Credit on your account” sounds like money. Name the makeup tokens and keep tuition separate. The “Service Credits” answer is accurate, but families won't recognise the software words.",
  reply: "“Lyric has two makeup tokens, so two makeup lessons. Would you like me to book one?”" });
C.quiz.calendar.items[2].who = "dash";
C.quiz.calendar.items[2].prompt = "Dash Major emails on Thursday: Minnie can't come next Wednesday, but every other week is fine. In that lesson's window, you…";
C.quiz.calendar.items[2].why = "Cancel Appointment cancels just that lesson, issues the token and keeps the series. No Show is for a student who didn't turn up, and a note cancels nothing.";
C.quiz.calendar.items[2].react = { 1: "Wait, I said ONE Wednesday. Where did all of them go?", 2: "No Show? We told you days ago!", 3: "So… is she cancelled or not? What day is it?" };
C.quiz.tokens.items[2].who = "celeste";
C.quiz.tokens.items[2].react = { 1: "Two lessons off? That's not what the policy says. I've read it. Twice.", 2: "Lost? I gave notice. I have the email.", 3: "Ask Operations? About something that's already in the policy?" };

/* ---------- character reactions on existing missions (who/line) ---------- */
const M = id => C.missions.find(m => m.id === id);
const W = (m, step, box0, who, line) => { const w = (M(m).steps[step].wrong || []).find(x => x.box[0] === box0[0] && x.box[1] === box0[1]); if (w) { w.who = who; w.line = line; } };
W("cancel", 1, [517, 707], "celeste", "Wait… where did all our Wednesday lessons go?");
W("cancel", 3, [331, 269], "celeste", "I emailed you six days ago. I have receipts.");
W("cancel", 3, [331, 316], "bea", "Hold on, I was there and ready to teach! Don't put this one on me.");
W("cancel", 4, [813, 353], "celeste", "No token? Per my email, Cora is owed one.");
W("cancel", 4, [331, 353], "celeste", "It just… disappeared? I like a paper trail.");
W("cancel", 8, [1459, 866], "celeste", "Two tokens for one lesson? I'll notice. I notice everything.");
W("cancel", 8, [1252, 1084], "celeste", "Did a token just vanish from my portal? Screenshot taken.");
M("cancel").steps[4].good = { who: "bea", line: "Thank you! My Wednesday 3:40 is open again." };
// Last step: tap the token's card (its dates are live text on the screen).
Object.assign(M("cancel").steps[9], { prompt: "Spot it: which token came from today's cancellation? Tap it.", target: [140, 600, 1210, 720], hint: "The token whose From line ends Dec 9, 2026.",
  wrong: [{ box: [140, 250, 1210, 400], fb: "That one came from the Dec 23 lesson (cancelled earlier today). Look for Dec 9.", lvl: 0 }, { box: [140, 440, 1210, 580], fb: "That's the Dec 16 token, already used for a makeup.", lvl: 0 }] });
M("cancel").steps[9].good = { who: "celeste", line: "One token for that lesson. Logged. Colour-coded. Beautiful." };
W("cashin", 0, [1233, 361], "celeste", "You deleted the token I was about to use?!");
const ci = M("cashin").steps; ci[ci.length - 2].good = { who: "bea", line: "Tuesday 4:40, Cora's makeup. Lovely: it's on my calendar." };
ci[ci.length - 1].good = { who: "celeste", line: "One token used, one left. Matches my spreadsheet." };
M("cancel").brief = "Thursday Dec 3. Celeste Chord emails: Cora can't make Wednesday Dec 9 at 3:40 with Bea. That's more than 48 hours' notice. (Earlier today a colleague handled Dec 16 and Dec 23.)";
M("cashin").brief = "Celeste asks to move Cora's cancelled Dec 23 lesson to Tuesday Dec 22 at 4:40 with Bea. Book it from the Dec 23 token.";

/* ---------- Chapter 6 teaching ---------- */
C.teach.profiles = { title: "Family profiles", slides: [
  { img: "shots/n/tw-dash2.png", title: "Parents and children, linked", tag: "Tested in Hogwarts",
    text: "A family is a parent's profile with the children linked as Dependents. The parent is the child's Account Manager: they see the schedule, the makeup tokens and the subscriptions, and can pay.",
    marks: [{ x: 180, y: 300, n: 1, t: "The parent's profile" }, { x: 380, y: 82, n: 2, t: "Dependents: the children" }] },
  { img: "shots/n/tw-search.png", title: "Search before you add", tag: "Tested in Hogwarts",
    text: "Before Add Client, search the family's surname. If the parent is already there, add the child to that family. Adding first is how duplicates happen. Never merge or delete a duplicate yourself: escalate it.",
    marks: [{ x: 548, y: 26, n: 1, t: "Search the surname" }, { x: 548, y: 100, n: 2, t: "Already here: open the parent" }] },
  { img: "shots/n/nc-links.png", title: "New Client: names exactly, then link the parents", tag: "Tested in Hogwarts",
    text: "Type names exactly as the family writes them: accents, hyphens and two surnames included. Opus1 has First, Middle and Last name only, no preferred name. Then add every parent who manages the account under Account Managers.",
    marks: [{ x: 300, y: 316, n: 1, t: "Account Managers: the parents" }, { x: 300, y: 410, n: 2, t: "Dependents: only on a parent's profile" }] }
] };

/* ---------- Chapter 7 teaching: the discount rules (the Price Machine slide) ---------- */
C.teach.discounts = { title: "Discounts in 3 rules", slides: [
  { title: "Discounts in 3 rules", tag: "Example: a $100 lesson", points: [
    ["💳", "The 3% card fee is already in the price. A $100 lesson shows as $103 in Opus1. A family paying by ACH (bank) gets the “+ ACH” version of their preset, which takes it back to $100."],
    ["👨‍👩‍👧‍👦", "Siblings: one preset per student, by family size. 2 students 5% off, 3 students 10%, 4+ students 15%, for every student on the same family account. Three children paying by ACH: $90 each."],
    ["☝️", "Only one discount per enrollment. Friends and family (15%) is its own preset and doesn't combine with the sibling presets. In iClassPro discounts stacked; here one preset does the whole job."]] },
  { title: "The $100 lesson, every preset", tag: "Example: a $100 lesson", points: [
    ["💳", "No discount: $103.00 by card · ACH: $100.00"],
    ["2️⃣", "2 students: $97.85 by card · $95.00 with ACH"],
    ["3️⃣", "3 students: $92.70 by card · $90.00 with ACH"],
    ["4️⃣", "4+ students or friends and family: $87.55 by card · $85.00 with ACH"],
    ["🏫", "Next: you'll work out your own school's prices, privately, on your own screen."]] },
  { img: "shots/n/bt-quote3a.png", title: "What it looks like in Opus1", tag: "Tested in Hogwarts",
    text: "Slayla's quote in our Hogwarts test school ($113.30 lessons) with “3 students + ACH”: the discount line, the new total, and Add Discount greyed out. Each 50-minute lesson comes to $99.00.",
    marks: [{ x: 320, y: 306, n: 1, t: "The discount: 3 students + ACH" }, { x: 680, y: 361, n: 2, t: "Add Discount: greyed out after one" }, { x: 640, y: 385, n: 3, t: "Total due for the month" }] }
] };

/* ---------- Your school's prices: each director enters their own 50-minute rate (private, never shown to others) ---------- */
C.myrate = {
  title: "Your school's prices",
  ask: "Your school's 50-minute lesson price",
  help: "Enter the tuition before the card fee (like $100), or switch to the price Opus1 shows with the card fee included (like $103).",
  rows: [["none", "No discount"], ["ach", "ACH only"], ["s2", "2 students"], ["s2a", "2 students + ACH"], ["s3", "3 students"], ["s3a", "3 students + ACH"], ["s4", "4+ students"], ["s4a", "4+ students + ACH"], ["ff", "Friends and family"], ["ffa", "Friends and family + ACH"]],
  // Two quick checks built from the player's own price: [preset, question]
  checks: [["s3a", "A family enrolls 3 children and pays by ACH. What does each 50-minute lesson cost at your school?"],
           ["s2", "A family enrolls 2 children and pays by card. What does each 50-minute lesson cost?"]],
  stage: "Everyone is working out their own school's prices. Rates stay on their own screen."
};
// price of a preset at a given plan price (card fee included), rounded to the cent like Opus1
C.myrate.at = (plan, k) => cents(plan * (1 - PCT[k] / 100));
C.myrate.plan = (n, incl) => incl ? cents(n) : cents(n * 1.03);
/* ---------- Chapter 6 checks ---------- */
C.quiz.profiles = { title: "Check: family profiles", needs: ["profiles"], items: [
  { kind: "scenario", who: "dash", prompt: "Dash Major rings: “I want to sign up Minnie's twin, Mezzo.” Minnie is already a student. What do you do first?", options: ["Search “Major” and open Dash's profile", "Hover Clients › Add Client… and type Mezzo's details", "Add Mezzo as a dependent on Minnie's profile", "Ask Dash to fill in a new registration form"], a: 0,
    react: { 1: "Why is there a second Dash Major now? Is it me? Am I two people?", 2: "Minnie is SEVEN. She does not manage accounts.", 3: "Another form? I filled one in for Minnie. In 2024." },
    why: "Search first: Dash is already a client, so Mezzo joins his family. Adding straight away is how duplicates happen." },
  { kind: "check", who: "siobhan", prompt: "The registration says: Aoibhinn Fortissimo-Okonkwo. How do you enter her name?", options: ["Exactly as written: Aoibhinn, Fortissimo-Okonkwo", "Aoibhinn Okonkwo: one surname is enough", "Aoife Fortissimo-Okonkwo: it's easier to say", "AOIBHINN FORTISSIMO-OKONKWO, so it stands out"], a: 0,
    react: { 1: "Two surnames, one family. Both, please.", 2: "It's ee-VEEN. A-O-I-B-H-I-N-N. Not Aoife.", 3: "Why is my daughter shouting?" },
    why: "Names go in exactly as the family writes them. Opus1 accepts accents and hyphens and has no preferred-name field." },
  { kind: "scenario", who: "dash", prompt: "You notice Mezzo Major has two profiles. What do you do?", options: ["Leave both and escalate the duplicate to Operations", "Delete the newer one", "Merge them yourself", "Rename one “Mezzo Major (old)”"], a: 0,
    react: { 1: "Deleted? Was his lesson on that one?", 2: "Merged? What happened to his tokens?", 3: "Old? He's SEVEN." },
    why: "Never merge or delete records. Escalate duplicates so nothing attached to them is lost." }
] };

/* ---------- Chapter 6 missions ---------- */
C.dims = Object.assign(C.dims || {}, Object.fromEntries(["bt-book", "bt-book2", "bt-disc0", "bt-disc3a", "bt-payer", "bt-plan", "bt-presets", "bt-quote0", "bt-quote3a", "in-aoib", "in-siob", "nc-btns", "nc-links", "nc-mid", "nc-top", "tw-am", "tw-am2", "tw-clients", "tw-dash", "tw-dash2", "tw-search"].map(f => ["shots/n/" + f + ".png", [800, 500]])), { "shots/n/in-nomatch.jpg": [800, 600] });
C.missions.push(
  { id: "twin", area: "clients", title: "The Twin Job", base: 400,
    brief: "Dash Major wants to sign up Mezzo, Minnie's twin. Minnie is already a student. Add Mezzo to the family without making a duplicate.",
    steps: [
      { img: "shots/n/tw-clients.png", prompt: "Before adding anyone, check who's already here.", target: [432, 12, 665, 40], hint: "The box at the top of every screen.", tag: "search",
        wrong: [{ box: [680, 388, 768, 414], who: "dash", line: "Why is there a second Dash Major now? Is it me? Am I two people?", fb: "Add Client before searching is how duplicates happen. Search first.", lvl: 1 },
                { box: [64, 388, 678, 414], neutral: true, fb: "That search works too, but only on this page. The box at the top works from any screen." }] },
      { img: "shots/n/tw-search.png", prompt: "You typed “Major”. Open the parent's profile.", target: [432, 78, 665, 122], hint: "The parent, not the student.",
        wrong: [{ box: [432, 138, 665, 182], who: "dash", line: "That's Minnie. She's seven. I'm the one with the credit card.", fb: "Minnie is the student. Open Dash, the parent.", lvl: 0 }] },
      { img: "shots/n/tw-dash.png", spot: true, prompt: "Spot it: how many children are linked to Dash?", target: [318, 70, 438, 145], hint: "Top of the middle column.", tip: "One dependent: Minnie. Mezzo isn't in Opus1 yet, so adding him is right." },
      { img: "shots/n/tw-dash.png", prompt: "Start a new client for Mezzo.", target: [278, 13, 302, 39], hint: "The person-with-a-plus icon at the top.",
        wrong: [{ box: [24, 118, 48, 142], danger: { line: "A bin icon. On Dash's profile. What could possibly go wrong?" }, fb: "That's delete. Never delete a client's record." }] },
      { img: "shots/n/tw-am.png", prompt: "You typed Mezzo's name, then “Major” in Account Managers. Pick the right person.", target: [20, 264, 586, 318], hint: "The parent.",
        wrong: [{ box: [20, 320, 586, 374], who: "dash", line: "Minnie is SEVEN. She does not manage accounts. She barely manages her shoes.", fb: "Minnie is Mezzo's twin, a student. Account managers are parents or guardians.", lvl: 1 }] },
      { img: "shots/n/nc-btns.png", prompt: "Dash is linked. Create Mezzo's profile.", target: [20, 358, 98, 382], hint: "Bottom left.",
        wrong: [{ box: [102, 358, 294, 382], fb: "Create & Add Dependent is for adding a child to the person you're creating. Mezzo is the child.", lvl: 1 },
                { box: [298, 358, 536, 382], fb: "Dash already exists and is linked. Create & Add Account Manager would start another new person.", lvl: 1 }] },
      { img: "shots/n/tw-dash2.png", spot: true, prompt: "Back on Dash's profile. Spot it: the proof it worked.", target: [318, 70, 438, 145], hint: "Dependents.", tag: "review",
        tip: "Two dependents now: Minnie and Mezzo. One parent, one family, no duplicate.", good: { who: "dash", line: "Two kids, one me. Wait, is it Thursday?" } }
    ] },
  { id: "intake", area: "clients", title: "The Name Game", base: 400,
    brief: "Siobhán Fortissimo-Okonkwo is already a client with her partner Dmitri Okonkwo. Add their daughter: Aoibhinn Fortissimo-Okonkwo. Both parents manage the account.",
    steps: [
      { img: "shots/n/nc-top.png", prompt: "You're on New Client. Have you checked she isn't already here? Check now.", target: [432, 12, 665, 40], hint: "Search, top of the screen.", tag: "search",
        tip: "Searching first is how you'd catch a duplicate before making one. No Aoibhinn yet: safe to add her." },
      { img: "shots/n/nc-top.png", type: { prompt: "Type Aoibhinn's name exactly as the family wrote it: Aoibhinn Fortissimo-Okonkwo.", tag: "spell",
          fields: [{ label: "First name", box: [20, 128, 586, 156], answer: "Aoibhinn" }, { label: "Middle name", box: [20, 191, 586, 219], answer: "" }, { label: "Last name", box: [20, 254, 586, 282], answer: "Fortissimo-Okonkwo" }],
          who: "siobhan", line: "It's ee-VEEN. A-O-I-B-H-I-N-N. And both surnames, with the hyphen.", good: "Spelled perfectly. I may cry." },
        hint: "First: Aoibhinn. Last: Fortissimo-Okonkwo. Leave Middle empty." },
      { img: "shots/n/nc-links.png", prompt: "Scroll done. Link her parents: open the right field.", target: [20, 302, 586, 331], hint: "Parents manage the account.",
        wrong: [{ box: [20, 396, 586, 424], fb: "Dependents are a parent's children. Aoibhinn is the child: link her parents as Account Managers.", lvl: 1 },
                { box: [20, 236, 586, 266], fb: "Tags are labels for filtering. Parents go in Account Managers.", lvl: 0 }] },
      { choice: { prompt: "Who goes in Account Managers?", options: [
          { t: "Siobhán and Dmitri", ok: true, fb: "Both parents manage the account: both see the schedule and tokens." },
          { t: "Just Siobhán: she filled in the form", who: "dmitri", line: "Dmitri. Not Dimitri. And please add me to the account too.", fb: "Both parents manage the account. Add Dmitri as well." },
          { t: "Siobhán, Dmitri and Jaxxon, her brother", who: "siobhan", line: "Jaxxon is seven. He manages a sticker collection.", fb: "Brothers and sisters are not account managers. Only parents or guardians." }] } },
      { img: "shots/n/nc-btns.png", prompt: "Create Aoibhinn's profile.", target: [20, 358, 98, 382], hint: "Bottom left.",
        wrong: [{ box: [102, 358, 294, 382], fb: "Aoibhinn has no dependents. Create is enough.", lvl: 1 }, { box: [298, 358, 536, 382], fb: "Both parents already exist and are linked.", lvl: 1 }] },
      { img: "shots/n/in-aoib.png", spot: true, prompt: "Her new profile. Spot it: who manages her account?", target: [318, 70, 438, 152], hint: "Middle column, at the top.", tag: "review",
        tip: "DO and SNFO: Dmitri and Siobhán. Jaxxon shows under Peers.", good: { who: "siobhan", line: "Both of us, and every letter right. Thank you!" } }
    ] },
  { id: "bigscore", area: "clients", title: "The Big Score", base: 600, boss: true,
    brief: "Enroll Slayla Bachtalk: Beginner 50 min, Thursdays at 4:00 from {BT}, with Minerva McGonagall. Karen pays by ACH. Rizzmaninoff and Yappachino are next.",
    steps: [
      { img: "shots/n/bt-book.png", spot: true, prompt: "The booking form is filled in. Spot it: what makes this a weekly lesson, not a one-off?", target: [18, 378, 66, 404], hint: "A switch on the left.",
        tip: "Recurring is on: weekly, with no end date. (For a makeup you'd leave it off.)" },
      { img: "shots/n/bt-plan.png", spot: true, prompt: "The plan and quote. Spot it: who will be charged?", target: [94, 160, 392, 194], hint: "Payer.", tag: "payer",
        tip: "Opus1 filled in Jeff: the first account manager alphabetically. But Karen pays." },
      { img: "shots/n/bt-payer.png", prompt: "Choose the parent who pays.", target: [94, 262, 392, 318], hint: "Karen pays by ACH.",
        wrong: [{ box: [94, 202, 392, 258], who: "jeff", line: "Love that for me, but Karen handles billing.", fb: "Jeff is an account manager, but Karen pays.", lvl: 1 },
                { box: [94, 320, 392, 380], who: "slayla", line: "Bestie, I'm thirteen. I have four dollars and a gift card.", fb: "Slayla is the student. Karen is the parent who pays.", lvl: 1 }] },
      { img: "shots/n/bt-quote0.png", prompt: "Karen is the payer. Three children, paying by ACH: add the discount.", target: [638, 287, 722, 300], hint: "Inside the quote, on the right.",
        wrong: [{ box: [558, 368, 724, 394], who: "karen", line: "Full price? For THREE children?", fb: "Add the family's discount before enrolling.", lvl: 1 },
                { box: [374, 368, 546, 394], who: "karen", line: "Pay later is fine. Full price is not.", fb: "Add the discount first, whichever way you enroll.", lvl: 1 },
                { box: [214, 368, 362, 394], neutral: true, fb: "A proposal sends the family an offer to accept. Today you're enrolling directly." }] },
      { img: "shots/n/bt-presets.png", prompt: "Pick the preset.", target: [131, 228, 392, 255], hint: "Three children, paying by bank.",
        wrong: [{ box: [131, 199, 392, 226], who: "slayla", line: "Mom literally said bank transfer.", fb: "“3 students” is the card version. Karen pays by ACH.", lvl: 1 },
                { box: [131, 315, 392, 342], who: "slayla", line: "Imagine still not knowing how to add a sibling discount.", fb: "ACH alone misses the 3-student discount.", lvl: 1 },
                { box: [131, 140, 392, 197], who: "slayla", line: "There are three of us. Trust me, she counts.", fb: "Three students on one account take a 3-student preset.", lvl: 1 },
                { box: [131, 257, 392, 313], who: "slayla", line: "Four?? Did Mom have another kid on the way here?", fb: "4+ is for four or more students.", lvl: 1 },
                { box: [131, 344, 392, 370], who: "slayla", line: "We are family, not friends. Allegedly.", fb: "Friends and family is a different preset. Siblings take the students preset.", lvl: 1 }] },
      { img: "shots/n/bt-disc3a.png", prompt: "The preset filled in the rate and reason. Add it.", target: [592, 396, 700, 420], hint: "Bottom right of the window.",
        tip: "A preset fixes the rate: you don't type a number." },
      { img: "shots/n/bt-quote3a.png", spot: true, prompt: "Spot it: why can't you add the ACH discount on top?", target: [636, 354, 722, 368], hint: "Look at Add Discount now.",
        tip: "Add Discount is greyed out: one discount per enrollment. “3 students + ACH” already covers both." },
      { choice: { prompt: "Rizzmaninoff and Yappachino are next. What do they get?", options: [
          { t: "The same: “3 students + ACH” on each of their enrollments", ok: true, fb: "Every child on the account takes the same preset." },
          { t: "Yappachino gets ACH only: he's just 25 minutes", who: "yap", line: "I AM A STUDENT TOO! 67!", fb: "Lesson length doesn't change the preset. He's one of three students." },
          { t: "Nothing: Slayla's discount covers the family", who: "slayla", line: "So my brothers pay full price? Iconic. Wrong, but iconic.", fb: "Each enrollment has its own discount line. Add the preset to each child." }] },
        good: { who: "slayla", line: "Wait… you actually ate. No notes." } }
    ] }
);

/* ---------- the ending ---------- */
C.finale.takeaways = [
  ["🔍", "Search first, from any screen. Day View - By Staff gives one column per teacher."],
  ["✂️", "Cancel Appointment cancels one lesson. Choose Client cancellation and check the summary says a credit will be issued."],
  ["🎟️", "Read tokens by the From line, the visits and (used). Valid until is one year after the token was created. Say makeup lessons, never credit."],
  ["📅", "Book a makeup with Use on the token. The quote shows −1 credit(s): the token pays."],
  ["👨‍👩‍👧", "Add children to the family that's already there: names exactly as written, parents as Account Managers. Never merge or delete duplicates: escalate."],
  ["💳", "Enrollment: check the payer (Opus1 picks the first account manager), then one preset per child. The card fee is in the price: ACH payers get “+ ACH”."]];
C.finale.line = "Not bad, crew. The calendar's clean, the tokens add up, the Bachtalks are enrolled, and Slayla has no notes.";
C.missing = [];
})();
