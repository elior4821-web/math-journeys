/* ---------- המצב. רץ אצל המחשב של הילד, והפלאפון של המורה מקבל אותו ומפעיל אותו ---------- */
let far = false;          /* שיעור בזום: המחשב הזה הוא של הילד, והוא נכנס דרך הקישור שהמורה שלח */
let mode = null;          /* desk = המחשב של הילד | remote = הפלאפון של המורה | file = צפייה בדוח שמור */
let S = null, link = "off", code = null;
const CAP = 14, STAY = 7, EVERY = 2;
/* דוחות ושיעורים שנשמרו בגרסה הקודמת */
const fixOld = (s) => (s && s.plan ? { base: {}, prev: {}, tier: {}, miss0: {}, re: {}, an: {}, hold: {}, log: [], m: 0, todo: [], pr: null, mi: {}, how: {}, mth: {}, ...s, cur: curNew(s.cur) } : s);
/* עד 31.12 הרמה נשמרה לפי מקצוע. מעכשיו היא שייכת לנושא */
const curNew = (c) => Object.fromEntries(Object.entries(c || {}).filter(([, n]) => N[n]).map(([k, n]) => [TP[k] && !TP[k].hid ? k : topicOf(n), n]));
const lobby = () => ({ screen: "lobby" });
const rec = (s, i = s.i) => (s.r[i] = s.r[i] || {});
const ord = (o) => shuffle(o.map((_, i) => i));
function newState(o) {
  const g = GRADES[o.grade] ? o.grade : 5, name = clean(o.name, 14) || "הילד";
  const old = (disk.get("zinuk-history") || []).find((x) => x.name === name), from = o.from || {};
  return { id: Date.now().toString(36), date: Date.now(), grade: g, name, len: o.len || 50, list: (o.list || DEF[g]).filter((k) => TP[k]), screen: "run", plan: o.meet === false ? [{ k: g >= 7 ? "choose" : "build" }] : [{ k: "meet" }], i: 0, r: {}, m: 0, ov: {}, base: from.base || {}, prev: from.prev || {}, tier: from.tier || {}, cur: curNew(from.cur), miss0: from.miss || {}, todo: (from.todo || []).filter((n) => N[n]), pr: null, mi: {}, how: {}, hi: o.hi || hiLite(name), brk: o.brk || null, mth: { ...from.mth }, re: {}, an: {}, hold: {}, log: [], from: from.date || null, set: { ...from.set }, sk: { ...from.sk }, build: null, t0: Date.now(), paused: null, begun: Date.now(), ended: null, foc: [], nl: [], end: null, solo: !!o.solo, only: !!o.only, ...(o.pl && o.pl.length ? { pl: o.pl, pi: 0, pa: Date.now(), pt: {} } : {}), utx: Array.isArray(o.utx) ? o.utx.map(String).slice(0, 200) : [], used: o.used && o.used.length ? o.used : old ? old.plan.filter((x) => x.k === "it").map((x) => qKey(x.q)) : [], meet: Meet.fresh(name, o.solo, g) };
}
/* מזהה של שאלה, כדי שלא תחזור. בשאלות השוואה ובשאלות עם ציור המספרים הם בתשובות או בציור */
const qKey = (q) => [q.q, q.x || "", q.text || "", q.say || ""].join("|") + (q.pic && typeof q.pic === "object" ? JSON.stringify(q.pic) : "") + (q.t === "mc" && !q.x && !q.text && !q.say && !/[0-9A-Za-z]/.test(q.q) && q.o.filter((o) => !HEB.test(o)).length > 1 ? q.o.slice().sort().join("/") : q.t === "mc" && !q.x && !q.text && !q.say && !q.tx ? "|" + q.o[0] : q.t === "write" && q.tx ? "|" + q.tx : "");
const parseNum = (t) => { let x = String(t == null ? "" : t).replace(/[\s\u200e\u200f\u2066-\u2069]/g, ""); x = /^\d{1,3}(,\d{3})+$/.test(x) ? x.replace(/,/g, "") : x.replace(",", "."); x = x.replace(/^[−–]/, "-"); return /^-?(\d+(\.\d+)?|\.\d+)$/.test(x) ? Number(x) : null; };
const joinW = (q, v) => v.map((i) => q.w[i]).join(" ");
function right(q, r) { /* true, false, או null אם אין תשובה */
  if (r.okb != null) return r.okb;
  if (q.t === "mc") return r.sel == null ? null : r.sel === 0;
  if (q.t === "num") { const v = parseNum(r.text); return v == null ? null : Math.abs(v - q.a) < 1e-9; }
  if (q.t === "order") { if (!r.seq || r.seq.length !== q.w.length) return null; const t = joinW(q, r.seq); return t === q.w.join(" ") || (q.alt || []).includes(t); }
  return r.grade == null ? null : r.grade === 2;
}
/* פסק הדין לכל תשובה: great = שליטה מוכחת, ok = נכון, half = חלקי, bad = טעות, hard = לא יודע או לא מבין */
function verdict(st, r) {
  if (!r || !r.done || r.skip || st.g === "with") return null; if (r.un || r.dk) return "hard";
  /* פתר לבד בשלבים: נכון רק אם כל השלבים נכונים מההתחלה. תיקון עצמי נחשב חלקי */
  if (st.g === "own" && r.o1) return r.o1.ok && r.o1.bad < 0 ? (r.help ? "half" : r.good ? "great" : "ok") : r.slip || (r.okb && r.bad < 0) || r.o1.ok ? "half" : "bad";
  if (st.q.L) return r.miss ? ["great", "ok", "half", "hard", "hard"][Math.min(4, r.miss.length)] : null;
  if (st.q.t === "aloud" || st.q.t === "write") return r.grade == null ? null : ["hard", "half", "great"][r.grade];
  return right(st.q, r) ? (r.help ? "half" : r.good ? "great" : "ok") : r.slip ? "half" : "bad";
}
const GOOD = (v) => v === "ok" || v === "great", FAIL = (v) => v === "bad" || v === "hard";
const itemsOf = (s, f) => s.plan.map((st, i) => ({ st, i, r: s.r[i] || {} })).filter((x) => x.st.k === "it" && f(x.st));
/* שם קצר לקטע קריאה, כדי לזכור מה הילד כבר קרא */
const txKey = (q) => (q && (q.tx || (q.text ? "t" + hashT(String(q.text)) : null))), setKey = (L) => txKey(L[0]) || "t" + hashT(String(L[0].q));
const setOf = (s, n) => N[n].sets[s.set[n]] || N[n].sets[0];
/* האם הילד שולט בנושא: תשובה אחת עם הסבר משכנע, או שתיים נכונות. ov = מה שהמורה קבע, base = מהשיעור הקודם, re = נבדק מחדש אחרי עלייה */
function status(s, n) {
  if (s.ov[n]) return s.ov[n];
  const X = itemsOf(s, (st) => st.n === n && !st.stay && !st.win).filter((x) => x.i >= (s.re[n] || 0)).map((x) => verdict(x.st, x.r)).filter(Boolean);
  if (!X.length && s.re[n] == null && s.base[n]) return s.base[n];
  if (s.re[n] == null && s.prev[n]) X.unshift(...s.prev[n]); /* תשובות מהשיעור הקודם, כשעצרו באמצע */
  if (N[n].all) { const c = setOf(s, n).length; if (X.length < c) return undefined; X.splice(0, X.length - c); return X.filter(GOOD).length + X.filter((v) => v === "half").length / 2 >= c * .7 ? "ok" : "no"; }
  let g = 0, b = 0, m = 0, c = 0;
  for (const v of X) {
    if (v === "hard") return "no"; if (v === "great") return "ok"; c++; if (v === "ok") g++; if (v === "bad") b++; if (v === "half") m++;
    if (g >= 2) return "ok"; if (b >= 2 || m >= 2 || (b && m)) return "no"; if (c >= 3) return g + m / 2 > b ? "ok" : "no";
  }
}
/* כל מה שנושא נשען עליו, כולל הוא עצמו */
const CLO = {}; const clo = (n) => CLO[n] || (CLO[n] = new Set([n, ...N[n].pre.flatMap((p) => [...clo(p)])]));
const depth = (n) => (N[n].pre.length ? 1 + Math.max(...N[n].pre.map(depth)) : 0), subj = (n) => N[n].s;
const isNo = (s, n) => status(s, n) === "no";
/* ---------- נושא אחד בכל פעם ----------
   משפחה = כל הרמות של אותו נושא. משימה לא יוצאת מהמשפחה שלה, ולא יורדת לבד יותר משנתיים מתחת לכיתה.
   בסיס שחסר מחוץ למשפחה מופיע אצל המורה, והוא מחליט אם לבדוק אותו */
