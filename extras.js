// Grand Theft Opus — game date, live dates on the Hogwarts screens, character reactions, character art,
// the Bachtalk chapter (family introductions, boss reveal, Price Machine), secret Aura and the award ceremony.
(function () {
"use strict";
const C = window.GTO_CONTENT, B = window.GTO_BACKEND, G = window.GTO, E = G.esc;
const DAY = 864e5, MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ymd = (y, m, d) => new Date(y, m, d), add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const plusYear = d => new Date(d.getFullYear() + 1, d.getMonth(), d.getDate());
const ord = n => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
const money = v => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// The two capture days: Cora's screens (Thu Dec 3, 2026; her lessons Wed Dec 9, 16, 23) and the Bachtalk screens (Tue Dec 15, 2026; start Thu Jan 7, 2027).
const CAP = { old: ymd(2026, 11, 3), new: ymd(2026, 11, 15) }, L0 = ymd(2026, 11, 9), BT0 = ymd(2027, 0, 7);

/* ---------- the game date: every date follows the day you play ---------- */
let GD = null;
G.setGameDate = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); const t = m ? ymd(+m[1], +m[2] - 1, +m[3]) : (d => ymd(d.getFullYear(), d.getMonth(), d.getDate()))(new Date());
  if (GD && same(GD.T, t)) return;
  const k = Math.ceil((add(t, 3) - L0) / (7 * DAY));
  // The Bachtalks start on the first Thursday at least 3 days away whose month then has exactly 4 Thursdays left,
  // so the tested quote (4 × $113.30, −$57.20, $396.00) stays exactly as captured; only the dates move.
  let j = Math.max(0, Math.ceil((add(t, 3) - BT0) / (7 * DAY))), BT = add(BT0, 7 * j);
  const left = d => { let c = 0; for (let x = d; x.getMonth() === d.getMonth(); x = add(x, 7)) c++; return c; };
  while (left(BT) !== 4) { j++; BT = add(BT0, 7 * j); }
  const thu = []; for (let d = BT; d.getMonth() === BT.getMonth(); d = add(d, 7)) thu.push(d);
  GD = { T: t, k, j, V: plusYear(t), L0: add(L0, 7 * k), BT, n: thu.length, thu };
  retimeContent();
};
G.gd = () => GD;
// Map a date printed in a capture (or written in the content) to the game's calendar.
function mapDate(d, cap) {
  if (!GD) G.setGameDate("");
  if (same(d, CAP[cap])) return GD.T;
  if (same(d, plusYear(CAP[cap]))) return GD.V;
  if (cap === "old" && same(d, ymd(2027, 11, 9))) return plusYear(GD.L0); // "one year from the lesson"
  if (cap === "old" && same(d, ymd(2026, 11, 31))) return ymd(GD.T.getFullYear(), 11, 31); // "the end of the year"
  return add(d, 7 * (cap === "new" ? GD.j : GD.k));
}
const MRE = "(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DRE = new RegExp(`((?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|Mon|Tue|Wed|Thu|Fri|Sat|Sun)?(,? )?\\b${MRE} (\\d{1,2})(st|nd|rd|th)?(,? (20\\d\\d))?\\b`, "g");
const NRE = /\b(\d{1,2})( ?\/ ?)(\d{1,2})( ?\/ ?)(20\d\d)\b/;
const monIdx = s => MON.findIndex(m => s.slice(0, 3) === m);
// Rewrite one printed or written date, keeping its style (weekday, month and day format, year).
function restyle(text, cap) {
  let m = NRE.exec(text);
  if (m) { const d = mapDate(ymd(+m[5], +m[1] - 1, +m[3]), cap); return text.replace(NRE, `${d.getMonth() + 1}${m[2]}${d.getDate()}${m[4]}${d.getFullYear()}`); }
  return text.replace(DRE, (all, wd, sep, mon, day, suf, yr, y) => {
    const mi = monIdx(mon), year = y ? +y : (mi === 0 ? 2027 : 2026); if (year < 2026) return all; // birthdays and history stay as written
    const d = mapDate(ymd(year, mi, +day), cap);
    const w = wd ? (wd.length > 3 ? WD[d.getDay()] : WD[d.getDay()].slice(0, 3)) + (sep || " ") : (sep || "");
    const mo = mon.length > 3 ? MONTH[d.getMonth()] : MON[d.getMonth()];
    const dd = suf ? ord(d.getDate()) : day.length === 2 && day[0] === "0" ? String(d.getDate()).padStart(2, "0") : String(d.getDate());
    return w + mo + " " + dd + (yr ? yr.replace(/20\d\d/, d.getFullYear()) : "");
  });
}
G.restyle = restyle;
// Tokens for the Bachtalk chapter, which starts on the first Thursday at least three days after the game date.
function tokens(s) {
  const f = d => `${MON[d.getMonth()]} ${d.getDate()}`;
  return s.replace(/\{(\w+)\}/g, (all, k) => ({
    TODAY: `${WD[GD.T.getDay()]} ${f(GD.T)}`, BT: `Thursday ${f(GD.BT)}`, BTY: `${f(GD.BT)}, ${GD.BT.getFullYear()}`, BTN: String(GD.n), BTMONTH: MONTH[GD.BT.getMonth()],
    BTDATES: GD.thu.map(d => d.getDate()).join(", ").replace(/, (\d+)$/, " and $1"), BTNW: ["no", "one", "two", "three", "four", "five"][GD.n] || String(GD.n),
    T50: money(99 * GD.n), T25: money(63 * GD.n), TALL: money(261 * GD.n), L50: money(113.3 * GD.n), D50: money(14.3 * GD.n)
  })[k] ?? all);
}
// Every string in the content that holds a date or a token is kept in its original form and re-written for the game date.
const orig = [];
(function scan(o) { if (!o || typeof o !== "object") return; Object.keys(o).forEach(k => { const v = o[k]; if (typeof v === "string") { if (/\{[A-Z0-9]+\}/.test(v) || new RegExp(MRE + " \\d").test(v)) orig.push([o, k, v]); } else if (typeof v === "object") scan(v); }); })(C);
function retimeContent() { orig.forEach(([o, k, v]) => { o[k] = tokens(restyle(v, /\{BT|Bachtalk/.test(v) ? "new" : "old")); }); }

/* ---------- live dates laid over the real screenshots (the pictures themselves are never edited) ---------- */
G.overlayText = (src, it) => {
  if (!GD) G.setGameDate("");
  const info = (window.GTO_DATES || {})[src]; if (!info) return "";
  if (it.m) return { x: `${GD.n} x $113.30`, line: money(113.3 * GD.n), total: money(113.3 * GD.n), disc: "-" + money(14.3 * GD.n), total3: money(99 * GD.n) }[it.m];
  return restyle(it.o, info.cap);
};
// Font size (in capture pixels) so the printed text fills its box the way the original did: sized from the original
// text's width, never taller than the box. The new text then uses the same size, shrunk only if it's longer.
const mctx = document.createElement("canvas").getContext("2d");
function fitSize(t, orig, w, h, s0) {
  mctx.font = "500 100px Montserrat, Inter, sans-serif";
  const wo = mctx.measureText(orig).width || 1, wt = mctx.measureText(t).width || 1;
  let f = Math.min((w - 5) / wo * 100, (h - 2) * .86, s0 * 1.05);
  if (wt / 100 * f > w - 3) f = (w - 3) / wt * 100;
  return Math.max(6, f);
}
// The same date text at the capture's own size (used inside the magnifier, which scales it with the picture).
G.dateSpans = src => { const info = (window.GTO_DATES || {})[src]; if (!info) return "";
  return `<span class="dlayer">${info.o.map(it => { const [x0, y0, x1, y1] = it.b, t = G.overlayText(src, it); return `<span class="dt" style="left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;background:${it.bg};color:${it.c};font-size:${fitSize(t, it.o || t, x1 - x0, y1 - y0, it.s)}px">${E(t)}</span>`; }).join("")}</span>`; };
function layoutOverlays(img, layer) {
  const src = img.getAttribute("data-src") || img.getAttribute("src"), info = (window.GTO_DATES || {})[src]; if (!info) return;
  const cw = img.clientWidth, ch = img.clientHeight; if (!cw || !ch) return;
  const cs = getComputedStyle(img), fit = cs.objectFit, sc = fit === "contain" ? Math.min(cw / info.w, ch / info.h) : cw / info.w;
  const ox = fit === "contain" && !/^0|left/.test(cs.objectPosition) ? (cw - info.w * sc) / 2 : 0, oy = fit === "contain" && !/ 0|top/.test(cs.objectPosition) ? (ch - info.h * sc) / 2 : 0;
  const r0 = img.getBoundingClientRect(), rp = layer.parentElement.getBoundingClientRect(), bx = r0.left - rp.left + ox, by = r0.top - rp.top + oy;
  layer.innerHTML = info.o.map(it => { const [x0, y0, x1, y1] = it.b, t = G.overlayText(src, it), f = fitSize(t, it.o || t, x1 - x0, y1 - y0, it.s); return `<span class="dt" style="left:${bx + x0 * sc}px;top:${by + y0 * sc}px;width:${(x1 - x0) * sc}px;height:${(y1 - y0) * sc}px;background:${it.bg};color:${it.c};font-size:${f * sc}px">${E(t)}</span>`; }).join("");
}
const ro = "ResizeObserver" in window ? new ResizeObserver(es => es.forEach(e => { const L = e.target._dlayer; if (L) layoutOverlays(e.target, L); })) : null;
// Finds every capture in `root` that has printed dates and puts the game-day text over each one.
G.decorateDates = root => {
  (root || document).querySelectorAll("img").forEach(img => {
    const src = img.getAttribute("src"); if (!(window.GTO_DATES || {})[src]) { if (img._dlayer) { img._dlayer.innerHTML = ""; } return; }
    let host = img.parentElement; if (getComputedStyle(host).position === "static") host.style.position = "relative";
    let L = img._dlayer; if (!L || L.parentElement !== host) { L = document.createElement("span"); L.className = "dlayer"; img.after(L); img._dlayer = L; if (ro) ro.observe(img); }
    const go = () => layoutOverlays(img, L); if (img.complete && img.naturalWidth) go(); img.addEventListener("load", go);
    requestAnimationFrame(go); setTimeout(go, 400);
  });
};

/* ---------- characters ---------- */
G.art = (id, scale) => (window.GTO_ART && window.GTO_ART[id]) ? window.GTO_ART[id](scale) : "";
G.face = id => (window.GTO_FACE ? window.GTO_FACE(id) : "");
G.person = id => (C.people || {})[id] || { name: id, color: "#888" };
// A character pops up on this player's screen only, reacting to the real consequence of what they just did.
let cameoT = null;
G.cameo = (who, line, why, good, ms) => {
  const p = G.person(who); document.querySelectorAll(".cameo").forEach(x => x.remove()); clearTimeout(cameoT);
  const el = document.createElement("div"); el.className = "cameo" + (good ? " good" : ""); el.setAttribute("role", "status");
  el.innerHTML = `<div class="cface" style="border-color:${good ? "var(--good)" : p.color}">${G.face(who)}</div><div class="csay"><div class="cnm" style="color:${p.color}">${E(p.name)}</div><div class="cq">${E(line)}</div>${why ? `<span class="cwhy">${E(why)}</span>` : ""}</div>`;
  el.onclick = () => { el.classList.add("out"); setTimeout(() => el.remove(), 320); };
  document.body.appendChild(el); if (!good) G.sfx.bad(); cameoT = setTimeout(() => el.onclick(), ms || (good ? 4200 : 7000));
};
// Who appears at the start of each chapter: a strip of the characters the chapter's scenarios belong to.
G.castStrip = n => { const ids = (C.chapterCast || {})[n] || []; if (!ids.length) return ""; return `<div class="caststrip">${ids.map((id, i) => { const p = G.person(id); return `<div class="cs rise" style="animation-delay:${.2 + i * .15}s;color:${p.color}"><div class="csart">${G.art(id, .62)}</div><b>${E(p.name)}</b><span class="dim">${E(p.tag)}</span></div>`; }).join("")}</div>`; };

/* ---------- the Price Machine (Chapter 7): the discount rules, played on each player's own screen ---------- */
const P = C.price;
const PICKS = ["ach", "s2", "s2a", "s3", "s3a", "s4", "s4a", "ff", "ffa"];
G.priceUnit = (kid, pick) => { const k = P.kids.find(x => x.id === kid), t = P.shown[pick || "none"]; return t ? t[k.len] : null; };
// picks = {kid: preset}; res = C.price.grade result once locked (only shown to this player)
G.priceMachineHTML = (picks, locked, res, say) => {
  const n = GD ? GD.n : 4;
  const lanes = P.kids.map(k => { const pk = picks[k.id] || "none", pr = P.presets.find(x => x.id === pk), u = G.priceUnit(k.id, pk), ach = /a$|^ach$/.test(pk), sib = (pk.match(/^s(\d)/) || [])[1];
    const ok = res ? res.byKid[k.id] : null;
    return `<div class="lane ${ok === true ? "ok" : ok === false ? "bad" : ""}"><div class="who"><div class="av">${G.face(k.id)}</div><div><b>${E(k.name)}</b><span>${E(k.sub)}</span></div></div>
      <div class="stack"><div class="layer base"><span>Plan price (3% card fee included)</span><b>${money(P.shown.none[k.len])}</b></div>
        <div class="layer fee ${ach ? "on" : "off"}"><span>${ach ? "+ ACH: card fee taken off" : "Card fee (3%) still in"}</span><b>${ach ? "✓" : "·"}</b></div>
        <div class="layer disc ${sib || /^ff/.test(pk) ? "on" : "off"}"><span>${sib ? `${sib === "4" ? "4+" : sib} students: ${({ 2: 5, 3: 10, 4: 15 })[sib]}% off` : /^ff/.test(pk) ? "Friends and family: 15% off" : "No family discount"}</span><b>${sib || /^ff/.test(pk) ? "✓" : "·"}</b></div></div>
      <div class="presetpick">${PICKS.map(id => `<button class="chip ${pk === id ? "on" : ""}" data-pk="${k.id}" data-pv="${id}" ${locked ? "disabled" : ""}>${E(P.presets.find(x => x.id === id).label)}</button>`).join("")}<button class="chip add" data-pk="${k.id}" data-pv="__stack" ${locked ? "disabled" : ""}>+ another discount</button></div>
      <div class="price"><small>${E(pr.label)} · per lesson</small><span class="big">${u != null ? money(u) : "?"}</span></div></div>`; }).join("");
  const units = P.kids.map(k => G.priceUnit(k.id, picks[k.id])), total = units.every(x => x != null) ? money(units.reduce((a, b) => a + b, 0) * n) : "?";
  return `<div class="pm"><aside class="rules"><h2>Discounts in 3 rules</h2><ol>${P.rules.map(r => `<li><b>${E(r[0])}</b><span>${E(r[1])}</span></li>`).join("")}</ol><div class="pmvs"><b>Not like iClassPro:</b> ${E(P.notLike)}</div></aside>
    <div class="machine"><div class="mhead"><h2>The Price Machine</h2><div class="brief">${E(P.brief)}</div></div><div class="lanes">${lanes}</div>
    <div class="totals"><div>${E(GD ? MONTH[GD.BT.getMonth()] : "")}, ${n} Thursdays<br><span class="sum">${total}</span></div><div class="slay"><div class="face">${G.face("slayla")}</div><div class="say" id="pmsay">${say || E(P.idle)}</div></div>
    ${locked ? `<div class="grid" style="gap:6px;justify-items:end"><div class="pill" style="font-size:16px">${res && res.right ? "✅ Locked in: right!" : "🔒 Locked in"}</div>${res && !res.right ? `<button class="btn ghost sm" id="pmagain">Try again (practice)</button>` : ""}</div>` : `<button class="btn teal" id="pmlock">Lock it in</button>`}</div>
    <p class="dim pmnote">Prices follow Payam's pricing decisions for Opus1 (December 2026).</p></div></div>`;
};

/* ---------- shared main view for the new phases (Stage and players) ---------- */
const base = G.renderMain; const castSeen = {};
G.renderMain = (S, players, o = {}) => {
  if (S && S.gdate) G.setGameDate(S.gdate);
  const v = S.view || {}, ph = S.phase, P_ = !!o.player;
  if (ph === "chapter") return base(S, players, o).replace(/(<div class="grid" style="gap:14px;align-content:start">)/, `$1${G.castStrip(v.n)}`);
  if (ph === "cast") {
    const F = C.families[v.fam], st = v.stage || 0, ck = S.step + ":" + v.fam + ":" + st; if (!castSeen[ck]) castSeen[ck] = Date.now(); const walk = Date.now() - castSeen[ck] < 1500;
    if (st < 2) {
      const sp = F.members.find(m => m.id === v.spot);
      return `<div class="famstage ${sp ? "focus" : ""}"><div class="city"><div class="sun"></div><div class="skyline"></div><div class="ground"></div></div>
        <div class="title-card"><div class="kicker">${E(F.kicker)}</div><h1>${E(F.title)}</h1><p>${E(st === 1 ? F.one_more : F.tagline)}</p></div>
        ${F.members.map((m, i) => `<div class="char ${walk ? "walkin" : "still"} ${v.spot === m.id ? "lit" : ""} ${m.id === "yap" ? "yapper" : ""}" style="left:calc(${m.x * 100}% - 60px);color:${m.color};--from:${i % 2 ? "70vw" : "-70vw"};animation-delay:${i * .3}s">${G.art(m.id)}<div class="shadow"></div></div>`).join("")}
        ${sp ? `<div class="profile" style="border-color:${sp.color};${sp.x > .5 ? "left:4%" : "right:4%"}"><h2 style="color:${sp.color}">${E(sp.name)}</h2><div class="role">${E(sp.role)}</div><dl>${Object.entries(sp.file).map(([k, x]) => `<dt>${E(k)}</dt><dd>${E(x)}</dd>`).join("")}</dl><q>${E(sp.q)}</q></div>` : ""}
        ${st === 1 ? `<div class="onemore">ONE MORE CHILD TO ADD…</div>` : ""}</div>`;
    }
    const b = F.boss;
    return `<div class="bossstage lit"><div class="spot"></div><div class="unlock"><div class="k">⚠ FINAL BOSS UNLOCKED ⚠</div><h2>${E(b.name)}</h2><div class="stars">${[0, 1, 2, 3, 4].map(i => `<i class="on" style="animation-delay:${1.1 + i * .18}s">★</i>`).join("")}</div></div>
      <div class="mugline"><b>Wanted for</b>${E(b.wanted)}</div><div class="char bossart">${G.art(b.id, 1.4)}<div class="shadow"></div></div>
      <div class="dossier"><dl>${Object.entries(b.file).map(([k, x]) => `<dt>${E(k)}</dt><dd>${E(x)}</dd>`).join("")}</dl><q>${E(b.q)}</q></div><div class="glitch go"></div><div class="scan"></div></div>`;
  }
  if (ph === "price") {
    if (P_) return o.priceHTML || "";
    const n = Object.keys(players).length, cnts = v.counts || {};
    return `<div class="pboard"><div class="pbig"><div class="ring" style="--p:${(v.n || 0) / Math.max(1, v.tot ?? n) * 100}"><b>${v.n || 0}/${v.tot ?? n}</b><span>locked in</span></div><div class="dim" style="text-align:center">On your own screen: the Price Machine.<br>Stuck? Press “Ask for help”.</div></div>
      <div class="lanesum"><h3>The Price Machine</h3><div class="pmrules">${P.rules.map((r, i) => `<div class="pr"><span class="n">${i + 1}</span><div><b>${E(r[0])}</b><span class="dim">${E(r[1])}</span></div></div>`).join("")}</div></div>
      <div class="slaybox"><div class="f">${G.face("slayla")}</div><div class="s">${E(P.stageIdle)}</div></div></div>`;
  }
  if (ph === "myrate") {
    if (P_) return o.myrateHTML || "";
    const M = C.myrate, pl = M.plan(100, false), n = Object.keys(players).length;
    return `<div class="pboard"><div class="pbig"><div class="ring" style="--p:${(v.n || 0) / Math.max(1, v.tot ?? n) * 100}"><b>${v.n || 0}/${v.tot ?? n}</b><span>done</span></div><div class="dim" style="text-align:center">${E(M.stage)}</div></div>
      <div class="lanesum"><h3>${E(M.title)}</h3><p class="dim" style="margin:-4px 0 10px">The $100 example: what each preset costs per 50-minute lesson.</p><table class="mrtab">${M.rows.map(([k, l]) => `<tr><td>${E(l)}</td><td>${money(M.at(pl, k))}</td></tr>`).join("")}</table></div>
      <div class="slaybox"><div class="f">${G.face("karen")}</div><div class="s">Karen: “I'd like that in writing. With my school's prices.”</div></div></div>`;
  }
  if (ph === "price-results") {
    const t = v.top, roast = t ? P.roast[t.k] : null;
    return `<div class="presults"><div class="rtitle">The results</div>
      <div class="rc"><div class="k">RIGHT FIRST TIME</div><div class="v">${v.locked ? Math.round(v.first / v.locked * 100) : 0}%</div><div class="t">${v.first} of the ${v.locked} who locked in picked “3 students + ACH” for all three kids first time.</div></div>
      <div class="rc"><div class="k">MOST COMMON MISTAKE</div>${t ? `<div class="t"><b>${E(P.mistakeLabel[t.k])}</b> (${t.n} ${t.n === 1 ? "pick" : "picks"}). ${E(roast[1])}</div><div class="sl">Slayla: “${E(roast[0])}”</div>` : `<div class="t">Nobody made one. Suspicious.</div><div class="sl">Slayla: “Wait… you actually ate. No notes.”</div>`}</div>
      <div class="rc"><div class="k">THE RIGHT ANSWER · 3 STUDENTS + ACH</div><table>${P.kids.map(k => `<tr><td>${E(k.name)} · ${k.len} min</td><td>${money(k.len === 50 ? 99 : 63)}</td></tr>`).join("")}<tr><td>${E(MONTH[GD.BT.getMonth()])} (${GD.n} Thursdays)</td><td>${money(261 * GD.n)}</td></tr></table></div></div>`;
  }
  if (ph === "aura") return `<div class="aurastage"><div class="tc-k">Secret Aura</div><h2 class="aurat">Your Aura has been revealed</h2><p class="lede">All game long, you've been earning secret Aura for clean clicks, good catches and getting things right first time. It never touched your coins.</p>
      ${v.top ? `<div class="card hilite" style="max-width:520px;margin:10px auto 0"><div class="tc-k">Certified Opus Baddie</div><div class="hl-big">${E(v.top.emoji)} ${E(v.top.name)}</div><div class="dim">The most Aura in the room</div></div>` : ""}
      <p class="dim" style="margin-top:16px">${P_ ? "" : "Check your own screen for your Aura and where it came from."}</p></div>`;
  if (ph === "awards") {
    const list = v.list || [], i = v.i ?? -1, a = list[i];
    if (i < 0) return `<div class="aurastage"><div class="tc-k">The award ceremony</div><h2 class="aurat">Everyone's walking away with something</h2><p class="lede">${list.length} awards. Every player gets at least one.</p></div>`;
    return `<div class="awardstage"><div class="tc-k">Award ${i + 1} of ${list.length}</div><div class="awardcard rise"><div class="awt">${E(a.t)}</div><div class="awwho">${E(a.emoji)} ${E(a.name)}</div><div class="dim">${E(a.d)}</div></div>
      <div class="awrest">${list.slice(0, i).map(x => `<span class="pill">${E(x.emoji)} ${E(x.t)}</span>`).join("")}</div></div>`;
  }
  if (ph === "finale") return base(Object.assign({}, S, { view: Object.assign({}, v, { awards: [] }) }), players, o);
  if (ph === "quiz" || ph === "quiz-reveal") {
    const it = G.quizItem(v), html = base(S, players, o);
    if (!it.who) return html;
    const p = G.person(it.who);
    return `<div class="qwho"><div class="qwart" style="color:${p.color}">${G.art(it.who, .8)}<b>${E(p.name)}</b></div><div>${html}</div></div>`;
  }
  return base(S, players, o);
};
const baseAfter = G.afterMain;
G.afterMain = (root, S, changed) => {
  baseAfter(root, S, changed); G.decorateDates(root);
  if (G.zoomBind) G.zoomBind(root);
};
})();
