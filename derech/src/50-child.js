/* ---------- המסך של הילד ---------- */
let draftT = null, local = { i: null, text: "", seq: [], b: [] };
const send = (type, x = {}) => act({ type, i: S.i, ...x });
const mine = () => { const r = S.r[S.i] || {}; const k = S.id + S.i + "_" + (r.tries || 0); if (local.i !== k) local = { i: k, text: r.text || "", seq: r.seq || [], b: clone(r.b || []), pl: (r.pl || []).slice(), ck: (r.ck || []).slice() }; return local; };
const later = (x, ms = 140) => { clearTimeout(draftT); const k = local.i; draftT = setTimeout(() => { if (k === local.i && S && S.screen === "run") send("draft", x()); }, ms); };
const nextBtn = (off, x) => btn(S.home ? "בדיקה" : S.solo ? "הבא" : "שליחה", () => { clearTimeout(draftT); send("submit", x ? x() : {}); }, "primary", { id: "sub", disabled: off });
function answer(st, r, look) {
  const q = st.q, L = look ? { text: r.text || "", seq: r.seq || [] } : mine(), off = look || r.done;
  if (q.t === "mc") return [h("div.opts" + (q.em ? ".em4" : q.o.every((o) => (!HEB.test(o) && o.length < 14) || (q.pic && o.length < 16)) ? ".two" : ""), { role: "group", ...(q.tx && !q.o.some((o) => HEB.test(o)) ? { dir: "ltr" } : {}) }, st.ord.map((oi) => h("button.opt" + (look && oi === 0 ? ".key" : ""), { type: "button", disabled: off || (r.bx || []).includes(oi), "aria-pressed": String(r.sel === oi), onclick: () => send("sel", { v: oi }) }, lat(q.o[oi]), look && oi === 0 && h("small", {}, "נכון"), look && r.sel === oi && h("small", {}, r.done ? "ענה" : "מסמן")))), !off && nextBtn(r.sel == null)];
  if (q.t === "num") {
    if (look) return h("div.numr", { dir: "ltr" }, h("b.bv.ty.numb" + (L.text ? "" : ".em"), {}, L.text || "\u00a0"));
    if (r.done) return r.dk ? null : h("p.big", {}, h("bdi", { dir: "ltr" }, r.text));
    return h("form.numf", { onsubmit: (e) => { e.preventDefault(); clearTimeout(draftT); if (parseNum(local.text) != null) send("submit", { text: local.text }); } }, h("div.numr", { dir: "ltr" }, h("input#ans", { inputmode: "decimal", autocomplete: "off", maxlength: 8, dir: "ltr", "aria-label": "התשובה, מספר. אפשר גם מינוס בהתחלה", value: L.text, "data-k": local.i, oninput: (e) => { local.text = e.target.value; const b = $("#sub"); if (b) b.disabled = parseNum(local.text) == null; later(() => ({ text: local.text })); } })), h("button#sub.primary", { type: "submit", disabled: parseNum(L.text) == null }, S.home ? "בדיקה" : S.solo ? "הבא" : "שליחה"));
  }
  if (q.t === "write") return writeBox(st, r, look);
  if (q.t === "order") {
    const seq = L.seq, put = (s2) => { local.seq = s2; later(() => ({ seq: local.seq })); render(); };
    const od0 = q.w.some((w) => HEB.test(w)) ? "rtl" : "ltr"; return [h("div.line", { dir: od0, "aria-label": "המשפט" }, seq.length ? seq.map((w, j) => h("button.tile.up", { type: "button", disabled: off, onclick: () => put(seq.filter((_, x) => x !== j)) }, q.w[w])) : h("span.note", { dir: "rtl" }, look ? "עוד לא התחיל" : q.ld && !q.lw ? "לוחצים על האותיות לפי הסדר" : "לוחצים על המילים לפי הסדר")),
      !r.done && h("div.bank", { dir: od0 }, st.ord.map((w) => h("button.tile", { type: "button", disabled: off || seq.includes(w), "aria-pressed": String(seq.includes(w)), onclick: () => put([...local.seq, w]) }, q.w[w]))), !off && nextBtn(seq.length !== q.w.length, () => ({ seq: local.seq }))];
  }
  return null;
}
/* כתיבה: קודם תכנון קצר, אחר כך הטקסט, ובסוף בדיקה עצמית. המורה רואה את הכול תוך כדי */
function writeBox(st, r, look) {
  const W = wOf(st), gd = W.gd || [], ck = W.ck || [];
  if (look || r.done) { const pl = r.pl || [], n = wCnt(r.text), m = (r.ck || []).length; return [gd.length > 0 && pl.some((x) => x && x.trim()) && h("dl.plv", {}, gd.map((g, i) => pl[i] && pl[i].trim() && [h("dt", {}, g), h("dd", {}, pl[i])])), h("p.live", { dir: r.text ? "auto" : null }, r.text || (look ? "עוד לא התחיל לכתוב" : "")), look && h("p.note", {}, [n > 0 && wTxt(n), ck.length > 0 && m > 0 && `סימן ${m} מתוך ${ck.length} ברשימת הבדיקה`].filter(Boolean).join(", "))]; }
  const L = mine(), fx = (r.fx || [])[(r.fx || []).length - 1], up = () => later(() => ({ text: local.text, pl: local.pl, ck: local.ck })), wc = () => { const e = $("[data-wc]"); if (e) e.textContent = wTxt(wCnt(local.text)); const b = $("#sub"); if (b) b.disabled = !local.text.trim(); };
  /* המילה נכנסת במקום של הסמן. אחרי אות יחידה, כמו ״לפני ש״, אין רווח */
  const put = (w) => { const e = $("#ans"); if (!e) return; const s0 = e.selectionStart ?? e.value.length, p = e.value.slice(0, s0), x = p + (p && !/\s$/.test(p) ? " " : "") + w + (w.split(" ").pop().length === 1 ? "" : " "); e.value = x + e.value.slice(e.selectionEnd ?? s0); e.focus({ preventScroll: true }); try { e.setSelectionRange(x.length, x.length); } catch {} local.text = e.value; wc(); up(); };
  return h("form.write", { onsubmit: (e) => { e.preventDefault(); clearTimeout(draftT); if (local.text.trim()) send("submit", { text: local.text, pl: local.pl, ck: local.ck }); } },
    fx && FXW[fx] && h("div.fb.alm", { role: "status" }, h("b", {}, `${TEACH} מבקש:`), h("p", {}, FXW[fx][1])),
    gd.length > 0 && h("section.wpl", {}, h("p.lab", {}, "קודם מתכננים, בכמה מילים"), gd.map((g, i) => h("label", {}, h("span", {}, g), h("input", { id: `pl-${i}`, type: "text", maxlength: 200, autocomplete: "off", "data-k": L.i, value: L.pl[i] || "", oninput: (e) => { local.pl[i] = e.target.value; up(); }, onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); ($(`#pl-${i + 1}`) || $("#ans")).focus(); } } })))),
    gd.length > 0 && h("p.lab", {}, "עכשיו כותבים"), h("textarea#ans", { rows: st.q.en ? 4 : 9, maxlength: 4000, dir: st.q.en ? "ltr" : null, lang: st.q.en ? "en" : null, spellcheck: st.q.en ? "false" : null, "aria-label": "הכתיבה שלך", "data-k": L.i, value: L.text, oninput: (e) => { local.text = e.target.value; wc(); up(); } }), h("p.note", { "data-wc": 1 }, wTxt(wCnt(L.text))),
    (W.wb || []).length > 0 && h("div.flags.whlp", {}, h("span.note", {}, "מילים שעוזרות:"), W.wb.map((w) => btn(w, () => put(w), "chip"))),
    ck.length > 0 && h("fieldset.wck", {}, h("legend", {}, "לפני ששולחים, קוראים שוב ובודקים:"), ck.map((t, i) => h("label", {}, h("input", { type: "checkbox", id: `ck-${i}`, checked: L.ck.includes(i), onchange: (e) => { local.ck = e.target.checked ? [...local.ck, i] : local.ck.filter((x) => x !== i); up(); } }), h("span", {}, t)))),
    h("button#sub.primary", { type: "submit", disabled: !L.text.trim() }, "סיימתי"));
}
const KIDWHY = new Set([...KID8, "pron", "be", "ps", "pc", "past", "comp", "ord"]);
const qBody = (q) => [q.t === "order" && h("p.lead", {}, q.ld || "בונים את המשפט באנגלית:"), h("h1.ask", HEB.test(q.q) || q.q === "" ? {} : { dir: "ltr", lang: "en" }, rich(q.q)), q.pic && picture(q.pic), q.t === "aloud" ? q.x && words(q) : q.x && h(HEB.test(q.x) && / /.test(q.x) ? "p.big.sen" : "p.big", {}, expr(q.x))];
/* הקטע. M = מה מסומן בו: משפטים (s) או פסקאות (p) */
let markAt = "";
const readBox = (q, M) => {
  if (!q.tx) return q.text ? h("article.text", { dir: "ltr", lang: "en" }, h("p", {}, q.text)) : null; const S0 = M ? sentsOf(q.tx).map((x, i) => ({ ...x, i })) : [], on = (pi, j) => S0.some((x) => x.p === pi && x.tb === j && M.s.has(x.i)), en = enTx(q.tx), seen = new Set(), G = (t) => (en ? glz(t, q.tx, seen) : t);
  const A = h("article.text", en ? { dir: "ltr", lang: "en" } : {}, TX[q.tx].map((p, pi) => (p.h ? h("h2", {}, p.h) : p.tb ? h("table.ttb" + (M && M.p.has(pi) ? ".pm" : ""), {}, h("thead", {}, h("tr" + (on(pi, 1) ? ".evr" : ""), {}, p.tb[0].map((c) => h("th", { scope: "col" }, G(c))))), h("tbody", {}, p.tb.slice(1).map((r, j) => h("tr" + (on(pi, j + 2) ? ".evr" : ""), {}, r.map((c, i) => h(i ? "td" : "th", i ? {} : { scope: "row" }, G(c))))))) : h("p" + (M && M.p.has(pi) ? ".pm" : ""), {}, M && S0.some((x) => x.p === pi && M.s.has(x.i)) ? S0.filter((x) => x.p === pi).map((x, j) => [j > 0 && " ", M.s.has(x.i) ? h("mark.evm", {}, G(x.t)) : G(x.t)]) : G(p)))), en && h("p.gwn", { dir: "rtl", lang: "he" }, "מילים עם קו מתחתיהן: לוחצים ורואים תרגום."));
  /* משפט שסומן עכשיו ולא נראה על המסך: גוללים אליו. במסך צר הקטע מעל השאלה, ושם לא זזים */
  const k = M && M.s.size ? `${q.tx}|${[...M.s]}` : ""; if (k && k !== markAt && mode !== "remote" && innerWidth >= 860) requestAnimationFrame(() => { const m = A.querySelector(".evm"), b = m && m.getBoundingClientRect(); if (b && (b.top < 0 || b.bottom > innerHeight)) m.scrollIntoView({ block: "center" }); }); markAt = k; return A;
};
const bar0 = () => { const st = S.plan[S.i]; return h("div.prog" + (isTeen(S) ? ".tn" : ""), {}, gainV(S, progress(S)), h("p.note", {}, mark(SCOL[N[st.n].s]), " ", st.win ? "אחרונה, וממשיכים" : howOf(S).g !== "chk" && N[st.n].s === "ma" ? N[st.n].t : kidT(S, st.t).t, cntOf(S) && h("b.cnt", {}, `${rdT(st.n) ? "שאלה" : "תרגיל"} ${cntOf(S).k}${cntOf(S).c ? ` מתוך ${cntOf(S).c}` : ""}`))); };
/* דוגמה פתורה שהמורה מסביר ממנה */
function exLines(st) {
  const q = st.q, D = N[st.n]; if (ABN.has(st.n)) return abExs(st.n, q.L || q.o.slice(0, 4));
  if (q.L) return h("div.exs", {}, q.L.map((w) => h("div", { dir: "ltr" }, h("b", {}, w))));
  if (D.s === "ma" || D.s === "la" || KIDWHY.has(st.n)) return [h("div.fb.yes", {}, h("p", {}, "התשובה: ", h("b", {}, lat(keyText(q)))), h("p", {}, rich(q.why)))];
  return h("div.fb.yes", {}, h("p", {}, "התשובה: ", h("b", {}, lat(q.t === "aloud" ? q.x : keyText(q)))));
}
const dots = (st) => { const m = /^(\d+) × (\d+)$/.exec(st.q.x || ""); if (!m || +m[1] > 10 || +m[2] > 10) return null; const [a, b] = [+m[1], +m[2]]; let s = ""; for (let y = 0; y < a; y++) for (let x = 0; x < b; x++) s += `<circle cx="${14 + x * 24}" cy="${14 + y * 24}" r="8" fill="${y % 2 ? "#0F6FC4" : "#FFC91F"}"/>`; return svg(b * 24 + 4, a * 24 + 4, s, `${a} שורות של ${b}`, "pic dots"); };
const exName = (st) => (isWr(st.n) ? "כתיבה לדוגמה" : st.q.tx ? "שאלה פתורה" : "דוגמה פתורה");
const vExample = (st) => {
  const L = stepsOf(st), r = S.r[S.i] || {}, n = r.sh || 0; if (!L) return h("main.one", {}, h("h1", {}, "עוצרים רגע"), h("p.lead", {}, "מסתכלים ביחד על דוגמה, והמורה מסביר."), h("section.ex0", {}, !st.q.L && !["lcase", "lhear"].includes(st.n) && [readBox(st.q), qBody(st.q), dots(st)], exLines(st)));
  const B = [h("h1", {}, exName(st)), kidQ(st, r, false), link !== "on" && btn(n < L.length ? "השלב הבא" : "הבנתי, ממשיכים", () => (n < L.length ? send("open", { alone: true }) : tact({ type: "how", how: {}, go: true })))], T = st.q.tx && readBox(st.q, txMark(st, r)); return T ? h("main.wide2", {}, h("div.split", {}, h("div", {}, T), h("div.side", {}, B))) : h("main.one", {}, B);
};
/* בשאלות השוואה המספרים נמצאים רק בתשובות. כשפותרים בשלבים מראים אותם ליד השאלה, בסדר שלא מגלה את התשובה */
const cmpLine = (q) => { if (q.t !== "mc" || q.x || q.pic || q.tx) return null; const O = q.o.filter((o) => !HEB.test(o)); return O.length > 1 && O.length >= q.o.length - 1 ? h("p.big", {}, expr((O.length === 2 ? (swp(q) ? [O[1], O[0]] : O) : O.map((o) => [hashT(o + q.q), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1])).join("  ,  "))) : null; };
/* השאלה עצמה, בדיוק כמו שהילד רואה. look = המורה צופה */
/* בלשון, כשאין משפט בשאלה, השלבים מדברים על המילים עצמן. לכן מציגים אותן גם בדוגמה הפתורה */
const oList = (st) => { const q = st.q, W = N[st.n].s !== "la" || q.tx || (q.x && (st.n !== "lspell" || q.gz)) ? null : q.t === "mc" ? q.o : q.t === "order" ? q.w : null; return W && h("ul.olist", {}, optOrd(W).map((w) => h("li", {}, w))); };
function kidQ(st, r, look) {
  const q = st.q; if (st.k === "teach" && stepsOf(st)) return [h("section.exq", {}, qBody(q), cmpLine(q), oList(st)), showSteps(st, r)];
  if (st.g && stepsOf(st)) return [h("section.exq", {}, qBody(q), cmpLine(q), oList(st)), st.g === "with" ? withSteps(st, r, look) : ownSteps(st, r, look)];
  return [qBody(q), (r.hl || []).length > 0 && !r.done && h("section.abh", {}, h("p.lab", {}, ABT[st.n]), abExs(st.n, r.hl)), answer(st, r, look)];
}
const cntOf = (s) => { const H0 = howOf(s), st = s.plan[s.i]; if (H0.g === "chk" || !st || st.k !== "it" || st.pr || st.win || isWr(st.n)) return null; const k = itemsOf(s, (y) => y.m === s.m && y.n === st.n && !y.er).filter((x) => x.i <= s.i).length + (st.er ? 1 : 0); return { k, c: H0.c }; };
function vKid() {
  if (S.screen === "report") return h("main.mid", {}, h("h1", {}, "סיימנו להיום!"), gainV(S, 1, true), h("p.lead", {}, isTeen(S) ? "תודה על ההשקעה." : `${BUILDS[S.build || "ball"].d}. תודה על ההשקעה.`), mode === "desk" && !far && !S.solo && link !== "on" && btn("למורה: שיעור חדש", reset, "link"));
  const st = S.plan[S.i], r = S.r[S.i] || {};
  if (S.paused) return h("main.mid", {}, h("h1", {}, "עצרנו רגע"), h("p.lead", {}, "ממשיכים כשמוכנים."));
  if (st.k === "meet") return Meet.view(S, "guest");
  if (st.k === "build") return h("main.mid", {}, h("h1", {}, "מה בונים היום?"), h("div.gpick.bpick", {}, Object.entries(BUILDS).map(([k, b]) => h("button", { type: "button", onclick: () => send("build", { v: k }) }, cubes(k, 1), h("b", {}, b.t)))), h("p.lead", {}, "כל שאלה מוסיפה קוביות, גם כשלא יודעים. אין ציון."), h("p.note", {}, "המורה רואה אצלו את התשובות, את הזמן ואת ההערות שלו, כדי לבנות שיעורים שמתאימים לך."));
  if (st.k === "sheet") return vSheetKid(st, r);
  if (st.k === "break") return arcSync({ i: S.i, left: Math.max(0, (r.until || 0) - Date.now()) });
  if (st.k === "pick") { const O = choicesOf(S); return h("main.mid", {}, h("h1", {}, O.length > 1 ? (doneT(S).length ? "מה עושים עכשיו?" : "במה מתחילים?") : "המשימה הבאה"), h("div.picks", {}, O.map((k) => h("button.pickb." + TP[k].s, { type: "button", onclick: () => send("pick", { v: k }) }, h("small", {}, SUBJ[TP[k].s]), h("b", {}, kidT(S, k).t), h("span", {}, kidT(S, k).d))))); }
  if (st.k === "choose") return h("main.mid", {}, gainV(S, progress(S), true), h("h1", {}, S.plan.some((x) => x.k === "it") ? "יפה מאוד" : "מתחילים"), partPath(), h("p.lead", {}, S.pl ? "עוד רגע ממשיכים." : "המורה בוחר מה עושים עכשיו."));
  if (st.k === "end") return h("main.mid", {}, h("h1", {}, "משימה הושלמה"), gainV(S, progress(S), true), btn("ממשיכים", () => send("go")));
  if (st.k === "teach") return vExample(st);
  const q = st.q, wait = r.done, gd = st.g && stepsOf(st), tell = gated(S, st) && !r.dk;
  const end = wait && h("div.fb", { role: "status" }, h("b", {}, q.t === "write" ? "המורה קורא עכשיו" : st.g === "with" ? "סיימתם את התרגיל" : tell ? "איך הגעת לתשובה?" : "נשלח למורה"), q.t !== "write" && h("p", {}, tell ? "מספרים למורה, בקול." : "ממשיכים כשהמורה מעביר לתרגיל הבא."), link !== "on" && btn(tell ? "סיפרתי, ממשיכים" : "ממשיכים", () => send("go", { alone: true }), "second"));
  const body = [kidQ(st, r, false), end, !r.done && !gd && q.t !== "aloud" && btn(S.solo ? "לא יודע, ממשיכים הלאה" : "לא יודע", () => send("dk"), "link"), gd && st.g === "own" && !r.done && btn("לא יודע איך להמשיך", () => send("dk"), "link"), q.t === "aloud" && h("p.wait.c", {}, q.op || q.sp ? "עונים בקול, והמורה ממשיך" : "המורה ממשיך כשמסיימים לקרוא")];
  const T = readBox(q, txMark(st, r)); return T && q.tx ? h("main.wide2", {}, bar0(), h("div.split", {}, h("div", {}, T), h("div.side", {}, body))) : h("main.one", {}, bar0(), T, body);
}


