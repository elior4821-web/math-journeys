/* ---------- תרגול בבית: הילד לבד, עם דוגמה, רמזים, פתרון בשלבים, ו״למה״ בבחירה משלוש ---------- */
const TEACH = "אליאור";
const Home = { code: "", a: null, me: null, grade: () => (Home.a ? Home.a.g : Home.me ? Home.me.g : 5) };
/* נושא שאפשר לתרגל לבד: בלי הקראה למורה ובלי שאלות שנשמעות */
const hOkC = {}; const homeOk = (n) => { if (!N[n]) return false; if (hOkC[n] == null) { let q; try { const D = N[n]; q = D.gen ? D.gen(0, { miss: [], tm: false }) : D.sets ? D.sets[0][0] : D.I[0]; } catch {} hOkC[n] = !!q && ["mc", "num", "order", "write"].includes(q.t) && !q.say && !q.L; } return hOkC[n]; };
const hMin = (x) => (N[x.n].sets ? 2.5 : 0) + (isWr(x.n) ? 7 * x.c : 0) + (x.c * (STP[x.n] && N[x.n].s === "ma" ? 1.6 : .7) * (x.ty === "word" ? 1.3 : 1) + (x.ex && STP[x.n] ? 1.5 : 0)), hMins = (L) => Math.max(2, Math.round(L.reduce((m, x) => m + hMin(x), 0)));
const TYN = { calc: "חישוב", word: "בעיות מילוליות", err: "למצוא את הטעות", mix: "מעורב" };
/* המשימה בקישור קצר: רק קודי הנושאים והכמויות, והתרגילים נבנים אצל הילד */
const hwPack = (name, k) => zip([1, k.hw.id, name, k.g, k.hw.at, k.hw.tr || 1, k.hw.L.map((x) => [x.n, x.c, x.ty || "calc", x.mt || 0, x.ex ? 1 : 0, ...(x.si ? [x.si] : x.ms && x.ms.length ? [x.ms] : [])]), Object.entries((disk.get("zinuk-hi") || {})[name] || {}).map(([g, v]) => [g, v[0]])]);
function hwOpen(t) { const a = typeof t === "string" ? unzip(t) : t; if (!Array.isArray(a) || a[0] !== 1) return null; const L = (a[6] || []).filter((x) => N[x[0]] && homeOk(x[0])).map((x) => ({ n: x[0], c: Math.max(1, Math.min(30, +x[1] || 5)), ty: TYN[x[2]] ? x[2] : "calc", mt: x[3] || null, ex: !!x[4], ...(N[x[0]].sets ? { si: (Array.isArray(x[5]) ? x[5] : [0]).map(Number).filter((i) => N[x[0]].sets[i]) } : Array.isArray(x[5]) ? { ms: x[5].map(String).filter((w) => /^[a-z]{1,8}$/.test(w)).slice(0, 8) } : {}) })); return L.length ? { id: String(a[1]), name: clean(a[2], 14), g: GRADES[a[3]] ? a[3] : 5, at: +a[4] || Date.now(), tr: Math.max(1, Math.min(5, +a[5] || 1)), L, hi: a[7] || [] } : null; }
const baseUrl = () => location.href.split("#")[0].split("?")[0];
const linkId = () => (Cloud.me() && Cloud.cfg().id !== CLOUD_ID ? "." + Cloud.cfg().id : "");
const homeUrl = (name) => { const k = kidOf(name); return `${baseUrl()}#b=${k.id}${linkId()}${Cloud.me() || !k.hw ? "" : "~" + hwPack(name, k)}`; }, parUrl = (name) => `${baseUrl()}#h=${kidOf(name).id}${linkId()}`;