const GLET = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "יא", "יב"], GRC = {};
const GR = (n) => GRC[n] || (GRC[n] = ((x) => [x[0], x[x.length - 1]])(N[n].g.split(",")[0].replace(/[׳״]/g, "").split("–").map((z) => GLET.indexOf(z.trim()) + 1)));
const G0 = (s) => Math.floor(s.grade), inLevel = (s, n) => GR(n)[1] >= G0(s) - 2;
const famC = {}, FAMS = Object.keys(FAMX), famOf = (t) => famC[t] || (famC[t] = new Set(FAMX[t] ? FAMX[t].filter((n) => N[n]) : []));
const topicOf = (n, t) => (t && famOf(t).has(n) ? t : FAMS.find((k) => famOf(k).has(n)) || null);
/* על מה הנושא נשען, בתוך המשפחה. הקרוב ביותר קודם */
const famPre = (t, n) => { const F = famOf(t), X = new Set(), go = (m) => N[m].pre.forEach((p) => (F.has(p) ? X.add(p) : go(p))); go(n); return [...X].sort((a, b) => depth(b) - depth(a)); };
/* בסיס מחוץ לנושא שאולי חסר */
const basesOf = (s, t, n) => { const F = famOf(t), X = [], go = (m) => { N[m].pre.forEach((p) => { if (!F.has(p) && !X.includes(p) && status(s, p) !== "ok") X.push(p); }); N[m].pre.forEach((p) => F.has(p) && go(p)); }; go(n); return X.slice(0, 3); };
/* כשהמורה בחר נושא מדויק, הוא שמור לפי המשימה */
const oneOf = (s) => (s.mi || {})[s.m] || null;
const curHas = (s, n) => Object.values(s.cur).includes(n);
/* לא שואלים משהו כל עוד מה שהוא נשען עליו, באותו נושא, נפל או עדיין באימון */
const lockedBy = (s, n, t = topicOf(n)) => [...clo(n)].filter((m) => m !== n && famOf(t).has(m) && (isNo(s, m) || s.cur[t] === m)).sort((a, b) => depth(a) - depth(b))[0] || null;
const tierOf = (s, j) => (s.tier || {})[j] || 0, TIER = { la: "lang", he: "heb" };
const tN = (s, k) => (TP[k].tr ? TP[k].tr[s.grade].slice(0, tierOf(s, TP[k].s) + 1).flat() : TP[k].st[s.grade]);
/* מדרגה הבאה בעברית ובלשון: מחכה לאישור של המורה */
function tierInfo(s, j) { const k = TIER[j]; if (!k || s.cur[k]) return null; const i = tierOf(s, j), L = TP[k].lb[s.grade]; return L[i + 1] ? { j, k, now: L[i], next: L[i + 1], ready: tN(s, k).every((n) => status(s, n) === "ok") } : null; }
const startsOf = (s, t) => (TP[t].hid ? [] : tN(s, t));
const stayItems = (s, f) => itemsOf(s, (st) => st.stay === f || st.taste === f).filter((x) => x.i >= (s.an[f] || 0) && x.r.done && !x.r.skip);
/* רצף ההצלחות ברמה הנוכחית. טעימה עם הסבר טוב מוסיפה אחת, וטעימה שלא הצליחה לא מורידה */
function streak(s, f) { let n = 0; for (const x of stayItems(s, f).reverse()) { const v = verdict(x.st, x.r); if (x.st.taste) { if (v === "great") n++; continue; } if (!GOOD(v)) break; n++; } return n; }
const above = (s, f) => Object.keys(N).filter((m) => m !== f && clo(m).has(f));
/* השלב הבא אחרי f: הנמוך ביותר בדרך אל מה שנפל מעליו. לא מדלגים על שלב שעוד לא נבדק */
function stepUp(s, f, t = topicOf(f)) {
  const F = famOf(t), A = above(s, f).filter((m) => F.has(m)), fell = A.filter((m) => isNo(s, m) || (s.re[m] != null && status(s, m) === undefined)), way = new Set(fell.flatMap((m) => [...clo(m)])), u = { ...s, cur: {}, ov: { ...s.ov, [f]: "ok" } };
  return A.filter((m) => way.has(m) && status(s, m) !== "ok" && !lockedBy(u, m, t)).sort((a, b) => depth(a) - depth(b))[0] || null;
}
/* לאן עולים מכאן: קודם אל מה שנפל, ואם אין, אל הרמה הבאה באותו נושא */
const upOf = (s, f, t = topicOf(f)) => stepUp(s, f, t) || (oneOf(s) === f ? [...famOf(t)].filter((m) => famPre(t, m).includes(f) && status(s, m) !== "ok" && GR(m)[0] <= G0(s) + 1 && trackOk(s, m)).sort((a, b) => GR(a)[0] - GR(b)[0] || depth(a) - depth(b))[0] || null : null);
const trackOk = (s, n) => s.grade < 10 || !/יח״ל/.test(N[n].g) || (s.grade % 1 ? !/, 3 יח״ל/.test(N[n].g) : !/4–5 יח״ל|, 5 יח״ל/.test(N[n].g));
const adviceT = (s, t) => { const f = s.cur[t]; if (!f) return null; const k = streak(s, f); return { t, f, k, up: upOf(s, f, t), ready: k >= Math.max(NEED, s.hold[f] || 0) && !leftTx(s, f) }; };
/* ההודעה על הרמה שייכת רק לנושא שבו נמצאים עכשיו */
const advice = (s) => { const st = s.plan[s.i]; return st && st.t && (st.k === "it" || st.k === "teach") ? adviceT(s, st.t) : null; };
const NEED = 3;
/* ---------- איך עובדים על הנושא עכשיו ----------
   g: chk = בדיקה (שאלות מכל הרמות), with = פותרים ביחד שלב אחרי שלב, own = לבד עם משבצת לכל שלב, ask = לבד, רק תשובה. ty: calc | word | err | mix. c = כמה תרגילים */
