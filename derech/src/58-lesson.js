/* ---------- שיעור מסודר: חלקים עם זמן, ומה עושים בכל חלק ----------
   המורה קובע את החלקים לפני השיעור ויכול לשנות באמצע. שום דבר לא עובר לבד: כשהזמן של חלק נגמר יש סימן, והוא מחליט */
const PT = { home: "תרגול הבית", rev: "חזרה", exp: "הסבר", prac: "תרגול", game: "משחק", sum: "סיכום" };
const PT0 = [["home", 5], ["rev", 5], ["exp", 15], ["prac", 15], ["game", 5], ["sum", 5]];
const partN = (p) => PT[p.k] + (p.n && N[p.n] ? `: ${N[p.n].t}` : ""), minsT = (L) => L.reduce((a, p) => a + p.m, 0);
/* החלוקה של הילד הזה, לפי אורך השיעור ומספר הנושאים. בלי תרגול בית ובלי שיעור קודם, הזמן עובר לתרגול ולהסבר */
function partsFor(name, T, len) {
  const k = kidsRaw()[kidKey(name)] || {}, mine = Array.isArray(k.pl), B = (mine ? k.pl : PT0).filter(([x]) => PT[x]).map(([x, m]) => ({ k: x, m })), at = (x) => B.find((p) => p.k === x); if (!mine) { const drop = (x, to) => { const p = at(x), q = at(to); if (p) { B.splice(B.indexOf(p), 1); if (q) q.m += p.m; } }; if (!k.hw) drop("home", "prac"); if (!lessonsOf(name).length) drop("rev", "exp"); const d = (len || 50) - minsT(B), a = Math.round(d / 10) * 5; if (d) { if (at("exp")) at("exp").m = Math.max(5, at("exp").m + a); if (at("prac")) at("prac").m = Math.max(5, at("prac").m + d - a); } }
  if (T.length < 2) return B.map((p) => (["exp", "prac"].includes(p.k) && T[0] ? { ...p, n: T[0] } : p));
  const E = at("exp"), P1 = at("prac"), h1 = (m) => Math.max(5, Math.round(m / 2)), two = T.slice(0, 2).map((n) => [E && { k: "exp", m: h1(E.m), n }, P1 && { k: "prac", m: h1(P1.m), n }].filter(Boolean)), g = at("game"), pre = B.filter((p) => ["home", "rev"].includes(p.k)), sm = at("sum"); return [...pre, ...two[0], g, ...two[1], sm].filter(Boolean);
}
/* מה כדאי היום: קודם התוכנית לחודש, אחר כך מה שבאימון, מה שנתקע בבית, ומה שהיה בשיעור האחרון */
function dayTopics(name) { const L = [], add = (n) => { if (N[n] && topicOf(n) && !L.includes(n)) L.push(n); }, p = lessonsOf(name)[0]; ((planNext(name) || {}).n || []).forEach(add); if (p) Object.values(curNew(p.cur)).forEach(add); (((kidsRaw()[name] || {}).res || [])[0]?.stuck || []).forEach(add); if (p) [...(p.plan || [])].reverse().filter((x) => x.k === "it" && !x.win && !x.pr).forEach((x) => add(x.n)); return L.slice(0, 6); }
/* חזרה: מה שעבדו עליו בשלושת השיעורים האחרונים. קודם מה שהוא לא הנושא של היום */
function revTopics(name, T = []) { const L = []; lessonsOf(name).filter((x) => x.id !== (S && S.id)).slice(0, 3).forEach((p) => [...(p.plan || [])].reverse().filter((x) => x.k === "it" && !x.win && !x.pr && N[x.n] && topicOf(x.n)).forEach((x) => { if (!L.includes(x.n)) L.push(x.n); })); const A = L.filter((n) => !T.includes(n)); return (A.length ? A : L).slice(0, 4); }
const partNow = () => (S && S.pl && S.screen === "run" ? S.pl[S.pi || 0] : null);
const partLeft = () => { const p = partNow(); return p ? S.pa + p.m * 60000 - (S.paused || Date.now()) : 0; };
const partTxt = () => { const ms = partLeft(); return ms > 0 ? `נשארו ${Math.ceil(ms / 60000)} דק׳` : ms > -60000 ? "הזמן של החלק הזה נגמר" : `עברו ${Math.floor(-ms / 60000)} דק׳ מהזמן`; };
function partReduce(s, st, r, a) {
  const run = s.screen === "run"; if (!run) return;
  if (a.type === "parts") { const L = (Array.isArray(a.L) ? a.L : []).filter((p) => p && PT[p.k] && p.m > 0).slice(0, 14).map((p) => ({ k: p.k, m: Math.min(120, Math.round(p.m)), ...(N[p.n] ? { n: p.n } : {}) })); if (!L.length) return; const had = !!s.pl; s.pl = L; s.pi = Math.min(a.i ?? s.pi ?? 0, L.length - 1); if (!had) { s.pa = Date.now(); s.pt = {}; } return; }
  if (!s.pl || !(a.i >= 0 && a.i < s.pl.length) || st.k === "meet") return; const now = Date.now(); partStamp(s, now); s.pgm = Math.max(s.pgm || 0, a.i / s.pl.length); s.pi = a.i; s.pa = now; if (s.paused) return;
  if (["choose", "build"].includes(st.k)) return; const t = (st.k === "it" || st.k === "teach") && st.t; jump(s, st, r); if (t) { s.plan.push({ k: "end", t, cut: true, silent: true }); s.i++; rec(s).ms = 0; } s.plan.push({ k: "choose" }); s.i++;
}
const partStamp = (s, now) => { if (!s.pl || !s.pa) return; (s.pt = s.pt || {})[s.pi] = ((s.pt || {})[s.pi] || 0) + Math.max(0, (s.paused || now) - s.pa); };
/* ---------- אצל המורה ---------- */
const partGo = (i) => () => { sheet = null; tact({ type: "part", i }); render(); };
function partBar() {
  const p = partNow(); if (!p || S.plan[S.i].k === "meet") return null; const nx0 = S.pl[S.pi + 1], ms = partLeft();
  return h("section.pbar" + (ms <= 0 ? ".over" : ""), {}, h("button.pbs", { type: "button", "aria-label": "חלקי השיעור", onclick: () => { sheet = sheet === "parts" ? null : "parts"; render(); } }, S.pl.map((x, i) => h("i" + (i < S.pi ? ".d" : i === S.pi ? ".on" : ""), { style: `flex:${x.m}` }, i === S.pi && h("u", { "data-pf": 1, style: `width:${partPc()}%` })))), h("div.pbt", {}, h("p", {}, h("b", {}, partN(p)), h("span", { "data-pt": 1 }, partTxt())), nx0 && btn(`הלאה: ${PT[nx0.k]}`, partGo(S.pi + 1), "chip")));
}
const partPc = () => { const p = partNow(); return p ? Math.min(100, Math.max(3, 100 - partLeft() / (p.m * 600))) : 0; };
const partGoT = (n, g, c, ty) => () => { const t = topicOf(n), wr = isWr(n), no = TP[t].s === "he" && !hasSt(n) && !wr, st0 = hasSt(n) && !(g === "own" && N[n].s !== "ma" && !ty); sheet = null; tact({ type: "goto", v: { t, n, how: no ? undefined : { g: wr ? (g === "show" && hasSt(n) ? "show" : "ask") : st0 || g === "show" ? g : "ask", ty: (st0 && ty) || "calc", c: wr ? 1 : c || null }, mt: mthOf(S, n) } }); render(); };
const nEx = (n, c) => (isWr(n) ? "כתיבה" : N[n].sets ? `${c} שאלות` : `${c} תרגילים`);
/* קובעים נושא לחלק ההסבר ולחלק התרגול שאחריו */
const partSet = (n) => () => { const L = S.pl.map((p) => ({ ...p })), i = S.pi, o = L[i].n; for (let j = i; j < L.length; j++) { if (!["exp", "prac"].includes(L[j].k)) continue; if (L[j].n === o) L[j].n = n; else break; } tact({ type: "parts", L, i }); render(); };
const qAny = (n, i) => { const D = N[n]; return D.gen ? D.gen(i, { miss: [], tm: false }) : D.sets ? D.sets[0][0] : P(D.I); };
const cTy = {}; const canTy = (n, ty) => { const k = n + ty; if (cTy[k] == null) { cTy[k] = false; for (let i = 0; i < 8 && !cTy[k]; i++) { try { cTy[k] = !!(ty === "word" ? storyOf : errOf)(qAny(n, i), n); } catch {} } } return cTy[k]; };
let partPick = false;
function partBody(left) {
  const p = partNow(), name = S.name, K = kidsRaw()[name] || {}, px = planNext(name), n = p.n, T = S.pl.map((x) => x.n).filter(Boolean), nx0 = S.pl[S.pi + 1], ended = p.k === "game" && S.plan.slice(0, S.i).some((x, i) => x.k === "break" && (S.r[i] || {}).ms), head = (t, x) => [h("h1", {}, t), x && h("p.lead", {}, x)]; let B;
  const pick = (L, f) => h("div.judge", {}, L.map((x) => btn([h("b", {}, N[x].t), h("small", {}, `כיתה ${N[x].g}`)], f(x), "item sub")));
  if (p.k === "home") {
    const R1 = (K.res || [])[0], hw = K.hw, mineR = hw && R1 && R1.id === hw.id, stuck = mineR ? (R1.stuck || []).filter((x) => N[x]) : []; B = !hw ? head("תרגול הבית", "בפעם הקודמת לא נתת תרגול לבית. אפשר לעבור לחלק הבא.") : mineR ? [head("תרגול הבית", "עוברים ביחד על מה שעשה בבית."), resBox(R1, name, true), stuck.length > 0 && [h("p.lab", {}, "לחזור ביחד על מה שנתקע"), stuck.map((x) => btn(`${N[x].t}, ${nEx(x, 3)}${isWr(x) ? "" : " ביחד"}`, partGoT(x, "with", 3), "second"))]] : [head("תרגול הבית", "התרגול עוד לא נעשה בבית. אפשר לעשות עכשיו חלק ממנו."), hw.L.filter((x) => N[x.n]).slice(0, 3).map((x) => btn(`${N[x.n].t}, ${nEx(x.n, 3)}`, partGoT(x.n, "own", 3, x.ty), "second"))];
  } else if (p.k === "rev") { const L = revTopics(name, T); B = L.length ? [head("חזרה קצרה", "שלושה תרגילים ממה שכבר למדתם, לבד ובלי עזרה."), L.map((x, i) => btn(`${N[x].t}, ${nEx(x, 3)}`, partGoT(x, "own", 3), i ? "second" : "primary"))] : head("חזרה קצרה", "אין שיעור קודם במכשיר הזה. אפשר לשאול אותו מה הוא זוכר, ולעבור הלאה."); }
  else if ((p.k === "exp" || p.k === "prac") && !n) B = [head(p.k === "exp" ? "הסבר" : "תרגול", "בוחרים את הנושא של היום."), dayTopics(name).length > 0 && pick(dayTopics(name), partSet)];
  else if (p.k === "exp") { const he = subj(n) === "he"; B = [head(`הסבר: ${N[n].t}`, `כיתה ${N[n].g}`), (!he || hasSt(n)) && btn(isWr(n) ? "להראות כתיבה לדוגמה" : N[n].sets ? "להתחיל בשאלה פתורה" : hasSt(n) ? "להתחיל בדוגמה פתורה" : "להראות לו דוגמה", partGoT(n, "show"), "primary"), btn(isWr(n) ? "הוא כותב" : N[n].sets ? "לענות ביחד על 3 שאלות" : hasSt(n) ? "לפתור ביחד 3 תרגילים" : "לתרגל ביחד", partGoT(n, "with", 3), he && !hasSt(n) ? "primary" : "second"), N[n].sets && hasSt(n) && btn("לבחור קטע מסוים", () => openHow(topicOf(n), n), "link"), px && px.how && px.n.includes(n) && h("p.note", {}, h("b", {}, "מהתוכנית: "), mtx(px.how)), h("section.guide", {}, h("div.good", {}, h("b", {}, "איך ללמד"), h("p", {}, N[n].do)), N[n].ask && h("p.askhim", {}, h("b", {}, "לשאול אותו: "), `״${N[n].ask}״`))]; }
  else if (p.k === "prac") { const c = p.m >= 12 ? 5 : 3; B = [head(`תרגול: ${N[n].t}`, `כיתה ${N[n].g}`), btn(isWr(n) ? "הוא כותב" : hasSt(n) ? `הוא לבד, ${nEx(n, c)}` : nEx(n, c), partGoT(n, "own", c), "primary"), hasSt(n) && !isWr(n) && h("div.flags", {}, btn("ביחד", partGoT(n, "with", 3), "chip"), canTy(n, "word") && btn("סיפורים", partGoT(n, "own", c, "word"), "chip"), canTy(n, "err") && btn("למצוא את הטעות", partGoT(n, "own", 3, "err"), "chip"), btn("לבחור בדיוק", () => openHow(topicOf(n), n), "chip"))]; }
  else if (p.k === "game") B = [head("משחק", ended ? "ההפסקה נגמרה." : "הפסקה קצרה. הוא בוחר משחק, והשיא שלו נשמר."), btn(ended ? `עוד הפסקה, ${mins(p.m)}` : `להתחיל הפסקה של ${mins(p.m)}`, () => tact({ type: "break", ms: p.m * 60000 }), ended ? "second" : "primary")];
  else B = [head("סיכום", "לשאול אותו: מה היה הכי קשה היום, ואיך פתרת את זה? שיסביר תרגיל אחד בקול."), btn("לסיים ולראות דוח", () => tact({ type: "finish" }), "primary"), btn("לתת תרגול לבית", () => openPage({ k: "hw", name, s: S, back: "lesson" }), "second")];
  const nb = nx0 && btn(`הלאה: ${partN(nx0)}`, partGo(S.pi + 1), ended || p.k === "home" && !K.hw ? "primary" : "second");
  return [ended ? [nb, B] : [B, nb], wsBox(), h("details", { open: partPick ? true : null, ontoggle: (e) => { partPick = e.target.open; } }, h("summary", {}, "לבחור נושא אחר"), gotoList()), p.k !== "sum" && btn(sure === "fin" ? "בטוח? לסיים ולראות דוח" : left > 0 ? "לסיים את השיעור עכשיו" : "הזמן נגמר. לסיים ולראות דוח", () => arm("fin", () => tact({ type: "finish" })), left > 0 ? "link" : "primary")];
}
/* ---------- עריכת החלקים: לפני השיעור ובאמצע ---------- */
function partsEdit(L, set, i0 = -1) {
  const step = (i, d) => () => set(L.map((p, j) => (j === i ? { ...p, m: Math.max(5, p.m + d) } : p))), miss = Object.keys(PT).filter((k) => !L.some((p) => p.k === k)), ord1 = Object.keys(PT), add = (k) => () => { const X = L.slice(); let j = X.findIndex((p) => ord1.indexOf(p.k) > ord1.indexOf(k)); if (j < 0) j = X.length; X.splice(j, 0, { k, m: 5 }); set(X); };
  return h("div.ped", {}, h("ol.pel", {}, L.map((p, i) => h("li" + (i === i0 ? ".on" : i < i0 ? ".d" : ""), {}, i0 >= 0 ? btn(partN(p), partGo(i), "link", { "aria-current": i === i0 ? "step" : null }) : h("span", {}, partN(p)), i >= i0 && h("span.pem", {}, btn("פחות", step(i, -5), "chip", { "aria-label": `פחות זמן ל${PT[p.k]}`, disabled: p.m <= 5 }), h("b", {}, `${p.m} דק׳`), btn("עוד", step(i, 5), "chip", { "aria-label": `עוד זמן ל${PT[p.k]}` }), i > i0 && btn("להוריד", () => set(L.filter((_, j) => j !== i)), "link", { "aria-label": `להוריד את ${PT[p.k]}` }))))), miss.length > 0 && h("div.flags", {}, h("span.note", {}, "להוסיף:"), miss.map((k) => btn(PT[k], add(k), "chip"))), h("p.note", {}, `סך הכול ${mins(minsT(L))}.`));
}
const partsSheet = (close) => h("div.sheet", {}, h("h2", {}, "חלקי השיעור"), h("p.note", {}, "לחיצה על שם של חלק עוברת אליו."), partsEdit(S.pl, (L) => { tact({ type: "parts", L, i: S.pi }); render(); }, S.pi), close);
/* ---------- לפני השיעור ---------- */
let pForm = { name: "", T: [], L: null, ed: false, add: false, t: null };
function partSetup(go, det) {
  const name = kidKey(form.name); if (pForm.name !== name) pForm = { name, T: dayTopics(name).slice(0, 1), L: null, ed: false, add: false, t: null }; const D = pForm, g = form.grade, L = D.L || partsFor(name, D.T, form.len), sug = dayTopics(name), X = [...sug, ...D.T.filter((n) => !sug.includes(n))], tog = (n) => () => { D.T = D.T.includes(n) ? D.T.filter((x) => x !== n) : [...D.T, n].slice(-2); D.L = null; render(); }, near = (n) => GR(n)[0] <= G0({ grade: g }) + 1 && GR(n)[1] >= G0({ grade: g }) - 3 && trackOk({ grade: g }, n);
  const pv = prevOf(form.name), pc = pv ? Object.values(curNew(pv.cur)).map((n) => N[n].t) : [];
  const px = planNext(name);
  return h("div.pset", {}, px && h("section.lvl.pnow", {}, h("p", {}, h("b", {}, "לפי התוכנית היום: "), px.t), px.aim && h("p.note", {}, mtx(px.aim))), pv && h("p.note", {}, `השיעור הקודם: ${dayT(pv.date)}. ${pc.length ? `באימון: ${pc.join(", ")}.` : ""}`), X.length > 0 && [h("p.lab", {}, "הנושא היום (אפשר שניים)"), h("div.flags", {}, X.map((n) => btn(N[n].t, tog(n), "chip", { "aria-pressed": String(D.T.includes(n)) })))],
    h("details", { open: D.add || !X.length ? true : null, ontoggle: (e) => { D.add = e.target.open; } }, h("summary", {}, X.length ? "נושא אחר" : "לבחור נושא"), h("div.flags", {}, topicsOf(g).filter((t) => t !== "rate").map((t) => btn(tn(t, g), () => { D.t = D.t === t ? null : t; render(); }, "chip", { "aria-pressed": String(D.t === t) }))), D.t && h("div.flags.sub", {}, [...famOf(D.t)].filter(near).map((n) => btn(`${N[n].t} (${N[n].g})`, tog(n), "chip", { "aria-pressed": String(D.T.includes(n)) })))),
    h("section.lvl", {}, h("p", {}, L.map((p) => `${PT[p.k]} ${p.m}`).join(", ") + "."), D.ed ? partsEdit(L, (Z) => { D.L = Z; if (D.T.length < 2) kidPutPl(name, Z); render(); }) : h("div.flags", {}, btn("לשנות את החלוקה", () => { D.ed = true; render(); }, "chip"))),
    h("details", { open: form.det ? true : null, ontoggle: (e) => { form.det = e.target.open; } }, h("summary", {}, `כיתה ${GRADES[form.grade]}, ${mins(minsT(L))}`), det), btn("להתחיל שיעור מסודר", () => go(false, false, L), "primary"));
}
/* החלוקה שבחר נשמרת לילד הזה, לשיעורים הבאים */
const kidPutPl = (name, L) => { if (name && kidHas(name)) kidPut(name, { pl: L.map((p) => [p.k, p.m]) }); };
/* ---------- אצל הילד: מה היום, והיכן אנחנו ---------- */
const partPath = () => S.pl && h("ol.ppath", { "aria-label": "מה עושים היום" }, S.pl.filter((p, i, A) => i === 0 || A[i - 1].k !== p.k).map((p) => { const i = S.pl.indexOf(p); return h("li" + (i < S.pi ? ".d" : i === S.pi ? ".on" : ""), { "aria-current": i === S.pi ? "step" : null }, PT[p.k]); }));
/* בדוח: כמה זמן תוכנן וכמה היה */
const partRep = (s) => (s.pl ? s.pl.map((p, i) => { const m = Math.round(((s.pt || {})[i] || 0) / 60000); return (s.pt || {})[i] == null ? null : `${partN(p)}, ${m < 1 ? "פחות מדקה" : mins(m)}${m !== p.m ? ` (תכננת ${p.m})` : ""}`; }).filter(Boolean) : []);
let partBz = "";
setInterval(() => { const E = document.querySelectorAll("[data-pt]"); if (!E.length || !partNow()) return; const ms = partLeft(); E.forEach((e) => { e.textContent = partTxt(); }); document.querySelectorAll("[data-pf]").forEach((e) => { e.style.width = partPc() + "%"; }); document.querySelectorAll(".pbar").forEach((e) => e.classList.toggle("over", ms <= 0)); const k = S.id + S.pi; if (ms <= 0 && ms > -5000 && partBz !== k && !S.paused) { partBz = k; try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch {} } }, 1000);