/* ---------- המהלך בבית ---------- */
const hk = (c) => "derech-hw-" + c;
function homeSave() { if (mode !== "home") return; disk.set(hk(Home.code), { a: Home.a, S, done: Home.done || [], sent: Home.sent || [], at: Date.now() }); }
const siOf = (x, run) => { const D = N[x.n].sets, L = x.si && x.si.length ? x.si : [0]; return L[run] != null ? L[run] : (L[L.length - 1] + run - L.length + 1) % D.length; };
function homeStart(a) {
  const run = (Home.done || []).filter((x) => x.id === a.id).length; S = newState({ name: a.name, grade: a.g, list: [...new Set(a.L.map((x) => topicOf(x.n)))], meet: false, hi: Object.fromEntries((a.hi || []).map(([g, v]) => [g, [v, 0]])), used: Home.used || [], from: { miss: Object.fromEntries(a.L.filter((x) => x.ms && MISSOF[x.n]).map((x) => [MISSOF[x.n], x.ms])) } });
  const mineHi = hiFor(a.name); for (const g of Object.keys(mineHi)) if (!S.hi[g] || S.hi[g][0] < mineHi[g][0]) S.hi[g] = mineHi[g];
  S.home = { id: a.id, run, L: a.L.map((x) => (N[x.n].sets ? { ...x, c: N[x.n].sets[siOf(x, run)].length - (x.ex && STP[x.n] ? 1 : 0) } : x)), stuck: [] }; S.plan = [{ k: "hi" }]; S.i = 0; S.r = {}; S.t0 = Date.now();
}
const hCount = (s, k) => itemsOf(s, (y) => y.h === k && !y.sim && !y.er).filter((x) => x.r.done && !x.r.skip).length;
const hTotal = (s) => s.home.L.reduce((n, x) => n + x.c, 0), hDone = (s) => s.home.L.reduce((n, x, k) => n + Math.min(x.c, hCount(s, k)), 0);
function hPush(s, k, o = {}) {
  const x = s.home.L[k], t = topicOf(x.n), c = hCount(s, k), l = s.plan[s.plan.length - 1]; if (l.h !== k) s.m = s.plan.length;
  s.how[s.m] = { g: o.sim ? "with" : N[x.n].s === "ma" ? "own" : "ask", ty: o.sim ? "calc" : x.ty === "mix" ? ["calc", "word", "err"][c % 3] : x.ty, c: x.c }; if (x.mt && MTH[x.n]) s.mth[x.n] = x.mt; s.mi[s.m] = x.n;
  if (N[x.n].sets && s.set[x.n] == null) s.set[x.n] = siOf(x, s.home.run);
  push(s, t, x.n, { h: k, stay: x.n, ...(o.sim ? { sim: 1 } : {}) }); }