const howOf = (s) => (s.how || {})[s.m] || { g: "chk" }, mthOf = (s, n) => (MTH[n] ? (s.mth || {})[n] || MTH[n].o[0][0] : null), hasSt = (n) => !!STP[n];
/* הנושא המדויק: מה שבאימון, אחר כך מה שנפל, ואחר כך מה שאמורים לדעת עכשיו */
const targetOf = (s, t) => { const L = startsOf(s, t); return s.cur[t] || L.find((n) => status(s, n) === "no") || L.find((n) => status(s, n) !== "ok") || L[L.length - 1] || [...famOf(t)][0]; };
const stC = new Map();
/* השלבים נבנים בכל מכשיר בנפרד. ההגרלה נקבעת לפי השאלה עצמה, ולכן המורה והילד רואים בדיוק אותן אפשרויות */
const seedF = (t, f) => { let a = hashT(t); const o = Math.random; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = o; } };
function stepsOf(st) {
  if (!st || !STP[st.n] || !st.q || st.er) return null; const q = st.q, k = JSON.stringify([st.n, st.mt || "", q]);
  if (!stC.has(k)) { let L = null; try { L = seedF(k, () => STP[st.n](q.sx || q.sq0 ? { ...q, x: q.sx || q.x, q: q.sq0 || q.q, pic: q.spc || q.pic } : q, st.mt)); } catch {} if (L && q.so) L = [sx(q.sd || "איזה תרגיל מתאים לסיפור?", `[${q.so.join("|")}]`, q.sy, null, ["כי יש שני מספרים, ותמיד מחברים", "כי המספר הראשון גדול יותר"]), ...L]; const same = q.pic && JSON.stringify(q.pic); if (L && same) L.forEach((p) => { if (p.p && JSON.stringify(p.p) === same) p.p = null; }); stC.set(k, L && L.length ? L : null); if (stC.size > 400) stC.delete(stC.keys().next().value); }
  return stC.get(k);
}
const blanks = (p) => p.x.flatMap((x) => [...x.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]));
const normT = (t) => String(t == null ? "" : t).replace(/[\s\u200e\u200f\u2066-\u2069]/g, "").replace(/[−–]/g, "-").replace(/[·*]/g, "×").toLowerCase();
const okBlank = (a, v) => { if (v == null || v === "") return false; if (a.includes("|")) return v === a.split("|")[0]; const x = parseNum(a), y = parseNum(v); return x != null && y != null ? Math.abs(x - y) < 1e-9 : normT(a) === normT(v); };
const okStep = (p, V) => blanks(p).every((a, j) => okBlank(a, (V || [])[j])), fullStep = (p, V) => blanks(p).every((a, j) => String((V || [])[j] ?? "").trim() !== "");
const cleanB = (b, L) => (Array.isArray(b) ? L.map((p, i) => blanks(p).map((_, j) => String((b[i] || [])[j] ?? "").slice(0, 240))) : null);
function stayNext(s, t, f, m) {
  const X = stayItems(s, f), here = X.filter((x) => x.st.m === m && !x.st.er), H0 = howOf(s); if (here.length >= (H0.c || (oneOf(s) === f ? 40 : STAY))) return null;
  if (H0.g !== "chk") return { n: f, stay: f };
  const V = itemsOf(s, (st) => st.n === f && st.m === m && !st.win && !st.pr).filter((x) => x.i >= ((s.tb || {})[f] || 0) && x.r.done && !x.r.skip).map((x) => verdict(x.st, x.r)), L = V.slice(-4), two = V.slice(-2), climbed = (s.log.filter((x) => x.k !== "teach").pop() || {}).k === "up";
  /* תקוע: עוצרים, והמורה מסביר או מחזיר שלב. אחרי עלייה מספיקות שתי נפילות */
  if (L.filter(FAIL).length >= 3 || (two.length === 2 && two.every((v) => (climbed ? FAIL(v) : v === "hard"))) || (V.length >= 5 && !V.slice(-5).some(GOOD))) return { teach: f };
  return { n: f, stay: f };
}
/* משהו נפל: שאלה קלה יותר מאותו נושא. אם אין, מתאמנים על אותו דבר */
function down(s, t, n) {
  let f = n;
  for (let k = 0; k < 15; k++) { const P0 = famPre(t, f).filter((x) => inLevel(s, x)), bad = P0.find((x) => isNo(s, x)); if (bad) { f = bad; continue; } const u = P0.find((x) => status(s, x) === undefined); if (u) return { n: u }; break; }
  const y = stayNext(s, t, f, s.m); return y && { ...y, floor: f };
}
function nx(s, t) {
  const j = TP[t].s, one = oneOf(s), cur = s.cur[t], L = startsOf(s, t), W = itemsOf(s, (st) => st.t === t && st.m === s.m);
  if (["wr", "rate"].includes(t) && W.length) return null;
  if (j === "he" && one && t === "wr") return { n: one };
  /* בחר איך עובדים על קטע: ממשיכים לפי הסדר, עד מספר השאלות שביקש */
  if (j === "he" && one && N[one].all && howOf(s).g !== "chk") { const H0 = howOf(s); return W.filter((x) => x.st.n === one && x.r.done && !x.r.skip).length >= (H0.c || 40) ? null : { n: one }; }
  if (j === "he") { const w = (n) => { const q = status(s, n); if (q === undefined) return n; if (q === "ok") return null; for (const p of famPre(t, n).filter((x) => inLevel(s, x))) { const x = w(p); if (x) return x; } return null; }; const n = w(one || L[L.length - 1]); return n ? { n } : null; }
  if (cur) return stayNext(s, t, cur, s.m);
  if (W.length >= (j === "la" ? 12 + 5 * tierOf(s, j) : CAP)) return null;
  for (const n of one ? [one] : L) { const q = status(s, n); if (q === undefined) return { n }; if (q === "no") return down(s, t, n); }
  if (one) return null;
  if (TP[t].tr) { const e = tierInfo(s, j), c = W.filter((x) => x.st.ext).length; return e && e.ready && c < 3 ? { n: L[c % L.length], stay: L[c % L.length], ext: 1 } : null; }
  for (const n of TP[t].up[s.grade]) { const q = status(s, n); if (q === "no" || lockedBy(s, n, t)) break; if (q !== "ok") return { n }; }
  return null;
}
/* מה כבר נשאל מהקטע בשיעור הקודם, כשעצרו באמצע */
const skOf = (s, n) => { s.sk = s.sk || {}; if (!s.sk[n] && s.set[n] != null && (s.prev[n] || []).length) s.sk[n] = N[n].sets[s.set[n]].slice(0, s.prev[n].length).map(qKey); };
const taughtQ = (s, n) => s.plan.filter((x) => x.k === "teach" && x.n === n && x.q).map((x) => qKey(x.q));
/* הקטע הזה כבר התחיל בשיעור הזה, עם הסבר או עם עזרה. בדיקה מתחילה בקטע חדש */
const midTx = (s, n) => s.set[n] != null && (taughtQ(s, n).length > 0 || itemsOf(s, (st) => st.n === n).length > 0);
function pickQ(s, n, need) {
  const D = N[n], X = itemsOf(s, (st) => st.n === n), seen = new Set(X.map((x) => qKey(x.st.q))), k = X.length, last = new Set(X.slice(-4).map((x) => qKey(x.st.q))), near = new Set(X.slice(-2).map((x) => (x.st.q.o ? x.st.q.o[0] : x.st.q.a)));
  /* בלשון: קודם בלי מונחים. רק אחרי הצלחה שואלים עם המונח */
  const V = [...((s.re[n] == null && s.prev[n]) || []), ...X.map((x) => verdict(x.st, x.r)).filter(Boolean)], tm = !!D.tm && GOOD(V[V.length - 1]);
  if (D.gen) { const miss = missed(s, n), mx = { show: 4, chk: 2 }[howOf(s).g] || 3; let q; for (let i = 0; i < 60; i++) { q = D.gen(k, { miss, tm, mx }); if (!(i < 45 ? seen : last).has(qKey(q)) && !(i < 30 && q.t !== "aloud" && near.has(q.o ? q.o[0] : q.a) && !(q.t === "mc" && q.o.length < 4) && D.s !== "en")) break; } return clone(q); }
  if (D.all) {
    /* שאלות לפי הסדר של הקטע. מדלגים על מה שכבר נשאל, גם אם שימש כשאלה פתורה וגם אם נשאל בשיעור הקודם. need = רק שאלה שמתאימה */
    skOf(s, n); const was = new Set([...seen, ...taughtQ(s, n), ...(s.sk[n] || [])]), ids = () => [s.set[n], ...((s.sx || {})[n] || [])];
    const next = () => { const had = ids(), A = D.sets.map((_, i) => i).filter((i) => !had.includes(i) && !D.sets[i].some((q) => was.has(qKey(q)))), u = A.find((i) => !(s.utx || []).includes(setKey(D.sets[i])) && D.sets[i].some((q) => !s.used.includes(qKey(q)))); return u != null ? u : A.length ? P(A) : R(0, D.sets.length - 1); };
    if (s.set[n] == null) s.set[n] = next();
    for (let j = 0; j <= D.sets.length; j++) { if (j >= ids().length) { s.sx = s.sx || {}; (s.sx[n] = s.sx[n] || []).push(next()); } const L = ids(), q = D.sets[L[j]].find((x) => !was.has(qKey(x)) && (!need || need(x))); if (q) { if (need && j) { s.set[n] = L[j]; s.sx[n] = L.slice(j + 1); } return clone(q); } }
    return clone(P(D.sets[s.set[n]]));
  }
  const I = D.tm ? D.I.filter((q) => !!q.tm === tm) : D.I, free = I.filter((q) => !seen.has(qKey(q))), fresh = free.filter((q) => !s.used.includes(qKey(q))), rest = I.filter((q) => !last.has(qKey(q)));
  return clone((D.seq ? (a) => a[0] : P)(fresh.length ? fresh : free.length ? free : rest.length ? rest : I));
}
/* תרגיל שיש לו שלבים: בשביל דוגמה פתורה, ובשביל פתרון צעד אחרי צעד */
const wrEx = (s, n) => { const X = N[n].exq; return clone(X[((X.length > 1 && !pickQ(s, n).tx ? 1 : 0) + taughtQ(s, n).length) % X.length]); };
const pickT = (s, n) => (N[n].exq ? wrEx(s, n) : N[n].all ? pickQ(s, n, (q) => !!stepsOf({ n, q })) : pickS(s, n));
function pickS(s, n) { let q = pickQ(s, n); for (let i = 0; i < 24 && STP[n] && !stepsOf({ n, q, mt: mthOf(s, n) }); i++) q = pickQ(s, n); return q; }
/* אותיות או מילים שהמורה סימן שהוא לא ידע, ועדיין לא הצליח בהן אחר כך */
function missed(s, n0) { const n = MISSOF[n0] || n0, M = new Set(s.miss0[n] || []); itemsOf(s, (st) => st.n === n && st.q.L).filter((x) => x.r.done && x.r.miss).forEach((x) => x.st.q.L.forEach((l) => (x.r.miss.includes(l) ? M.add(l) : M.delete(l)))); return [...M]; }
const known = (s, n) => { const K = new Set(), m = new Set(missed(s, n)); itemsOf(s, (st) => st.n === n && st.q.L).filter((x) => x.r.miss).forEach((x) => x.st.q.L.forEach((l) => !m.has(l) && K.add(l))); return [...K]; };
function push(s, t, n, x = {}) {
  const H0 = howOf(s), l = s.plan[s.plan.length - 1]; let q = l && l.er && l.n === n && l.m === s.m ? l.q0 : (["with", "own"].includes(H0.g) && !x.pr && !x.win && !N[n].all && !N[n].exq ? pickS(s, n) : pickQ(s, n)); if (s.home && q.t === "aloud") { q = { ...q, t: "write", wk: 1 }; delete q.op; } const st = { k: "it", t, n, m: s.m, q, ...x };
  if (H0.g !== "chk" && !x.pr && !x.win) {
    const k = itemsOf(s, (y) => y.m === s.m && y.n === n && !y.er).length, ty = H0.ty === "mix" ? ["calc", "word", "err"][k % 3] : H0.ty || "calc";
    /* ביקשו סיפור או ״למצוא את הטעות״, ולא כל תרגיל מתאים לזה: מחפשים אחד שמתאים */
    if (!(l && l.er) && (ty === "word" || ty === "err")) { const F = ty === "word" ? storyOf : errOf; let w = F(q, n); for (let i = 0; i < 24 && !w; i++) { const q2 = pickQ(s, n); w = F(q2, n); if (w) q = q2; } if (w) { if (ty === "err") { st.er = 1; st.q0 = w.okv ? pickQ(s, n) : q; } st.q = q = w; } }
    if (MTH[n]) st.mt = mthOf(s, n); if (!st.er && (H0.g === "with" || H0.g === "own") && stepsOf(st)) st.g = H0.g;
  }
  if (q.pic === null) delete q.pic; if (q.o) st.ord = ord(q.o); if (q.w) { do st.ord = ord(q.w); while (joinW(q, st.ord) === q.w.join(" ")); } s.plan.push(st); return true; }
