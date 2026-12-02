// Tiny backend layer: Firebase Realtime Database in production, or a same-browser
// "local" mode (?local) for solo testing across tabs. Same API either way.
window.GTO_BACKEND = (function () {
  const params = new URLSearchParams(location.search);
  const LOCAL = params.has("local");

  function getPath(obj, path) {
    return path.split("/").filter(Boolean).reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }
  function setPath(obj, path, val) {
    const keys = path.split("/").filter(Boolean);
    let o = obj;
    keys.slice(0, -1).forEach(k => { if (typeof o[k] !== "object" || o[k] === null) o[k] = {}; o = o[k]; });
    const last = keys[keys.length - 1];
    if (val === null || val === undefined) delete o[last]; else o[last] = JSON.parse(JSON.stringify(val));
  }

  function localBackend() {
    const KEY = "gto-local-db";
    const ch = "BroadcastChannel" in window ? new BroadcastChannel("gto-local") : null;
    let uid = sessionStorage.getItem("gto-local-uid");
    if (!uid) { uid = "u" + Math.random().toString(36).slice(2, 10); sessionStorage.setItem("gto-local-uid", uid); }
    const subs = [];
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
    const write = db => { localStorage.setItem(KEY, JSON.stringify(db)); notify(); if (ch) ch.postMessage(1); };
    function notify() {
      const db = read();
      subs.forEach(s => { const v = getPath(db, s.path); const j = JSON.stringify(v ?? null); if (j !== s.last) { s.last = j; s.cb(v ?? null); } });
    }
    if (ch) ch.onmessage = notify;
    window.addEventListener("storage", e => { if (e.key === KEY) notify(); });
    // Serialise writes across tabs (like a real server would) so simultaneous players never overwrite each other.
    const locked = fn => (navigator.locks ? navigator.locks.request("gto-local-db", fn) : Promise.resolve(fn()));
    return {
      local: true,
      init: async () => uid,
      uid: () => uid,
      now: () => Date.now(),
      get: async p => getPath(read(), p) ?? null,
      set: (p, v) => locked(() => { const db = read(); setPath(db, p, v); write(db); }),
      update: (p, obj) => locked(() => { const db = read(); Object.entries(obj).forEach(([k, v]) => setPath(db, p + "/" + k, v)); write(db); }),
      remove: p => locked(() => { const db = read(); setPath(db, p, null); write(db); }),
      on: (p, cb) => { const s = { path: p, cb, last: undefined }; subs.push(s); setTimeout(notify, 0); return () => subs.splice(subs.indexOf(s), 1); },
      claim: (p, me) => locked(() => { const db = read(); const cur = getPath(db, p); if (cur == null || cur === me) { setPath(db, p, me); write(db); return true; } return false; })
    };
  }

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }

  function firebaseBackend() {
    let db, uid, offset = 0;
    const V = "10.12.2", base = "https://www.gstatic.com/firebasejs/" + V + "/";
    return {
      local: false,
      init: async () => {
        await loadScript(base + "firebase-app-compat.js");
        await Promise.all([loadScript(base + "firebase-auth-compat.js"), loadScript(base + "firebase-database-compat.js")]);
        firebase.initializeApp(window.GTO_FIREBASE);
        db = firebase.database();
        db.ref(".info/serverTimeOffset").on("value", s => { offset = s.val() || 0; });
        const cred = await firebase.auth().signInAnonymously();
        uid = cred.user.uid;
        return uid;
      },
      uid: () => uid,
      now: () => Date.now() + offset,
      get: async p => (await db.ref(p).get()).val(),
      set: (p, v) => db.ref(p).set(v),
      update: (p, obj) => db.ref(p).update(obj),
      remove: p => db.ref(p).remove(),
      on: (p, cb) => { const r = db.ref(p); const h = s => cb(s.val()); r.on("value", h); return () => r.off("value", h); },
      claim: async (p, me) => {
        const r = await db.ref(p).transaction(cur => (cur === null || cur === me ? me : undefined));
        return r.committed;
      }
    };
  }

  return LOCAL || !window.GTO_FIREBASE ? localBackend() : firebaseBackend();
})();