/* הצעד הבא. s.plan[s.i] הסתיים */
function hFollow(s) {
  const st = s.plan[s.i], r = s.r[s.i] || {}, H = s.home; s.plan.length = s.i + 1;
  const startT = (k) => { if (k >= H.L.length) { s.plan.push({ k: "hend" }); return; } const x = H.L[k]; if (x.ex && STP[x.n]) { s.m = s.plan.length; if (N[x.n].sets && s.set[x.n] == null) s.set[x.n] = siOf(x, H.run); if (x.mt && MTH[x.n]) s.mth[x.n] = x.mt; s.plan.push({ k: "teach", t: topicOf(x.n), n: x.n, m: s.m, h: k, q: pickT(s, x.n), mt: mthOf(s, x.n) }); } else hPush(s, k); };
  if (st.k === "hi") return startT(0); if (st.k === "break") { s.plan.push({ k: "hend" }); return; } if (st.k === "hend") { s.plan.push({ k: "break", ms: 120000 }); return; } if (st.k === "teach") return hPush(s, st.h);
  const k = st.h, bad = hBad(st, r); if (st.er && !bad) return hPush(s, k);
  /* לא הצליח גם אחרי רמז: תרגיל דומה, צעד אחרי צעד. אם גם זה קשה, זה מסומן למורה */
  if (N[st.n].sets) { if (itemsOf(s, (y) => y.n === st.n).filter((y) => hBad(y.st, y.r)).length > 1 && !H.stuck.includes(st.n)) H.stuck.push(st.n); } else if (bad && !st.sim && !st.er) return hPush(s, k, { sim: 1 }); if (st.sim && (bad || (r.sv || []).some((v) => v === "shown") || (r.w || []).filter((v) => v > 1).length)) { if (!H.stuck.includes(st.n)) H.stuck.push(st.n); }
  if (hCount(s, k) >= H.L[k].c) return startT(k + 1); hPush(s, k);
}
const hBad = (st, r) => r.dk || r.sol || (st.g === "with" ? false : st.g === "own" ? !(r.okb && r.bad < 0) : st.q.t === "write" ? false : right(st.q, r) !== true);
/* שאלת ה״למה״: אחרי הצלחה, על שלב אחד שיש לו הסבר ושתי תשובות מפתות */
function hWhy(s, st, r) { const L = stepsOf(st); if (!L) return; const I = L.map((p, i) => (p.y && p.z && p.z.length >= 2 ? i : -1)).filter((i) => i >= 0); if (!I.length || hDone(s) % 2 === 0 || (N[st.n].sets && Object.values(s.r).some((x) => x && x !== r && x.wk != null))) return; r.wk = P(I); r.wo = ord([0, 1, 2]); }
/* פעולות שקיימות רק בבית. מחזיר true אם טופל */
function hReduce(s, a) {
  const st = s.plan[s.i], r = rec(s), it = st.k === "it"; if (a.i != null && a.i !== s.i) return true;
  switch (a.type) {
    case "hgo": if (it && !r.done) return true; advance(s); return true;
    case "hwhy": if (r.wk != null && r.wa == null) r.wa = a.v; return true;
    case "hsol": r.sol = true; r.done = true; if (r.ans == null) r.ans = nowMs(s); return true;
    case "hfix": if (!r.done) return true; r.done = false; r.tries = (r.tries || 0) + 1; r.mk = r.bk; r.hn = r.hn || []; if (r.bad >= 0) r.hn[r.bad] = 1; return true;
    case "dk": if (!it || r.done) return true; r.dk = r.done = true; r.ans = nowMs(s); r.sol = !!stepsOf(st); return true;
    case "submit": {
      if (!it || r.done) return true; s.solo = false; if (st.q.t === "write") return false; const was = r.tries || 0;
      if (st.g !== "own") { const x = { ...r, ...(a.text != null ? { text: String(a.text).slice(0, 12) } : {}), ...(a.seq != null && okSeq(st.q, a.seq) ? { seq: a.seq.slice() } : {}) }, ok = right(st.q, x); if (ok == null) return true; if (!ok && !was) { r.g1 = ansText(st, x); r.tries = 1; r.no = true; if (st.q.t === "mc") { r.bx = [...(r.bx || []), r.sel]; r.sel = null; } if (st.q.t === "num") r.text = ""; if (st.q.t === "order") r.seq = []; return true; } }
      return false; }
  }
  return false;
}
const hAfter = (s, a) => { const st = s.plan[s.i], r = rec(s); if (a.type === "submit" && st.k === "it" && r.done) { if (st.g === "own" && !r.g1 && r.o1) r.g1 = ansText(st, { ...r, dk: false }); if (!hBad(st, r) && r.wk == null && !st.sim) hWhy(s, st, r); } };