function pushNext(s, t) {
  /* המורה ביקש לבדוק בסיס: עד שתי שאלות, ומיד חוזרים לנושא */
  if (s.pr) { const p = s.pr, q = status(s, p.n); if (p.left > 0 && q === undefined) { p.left--; return push(s, t, p.n, { pr: 1 }); } s.pr = null; s.todo = s.todo.filter((n) => n !== p.n); if (q !== "ok") s.todo.push(p.n); }
  const x = nx(s, t), he = TP[t].s === "he", W = itemsOf(s, (st) => st.t === t && st.m === s.m && !st.pr), easy = () => [...new Set(itemsOf(s, (st) => famOf(t).has(st.n) && st.q.t !== "aloud").map((y) => y.st.n))].filter((m) => status(s, m) === "ok" && inLevel(s, m)).pop();
  if (x && x.floor && s.cur[t] !== x.floor) { s.cur[t] = x.floor; s.an[x.floor] = s.plan.length; s.log.push({ k: "fall", n: x.floor, i: s.i }); }
  if (x && x.teach) { s.plan.push({ k: "teach", t, n: x.teach, m: s.m, q: pickT(s, x.teach), mt: mthOf(s, x.teach) }); return true; }
  /* שלוש נפילות ברצף: שאלה קלה מאותו נושא */
  if (x && !x.stay && !he && !W.some((y) => y.st.win) && W.length > 3 && W.slice(-3).every((y) => y.r.done && FAIL(verdict(y.st, y.r))) && easy()) return push(s, t, easy(), { win: true });
  if (x) return push(s, t, x.n, { stay: x.stay, ext: x.ext });
  const l = W[W.length - 1]; if (!he && l && !l.st.win && !GOOD(verdict(l.st, l.r)) && easy()) return push(s, t, easy(), { win: true });
  return false;
}
const tn = (k, g) => (g >= 7 && TP[k].t8) || (g < 5 && TP[k].t4) || TP[k].t;
const doneT = (s) => [...new Set(s.plan.filter((x) => x.k === "end" && x.t).map((x) => x.t))];
const leftT = (s) => { const d = new Set(s.plan.filter((x) => (x.k === "it" || x.k === "end") && x.t).map((x) => x.t)); return s.list.filter((k) => !d.has(k)); };
/* העברית היא המשימה השלישית: לשון, ומיד אחריה קטע. בשיעור המשך הסדר הוא מה שנשאר */
function choicesOf(s) {
  let L = leftT(s); if (!s.from && s.grade < 7) { const d = doneT(s).length; for (const k of ["lang", "heb"]) if (d >= 2 && L.includes(k)) return [k]; const B = L.filter((k) => k !== "lang" && k !== "heb"); if (B.length) L = B; }
  const a = L[0], b = L.find((k) => TP[k].s !== TP[a]?.s) || L[1]; return [a, b].filter(Boolean);
}
/* מה נשאר לשיעור הבא: קודם מה שנעצר באמצע */
function leftOf(s) { const fin = new Set(s.plan.filter((x) => x.k === "end" && !x.cut && !(TP[x.t].tr && startsOf(s, x.t).some((n) => status(s, n) === undefined))).map((x) => x.t)), on = [...new Set(s.plan.filter((x) => x.k === "it" && x.t && !TP[x.t].hid && !fin.has(x.t)).map((x) => x.t))]; return [...on, ...s.list.filter((k) => TP[k] && !fin.has(k) && !on.includes(k))]; }
const lowT = (s, t) => !!s.cur[t] && oneOf(s) !== s.cur[t];
const kidT = (s, t) => ({ t: tn(t, s.grade), d: (s.grade >= 7 && TP[t].d8) || (s.grade < 5 && TP[t].d4) || TP[t].d });
/* לדוח */
const tested = (s) => Object.keys(N).filter((n) => status(s, n) !== undefined || curHas(s, n));
const expected = (s) => { const L = new Set(); Object.values(TP).filter((t) => !t.hid).forEach((t) => t.st[s.grade].forEach((n) => clo(n).forEach((x) => L.add(x)))); return L; };
const isRoot = (s, n) => (isNo(s, n) || curHas(s, n)) && !N[n].pre.some((p) => [...clo(p)].some((x) => isNo(s, x) || curHas(s, x)));
const nextUp = (s) => { const X = expected(s); return tested(s).filter((n) => isRoot(s, n) && !X.has(n)); };
const rootsOf = (s) => tested(s).filter((n) => isRoot(s, n) && expected(s).has(n)).map((n) => ({ n, cur: curHas(s, n), sure: N[n].pre.every((p) => status(s, p) === "ok"), up: above(s, n).filter((m) => isNo(s, m) || s.re[m] != null).sort((a, b) => depth(a) - depth(b)) })).sort((a, b) => b.cur - a.cur || b.up.length - a.up.length || depth(a.n) - depth(b.n));

