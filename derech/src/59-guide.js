/* ---------- המורה: המסך של הילד בזמן אמת, הסבר בשלבים, ואיך עובדים על הנושא ---------- */
const GT = { chk: ["לבדוק מה הוא יודע", "שאלות מכמה רמות של הנושא, בלי עזרה"], show: ["להסביר עם דוגמה פתורה", "השלבים נפתחים אצלו אחד אחד, כשאתה לוחץ"], with: ["לפתור ביחד", "הוא ממלא שלב, אתם מדברים עליו, ואתה פותח את הבא"], own: ["הוא פותר לבד, עם משבצת לכל שלב", "רואים בדיוק באיזה שלב הוא נופל"], ask: ["הוא פותר לבד, רק תשובה", "תרגול רגיל"] };
const GTR = { chk: ["לבדוק מה הוא יודע", "קטע שלם עם כל השאלות, בלי עזרה"], show: ["להסביר עם שאלה פתורה", "השלבים נפתחים אצלו אחד אחד, והמשפט שעוזר מסומן בקטע"], with: ["לענות ביחד", "הוא ממלא שלב, אתם מדברים עליו, ואתה פותח את הבא"], own: ["הוא עונה לבד, עם משבצת לכל שלב", "רואים אם נפל בסוג השאלה, במציאת המשפט או בתשובה"], ask: ["הוא עונה לבד, רק תשובה", "שאלות רגילות על הקטע"] };
const GTW = { show: ["להראות כתיבה לדוגמה", "הטקסט נבנה אצלו חלק אחרי חלק, כשאתה לוחץ"], ask: ["הוא כותב", "עם שאלות לתכנון, מילים שעוזרות ורשימת בדיקה"] };
const GTS = { ...GTR, chk: [GTR.chk[0], "קטעים קצרים, ושאלה אחת על כל קטע"], ask: [GTR.ask[0], "קטע קצר ושאלה אחת בכל פעם"] };
const gtOf = (n) => (isWr(n) ? GTW : N[n] && N[n].sets ? GTR : rdT(n) ? GTS : GT);
const TY = { calc: "תרגיל", word: "סיפור", err: "למצוא את הטעות", mix: "מהכול" };
/* המסך של הילד: אותם רכיבים, אותו סדר, ומה שהוא כותב מופיע תוך שבריר שנייה */
let kidLive = { at: 0, hid: 0, y: 0 };
const liveTag = () => { if (mode !== "remote") return null; const q = Date.now() - kidLive.at; return h("span.livet" + (kidLive.hid ? ".off" : q < 2500 ? ".on" : ""), { "data-live": 1 }, liveText()); };
const liveText = () => { const st = S && S.plan && S.plan[S.i], r = st && S.r[S.i]; if (link !== "on") return "אין חיבור"; if (kidLive.hid) return `יצא מהמסך לפני ${mmss(Date.now() - kidLive.hid)}`; if (r && r.done) return "סיים"; const q = Date.now() - kidLive.at; return q < 2500 ? "כותב עכשיו" : kidLive.at ? `לא נגע כבר ${mmss(q)}` : "מסתכל"; };
/* הקטע בפלאפון נשאר איפה שגללת. כשמשפט חדש מסומן, הקטע נגלל אליו */
function kidText(T, q) {
  const k = `${S.id}${q.tx || S.i}`, o = $(`.kidt[data-k="${k}"]`), y = o ? o.scrollTop : 0, mt = (e) => { const m = e && e.querySelector(".evm"); return m ? m.textContent.slice(0, 40) : ""; }, was = mt(o), d = h("div.kidt", { tabindex: 0, "data-k": k }, T);
  requestAnimationFrame(() => { const m = d.querySelector(".evm"); d.scrollTop = y; if (m && mt(d) !== was) d.scrollTop += m.getBoundingClientRect().top - d.getBoundingClientRect().top - 44; }); return d;
}
function mirror(st, r) {
  const q = st.q, T = readBox(q, txMark(st, r)), dn = st.g === "own" && r.done;
  return [h("section.kidv", { "aria-label": "מה שהילד רואה עכשיו" }, h("div.kidh", {}, h("b", {}, "המסך שלו עכשיו"), liveTag()),
    h("div.kidb", {}, T && kidText(T, q), q.tag && h("p.note", {}, TAG[q.tag]), q.op ? h("p.tq", q.en ? { dir: "ltr", lang: "en" } : {}, q.q) : q.t === "aloud" ? [h("p.note", {}, q.q), words(q)] : st.k === "teach" && !stepsOf(st) ? [!q.L && !["lcase", "lhear"].includes(st.n) && [qBody(q), dots(st)], exLines(st)] : kidQ(st, r, true), dn && r.bad >= 0 && h("p.note", {}, `השלב הראשון שלא יצא: ${r.bad + 1}`)), tmarkRow(st, r)), q.tx && gistBox(q.tx)];
}
/* סימון בקטע שהילד רואה מיד */
const tmarkRow = (st, r) => (q0Mk(st) && st.g !== "with" && st.k !== "teach" ? h("div.flags.tmk", {}, h("span.note", {}, "לסמן לו בקטע:"), [[1, "את הפסקה"], [2, "את המשפט שעוזר"]].map(([v, t]) => btn(t, () => tact({ type: "tmark", i: S.i, v }), "chip", { "aria-pressed": String(r.tm === v) }))) : null);
const q0Mk = (st) => !!st.q.tx && (stepsOf(st) || []).some((x) => x.mk);
const ansOf = (p) => blanks(p).map((a) => a.split("|")[0]);
const ansRow = (L) => h("div.ansr", {}, h("b", {}, "התשובות: "), L.map((p, i) => blanks(p).length > 0 && h("span", {}, h("i", {}, i + 1), ansOf(p).map((a, j) => [j > 0 && " , ", lat(a)]))));
const whyBox = (p, on, k) => p.y && h("section.guide", {}, h("div.good", {}, h("b", {}, p.yl ? "לשאול: מה כתוב במשפט, בעברית?" : "לשאול: למה עושים את זה?"), h("p", {}, rich(p.y)), btn(on ? (p.yl ? "התרגום מוצג אצלו" : "ההסבר מוצג אצלו") : p.yl ? "להראות לו את התרגום" : "להראות לו את ההסבר", () => tact({ type: "why", i: S.i, k }), "chip", { "aria-pressed": String(!!on) })));
const setHow = (how, go) => () => { sheet = null; tact({ type: "how", how, go }); };
/* שורה אחת: איך עובדים עכשיו, ואפשר לשנות */
function howLine(st) {
  const H0 = howOf(S), c = cntOf(S), n = st.stay || st.n; if (!hasSt(n)) return null;
  return h("div.howl", {}, h("span", {}, st.k === "teach" ? exName(st) : (gtOf(n)[H0.g] || gtOf(n).ask)[0], H0.g !== "chk" && H0.ty && H0.ty !== "calc" && `, ${TY[H0.ty]}`, c && !isWr(n) && (c.c ? `, ${rdT(n) ? "שאלה" : "תרגיל"} ${c.k} מתוך ${c.c}` : `, ${rdT(n) ? "שאלה" : "תרגיל"} ${c.k}`), MTH[n] && `, ${MTH[n].o.find((x) => x[0] === mthOf(S, n))[1]}`), btn("לשנות", () => { openHow(st.t, n, true); }, "chip"));
}
/* הדוגמה הפתורה */
function teachPanel(st, r) {
  const L = stepsOf(st), n = r.sh || 0, all = n >= L.length, nx0 = L[n], cur = L[n - 1];
  const rd = rdT(st.n), wr = isWr(st.n); return [h("h1", {}, n ? `${exName(st)}: שלב ${n} מתוך ${L.length}` : exName(st)), h("p.where", {}, h("b", {}, N[st.n].t), h("small", {}, ` כיתה ${N[st.n].g}`)), howLine(st), mirror(st, r),
    cur && whyBox(cur, (r.yy || [])[n - 1], n - 1),
    nx0 && h("p.nexts", {}, h("span.note", {}, n ? "השלב הבא: " : "השלב הראשון: "), rich(nx0.d)),
    !all ? btn(n ? "לפתוח את השלב הבא" : "לפתוח את השלב הראשון", () => tact({ type: "open", i: S.i }), "primary") : wr ? h("div.judge", {}, btn("עכשיו הוא כותב", setHow({ g: "ask", c: 1 }, true), "primary yes"), (N[st.n].exq || []).length > 1 && btn("עוד דוגמה", () => tact({ type: "explain", fresh: true }), "second")) : h("div.judge", {}, btn(rd ? "עכשיו עונים ביחד על השאלה הבאה" : "עכשיו פותרים ביחד תרגיל דומה", setHow({ g: "with" }, true), "primary yes"), btn(rd ? "הוא עונה לבד, עם משבצת לכל שלב" : "הוא פותר לבד, עם משבצת לכל שלב", setHow({ g: "own" }, true), "second"), btn(rd ? "הוא עונה לבד, רק תשובה" : "הוא פותר לבד, רק תשובה", setHow({ g: "ask" }, true), "second"), btn(rd ? "עוד שאלה פתורה" : "עוד דוגמה פתורה", () => tact({ type: "explain", fresh: true }), "second")),
    h("div.flags", {}, n > 0 && btn("לחזור שלב", () => tact({ type: "shw", i: S.i }), "chip"), !all && btn(wr ? "לדלג לכתיבה" : "לדלג לתרגול", setHow({ g: wr ? "ask" : "with" }, true), "chip"), btn("לעזוב את הנושא", () => tact({ type: "endT" }), "chip")), h("details", {}, h("summary", {}, "איך ללמד את הנושא"), h("p", {}, N[st.n].do)), baseBox(st)];
}
/* פותרים ביחד */
function withPanel(st, r) {
  const rd = rdT(st.n), L = stepsOf(st), k = r.at || 0, p = L[k], ok = (r.sv || [])[k], last = k === L.length - 1, hn = (r.hn || [])[k], J = (g) => () => { if (g !== "with") tact({ type: "how", how: { g } }); tact({ type: "judge", i: S.i, v: "" }); };
  return [howLine(st), h("h1.h1s", {}, r.done ? (rd ? "סיימתם את השאלה" : "סיימתם את התרגיל") : `שלב ${k + 1} מתוך ${L.length}`), mirror(st, r),
    ok || !blanks(p).length ? [whyBox(p, (r.yy || [])[k], k), !r.done && !last && h("p.nexts", {}, h("span.note", {}, "השלב הבא: "), rich(L[k + 1].d)), !r.done && btn(last ? (rd ? "סיימנו את השאלה" : "סיימנו את התרגיל") : "לפתוח את השלב הבא", () => tact({ type: "open", i: S.i }), "primary")]
      : [h("p.keyl", {}, "בשלב הזה: ", ansOf(p).map((a, j) => [j > 0 && " , ", lat(a)])), h("div.flags", {}, btn(hn ? "הרמז מוצג אצלו" : rd ? (p.mk ? "לתת לו רמז (הפסקה וההסבר)" : "לתת לו רמז (ההסבר)") : "לתת לו רמז (הציור וההסבר)", () => tact({ type: "hint", i: S.i, k }), "chip", { "aria-pressed": String(!!hn) }), btn("להראות לו את השלב", () => tact({ type: "reveal", i: S.i }), "chip")), p.y && h("p.note", {}, h("b", {}, "למה: "), rich(p.y))],
    r.done && h("div.judge", {}, btn("עכשיו הוא לבד, עם משבצת לכל שלב", J("own"), (r.sv || []).every((x) => x === "ok") ? "primary yes" : "second"), btn(rd ? "עוד שאלה ביחד" : "עוד תרגיל ביחד", J("with"), (r.sv || []).every((x) => x === "ok") ? "second" : "primary"), btn("הוא לבד, רק תשובה", J("ask"), "second"))];
}
/* לבד, עם משבצות */
function ownPanel(st, r) {
  const rd = rdT(st.n), nxT = rd ? "לשאלה הבאה" : "לתרגיל הבא", thT = rd ? "להסביר לו את השאלה הזאת בשלבים" : "להסביר לו את התרגיל הזה בשלבים", L = stepsOf(st), judge = (v) => () => tact({ type: "judge", i: S.i, v }), b = r.bad, okAll = r.okb && b < 0;
  return [howLine(st), mirror(st, r), ansRow(L),
    !r.done ? h("div.flags", {}, h("span.note", {}, "רמז לשלב:"), L.map((p, i) => blanks(p).length > 0 && btn(String(i + 1), () => tact({ type: "hint", i: S.i, k: i }), "chip", { "aria-pressed": String(!!(r.hn || [])[i]), "aria-label": `רמז לשלב ${i + 1}` })))
      : r.dk ? [h("p.res.no", { role: "status" }, "לחץ ״לא יודע איך להמשיך״."), h("div.judge", {}, btn(thT, () => tact({ type: "explain" }), "primary"), btn(nxT, judge(""), "second"))]
        : [h("p.res." + (okAll ? "ok" : "no"), { role: "status" }, okAll ? "כל השלבים נכונים. עכשיו הוא מסביר לך." : b >= 0 ? [`נפל בשלב ${b + 1}: `, rich(L[b].d), ". כתב ", h("bdi", { dir: "ltr" }, ((r.b || [])[b] || []).join(" , ") || "כלום"), ", צריך ", h("bdi", { dir: "ltr" }, ansOf(L[b]).join(" , ")), "."] : "התשובה לא נכונה."), b >= 0 && L[b].y && h("p.note", {}, h("b", {}, "למה: "), rich(L[b].y)),
          h("div.judge", {}, okAll ? [btn("הסבר משכנע, הוא שולט בזה", judge("good"), "primary yes"), btn(`נכון, ${nxT}`, judge(""), "second"), btn("לא השתכנעתי", judge("un"), "second down")] : [btn(`שיתקן את שלב ${b + 1}`, () => tact({ type: "refix", i: S.i }), "primary"), btn(thT, () => tact({ type: "explain" }), "second"), btn(`מבין, זאת רק טעות. ${nxT}`, judge("slip"), "second"), btn(`לא מבין. ${nxT}`, judge("un"), "second down")])]];
}
/* ---------- הכרטיס שפותח נושא: מה עושים, איזה סוג, כמה, ובאיזו שיטה ---------- */
let howV = null;
function openHow(t, n, now) { const d = disk.get("zinuk-how") || {}, H0 = howOf(S), k = n || targetOf(S, t), s0 = status(S, k); howV = { t, n: k, now: !!now, all: false, exact: !!n && subj(k) === "he", si: null, g: now ? (S.plan[S.i].k === "teach" ? "show" : isWr(k) ? "ask" : H0.g) : n || s0 === "no" || S.cur[t] || isWr(k) ? (hasSt(k) ? "show" : "ask") : "chk", ty: (now && H0.ty) || d.ty || "calc", c: now ? H0.c || 0 : d.c ?? 5, mt: mthOf(S, k) }; sheet = "how"; render(); }
const segR = (lab, O, v, on) => h("div.segw", {}, h("p.lab", {}, lab), h("div.seg", { role: "group", "aria-label": lab }, O.map(([k, t]) => h("button", { type: "button", "aria-pressed": String(v === k), onclick: () => { on(k); render(); } }, t))));
/* איזה קטע: ממשיכים באותו קטע, קטע חדש, או קטע מסוים לפי השם */
function txPick(V) {
  const D = N[V.n].sets, cur = S.set[V.n], was = new Set([...itemsOf(S, (x) => x.n === V.n).map((x) => qKey(x.st.q)), ...taughtQ(S, V.n), ...((S.sk || {})[V.n] || [])]), mid = cur != null && !(V.g === "chk" && midTx(S, V.n)) && D[cur].some((q) => was.has(qKey(q))) && D[cur].some((q) => !was.has(qKey(q))), read = (L) => (S.utx || []).includes(setKey(L)) || L.some((q) => was.has(qKey(q)));
  const O = [[null, mid ? `להמשיך: ${txName(D[cur][0].tx)}` : "קטע שעוד לא קרא"], ...(mid ? [[-1, "קטע אחר, שעוד לא קרא"]] : [])]; return h("div.segw", {}, h("p.lab", {}, "איזה קטע"), h("div.flags", {}, O.map(([v, t]) => btn(t, () => { V.si = v; render(); }, "chip", { "aria-pressed": String(V.si === v) }))), h("details", { open: V.si >= 0 && V.si != null ? true : V.tl ? true : null, ontoggle: (e) => { V.tl = e.target.open; } }, h("summary", {}, V.si != null && V.si >= 0 ? `הקטע: ${txName(D[V.si][0].tx)}` : "לבחור לפי השם"), h("div.flags", {}, D.map((L, i) => i !== cur || !mid ? btn(`${txName(L[0].tx)}${read(L) ? " (כבר קרא)" : ""}`, () => { V.si = i; render(); }, "chip", { "aria-pressed": String(V.si === i) }) : null))));
}
function howSheet(close) {
  const V = howV, st0 = hasSt(V.n), GN = gtOf(V.n), rd = N[V.n].sets, wr = isWr(V.n), G0 = Object.keys(GN).filter((g) => (st0 || ["chk", "ask"].includes(g)) && !(V.now && g === "chk" && howOf(S).g !== "chk" && false)), ex = V.g !== "chk", L = subsOf(S, V.t);
  const go = () => { disk.set("zinuk-how", { ty: V.ty, c: V.c }); sheet = null; const how = { g: V.g, ty: V.ty, c: wr ? 1 : V.c || null }; if (V.now && V.g !== "show" && V.g !== "chk") { tact({ type: "how", how, mt: V.mt }); render(); return; } if (V.now && V.g === "show") { tact({ type: "how", how: { ty: V.ty, c: V.c || null }, mt: V.mt }); tact({ type: "explain", fresh: true }); render(); return; } tact({ type: "goto", v: { t: V.t, n: ex || V.exact || rd ? V.n : undefined, how: V.g === "chk" ? undefined : how, mt: V.mt, ...(rd && V.si != null ? { si: V.si } : {}) } }); render(); };
  return h("div.sheet", {}, h("h2", {}, V.now ? "איך ממשיכים" : tn(V.t, S.grade)),
    (ex || rd) && h("div.exact", {}, h("p", {}, h("span.note", {}, "הנושא המדויק: "), h("b", {}, N[V.n].t), h("small", {}, ` כיתה ${N[V.n].g}`)), !V.now && L.length > 1 && btn(V.all ? "לסגור" : "להחליף", () => { V.all = !V.all; render(); }, "chip"), V.all && h("div.subs", {}, L.map((n) => btn([h("b", {}, N[n].t), h("small", {}, `כיתה ${N[n].g}${STT(S, n) ? `, ${STT(S, n)}` : ""}`)], () => { V.n = n; V.all = false; V.si = null; V.exact = subj(n) === "he"; V.mt = mthOf(S, n); if (!gtOf(n)[V.g] || (!hasSt(n) && !["chk", "ask"].includes(V.g))) V.g = "ask"; render(); }, "item sub", { "aria-pressed": String(n === V.n) })))),
    h("div.gops", { role: "radiogroup", "aria-label": "מה עושים" }, G0.map((g) => h("button.gop", { type: "button", role: "radio", "aria-checked": String(V.g === g), onclick: () => { V.g = g; render(); } }, h("b", {}, GN[g][0]), h("small", {}, GN[g][1])))),
    ex && V.g !== "show" && (canTy(V.n, "word") || canTy(V.n, "err")) && segR("סוג התרגילים", Object.entries(TY).filter(([k]) => k === "calc" || k === "mix" || canTy(V.n, k)), V.ty, (k) => { V.ty = k; }), ex && V.g !== "show" && !wr && segR(rd ? "כמה שאלות" : "כמה תרגילים", [[3, "3"], [5, "5"], [8, "8"], [12, "12"], [0, "בלי הגבלה"]], V.c, (k) => { V.c = k; }),
    rd && !V.now && txPick(V),
    ex && MTH[V.n] && segR(`השיטה: ${MTH[V.n].t}`, MTH[V.n].o, V.mt, (k) => { V.mt = k; }),
    btn(V.now ? "להמשיך ככה" : "להתחיל", go, "primary yes"), close);
}
setInterval(() => { document.querySelectorAll("[data-live]").forEach((e) => { const q = Date.now() - kidLive.at; e.textContent = liveText(); e.className = "livet" + (kidLive.hid || link !== "on" ? " off" : q < 2500 ? " on" : ""); }); }, 700);