/* ---------- המסכים של הילד בבית ---------- */
const hNext = (t = "הבא") => btn(t, () => act({ type: "hgo", i: S.i }), "primary", { id: "hnx" });
const hBar = (st) => { const x = S.home.L[st.h]; if (st.k === "teach") return h("div.prog" + (isTeen(S) ? ".tn" : ""), {}, h("p.note", {}, mark(SCOL[N[st.n].s]), " ", N[st.n].t), isTeen(S) && profile(hDone(S) / hTotal(S))); const c = hCount(S, st.h), r = S.r[S.i] || {}; return h("div.prog" + (isTeen(S) ? ".tn" : ""), {}, h("p.note", {}, mark(SCOL[N[st.n].s]), " ", N[st.n].t, h("b.cnt", {}, st.sim ? "תרגיל דומה, ביחד" : `${rdT(st.n) ? "שאלה" : isWr(st.n) ? "משימה" : "תרגיל"} ${Math.min(x.c, c + (r.done && !st.er ? 0 : 1))} מתוך ${x.c}`)), isTeen(S) && profile(hDone(S) / hTotal(S))); };
const isWr = (n) => !!N[n].I && N[n].I.every((q) => q.t === "write"), cTxt = (x, run = 0) => (N[x.n].sets ? `קטע אחד, ${x.ex && STP[x.n] ? "שאלה פתורה " : ""}ו-${N[x.n].sets[siOf(x, run)].length - (x.ex && STP[x.n] ? 1 : 0)} שאלות` : isWr(x.n) ? (x.c === 1 ? "משימת כתיבה אחת" : `${x.c} משימות כתיבה`) : rdT(x.n) ? (x.c === 1 ? "שאלה אחת" : `${x.c} שאלות`) : x.c === 1 ? "תרגיל אחד" : `${x.c} תרגילים`);
function vHi() {
  const a = Home.a, run = (Home.done || []).filter((x) => x.id === a.id).length, left = a.tr - run;
  return h("main.mid.hhi", {}, logo(".s"), h("h1", {}, `היי ${a.name}!`), h("p.lead", {}, run ? (left > 0 ? `סיימת סיבוב ${run} מתוך ${a.tr}. עכשיו אותם נושאים, עם תרגילים חדשים.` : "סיימת את כל התרגול. אפשר לתרגל עוד, עם תרגילים חדשים.") : "זה התרגול שלך עד השיעור הבא:"),
    h("ul.hwl", {}, a.L.map((x) => h("li", {}, mark(SCOL[N[x.n].s]), h("div", {}, h("b", {}, N[x.n].t), h("small", {}, `${cTxt(x, run)}${x.ty !== "calc" && N[x.n].s === "ma" ? `, ${x.ty === "mix" ? "מכמה סוגים" : TYN[x.ty]}` : ""}`))))), h("p.note", {}, `בערך ${mins(hMins(a.L))}. אפשר לעצור באמצע ולהמשיך אחר כך.`), btn(run ? "מתחילים סיבוב חדש" : "מתחילים", () => act({ type: "hgo", i: S.i })));
}
function hFeed(st, r) {
  const q = st.q, bad = hBad(st, r), L = stepsOf(st);
  if (q.t === "write") return h("div.fb.yes", { role: "status" }, h("b", {}, "נשמר."), h("p", {}, `${TEACH} יקרא את זה לפני השיעור.`), hNext());
  if (r.dk || r.sol) return [h("div.fb", { role: "status" }, h("b", {}, "ככה פותרים את זה:"), !L && [h("p", {}, "התשובה: ", h("b", {}, lat(keyText(q)))), q.why && h("p", {}, rich(q.why))]), L && showSteps(st, { sh: L.length, yy: L.map(() => true) }), hNext(rdT(st.n) ? "הבנתי, לשאלה הבאה" : "הבנתי, לתרגיל דומה")];
  if (bad && st.g === "own" && !r.tries) return h("div.fb.alm", { role: "status" }, h("b", {}, "כמעט."), h("p", {}, r.bad > 0 ? `הכול נכון עד שלב ${r.bad + 1}. בודקים אותו שוב, עם רמז.` : `מסתכלים שוב על שלב ${r.bad + 1}, עם רמז.`), btn("לנסות שוב", () => act({ type: "hfix", i: S.i })));
  if (bad && st.g === "own") return h("div.fb.alm", { role: "status" }, h("b", {}, "עוד לא."), h("p", {}, "עכשיו רואים את הפתרון, צעד אחרי צעד."), btn("להראות לי איך פותרים", () => act({ type: "hsol", i: S.i })));
  if (bad && L && !st.g) return [h("div.fb.alm", { role: "status" }, h("p", {}, "התשובה הנכונה: ", h("b", {}, lat(keyText(q)))), h("p", {}, "ככה מגיעים אליה:")), showSteps(st, { sh: L.length, yy: L.map(() => true) }), hNext(rdT(st.n) ? "הבנתי, לשאלה הבאה" : st.er || st.sim ? "הבא" : "הבנתי, לתרגיל דומה")];
  if (bad) return h("div.fb.alm", { role: "status" }, h("p", {}, "התשובה הנכונה: ", h("b", {}, lat(keyText(q)))), q.why && h("p", {}, rich(q.why)), hNext(rdT(st.n) ? "לשאלה הבאה" : st.er || st.sim ? "הבא" : "לתרגיל דומה"));
  const W = r.wk != null && L ? L[r.wk] : null, O = W && [W.y, ...W.z.slice(0, 2)];
  return h("div.fb.yes", { role: "status" }, h("b", {}, st.sim ? "יפה, סיימת." : r.tries ? "נכון! תיקנת לבד." : P0(["נכון!", "מצוין!", "בדיוק!", "יפה מאוד!"], S.i)), (!L || !st.g) && q.why && h("p", {}, rich(q.why)), rxOf(q) && !st.g && h("p", {}, rich(rxOf(q)[2])),
    W && h("div.whyq", {}, h("p", {}, N[st.n].s === "ma" ? "ועכשיו בלי לחשב: " : "ועוד שאלה אחת על הדרך: ", h("b", {}, rich(W.d))), h("p", {}, "למה עושים את זה?"), h("div.opts", {}, r.wo.map((i) => h("button.opt" + (r.wa != null && i === 0 ? ".key" : ""), { type: "button", disabled: r.wa != null, "aria-pressed": String(r.wa === i), onclick: () => act({ type: "hwhy", i: S.i, v: i }) }, rich(O[i])))), r.wa != null && h("p", {}, r.wa === 0 ? "בדיוק, זאת הסיבה." : "הסיבה הנכונה מסומנת בירוק. כדאי לקרוא אותה עוד פעם.")), (!W || r.wa != null) && hNext());
}
const P0 = (L, i) => L[i % L.length];
function vHome1() {
  const c = Home.code; if (!Home.a && Home.wait) return h("main.mid", {}, logo(".s"), h("h1", {}, "רק רגע…")); if (!Home.a) return h("main.mid", {}, logo(".s"), h("h1", {}, Home.me ? `היי ${Home.me.name}!` : "היי!"), h("p.lead", {}, Home.err || "אין כרגע תרגול חדש. כשיהיה, הוא יופיע כאן, באותו קישור."), Home.err && btn("לנסות שוב", () => location.reload(), "second"));
  const st = S.plan[S.i], r = S.r[S.i] || {};
  if (st.k === "hi") return vHi(); if (st.k === "break") return arcSync({ i: S.i, left: Math.max(0, (r.until || 0) - Date.now()) });
  if (st.k === "hend") return vHend();
  if (st.k === "teach") { const L = stepsOf(st), n = r.sh || 0; const T = st.q.tx && readBox(st.q, txMark(st, r, true)), B = [h("h1", {}, exName(st)), kidQ(st, r, false), n < L.length ? btn(n ? "השלב הבא" : "להראות את השלב הראשון", () => act({ type: "open", i: S.i, alone: true })) : hNext("הבנתי, עכשיו אני")]; return T ? h("main.wide2", {}, hBar(st), h("div.split", {}, h("div", {}, T), h("div.side", {}, B))) : h("main.one", {}, hBar(st), B); }
  const q = st.q, T = readBox(q, txMark(st, r, true)), body = [st.sim && !r.done && h("p.lead", {}, "תרגיל דומה. הפעם צעד אחרי צעד, ואפשר לבקש רמז."), r.dk || r.sol ? [h("section.exq", {}, qBody(q), cmpLine(q), oList(st))] : kidQ(st, r, false), !r.done && r.no && st.g !== "with" && !st.g && h("div.fb.alm", { role: "status" }, h("b", {}, "עוד לא. "), rich(st.er ? (N[st.n].s === "ma" ? "בודקים את החישוב בעצמכם, ואז משווים." : "קוראים את המשפט עוד פעם, מילה מילה.") : N[st.n].hint || "קוראים שוב את השאלה, לאט.")), r.done && hFeed(st, r),
    !r.done && st.g === "own" && btn("להראות לי איך פותרים", () => act({ type: "dk", i: S.i }), "link"), !r.done && !st.g && q.t !== "write" && btn("להראות לי את התשובה", () => act({ type: "dk", i: S.i }), "link")];
  return T && q.tx ? h("main.wide2", {}, hBar(st), h("div.split", {}, h("div", {}, T), h("div.side", {}, body))) : h("main.one", {}, hBar(st), T, body);
}
/* ---------- סיום, ושליחת התוצאות ---------- */
/* שורה אחת לכל תרגיל: נושא, שאלה, התשובה הנכונה, מה כתב בפעם הראשונה, מצב, רמזים, שניות, הסבר, סוג, ובאיזה שלב נפל */
const qLine = (q) => { const c = q.t === "mc" && !q.x && !q.pic && !q.tx ? q.o.filter((o) => !HEB.test(o)) : []; return (short(q) + (c.length > 1 && c.length >= q.o.length - 1 ? ` (${c.slice().sort().join(" , ")})` : "")).slice(0, 170); };
const hRow = ({ st, r }) => {
  const q = st.q, bad = hBad(st, r), ok = bad ? 2 : r.tries ? 1 : 0, L = st.g === "own" ? stepsOf(st) : null, j = L && r.o1 && r.o1.bad >= 0 ? r.o1.bad : -1;
  const giv = q.t === "write" ? String(r.text || "").slice(0, 1800) : st.sim ? "" : j >= 0 ? ((r.o1.b || [])[j] || []).join(" , ") : r.dk ? "" : String(r.g1 || (L ? keyText(q) : ansText(st, r))).slice(0, q.tx ? 100 : 60), key = q.t === "write" ? (q.wk ? plain(q.why).slice(0, 200) : "") : j >= 0 ? blanks(L[j]).map((x) => x.split("|")[0]).join(" , ") : keyText(q);
  return [st.n, qLine(q), key, giv, q.t === "write" ? 6 : st.sim ? (bad ? 5 : 3) : ok, (r.hn || []).filter(Boolean).length, Math.round((r.ans || r.ms || 0) / 1000), r.wa == null ? -1 : r.wa === 0 ? 1 : 0, st.er ? "e" : st.q.so ? "w" : "", j >= 0 ? `${j + 1}. ${plain(L[j].d).slice(0, 60)}` : ""]; };