/* עולים שלב אחד: מה שנפל מעל נבדק מחדש, מלמטה למעלה, וממשיך להיות נעול עד שהמורה מעלה שוב */
function raise(s, f, t = topicOf(f)) {
  const up = upOf(s, f, t); above(s, f).filter((m) => famOf(t).has(m) && isNo(s, m)).forEach((m) => { delete s.ov[m]; delete s.base[m]; s.re[m] = s.i + 1; }); s.ov[f] = "ok"; delete s.hold[f];
  s.log.push({ k: "up", n: f, i: s.i }); if (up) { s.cur[t] = up; s.an[up] = s.i + 1; } else delete s.cur[t]; if (oneOf(s) === f && up) s.mi[s.m] = up;
}
/* יורדים שלב אחד, באותו נושא */
const below = (s, f, t = topicOf(f)) => famPre(t, f)[0] || null;
function lower(s, f, t = topicOf(f)) { const p = below(s, f, t); if (!p) return false; s.ov[p] = "no"; if (!s.ov[f]) s.ov[f] = "no"; s.cur[t] = p; s.an[p] = s.i + 1; delete s.hold[p]; if (oneOf(s) === f) s.mi[s.m] = p; s.log.push({ k: "fall", n: p, i: s.i }); return true; }

function follow(s) { /* מה הצעד הבא */
  if (s.home) return hFollow(s);
  const st = s.plan[s.i]; s.plan.length = s.i + 1; const P1 = s.plan, menu = () => P1.push({ k: "choose" }), on = (t) => { if (!pushNext(s, t)) P1.push({ k: "end", t }); };
  if (st.k === "meet") if (s.only || s.grade >= 7) P1.push({ k: "choose" }); else P1.push({ k: "build" });
  else if (st.k === "build") menu();
  else if (st.k === "it" || st.k === "teach") on(st.t);
  else if (st.k === "end") { let c = 0; for (const x of P1) { if (x.k === "break") c = 0; if (x.k === "end" && !x.silent) c++; } if (c >= EVERY && !s.pl) P1.push({ k: "break" }); else menu(); }
  else if (st.k === "break" || st.k === "sheet") { if (st.back) on(st.back.t); else menu(); }
  else if (st.k === "pick" || st.k === "choose") begin(s, rec(s).v);
}
function begin(s, v) { if (!v || !TP[v.t]) { s.plan.push({ k: "choose" }); return; } s.m = s.plan.length; s.pr = null; let n = v.n && N[v.n] && famOf(v.t).has(v.n) ? v.n : null; if (!n && v.how && v.how.g !== "chk") n = targetOf(s, v.t); if (v.how) { s.how[s.m] = { g: v.how.g === "show" ? "with" : v.how.g, ty: v.how.ty || "calc", c: v.how.c || null }; if (v.mt && MTH[n || ""]) s.mth[n] = v.mt; } if (n && N[n].sets && v.si == null && !(v.how && v.how.g !== "chk") && midTx(s, n)) v = { ...v, si: -1 }; if (n && N[n].sets && v.si != null) { skOf(s, n); if (v.si >= 0 && N[n].sets[v.si]) s.set[n] = v.si; else delete s.set[n]; if (s.sx) delete s.sx[n]; } if (n && subj(n) === "he" && !(v.how && v.how.g !== "chk") && status(s, n) !== undefined) { /* המורה ביקש לבדוק שוב: נספרות רק התשובות מעכשיו */ delete s.ov[n]; delete s.base[n]; s.re[n] = s.plan.length; } s.mi[s.m] = n; if (n && TP[v.t].s !== "he") { s.cur[v.t] = n; s.an[n] = s.plan.length; delete s.hold[n]; } if (v.how && v.how.g === "show" && n) { s.plan.push({ k: "teach", t: v.t, n, m: s.m, q: pickT(s, n), mt: mthOf(s, n) }); return; } if (!pushNext(s, v.t)) s.plan.push({ k: "end", t: v.t, cut: true }); }
function stamp(s) { const r = rec(s); if (s.t0 != null) { r.ms = (r.ms || 0) + Math.max(0, (s.paused || Date.now()) - s.t0); if (s.paused) r.rest = (r.rest || 0) + (Date.now() - s.paused); } s.t0 = Date.now(); s.paused = null; }
const nowMs = (s) => (rec(s).ms || 0) + Math.max(0, (s.paused || Date.now()) - s.t0);
function enter(s) { const st = s.plan[s.i]; if (st && st.k === "break") rec(s).until = Date.now() + (st.ms || s.brk || BREAK_MS); }
function advance(s) { stamp(s); follow(s); s.i++; enter(s); }
function finish(s) { if (s.screen === "report") return; if (s.plan[s.i] && rec(s).ms == null) stamp(s); partStamp(s, Date.now()); if (s.pl) s.pa = null; s.ended = Date.now(); s.screen = "report"; }
/* הסבר אחרי תשובה: רק במתמטיקה, ולא ברמות הבסיסיות. בטעימה תמיד */
const gated = (s, st) => subj(st.n) === "ma" && !st.win && !s.solo && !st.er && st.g !== "with" && (!N[st.n].b || !!st.taste || st.g === "own");
/* נושאים שנעצרו באמצע: התשובות שכבר ענה, והקטע שכבר קרא */
function carryPart(s) { const prev = {}, set = {}, sk = {}; for (const n of Object.keys(N)) { const he = subj(n) === "he"; if (status(s, n) !== undefined || curHas(s, n) || (s.re[n] != null && !he)) continue; const V = [...((s.re[n] == null && s.prev[n]) || []), ...itemsOf(s, (st) => st.n === n && !st.stay && !st.win).filter((x) => x.i >= (s.re[n] || 0)).map((x) => verdict(x.st, x.r)).filter(Boolean)]; if (V.length) { prev[n] = V; if (N[n].all) { set[n] = s.set[n]; const K = new Set((N[n].sets[s.set[n]] || []).map(qKey)); sk[n] = [...new Set([...((s.sk || {})[n] || []), ...taughtQ(s, n), ...itemsOf(s, (st) => st.n === n).filter((x) => x.r.done && !x.r.skip).map((x) => qKey(x.st.q))])].filter((k) => K.has(k)); } } } return { prev, set, sk }; }
/* מה לוקחים לשיעור הבא */
const carry = (s) => ({ date: s.date, grade: s.grade, cur: s.cur, todo: s.todo, mth: s.mth, base: Object.fromEntries(Object.keys(N).filter((n) => N[n].s !== "he" && (status(s, n) === "ok" || isNo(s, n))).map((n) => [n, status(s, n)])), tier: s.tier, ...carryPart(s), miss: Object.fromEntries(Object.keys(N).map((n) => [n, missed(s, n)]).filter(([, m]) => m.length)) });
/* מחליפים את השאלה שעל המסך, רק אם הילד עוד לא התחיל לענות עליה */
const swap = (s, st, r, fix) => { if (st.k !== "it" || r.done || r.text || r.sel != null || (r.seq || []).length) return false; const ms = r.ms; s.plan.length = s.i; delete s.r[s.i]; if (fix) fix(); if (!pushNext(s, st.t)) s.plan.push({ k: "end", t: st.t }); s.r[s.i] = { ms }; return true; };
const jump = (s, st, r) => { stamp(s); if (st.k === "it" && !r.done) r.skip = r.done = true; s.plan.length = s.i + 1; };

