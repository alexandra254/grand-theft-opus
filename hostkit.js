// Grand Theft Opus — what the host needs at every moment: the mode (present / players working / regroup),
// a one-line cue, what to say, the answer key and what players are seeing. Used by the Stage bar and the phone remote.
(function () {
"use strict";
const C = window.GTO_CONTENT;
const G = () => window.GTO;
const strip = s => String(s || "").replace(/\s+/g, " ").trim();

// Which phases are "players working" (they act on their own screens) and which are "regroup" (results, talk it through).
const WORK = ["quiz", "bluff-write", "bluff-vote", "majority", "missions", "quip", "wager", "price", "myrate"];
const REGROUP = ["quiz-reveal", "bluff-reveal", "majority-reveal", "quip-result", "wager-reveal", "standings", "price-results", "learn"];
const modeOf = ph => WORK.includes(ph) ? "work" : REGROUP.includes(ph) ? "regroup" : "present";

function slideSay(deck, i) {
  const sl = ((C.teach[deck] || {}).slides || [])[i] || {};
  if (sl.say) return sl.say;
  const out = [strip(sl.title)];
  if (sl.text) out.push(strip(sl.text));
  (sl.points || []).forEach(p => out.push(strip(p[1])));
  (sl.marks || []).forEach(m => out.push(`${m.n}. ${strip(m.t)}`));
  return out;
}

// d = { S, E, players, present, done(u) } from the host engine
function info(d) {
  const S = d.S, v = S.view || {}, ph = S.phase, st = (C.script[S.step] || {}), n = d.present.length;
  const cnt = (k, what) => `${k || 0} of ${v.tot ?? n} ${what}`;
  const o = { mode: modeOf(ph), cue: "", sub: "", say: [], answer: "", see: "", ctx: [] };
  if (ph === "lobby") {
    o.cue = "Welcome everyone while they join"; o.sub = `${Object.keys(d.players).length} joined · paste the player link in Zoom chat`;
    o.say = C.host.lobby; o.see = "Joining with an alias, then a silly warm-up quip.";
  } else if (ph === "chapter") {
    o.cue = `Introduce Chapter ${v.n}: ${v.title}`; o.sub = "Then press Next to start the chapter.";
    o.say = [`By the end: ${strip(v.goal)}`].concat(((C.chapterCast || {})[v.n] || []).map(id => `Meet ${C.people[id].name}: ${C.people[id].intro}`));
    o.see = "The chapter title and goal.";
  } else if (ph === "teach") {
    const D = C.teach[v.deck] || { slides: [] };
    o.cue = `Present: ${D.title} · slide ${(v.i || 0) + 1} of ${D.slides.length}`; o.say = slideSay(v.deck, v.i || 0);
    o.see = "The same slide on their own screen."; o.sub = "Next moves to the next slide.";
  } else if (ph === "quiz" || ph === "quiz-reveal") {
    const it = G().quizItem(v);
    if (ph === "quiz") { o.cue = v.n >= (v.tot ?? n) && n ? "Everyone's answered: reveal the answer" : `Players are answering · ${cnt(v.n, "answered")}`; o.sub = "It reveals by itself when everyone has answered or time runs out."; o.ready = v.n >= (v.tot ?? n) && n > 0; }
    else { o.cue = "Regroup: talk through the answer"; o.sub = `Question ${(v.i || 0) + 1} of ${v.of}`; }
    o.answer = `${strip(it.options[it.a])}`; o.say = [strip(it.why)].concat(it.reply ? [`What you could say: ${strip(it.reply)}`] : []);
    o.see = ph === "quiz" ? "The question and the options; they answer privately." : "The right answer, how the room voted, and the why.";
  } else if (ph === "bluff-write") {
    const q = C.bluffs[v.qi]; o.cue = `Players are writing fake answers · ${cnt(v.n, "in")}`; o.answer = strip(q.truth);
    o.say = ["Strike anything inappropriate on this phone before voting.", "Then press Next to start the vote."]; o.see = "The question and a box for their fake answer."; o.mod = "bluff";
  } else if (ph === "bluff-vote") {
    const q = C.bluffs[v.qi]; o.cue = `Players are voting · ${cnt(v.n, "votes in")}`; o.answer = strip(q.truth); o.see = "Every answer, mixed up; they pick the real one and bet."; o.say = ["It reveals when everyone has voted or time runs out."];
  } else if (ph === "bluff-reveal") {
    const q = C.bluffs[v.qi]; o.cue = (v.rev || 0) < (v.order || []).length ? "Reveal the fakes one by one" : "The truth is out"; o.answer = strip(q.truth); o.say = ["Each Next knocks out one fake and shows who it fooled.", "Then the explanation."]; o.see = "The same reveal.";
  } else if (ph === "learn") {
    o.cue = `Explain: ${strip(v.title)}`; o.say = [strip(v.body)]; o.see = "The same explanation.";
  } else if (ph === "majority" || ph === "majority-reveal") {
    o.cue = ph === "majority" ? `Players are picking · ${cnt(v.n, "in")}` : "Regroup: the room has spoken"; o.say = ph === "majority" ? ["No right answer: they score by predicting the room's favourite."] : C.majority.options.map(x => `${x.t}: ${x.learn}`);
    o.see = ph === "majority" ? "Their favourite, then a prediction and a bet." : "The bars.";
  } else if (ph === "missions") {
    const ms = (v.ids || []).map(id => G().mission(id)), dn = Object.values(v.done || {}).reduce((a, b) => a + b, 0), tot = (v.total || n) * ms.length;
    o.cue = dn >= tot && tot ? "Everyone's done: press Next to move on" : `Players are on their missions · ${dn} of ${tot} done`; o.ready = dn >= tot && tot > 0;
    o.sub = "Self-paced on their own screens. Watch for ✋ help and ⚠ stuck."; o.see = "Their own click-through on real Hogwarts screens, with hints.";
    o.say = ms.map(m => `${m.title}: ${strip(m.brief)}`);
    o.answer = ms.map(m => `${m.title}: ` + m.steps.map((s, i) => `${i + 1}. ${strip(s.hint || (s.choice ? s.choice.options.find(x => x.ok)?.t : s.prompt))}`).join(" · ")).join("  |  ");
  } else if (ph === "quip" || ph === "quip-result") {
    o.cue = ph === "quip" ? `Players are voting · ${cnt(v.n, "votes in")}` : "Regroup: the winner"; o.say = ["Authors stay anonymous. Read both out for fun."]; o.see = ph === "quip" ? "Two answers; they vote for the funnier one." : "The votes.";
  } else if (ph === "standings") {
    o.cue = "Regroup: standings"; o.say = ["Shout out the biggest climber and anyone on a streak."].concat(v.next ? [`Up next: ${v.next}`] : []); o.see = "Their own rank and coins.";
  } else if (ph === "wager-bonus") {
    o.cue = "Present: The Last Score"; o.say = ["One question. They bet some of their coins.", "Nobody drops below 500."]; o.see = "The Last Score intro.";
  } else if (ph === "wager" || ph === "wager-reveal") {
    o.cue = ph === "wager" ? `Players are betting · ${cnt(v.n, "wagers locked")}` : "Regroup: the vault opens"; o.answer = strip(C.wager.options[C.wager.answer]); o.say = [strip(C.wager.learn)]; o.see = ph === "wager" ? "The question, an answer and a wager." : "Right or busted, with their coins.";
  } else if (ph === "podium") {
    o.cue = (v.rev || 0) < 3 ? "Present: reveal the podium" : "The podium is complete"; o.say = ["Each Next reveals one place: 3rd, 2nd, then 1st."]; o.see = "The same podium, plus their own finishing place.";
  } else if (ph === "aura") {
    o.cue = "Present: the secret Aura reveal"; o.say = ["Everyone has been earning secret Aura all game.", "Their own Aura is on their own screen. It never changed the podium."]; o.see = "Their own Aura total and where it came from.";
  } else if (ph === "awards") {
    o.cue = `Present: award ${(v.i || 0) + 1} of ${(v.list || []).length}`; o.say = ["Read the award and the alias. Everyone gets at least one."]; o.see = "The same award card; their own awards on their screen.";
  } else if (ph === "finale") {
    o.cue = "Present: mission complete"; o.say = C.finale.takeaways.map(t => `${t[0]} ${t[1]}`); o.see = "The recap and their own results.";
  } else if (ph === "cast") {
    const F = C.families[v.fam], stage = v.stage || 0;
    if (stage === 0) { o.cue = "Your turn: introduce the family"; o.sub = "Tap each family member to put their file on screen."; o.ctx = F.members.map(m => ({ id: m.id, label: m.name.split(" ")[0], on: v.spot === m.id, done: (v.shown || []).includes(m.id) })); o.say = F.members.map(m => `${m.name.split(" ")[0]}: ${m.say}`); o.ready = (v.shown || []).length >= F.members.length; }
    else if (stage === 1) { o.cue = "Your turn: reveal the final boss"; o.sub = "One tap reveals her on every screen at once."; o.say = F.boss.build; }
    else { o.cue = "Final boss unlocked"; o.sub = "Let it land, then explain the discounts."; o.say = F.boss.after; }
    o.see = stage < 2 ? "The same screen. Each person you introduce goes into their Family file." : "The reveal. Slayla is added to their Family file.";
  } else if (ph === "myrate") {
    const done = v.n >= (v.tot ?? n) && n > 0;
    o.cue = done ? "Everyone's done: on to the Price Machine" : `Players are working out their own school's prices · ${cnt(v.n, "done")}`;
    o.ready = done;
    o.say = ["Everyone types their own school's 50-minute price, privately.", "Their screen shows every preset at their price, then two quick checks.", "Rates never appear on the shared screen."];
    o.answer = "3 students + ACH = 90% of the tuition (before the card fee). 2 students by card = 95% of the price with the card fee.";
    o.see = "A box for their 50-minute price, their own table of every preset, then two quick questions.";
  } else if (ph === "price" || ph === "price-results") {
    const P = C.price;
    o.cue = ph === "price" ? (v.n >= (v.tot ?? n) && n ? "Everyone's ready: reveal the results" : `Players are completing the Price Machine · ${cnt(v.n, "locked in")}`) : "Regroup: talk through the results";
    o.ready = ph === "price" && v.n >= (v.tot ?? n) && n > 0;
    o.answer = P.answerText(); o.say = ph === "price" ? ["Nothing to present: they work on their own screens.", "You can reveal early: unfinished players see the answer with everyone else."] : P.debrief;
    o.see = ph === "price" ? "Their own Price Machine, with the Family file and the 3 rules one tap away." : "The results, plus their own picks.";
  }
  if (!o.cue) o.cue = "Press Next to continue";
  return o;
}

window.GTO_HOSTKIT = { info, modeOf, WORK, REGROUP };
})();
if (window.GTO) window.GTO.HK = window.GTO_HOSTKIT;