function hResult(s) { const X = itemsOf(s, () => true).filter((x) => x.r.done && !x.r.skip); return { v: 1, c: Home.code, n: s.name, g: s.grade, id: s.home.id, run: s.home.run, at: s.begun, end: Date.now(), sec: Math.round(Object.values(s.r).reduce((n, r) => n + Math.min(r.ms || 0, 600000), 0) / 1000), tot: hTotal(s), L: X.map(hRow), stuck: s.home.stuck, hi: Object.fromEntries(newHi(s).map((x) => [x.g, x.v])) }; }
const resUrl = (R) => `${baseUrl()}#r=${zip(R)}`;
/* תשובה כתובה לא נספרת כנכונה או לא נכונה. היא מחכה שהמורה יקרא */
const hSum = (R) => { const M = R.L.filter((x) => ![3, 5, 6].includes(x[4])), a = M.filter((x) => x[4] === 0).length, b = M.filter((x) => x[4] === 1).length; return { n: M.length, a, b, c: M.length - a - b, w: R.L.filter((x) => x[4] === 6).length }; };
const wrN = (z) => (z.w ? (z.w === 1 ? "תשובה כתובה אחת" : `${z.w} תשובות כתובות`) : "");
function hFinish() { const key = S.home.id + "_" + S.home.run; Home.done = Home.done || []; if (!Home.done.some((x) => x.key === key)) { const R = hResult(S); Home.done.push({ key, id: S.home.id, at: Date.now(), R }); while (Home.done.length > 12) Home.done.shift(); homeSave(); Cloud.result(R, key); } return Home.done.find((x) => x.key === key); }
function vHend() {
  const D = hFinish(), R = D.R, z = hSum(R), a = Home.a, left = a.tr - (S.home.run + 1), played = S.plan.some((x) => x.k === "break"), sent = (Home.sent || []).includes(D.key);
  const text = `${a.name} סיים את התרגול בבית: ${[z.n && `${z.n === 1 ? "תרגיל אחד" : `${z.n} תרגילים`}, ${z.a} נכונים בפעם הראשונה`, wrN(z)].filter(Boolean).join(", ועוד ")}.`;
  return h("main.mid", {}, h("h1", {}, isTeen(S) ? "סיימת את התרגול" : "הגעת לדגל!"), isTeen(S) && profile(1, true), h("p.lead", {}, [z.n && `${z.n === 1 ? "תרגיל אחד" : `${z.n} תרגילים`}. ${z.a === z.n ? "כולם נכונים בפעם הראשונה." : `${z.a} נכונים בפעם הראשונה${z.b ? `, ${z.b} אחרי תיקון שלך` : ""}.`}`, z.w && `${wrN(z)} ל${TEACH}.`].filter(Boolean).join(" ")),
    S.home.stuck.length > 0 && h("p.note", {}, `סימנתי ל${TEACH} לחזור איתך על: ${S.home.stuck.map((n) => N[n].t).join(", ")}.`), left > 0 && h("p.note", {}, `${left === 1 ? "נשאר עוד סיבוב אחד" : `נשארו עוד ${left} סיבובים`} עד השיעור. עדיף ביום אחר.`),
    Cloud.on() ? h("p.wait", { role: "status" }, sent ? `נשלח ל${TEACH}.` : "שולח…") : h("div.sendb", {}, h("p", {}, sent ? `תודה! אפשר לשלוח שוב אם צריך.` : `שולחים ל${TEACH} את התוצאות:`), h("a.primary.aslink", { href: "https://wa.me/?text=" + encodeURIComponent(`${text}\n${resUrl(R)}`), target: "_blank", rel: "noopener", onclick: () => { Home.sent = [...new Set([...(Home.sent || []), D.key])]; homeSave(); setTimeout(render, 600); } }, "לשלוח בוואטסאפ"), navigator.share && btn("לשלוח בדרך אחרת", async () => { try { await navigator.share({ text: text + "\n" + resUrl(R) }); Home.sent = [...new Set([...(Home.sent || []), D.key])]; homeSave(); render(); } catch {} }, "link")),
    !played && btn(isTeen(S) ? "משחק של 2 דקות" : "מגיע לך משחק! 2 דקות", () => act({ type: "hgo", i: S.i }), "second"), btn("לתרגל עוד סיבוב", () => { homeStart(Home.a); homeSave(); render(); }, "link"));
}
/* פתיחת הקישור האישי */
function openHome(c, data) {
  mode = "home"; Home.code = c; const o = disk.get(hk(c)) || {}; Home.done = o.done || []; Home.sent = o.sent || []; const a = data ? hwOpen(data) : null; if (data) history.replaceState(null, "", location.pathname + location.search + "#b=" + c);
  const use = (A, old) => { Home.a = A; Home.me = { code: c, name: A.name, g: A.g }; disk.set("derech-me", Home.me); if (old && old.S && old.a && old.a.id === A.id && old.S.home) { S = fixOld(old.S); S.t0 = Date.now(); S.paused = null; if (S.plan[S.i].k === "break") { S.plan.length = S.i + 1; advance(S); } } else homeStart(A); homeSave(); };
  Home.me = disk.get("derech-me"); if (Home.me && Home.me.code !== c) Home.me = null; if (a) use(a, o); else if (o.a) use(o.a, o);
  if (Cloud.on()) { Home.wait = !Home.a; Cloud.home(c).then((x) => { Home.wait = false; const A = x && x.hw ? hwOpen(x.hw) : null; if (A && (!Home.a || A.id !== Home.a.id)) use(A, null); render(); }).catch(() => { Home.wait = false; if (!Home.a) Home.err = "אין כרגע חיבור לאינטרנט."; render(); }); } render();
}