/* התכנון והבדיקה העצמית של הכתיבה */
const wrPlan = (r, a) => { if (Array.isArray(a.pl)) r.pl = a.pl.slice(0, 6).map((x) => String(x == null ? "" : x).slice(0, 200)); if (Array.isArray(a.ck)) r.ck = a.ck.filter((x) => x >= 0 && x < 8).slice(0, 8); };
/* בבית יש כמה פעולות משלו, וכל השאר זהה לשיעור */
function reduce(s, role, a) { if (!s.home) return reduce0(s, role, a); if (hReduce(s, a)) return; const q = reduce0(s, role, a); hAfter(s, a); return q; }
function reduce0(s, role, a) {
  if (s.screen === "lobby") return; const T = role === "h", st = s.plan[s.i], r = rec(s), run = s.screen === "run", at = a.i === s.i && run && !s.paused, it = st.k === "it", q = st.q;
  if (WSA.has(a.type)) return wsReduce(s, st, r, role, a, at);
  switch (a.type) {
    case "meet": if (run && st.k === "meet") Meet.reduce(s.meet, s.solo && (a.who === "h" || a.who === "g") ? a.who : role, a.a, s.solo); return;
    case "build": if (run && st.k === "build" && Object.hasOwn(BUILDS, a.v)) { s.build = a.v; advance(s); } return;
    case "sel": if (!at || !it || r.done || !q.o || !(a.v >= 0 && a.v < q.o.length)) return; if (r.sel != null && r.sel !== a.v) r.changes = (r.changes || 0) + 1; r.sel = a.v; return;
    case "draft": if (!at || !it || r.done) return; if (st.g) { const b = cleanB(a.b, stepsOf(st)); if (!b) return; r.b = b; r.no = false; return "quiet"; } if (q.t === "order") { if (!okSeq(q, a.seq)) return; r.seq = a.seq.slice(); } else { r.text = String(a.text == null ? "" : a.text).slice(0, q.t === "write" ? 4000 : 12); if (q.t === "write") wrPlan(r, a); } return "quiet";
    /* פותרים ביחד: בודקים את השלב הנוכחי */
    case "chk": { if (!at || !it || st.g !== "with" || r.done) return; const L = stepsOf(st), k = r.at || 0, b = cleanB(a.b, L); if (b) r.b = b; r.sv = r.sv || []; r.w = r.w || []; if (r.sv[k] || !fullStep(L[k], (r.b || [])[k])) return; if (okStep(L[k], r.b[k])) { r.sv[k] = r.w[k] || (r.hn || [])[k] ? "fix" : "ok"; r.no = false; if (k === L.length - 1) { r.done = true; r.okb = true; r.ans = nowMs(s); } } else { r.w[k] = (r.w[k] || 0) + 1; r.no = true; } return; }
    /* השלב הבא: בשיעור המורה פותח, ולבד הילד */
    case "open": { if (!at || !(T || a.alone)) return; const L = stepsOf(st); if (!L) return; if (st.k === "teach") { r.sh = Math.min(L.length, (r.sh || 0) + 1); return; } if (st.g !== "with" || r.done) return; const k = r.at || 0; r.sv = r.sv || []; if (!r.sv[k]) { if (blanks(L[k]).length) return; r.sv[k] = "ok"; } if (k < L.length - 1) { r.at = k + 1; r.no = false; } else { r.done = true; r.okb = true; r.ans = nowMs(s); } return; }
    /* מראים את השלב: המורה בשיעור, או הילד לבד אחרי שני ניסיונות */
    case "reveal": { if (!at || !(T || a.alone) || st.g !== "with" || r.done) return; const L = stepsOf(st), k = r.at || 0; r.b = cleanB(r.b || [], L); r.b[k] = blanks(L[k]).map((x) => x.split("|")[0]); (r.sv = r.sv || [])[k] = "shown"; r.no = false; if (k === L.length - 1) { r.done = true; r.okb = true; r.ans = nowMs(s); } return; }
    case "why": { if (!at || !(T || a.alone || link !== "on")) return; const k = a.k ?? (st.k === "teach" ? (r.sh || 1) - 1 : r.at || 0); (r.yy = r.yy || [])[k] = !r.yy[k]; return; }
    case "hint": { if (!at || !st.g || r.done && st.g !== "own") return; const k = a.k ?? (r.at || 0); (r.hn = r.hn || [])[k] = ((r.hn || [])[k] || 0) + 1; return; }
    case "submit": {
      if (at && it && st.g === "own" && !r.done) { const L = stepsOf(st), b = cleanB(a.b, L); if (b) r.b = b; if (!L.every((p, i) => fullStep(p, (r.b || [])[i]))) return; r.bk = L.map((p, i) => okStep(p, r.b[i])); r.bad = r.bk.indexOf(false); const z = L.map((p, i) => (blanks(p).length ? i : -1)).filter((i) => i >= 0).pop(); r.okb = z == null || r.bk[z]; r.o1 = r.o1 || { ok: r.okb, bad: r.bad, b: clone(r.b) }; r.ans = r.ans || nowMs(s); r.done = true; return; } if (at && it && st.g) return;
      if (!at || !it || r.done || q.t === "aloud") return; if (a.seq != null && okSeq(q, a.seq)) r.seq = a.seq.slice(); if (q.t === "write") { r.text = String(a.text == null ? r.text || "" : a.text).slice(0, 4000); wrPlan(r, a); if (!r.text.trim()) return; r.ans = nowMs(s); r.done = true; return; } if (a.text != null) r.text = String(a.text).slice(0, 12); const ok = right(q, r); if (ok == null) return;
      r.ans = r.ans || nowMs(s);
      r.done = true; if (s.solo) advance(s); return; }
    case "dk": if (!at || !it || r.done || q.t === "aloud") return; r.ans = nowMs(s); r.dk = r.done = true; if (s.solo) advance(s); return;
    case "go": if (!at) return; if (it) { if (r.done && (T || s.solo || a.alone)) advance(s); return; } if (st.k === "end") advance(s); return;
    case "pick": if (at && st.k === "pick" && choicesOf(s).includes(a.v)) { r.v = { t: a.v }; advance(s); } return;
    case "resume": if (at && st.k === "break") advance(s); return;
    case "duo": { if (st.k !== "break" || !run) return; if (["new", "quit"].includes(a.op) && r.duo && (a.op === "quit" || a.k !== r.duo.k) && r.duo.sc.g + r.duo.sc.h > 0) (r.dl = r.dl || []).push([r.duo.k, r.duo.sc.g, r.duo.sc.h]); if (a.op === "new" && ARC[a.k] && ARC[a.k].duo) { r.duo = duoNew(a.k, r.duo); r.game = a.k; } else if (a.op === "quit") delete r.duo; else if (a.op === "put") duoPut(r.duo, T || (a.as === "h" && link !== "on") ? "h" : "g", a.v); return; }
    case "score": if (it || st.k !== "break") return; r.game = a.game; (r.best = r.best || {})[a.game] = Math.max((r.best || {})[a.game] || 0, +a.v || 0); return "quiet";
    /* תרגום של מילה בקטע באנגלית */
    case "gl": if (st && q && q.tx) glPut(s, q.tx, a.w, T); return;
    case "away": if (run) r.away = (r.away || 0) + (+a.ms || 0); return "quiet";
  }
  if (!T) return;
  /* רק המורה */
  switch (a.type) {
    case "meetEnd": if (run && st.k === "meet") advance(s); return;
    case "judge": if (!at || !it || !r.done) return; r.good = a.v === "good"; r.un = a.v === "un"; r.slip = a.v === "slip"; advance(s); return;
    /* מה שהוא לא ידע מופיע אצלו עם תמונה וצליל. רק באימון */
    case "hl": if (!at || !it || !q.L || r.done || !ABN.has(st.n)) return; r.hl = (Array.isArray(a.L) ? a.L : []).filter((x) => q.L.includes(x)).slice(0, 6); return;
    case "rate": if (!at || !it || q.t !== "aloud") return; if (q.L) { r.miss = (Array.isArray(a.miss) ? a.miss : []).filter((x) => q.L.includes(x)); r.grade = r.miss.length ? (r.miss.length < 3 ? 1 : 0) : 2; } else { r.grade = a.v; if (q.wpm && a.sec > 0) { r.sec = Math.min(3600, +a.sec); r.err = Math.max(0, +a.err || 0); } } r.done = true; r.ans = nowMs(s); advance(s); return;
    case "rub": if (!at || !it || q.t !== "write" || !Array.isArray(a.v) || a.v.length !== 4 || a.v.some((x) => !(x >= 0 && x < 4))) return; { r.rub = a.v.slice(); const n = a.v.reduce((x, y) => x + y, 0); r.grade = n >= 8 ? 2 : n >= 5 ? 1 : 0; r.done = true; if (r.ans == null) r.ans = nowMs(s); advance(s); } return;
    case "tier": { const e = tierInfo(s, a.j); if (!run || !e || e.now !== a.now) return; s.tier[a.j] = tierOf(s, a.j) + 1; if (st.k === "end" && TP[st.t].s === a.j) { st.silent = true; jump(s, st, r); begin(s, { t: e.k }); s.i++; enter(s); } else if (st.k === "choose" || st.k === "pick") { r.v = { t: e.k }; r.byT = true; advance(s); } return; }
    case "mark": { const x = s.r[a.of]; if (!x || !["un", "help", "good"].includes(a.k)) return; x[a.k] = !x[a.k]; if (a.k === "un" && x.un) x.good = false; if (a.k === "good" && x.good) x.un = false; if (a.of === s.i - 1 && it && !r.done && !st.win && !r.text && r.sel == null && st.t === s.plan[a.of]?.t) { const y = nx(s, st.t); if (y && (y.teach || y.n !== st.n || !!y.stay !== !!st.stay)) { s.plan.length = s.i; const ms = r.ms; delete s.r[s.i]; pushNext(s, st.t); s.r[s.i] = { ms }; } } return; }
    case "level": { if (!run || !["it", "teach"].includes(st.k) || st.win) return; const f = st.stay || st.n;
      if (st.ext && a.v > 0) { if (tierInfo(s, subj(st.n))) s.tier[subj(st.n)] = tierOf(s, subj(st.n)) + 1; } else if (st.pr) { s.ov[f] = a.v > 0 ? "ok" : "no"; s.pr = { n: f, left: 0 }; } else if (a.v < 0) { if (!lower(s, f, st.t)) return; } else if (st.stay || st.k === "teach") raise(s, f, st.t); else s.ov[f] = "ok";
      if (it && !r.done) r.skip = r.done = true; r.lv = a.v; advance(s); return; }
    /* ההמלצה בפלאפון: לעלות או להישאר. השאלה שכבר מוצגת לילד לא נעלמת לו באמצע */
    case "raise": { const f = s.cur[a.t]; if (!run || !f || f !== a.f || st.t !== a.t) return; raise(s, f, a.t); if (st.stay === f) swap(s, st, r, () => { s.an[s.cur[a.t]] = s.i; Object.keys(s.re).forEach((m) => { if (s.re[m] === s.i + 1) s.re[m] = s.i; }); }); return; }
    case "hold": { const f = s.cur[a.t]; if (f && f === a.f) s.hold[f] = streak(s, f) + 2; return; }
    /* רק המורה סוגר נושא */
    case "closeT": { const f = s.cur[a.t]; if (!run || !f || f !== a.f || st.t !== a.t) return; s.ov[f] = "ok"; delete s.cur[a.t]; delete s.hold[f]; s.log.push({ k: "up", n: f, i: s.i }); jump(s, st, r); s.plan.push({ k: "end", t: a.t }); s.i++; return; }
    /* בסיס מחוץ לנושא: לבדוק עכשיו, או לרשום להמשך */
    case "base": { if (!run || !["it", "teach"].includes(st.k) || !N[a.n] || st.pr) return; ["ov", "base", "prev"].forEach((k) => delete s[k][a.n]); s.re[a.n] = s.i + 1; s.pr = { n: a.n, left: 2 }; if (st.k === "teach") advance(s); else swap(s, st, r, () => { s.re[a.n] = s.i; }); return; }
    case "todo": if (!N[a.n]) return; s.todo = s.todo.includes(a.n) ? s.todo.filter((n) => n !== a.n) : [...s.todo, a.n]; return;
    /* מחליפים צורת עבודה באמצע. שאלה שעוד לא התחילו לענות עליה מתחלפת מיד */
    case "how": { if (!run || !["it", "teach"].includes(st.k) || !st.t) return; const n = st.stay || st.n; s.how[s.m] = { ...howOf(s), ...a.how }; if (a.mt && MTH[n]) s.mth[n] = a.mt; if (howOf(s).g !== "chk") { s.mi[s.m] = n; if (TP[st.t].s !== "he") { s.cur[st.t] = n; if (s.an[n] == null) s.an[n] = s.i; } } if (a.go || st.k === "teach") { if (st.k === "teach") { s.an[st.n] = s.i + 1; (s.tb = s.tb || {})[st.n] = s.i + 1; s.log.push({ k: "teach", n: st.n, i: s.i }); } else if (!r.done) r.skip = r.done = true; advance(s); } else if (!(r.b || []).flat().some(Boolean) && !(r.sv || []).length) { delete r.b; swap(s, st, r); } return; }
    /* מסבירים את התרגיל הזה בדיוק, או תרגיל חדש מאותו נושא */
    case "explain": { if (!run || !["it", "teach"].includes(st.k) || !st.t) return; const n = st.n, q1 = a.fresh || !stepsOf({ ...st, q: st.q0 || st.q, er: 0 }) ? pickT(s, n) : st.q0 || st.q, he = subj(n) === "he"; if (!STP[n]) return; jump(s, st, r); if (howOf(s).g === "chk") { s.how[s.m] = { g: "with", ty: "calc", c: null }; s.mi[s.m] = n; if (!he) s.cur[st.t] = n; if (s.an[n] == null) s.an[n] = s.i; } s.plan.push({ k: "teach", t: st.t, n, m: s.m, q: q1, mt: mthOf(s, n) }); s.i++; enter(s); return; }
    /* אחרי הטיוטה: המורה מבקש לשפר דבר אחד, והילד ממשיך לכתוב */
    case "fixw": if (at && it && q.t === "write" && r.done && !r.dk && FXW[a.k]) { if (r.t1 == null) r.t1 = r.text; r.fx = [...(r.fx || []), a.k].slice(-8); r.done = false; r.tries = (r.tries || 0) + 1; } return;
    /* המורה מסמן לילד בקטע: 1 = הפסקה, 2 = המשפט. לפני התשובה זה נחשב עזרה */
    case "tmark": if (at && q && q.tx) { r.tm = r.tm === a.v ? 0 : a.v === 2 ? 2 : 1; if (it && !r.done && r.tm) r.help = true; } return;
    case "shw": if (at && st.k === "teach") { r.sh = Math.max(0, (r.sh || 0) - 1); r.yy = (r.yy || []).slice(0, r.sh); } return;
    case "refix": if (at && st.g === "own" && r.done) { r.done = false; r.tries = (r.tries || 0) + 1; r.mk = r.bk; } return;
    case "taught": if (at && st.k === "teach") { s.an[st.n] = s.i + 1; (s.tb = s.tb || {})[st.n] = s.i + 1; s.log.push({ k: "teach", n: st.n, i: s.i }); advance(s); } return;
    case "skip": if (!at) return; if (it) { if (!r.done) r.skip = r.done = true; advance(s); } else if (st.k === "pick") { r.v = { t: choicesOf(s)[0] }; r.byT = true; advance(s); } else if (st.k === "build") { s.build = "ball"; advance(s); } else if (st.k !== "choose") advance(s); return;
    case "break": if (!run || st.k === "break" || st.k === "meet") return; { const back = it || st.k === "teach" ? { t: st.t } : null; jump(s, st, r); s.plan.push({ k: "break", back, byT: true, ms: a.ms }); s.i++; enter(s); } return;
    case "endT": if (!run || !(it || st.k === "teach")) return; jump(s, st, r); s.plan.push({ k: "end", t: st.t, cut: true }); s.i++; return;
    case "goto": if (!run || st.k === "meet") return; if (st.k === "choose" || st.k === "pick") { r.v = a.v; r.byT = true; advance(s); return; } jump(s, st, r); if ((it || st.k === "teach") && st.t) s.plan.push({ k: "end", t: st.t, cut: true, silent: true }), s.i++, rec(s).ms = 0; begin(s, a.v); s.i++; enter(s); return;
    case "more": if (st.k === "break") r.until = Math.max(r.until || 0, Date.now()) + 60000; return;
    case "back": if (s.screen === "report") { s.screen = "run"; s.ended = null; s.t0 = Date.now(); s.paused = null; if (s.pl) s.pa = Date.now(); return; } if (s.i > 0) { let j = s.i - 1; while (j > 0 && s.plan[j].k !== "it") j--; if (s.plan[j].k !== "it") return; for (let k = j; k <= s.i; k++) delete s.r[k]; s.foc = s.foc.filter((f) => f.i < j); if (!s.plan[j].stay && s.r[j] === undefined && !s.log.some((x) => x.i >= j)) delete s.ov[s.plan[j].n]; for (const m of Object.keys(s.mi)) if (+m > j) { const t = s.plan[m] && s.plan[m].t; if (t && s.cur[t] === s.mi[m] && !stayItems(s, s.cur[t]).length) delete s.cur[t]; delete s.mi[m]; } s.plan.length = j + 1; s.i = j; s.m = s.plan[j].m || 0; s.pr = null; s.t0 = Date.now(); s.paused = null; } return;
    case "pause": if (!run) return; if (s.paused) { const off = Date.now() - s.paused; r.ms = (r.ms || 0) + (s.paused - s.t0); r.rest = (r.rest || 0) + off; s.t0 = Date.now(); if (r.until) r.until += off; if (s.pa) s.pa += off; s.paused = null; } else s.paused = Date.now(); return;
    case "foc": if (run && st.k !== "break") s.foc.push({ i: s.i, at: nowMs(s), k: null }); return;
    case "fock": if (s.foc.length) s.foc[s.foc.length - 1].k = Object.hasOwn(FK, a.v) ? a.v : null; return;
    case "unfoc": s.foc.pop(); return;
    case "note": { const t = String(a.v || "").trim().slice(0, 600); if (t) s.nl.push({ i: s.i, at: Date.now(), t, on: it ? N[st.n].t : st.k === "meet" ? "היכרות" : st.k === "break" ? "הפסקה" : "" }); return; }
    case "unnote": s.nl.splice(a.v, 1); return;
    case "endFoc": s.end = s.end === a.v ? null : a.v; return;
    case "txt": if (["msg", "plan4", "plan8"].includes(a.k)) (s.txt = s.txt || {})[a.k] = String(a.v || "").slice(0, 6000); return "quiet";
    case "mom": s.mom = String(a.v || "").slice(0, 4000); return "quiet";
    case "solo": s.solo = !!a.v; return;
    case "part": case "parts": partReduce(s, st, r, a); return;
    case "finish": finish(s); return;
  }
}
const okSeq = (q, v) => Array.isArray(v) && v.length <= q.w.length && new Set(v).size === v.length && v.every((x) => Number.isInteger(x) && x >= 0 && x < q.w.length);
/* בשיעור מסודר כל תרגיל מקדם, לפי מה שאפשר להספיק בזמן שתוכנן */
const progP = (s) => { const n = s.plan.reduce((a, st, i) => { const r = s.r[i] || {}; return a + (st.k === "it" && r.done && !r.skip ? 1 : st.k === "teach" && r.sh ? 1 : st.k === "sheet" ? Object.values(r.v || {}).filter((v) => String(v).trim()).length / 3 : 0); }, 0), w = s.pl.reduce((a, p) => a + (["game", "sum"].includes(p.k) ? 0 : p.m), 0); return Math.min(.97, Math.max(n / Math.max(8, w / 2.5), (s.pgm || 0) * .9)); };
const progress = (s) => { if (s.pl) return progP(s); const D = doneT(s).filter((t) => s.list.includes(t)), st = s.plan[s.i], c = st && st.t && !D.includes(st.t) && s.list.includes(st.t) ? Math.min(.9, itemsOf(s, (x) => x.t === st.t).filter((x) => x.r.done).length / 7) : 0; return s.list.length ? Math.min(1, (D.length + c) / s.list.length) : 1; };
const FK = { up: "קם מהמקום", talk: "דיבר על משהו אחר", mad: "התעצבן", room: "משהו בחדר" };
const ansText = (st, r) => { const q = st.q; return st.g === "with" ? `פתרתם ביחד${(r.sv || []).some((x) => x !== "ok") ? ", עם עזרה בשלב " + (r.sv || []).map((x, i) => (x !== "ok" ? i + 1 : 0)).filter(Boolean).join(" ו-") : ", בלי עזרה"}` : st.g === "own" && r.o1 && !r.dk ? `${((r.o1.b || []).filter((x) => x && x.length).pop() || []).join("/")}${r.o1.bad >= 0 ? `, נפל בשלב ${r.o1.bad + 1}${r.okb && r.bad < 0 ? " ותיקן" : ""}` : ""}` : r.dk ? "לא יודע" : r.skip ? "דילגנו" : q.t === "mc" ? q.o[r.sel] ?? "" : q.t === "order" ? joinW(q, r.seq || []) : q.wpm && r.sec ? `${wpmOf(st, r).w} מילים בדקה, דיוק ${wpmOf(st, r).a}%` : q.t === "write" ? (r.text || "") + (r.rub ? ` (${RUB.map(([t], i) => `${t} ${r.rub[i]}/3`).join(", ")})` : "") : q.L ? (!r.miss ? "" : r.miss.length ? `לא ידע: ${r.miss.join(", ")}` : "ידע את כולם") : q.t === "aloud" ? q.r[r.grade] ?? "" : r.text || ""; };
const keyText = (q) => (q.t === "mc" ? q.o[0] : q.t === "num" ? TH3(q.a) : q.t === "order" ? q.w.join(" ") : "");
const TH3 = (n) => (n >= 1000 && Number.isInteger(n) ? TH(n) : D2(n));
const diagOf = (st, r) => { const q = st.q; if (!q.diag || !r.done || right(q, r) !== false) return null; if (q.t === "mc") return q.diag[q.o[r.sel]] || null; const v = parseNum(r.text); return v == null ? null : q.diag[v] || q.diag[D2(v)] || null; };

