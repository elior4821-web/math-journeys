/* ---------- החיבור לגוגל של המורה ----------
   הכול נשמר בגיליון שלו, דרך סקריפט שרץ בחשבון שלו (google/Code.gs). המפתח שלו נשאר במכשירים שלו.
   הילד וההורה מכירים רק את הקוד האישי. עד שיש חיבור, הכול עובר בקישורים */
const CLOUD_ID = "";
const Cloud = {
  busy: false, err: "", t: 0,
  cfg() { return disk.get("derech-cloud") || {}; },
  id() { return this.cfg().id || CLOUD_ID; },
  on() { return !!this.id(); },
  /* המכשיר של המורה */
  me() { const c = this.cfg(); return !!(c.id && c.key); },
  url() { const i = this.id(); return /^http/.test(i) ? i : `https://script.google.com/macros/s/${i}/exec`; },
  async call(o, ms = 30000) { const A = new AbortController(), t = setTimeout(() => A.abort(), ms); try { const r = await fetch(this.url(), { method: "POST", body: JSON.stringify(o), headers: { "Content-Type": "text/plain;charset=utf-8" }, redirect: "follow", signal: A.signal }); return JSON.parse(await r.text()); } finally { clearTimeout(t); } },
  ask(o, ms) { return this.call({ ...o, k: this.cfg().key }, ms); },
  /* תור: מה שלא נשלח נשמר ונשלח שוב. u = מזהה, והודעה חדשה מחליפה ישנה עם אותו מזהה */
  put(u, o) { if (!this.on()) return; const Q = (disk.get("derech-out") || []).filter((x) => x.u !== u); Q.push({ u, o }); disk.set("derech-out", Q.slice(-80)); clearTimeout(this.t); this.t = setTimeout(() => this.flush(), 1200); },
  async flush() {
    if (this.busy || !this.on()) return; this.busy = true; let bad = false;
    try { for (;;) { const Q = disk.get("derech-out") || [], x = Q[0]; if (!x) break; let r; try { r = await (x.o.pub ? this.call({ ...x.o, pub: undefined }) : this.ask(x.o)); } catch { bad = true; break; } if (r && (r.err === "busy" || r.err === "fail")) { x.n = (x.n || 0) + 1; if (x.n < 6) { const Z = disk.get("derech-out") || []; const y = Z.find((z) => z.u === x.u); if (y) y.n = x.n; disk.set("derech-out", Z); bad = true; break; } } this.err = r && r.err ? r.err : ""; const Z = disk.get("derech-out") || [], i = Z.findIndex((z) => z.u === x.u && JSON.stringify(z.o) === JSON.stringify(x.o)); if (i >= 0) Z.splice(i, 1); disk.set("derech-out", Z); if (x.o.a === "result" && mode === "home" && !r.err) { Home.sent = [...new Set([...(Home.sent || []), x.u.slice(2)])]; homeSave(); render(); } } } finally { this.busy = false; }
    if (bad) { clearTimeout(this.t); this.t = setTimeout(() => this.flush(), 25000); }
  },
  /* הילד */
  home(c) { return this.call({ a: "home", c }); },
  result(R, key) { const nm = {}; R.L.forEach((x) => { if (N[x[0]]) nm[x[0]] = N[x[0]].t; }); this.put("r:" + key, { a: "result", c: R.c, R: { ...R, nm }, pub: 1 }); },
  /* המורה */
  kid(name) { if (!this.me()) return; const k = kidsRaw()[name]; if (!k || !k.id) return; const { res, hw, at, ...x } = k; this.put("k:" + k.id, { a: "kid", kid: { ...x, name, hi: hiFor(name), up: k.up || Date.now(), hwO: hw, hwP: hw ? hwPack(name, k) : null, hwS: hw ? hw.L.filter((y) => N[y.n]).map((y) => `${N[y.n].t}: ${y.c === 1 ? "תרגיל אחד" : `${y.c} תרגילים`}`).join(", ") + (hw.tr > 1 ? `, ${hw.tr} סיבובים` : "") : null } }); },
  lesson(s) { if (!this.me() || !s || !s.id || s.home || s.screen !== "report") return; const id = s.id; clearTimeout(this.lt); this.lt = setTimeout(() => { try { this.put("l:" + id, { a: "lesson", L: lessonRow(s) }); } catch (e) { console.warn(e); } }, 2500); },
  async pull() {
    if (!this.me()) return; const c = this.cfg(); let r; try { r = await this.ask({ a: "pull", since: c.since || 0 }, 45000); } catch { this.err = "net"; render(); return; } if (!r || r.err) { this.err = (r && r.err) || "net"; render(); return; } this.err = "";
    const A = kidsRaw(), by = Object.fromEntries(Object.entries(A).map(([n, k]) => [k.id, n]));
    for (const k of r.kids) { const { name, hwO, hwP, hwS, hi, ...x } = k, n = by[k.id] || kidKey(name), o = A[n]; hiMerge(n, hi); if (!o || o.id !== k.id || (o.up || 0) < k.up) A[n] = { res: [], at: 0, c: 5, tr: 1, ...o, ...x, hw: hwO || (o && o.hw) || null }; }
    disk.set("derech-kids", A); Object.entries(A).forEach(([n, k]) => { if (!r.kids.some((x) => x.id === k.id) || r.kids.some((x) => x.id === k.id && x.up < (k.up || 0))) this.kid(n); });
    r.res.forEach((x) => x.R && resTake({ ...x.R, c: x.c })); disk.set("derech-side", { books: r.books, plans: r.plans, set: r.set, at: Date.now() }); disk.set("derech-cloud", { ...this.cfg(), since: r.now - 60000, last: Date.now() });
    /* שיעורים שנעשו במכשיר אחר שלו */
    const H = disk.get("zinuk-history") || [], need = r.lessons.filter((x) => !H.some((y) => y.id === x[0])).sort((a, b) => b[2] - a[2]).slice(0, 8); H.filter((x) => x.screen === "report" && x.name !== "הילד" && !r.lessons.some((y) => y[0] === x.id)).slice(0, 15).forEach((x) => this.put("l:" + x.id, { a: "lesson", L: lessonRow(fixOld(clone(x))) }));
    for (const x of need) { try { const z = await this.ask({ a: "raw", id: x[0] }), s = z && z.raw ? unzip(z.raw) : null; if (s && s.plan) { const L = (disk.get("zinuk-history") || []).filter((y) => y.id !== s.id); L.push(s); L.sort((a, b) => b.date - a.date); let k = 40; while (k > 1 && !disk.set("zinuk-history", L.slice(0, k))) k = Math.floor(k / 2); } } catch { break; } }
    this.flush(); if (!mode || mode === "file") render();
  }
};
const side = () => disk.get("derech-side") || {};
/* שורת יומן ושורות התשובות של שיעור */
function lessonRow(s) {
  const R = compute(s), d = new Date(s.date), day = d.toLocaleDateString("en-CA"), by = {}; R.its.forEach((x) => { const v = verdict(x.st, x.r), o = (by[x.st.n] = by[x.st.n] || [0, 0]); if (v == null) return; o[1]++; if (GOOD(v)) o[0]++; });
  const tp = Object.keys(by), k = kidOf(s.name);
  return { id: s.id, c: k.id, log: [day, d.toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }), s.name, GRADES[s.grade], s.ended ? Math.round((s.ended - s.begun) / 60000) : "", [...tp.map((n) => N[n].t), ...sheetsOf(s).map((x) => `דף תרגול: ${x.st.title}`)].join(", "), [...tp.map((n) => `${N[n].t}: ${by[n][1] ? `${by[n][0]} מתוך ${by[n][1]}` : "הסבר"}`), ...sheetsOf(s).map(sheetLine)].join("; "), s.nl.map((n) => n.t).join("; "), txt(s, "msg", () => msgText(s, R)), k.id],
    ans: R.its.map((x) => [day, s.name, "שיעור", N[x.st.n].t, short(x.st.q).slice(0, 300), ansText(x.st, x.r).slice(0, 1800), keyText(x.st.q), VT(x), Math.round((x.r.ans || x.r.ms || 0) / 1000)]), raw: zip(s) };
}
addEventListener("online", () => Cloud.flush());
