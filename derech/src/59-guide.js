/* ---------- המורה: המסך של הילד בזמן אמת, הסבר בשלבים, ואיך עובדים על הנושא ---------- */
const GT = { chk: ["לבדוק מה הוא יודע", "שאלות מכמה רמות של הנושא, בלי עזרה"], show: ["להסביר עם דוגמה פתורה", "השלבים נפתחים אצלו אחד אחד, כשאתה לוחץ"], with: ["לפתור ביחד", "הוא ממלא שלב, אתם מדברים עליו, ואתה פותח את הבא"], own: ["הוא פותר לבד, עם משבצת לכל שלב", "רואים בדיוק באיזה שלב הוא נופל"], ask: ["הוא פותר לבד, רק תשובה", "תרגול רגיל"] };
const TY = { calc: "תרגיל", word: "סיפור", err: "למצוא את הטעות", mix: "מהכול" };
/* המסך של הילד: אותם רכיבים, אותו סדר, ומה שהוא כותב מופיע תוך שבריר שנייה */
let kidLive = { at: 0, hid: 0, y: 0 };
const liveTag = () => { if (mode !== "remote") return null; const q = Date.now() - kidLive.at; return h("span.livet" + (kidLive.hid ? ".off" : q < 2500 ? ".on" : ""), { "data-live": 1 }, liveText()); };
const liveText = () => { const st = S && S.plan && S.plan[S.i], r = st && S.r[S.i]; if (link !== "on") return "אין חיבור"; if (kidLive.hid) return `יצא מהמסך לפני ${mmss(Date.now() - kidLive.hid)}`; if (r && r.done) return "סיים"; const q = Date.now() - kidLive.at; return q < 2500 ? "כותב עכשיו" : kidLive.at ? `לא נגע כבר ${mmss(q)}` : "מסתכל"; };
function mirror(st, r) {
  const q = st.q, T = readBox(q), dn = st.g === "own" && r.done;
  return h("section.kidv", { "aria-label": "מה שהילד רואה עכשיו" }, h("div.kidh", {}, h("b", {}, "המסך שלו עכשיו"), liveTag()),
    h("div.kidb", {}, T && h("div.kidt", { tabindex: 0 }, T), q.tag && h("p.note", {}, TAG[q.tag]), q.op ? h("p.tq", {}, q.q) : q.t === "aloud" ? [h("p.note", {}, q.q), words(q)] : st.k === "teach" && !stepsOf(st) ? [!q.L && !["lcase", "lhear"].includes(st.n) && [qBody(q), dots(st)], exLines(st)] : kidQ(st, r, true), dn && r.bad >= 0 && h("p.note", {}, `השלב הראשון שלא יצא: ${r.bad + 1}`)));
}
const ansOf = (p) => blanks(p).map((a) => a.split("|")[0]);
const ansRow = (L) => h("div.ansr", {}, h("b", {}, "התשובות: "), L.map((p, i) => blanks(p).length > 0 && h("span", {}, h("i", {}, i + 1), ansOf(p).map((a, j) => [j > 0 && " , ", lat(a)]))));
const whyBox = (p, on, k) => p.y && h("section.guide", {}, h("div.good", {}, h("b", {}, "לשאול: למה עושים את זה?"), h("p", {}, rich(p.y)), btn(on ? "ההסבר מוצג אצלו" : "להראות לו את ההסבר", () => tact({ type: "why", i: S.i, k }), "chip", { "aria-pressed": String(!!on) })));
const setHow = (how, go) => () => { sheet = null; tact({ type: "how", how, go }); };
/* שורה אחת: איך עובדים עכשיו, ואפשר לשנות */
function howLine(st) {
  const H0 = howOf(S), c = cntOf(S), n = st.stay || st.n; if (!hasSt(n)) return null;
  return h("div.howl", {}, h("span", {}, st.k === "teach" ? "דוגמה פתורה" : GT[H0.g][0], H0.g !== "chk" && H0.ty && H0.ty !== "calc" && `, ${TY[H0.ty]}`, c && (c.c ? `, תרגיל ${c.k} מתוך ${c.c}` : `, תרגיל ${c.k}`), MTH[n] && `, ${MTH[n].o.find((x) => x[0] === mthOf(S, n))[1]}`), btn("לשנות", () => { openHow(st.t, n, true); }, "chip"));
}
/* הדוגמה הפתורה */
function teachPanel(st, r) {
  const L = stepsOf(st), n = r.sh || 0, all = n >= L.length, nx0 = L[n], cur = L[n - 1];
  return [h("h1", {}, n ? `דוגמה פתורה: שלב ${n} מתוך ${L.length}` : "דוגמה פתורה"), h("p.where", {}, h("b", {}, N[st.n].t), h("small", {}, ` כיתה ${N[st.n].g}`)), howLine(st), mirror(st, r),
    cur && whyBox(cur, (r.yy || [])[n - 1], n - 1),
    nx0 && h("p.nexts", {}, h("span.note", {}, n ? "השלב הבא: " : "השלב הראשון: "), rich(nx0.d)),
    !all ? btn(n ? "לפתוח את השלב הבא" : "לפתוח את השלב הראשון", () => tact({ type: "open", i: S.i }), "primary") : h("div.judge", {}, btn("עכשיו פותרים ביחד תרגיל דומה", setHow({ g: "with" }, true), "primary yes"), btn("הוא פותר לבד, עם משבצת לכל שלב", setHow({ g: "own" }, true), "second"), btn("הוא פותר לבד, רק תשובה", setHow({ g: "ask" }, true), "second"), btn("עוד דוגמה פתורה", () => tact({ type: "explain", fresh: true }), "second")),
    h("div.flags", {}, n > 0 && btn("לחזור שלב", () => tact({ type: "shw", i: S.i }), "chip"), !all && btn("לדלג לתרגול", setHow({ g: "with" }, true), "chip"), btn("לעזוב את הנושא", () => tact({ type: "endT" }), "chip")), h("details", {}, h("summary", {}, "איך ללמד את הנושא"), h("p", {}, N[st.n].do)), baseBox(st)];
}
/* פותרים ביחד */
function withPanel(st, r) {
  const L = stepsOf(st), k = r.at || 0, p = L[k], ok = (r.sv || [])[k], last = k === L.length - 1, hn = (r.hn || [])[k], J = (g) => () => { if (g !== "with") tact({ type: "how", how: { g } }); tact({ type: "judge", i: S.i, v: "" }); };
  return [howLine(st), h("h1.h1s", {}, r.done ? "סיימתם את התרגיל" : `שלב ${k + 1} מתוך ${L.length}`), mirror(st, r),
    ok || !blanks(p).length ? [whyBox(p, (r.yy || [])[k], k), !r.done && !last && h("p.nexts", {}, h("span.note", {}, "השלב הבא: "), rich(L[k + 1].d)), !r.done && btn(last ? "סיימנו את התרגיל" : "לפתוח את השלב הבא", () => tact({ type: "open", i: S.i }), "primary")]
      : [h("p.keyl", {}, "בשלב הזה: ", ansOf(p).map((a, j) => [j > 0 && " , ", lat(a)])), h("div.flags", {}, btn(hn ? "הרמז מוצג אצלו" : "לתת לו רמז (הציור וההסבר)", () => tact({ type: "hint", i: S.i, k }), "chip", { "aria-pressed": String(!!hn) }), btn("להראות לו את השלב", () => tact({ type: "reveal", i: S.i }), "chip")), p.y && h("p.note", {}, h("b", {}, "למה: "), rich(p.y))],
    r.done && h("div.judge", {}, btn("עכשיו הוא לבד, עם משבצת לכל שלב", J("own"), (r.sv || []).every((x) => x === "ok") ? "primary yes" : "second"), btn("עוד תרגיל ביחד", J("with"), (r.sv || []).every((x) => x === "ok") ? "second" : "primary"), btn("הוא לבד, רק תשובה", J("ask"), "second"))];
}
/* לבד, עם משבצות */
function ownPanel(st, r) {
  const L = stepsOf(st), judge = (v) => () => tact({ type: "judge", i: S.i, v }), b = r.bad, okAll = r.okb && b < 0;
  return [howLine(st), mirror(st, r), ansRow(L),
    !r.done ? h("div.flags", {}, h("span.note", {}, "רמז לשלב:"), L.map((p, i) => blanks(p).length > 0 && btn(String(i + 1), () => tact({ type: "hint", i: S.i, k: i }), "chip", { "aria-pressed": String(!!(r.hn || [])[i]), "aria-label": `רמז לשלב ${i + 1}` })))
      : r.dk ? [h("p.res.no", { role: "status" }, "לחץ ״לא יודע איך להמשיך״."), h("div.judge", {}, btn("להסביר לו את התרגיל הזה בשלבים", () => tact({ type: "explain" }), "primary"), btn("לתרגיל הבא", judge(""), "second"))]
        : [h("p.res." + (okAll ? "ok" : "no"), { role: "status" }, okAll ? "כל השלבים נכונים. עכשיו הוא מסביר לך." : b >= 0 ? [`נפל בשלב ${b + 1}: `, rich(L[b].d), ". כתב ", h("bdi", { dir: "ltr" }, ((r.b || [])[b] || []).join(" , ") || "כלום"), ", צריך ", h("bdi", { dir: "ltr" }, ansOf(L[b]).join(" , ")), "."] : "התשובה לא נכונה."), b >= 0 && L[b].y && h("p.note", {}, h("b", {}, "למה: "), rich(L[b].y)),
          h("div.judge", {}, okAll ? [btn("הסבר משכנע, הוא שולט בזה", judge("good"), "primary yes"), btn("נכון, לתרגיל הבא", judge(""), "second"), btn("לא השתכנעתי", judge("un"), "second down")] : [btn(`שיתקן את שלב ${b + 1}`, () => tact({ type: "refix", i: S.i }), "primary"), btn("להסביר לו את התרגיל הזה בשלבים", () => tact({ type: "explain" }), "second"), btn("מבין, זאת רק טעות. לתרגיל הבא", judge("slip"), "second"), btn("לא מבין. לתרגיל הבא", judge("un"), "second down")])]];
}
/* ---------- הכרטיס שפותח נושא: מה עושים, איזה סוג, כמה, ובאיזו שיטה ---------- */
let howV = null;
function openHow(t, n, now) { const d = disk.get("zinuk-how") || {}, H0 = howOf(S), k = n || targetOf(S, t), s0 = status(S, k); howV = { t, n: k, now: !!now, all: false, g: now ? (S.plan[S.i].k === "teach" ? "show" : H0.g) : n || s0 === "no" || S.cur[t] ? (hasSt(k) ? "show" : "ask") : "chk", ty: (now && H0.ty) || d.ty || "calc", c: now ? H0.c || 0 : d.c ?? 5, mt: mthOf(S, k) }; sheet = "how"; render(); }
const segR = (lab, O, v, on) => h("div.segw", {}, h("p.lab", {}, lab), h("div.seg", { role: "group", "aria-label": lab }, O.map(([k, t]) => h("button", { type: "button", "aria-pressed": String(v === k), onclick: () => { on(k); render(); } }, t))));
function howSheet(close) {
  const V = howV, st0 = hasSt(V.n), G0 = Object.keys(GT).filter((g) => (st0 || ["chk", "ask"].includes(g)) && !(V.now && g === "chk" && howOf(S).g !== "chk" && false)), ex = V.g !== "chk", L = subsOf(S, V.t);
  const go = () => { disk.set("zinuk-how", { ty: V.ty, c: V.c }); sheet = null; const how = { g: V.g, ty: V.ty, c: V.c || null }; if (V.now && V.g !== "show" && V.g !== "chk") { tact({ type: "how", how, mt: V.mt }); render(); return; } if (V.now && V.g === "show") { tact({ type: "how", how: { ty: V.ty, c: V.c || null }, mt: V.mt }); tact({ type: "explain", fresh: true }); render(); return; } tact({ type: "goto", v: { t: V.t, n: ex || V.exact ? V.n : undefined, how: V.g === "chk" ? undefined : how, mt: V.mt } }); render(); };
  return h("div.sheet", {}, h("h2", {}, V.now ? "איך ממשיכים" : tn(V.t, S.grade)),
    ex && h("div.exact", {}, h("p", {}, h("span.note", {}, "הנושא המדויק: "), h("b", {}, N[V.n].t), h("small", {}, ` כיתה ${N[V.n].g}`)), !V.now && L.length > 1 && btn(V.all ? "לסגור" : "להחליף", () => { V.all = !V.all; render(); }, "chip"), V.all && h("div.subs", {}, L.map((n) => btn([h("b", {}, N[n].t), h("small", {}, `כיתה ${N[n].g}${STT(S, n) ? `, ${STT(S, n)}` : ""}`)], () => { V.n = n; V.all = false; V.mt = mthOf(S, n); if (!hasSt(n) && !["chk", "ask"].includes(V.g)) V.g = "ask"; render(); }, "item sub", { "aria-pressed": String(n === V.n) })))),
    h("div.gops", { role: "radiogroup", "aria-label": "מה עושים" }, G0.map((g) => h("button.gop", { type: "button", role: "radio", "aria-checked": String(V.g === g), onclick: () => { V.g = g; render(); } }, h("b", {}, GT[g][0]), h("small", {}, GT[g][1])))),
    ex && V.g !== "show" && (canTy(V.n, "word") || canTy(V.n, "err")) && segR("סוג התרגילים", Object.entries(TY).filter(([k]) => k === "calc" || k === "mix" || canTy(V.n, k)), V.ty, (k) => { V.ty = k; }), ex && V.g !== "show" && segR("כמה תרגילים", [[3, "3"], [5, "5"], [8, "8"], [12, "12"], [0, "בלי הגבלה"]], V.c, (k) => { V.c = k; }),
    ex && MTH[V.n] && segR(`השיטה: ${MTH[V.n].t}`, MTH[V.n].o, V.mt, (k) => { V.mt = k; }),
    btn(V.now ? "להמשיך ככה" : "להתחיל", go, "primary yes"), close);
}
setInterval(() => { document.querySelectorAll("[data-live]").forEach((e) => { const q = Date.now() - kidLive.at; e.textContent = liveText(); e.className = "livet" + (kidLive.hid || link !== "on" ? " off" : q < 2500 ? " on" : ""); }); }, 700);
