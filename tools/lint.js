// Content lint: node tools/lint.js — teach-before-test order, images exist, hotspots inside images, answers in range.
const fs = require("fs"), path = require("path"); global.window = {};
require(path.join(__dirname, "..", "content.js")); require(path.join(__dirname, "..", "content2.js")); const C = window.GTO_CONTENT;
const err = []; const taught = new Set();
const dims = src => (C.dims || {})[src] || (/shots\/hd\//.test(src) ? [1600, 1000] : src === "shots/dash-credits.jpg" ? [750, 255] : [800, 500]);
const img = (src, where) => { if (!fs.existsSync(path.join(__dirname, "..", src))) err.push(`${where}: missing image ${src}`); };
const inBox = (b, src, where) => { const [w, h] = dims(src); if (!b || b.length !== 4 || b[0] < 0 || b[1] < 0 || b[2] > w || b[3] > h || b[0] >= b[2] || b[1] >= b[3]) err.push(`${where}: box ${JSON.stringify(b)} outside ${src}`); };
C.script.forEach((s, i) => {
  const at = `step ${i + 1}`;
  if (s.t === "teach") { const D = C.teach[s.deck]; if (!D) return err.push(`${at}: no deck ${s.deck}`); taught.add(s.deck);
    D.slides.forEach((sl, k) => { if (sl.img) { img(sl.img, `${s.deck}#${k + 1}`); const [w, h] = dims(sl.img); (sl.marks || []).forEach(m => { if (m.x < 0 || m.x > w || m.y < 0 || m.y > h) err.push(`${s.deck}#${k + 1}: mark ${m.n} off image`); }); } }); }
  if (s.t === "quiz") { const Q = C.quiz[s.set]; if (!Q) return err.push(`${at}: no quiz ${s.set}`);
    (Q.needs || []).forEach(n => { if (!taught.has(n)) err.push(`${at}: quiz "${s.set}" tests "${n}" before it is taught`); });
    Q.items.forEach((it, k) => { if (it.img) img(it.img, `${s.set}#${k + 1}`); if (!(it.a >= 0 && it.a < it.options.length)) err.push(`${s.set}#${k + 1}: answer out of range`); if (!it.why) err.push(`${s.set}#${k + 1}: no why`); }); }
  if (s.t === "missions") s.ids.forEach(id => { const m = C.missions.find(x => x.id === id); if (!m) return err.push(`${at}: no mission ${id}`);
    m.steps.forEach((st, k) => { const w = `${id}#${k + 1}`; if (st.img) { img(st.img, w); if (st.type) st.type.fields.forEach(f => inBox(f.box, st.img, w + " field")); else inBox(st.target, st.img, w); (st.wrong || []).forEach(x => { inBox(x.box, st.img, w + " wrong"); if (x.img) img(x.img, w); }); } }); });
});
console.log(err.length ? err.join("\n") : `Content OK: ${C.script.length} steps, ${Object.keys(C.teach).length} decks, ${Object.keys(C.quiz).length} checks, ${C.missions.length} missions.`);
process.exit(err.length ? 1 : 0);
