/* ---------- פתיחה וחיבור ---------- */
const joinUrl = () => location.href.split("#")[0].split("?")[0] + "#" + code;
const oldR = () => { const has = (k) => { try { return Object.keys(localStorage).some((x) => x.startsWith(k) && x !== k + "seen" && x !== k + "me"); } catch { return false; } }, L = [["mesimot-", "../mesimot/", "משימות"], ["mivdak-", "../mivdak/", "מבדק עברית"], ["gamani-", "../gam-ani/", "גם אני"]].filter(([k]) => has(k)); return L.length ? h("section", {}, h("h2", {}, "דוחות מהאפליקציות הקודמות"), L.map(([, u, t]) => h("p", {}, h("a", { href: u + "?old=1" }, t)))) : null; };
let copied = "", form = { name: "", grade: 5, list: null, len: 50, join: "", meet: true };
function copyBtn(label, text, key, cls = "second") { return btn(copied === key ? "הועתק" : label, async () => { try { await navigator.clipboard.writeText(text()); } catch { const t = h("textarea", { value: text() }); document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); } copied = key; render(); setTimeout(() => { copied = ""; render(); }, 1800); }, cls); }
const hist = () => { const L = disk.get("zinuk-history") || []; return L.length ? h("section", {}, h("h2", {}, "דוחות קודמים"), h("p.note", {}, "שמורים רק במכשיר הזה."), L.map((x) => h("div", {}, btn(`${x.name}, כיתה ${GRADES[x.grade]}, ${new Date(x.date).toLocaleDateString("he-IL")}`, () => { S = fixOld(clone(x)); if (S.screen !== "report") { S.screen = "report"; S.ended = S.ended || S.t0; } mode = "file"; render(); }, "link")))) : null; };
function openDesk(old) { mode = "desk"; code = old ? old.code : newCode(); S = old ? fixOld(old.S) : lobby(); if (S.screen === "run" && !S.paused && Date.now() - (old.at || 0) > 60000) S.paused = Math.max(S.t0, old.at || S.t0); store.set("zinuk-tab", code); wake(); net.host(); render(); }
function openRemote(c) { code = c; mode = "remote"; const o = disk.get("zinuk-remote"); net.token = o && o.code === c ? o.token : newCode() + newCode(); disk.set("zinuk-remote", { code: c, token: net.token, zoom: !!(o && o.code === c && o.zoom) }); net.tries = 0; S = null; wake(); net.join(); render(); }
let kidNew = "";
function vHome() {
  const act0 = disk.get("zinuk-active"), rem = disk.get("zinuk-remote"), phone = matchMedia("(pointer:coarse) and (max-width:700px)").matches, K = kidNames();
  const codeBox = h("details", {}, h("summary", {}, "להקליד קוד במקום לסרוק"), h("input#cd", { dir: "ltr", maxlength: 9, autocomplete: "off", "aria-label": "הקוד, שמונה תווים", value: form.join, oninput: (e) => (form.join = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, "")) }), btn("להתחבר", () => { if (CODE.test(form.join)) location.hash = form.join; }, "second"));
  const near = h("section.way", {}, h("h2", {}, "ליד הילד"), phone ? [h("p", {}, "פותחים את הדף הזה במחשב של הילד, וסורקים עם המצלמה את הקוד שמופיע שם."), rem && !rem.zoom && btn("לחזור לשיעור האחרון", () => openRemote(rem.code), "second"), codeBox] : [h("p", {}, "זה המחשב שהילד יעבוד עליו. אחר כך סורקים עם הפלאפון."), btn("לפתוח שיעור", () => openDesk(null))]);
  const zm = h("section.way", {}, h("h2", {}, "בזום"), h("p", {}, "הילד בבית. פותחים כאן ושולחים לו קישור."), btn("לפתוח שיעור בזום", startZoom, phone ? "primary" : "second"), rem && rem.zoom && btn("לחזור לשיעור האחרון בזום", () => { location.hash = rem.code; }, "link"));
  const add = () => { const n = kidKey(kidNew); if (!n) { $("#kn")?.focus(); return; } kidNew = ""; kidOf(n); kidPut(n, { off: 0, at: Date.now() }); openPage({ k: "kid", name: n }); };
  return h("main.home", {}, h("h1", {}, logo(".l")), !phone && act0 && act0.S && act0.S.screen === "run" && h("div.resume", {}, h("p", {}, `השיעור של ${act0.S.name} עוד פתוח.`), btn("להמשיך", () => openDesk(act0), "second")), h("div.ways", {}, near, zm), !phone && h("p.note", {}, "הפלאפון שלך: סורקים איתו את הקוד שיופיע כאן על המסך."),
    h("section", {}, h("h2", {}, "הילדים שלי"), K.length > 0 && h("div.kidl", {}, K.map(kidCard)), h("form.addk", { onsubmit: (e) => { e.preventDefault(); add(); } }, h("input#kn", { maxlength: 14, autocomplete: "off", placeholder: "שם של ילד חדש", "aria-label": "שם של ילד חדש", value: kidNew, oninput: (e) => { kidNew = e.target.value; } }), h("button.second", { type: "submit" }, "להוסיף")), h("p.note", {}, "הרשימה שמורה רק במכשיר הזה.")), hist(), oldR());
}
/* ---------- זום: המורה פותח, שולח קישור, והילד רואה את השאלות אצלו ---------- */
const FAR = /^zoom-([2-9A-HJKMNP-Z]{8})$/, farUrl = () => location.href.split("#")[0].split("?")[0] + "#zoom-" + code;
const isZoom = () => { const o = disk.get("zinuk-remote"); return !!(o && o.zoom && o.code === code); };
function startZoom() { const c = newCode(); disk.set("zinuk-remote", { code: c, token: newCode() + newCode(), zoom: true }); location.hash = c; }
let farAt = 0;
function openFar(c) { const o = disk.get("zinuk-active"); far = true; farAt = Date.now(); setTimeout(() => { if (link !== "on") render(); }, 30500); if (o && o.S && o.code === c) openDesk(o); else openDesk({ code: c, S: lobby() }); }
const farBox = () => h("section.farl", {}, h("p", {}, "שולחים לילד את הקישור בצ׳אט של זום:"), h("p.link0", { dir: "ltr" }, farUrl()), copyBtn("העתקת הקישור", farUrl, "far", "primary"));
const vFarWait = () => h("main.mid", {}, h("h1", {}, "שיעור בזום"), farBox(), h("p.wait", { role: "status" }, "מחכים שהילד יפתח את הקישור…"), h("p.note", {}, "הילד עובד במחשב שלו. אצלך יופיעו התשובות שלו, ההסברים וכל הכפתורים. כדאי לשים את החלון הזה ליד זום."), h("p.note", {}, h("b", {}, "הילד פתח, ועבר חצי דקה בלי חיבור? "), "עובדים בשיתוף מסך: חוזרים לדף הפתיחה, לוחצים ״לפתוח שיעור״ ואז ״להמשיך בלי פלאפון״."), btn("לדף הפתיחה", reset, "link"));
/* חיבור מחדש של הפלאפון באמצע שיעור */
let showQR = false;
function qrBox() { const qr = qrcode(0, "M"); qr.addData(joinUrl()); qr.make(); return h("div.qr", { role: "img", "aria-label": "קוד לסריקה", svg: qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) }); }
const codeLine = () => h("p.code", {}, "קוד: ", h("b", { dir: "ltr" }, code.slice(0, 4) + " " + code.slice(4)));
const qrBtn = (c) => btn(showQR ? "להסתיר את הקוד" : "לחבר את הפלאפון מחדש", () => { showQR = !showQR; render(); }, c);
const qrPanel = () => showQR && h("section.requr", {}, h("p", {}, "סורקים עם הפלאפון, וממשיכים מאותה שאלה."), qrBox(), codeLine());
function vLobbyDesk() {
  if (far) return h("main.mid", {}, h("h1", {}, link === "on" ? "התחברת!" : Date.now() - farAt > 30000 ? "עוד לא התחברנו" : "רק רגע, מתחברים…"), h("p.lead", { role: "status" }, link === "on" ? "המורה מתחיל בעוד רגע." : link === "failed" || Date.now() - farAt > 30000 ? "ממשיכים לנסות. בינתיים אומרים למורה בזום שזה לא מתחבר." : "משאירים את הדף הזה פתוח."));
  if (form.solo) return h("main", {}, h("h1", {}, "שיעור בלי פלאפון"), vSetup(true));
  return h("main.mid", {}, link === "on" ? [h("h1", {}, "הפלאפון מחובר"), h("p.lead", {}, "המורה מתחיל בעוד רגע.")] : [h("h1", {}, "סורקים עם הפלאפון של המורה"), qrBox(), codeLine(), h("p.wait", { role: "status" }, link === "failed" ? "אין כרגע חיבור לאינטרנט. ממשיכים לנסות…" : net.ready ? "מחכים לפלאפון…" : "מכינים את החיבור…")], btn("להמשיך בלי פלאפון", () => { form.solo = true; render(); }, "link"), btn("חזרה", reset, "link"));
}
let parT = "", parO = false;
function parBox() {
  const I = parentsOf(form.name), save = (t) => { const X = readParents(t); if (!X) return; if (X.name) form.name = clean(X.name, 14); if (!clean(form.name, 14)) { parE = "כותבים קודם את שם הילד, ואז מדביקים."; render(); return; } parE = ""; if (X.grade && !prevOf(form.name)) form.grade = X.grade; const A = disk.get("zinuk-parents") || {}; A[clean(form.name, 14)] = X; disk.set("zinuk-parents", A); form.list = parentPick(X, form.grade); parT = ""; parO = false; render(); };
  return I ? h("div", {}, h("p.note", {}, `הנושאים נבחרו לפי השאלון של ההורים. הנושאים שהכי קשים לו ראשונים.`), vParents(form.name), btn("למחוק את תשובות השאלון", () => { const A = disk.get("zinuk-parents") || {}; delete A[clean(form.name, 14)]; disk.set("zinuk-parents", A); form.list = null; render(); }, "link")) : h("details", { open: parO ? true : null, ontoggle: (e) => { parO = e.target.open; } }, h("summary", {}, "להדביק תשובות מהשאלון של ההורים"), h("p.note", {}, "בגוגל שיטס לוחצים על המספר של השורה, מעתיקים, ומדביקים כאן. נשמר רק במכשיר הזה."), h("textarea#par", { rows: 3, "data-k": "par", "aria-label": "תשובות השאלון", value: parT, oninput: (e) => { parT = e.target.value; } }), parE && h("p.err", { role: "alert" }, parE), btn("לקרוא את התשובות", () => save(parT), "second"));
}
let parE = "";
const prevOf = (name) => { const n = clean(name, 14); return n ? (disk.get("zinuk-history") || []).find((x) => x.name === n && x.cur) : null; };
function prevBox() { const p = prevOf(form.name); if (!p) return null; const L = Object.entries(curNew(p.cur)).map(([t, n]) => `${tn(t, p.grade)}: ${N[n].t}`); return h("section.lvl", {}, h("p", {}, h("b", {}, `השיעור הקודם: ${new Date(p.date).toLocaleDateString("he-IL")}. `), L.length ? `באימון: ${L.join(", ")}.` : "אין נושא באמצע אימון.", leftOf(p).length > 0 && ` נשאר: ${leftOf(p).map((k) => tn(k, (S && S.grade) || form.grade)).join(", ")}.`), h("div.flags", {}, [[true, "להמשיך משם"], [false, "להתחיל מחדש"]].map(([v, t]) => btn(t, () => { form.cont = v; render(); }, "chip", { "aria-pressed": String((form.cont !== false) === v) })))); }
function vSetup(solo) {
  const base = () => { const p = prevOf(form.name), l = p && form.cont !== false && p.grade === form.grade ? leftOf(p) : []; return l.length ? l : DEF[form.grade]; }, L = form.list || base(), all = topicsOf(form.grade);
  const tog = (k) => () => { const c = form.list || base().slice(); form.list = c.includes(k) ? c.filter((x) => x !== k) : [...c, k]; render(); };
  const seg = (key, X, fn) => h("div.seg", { style: `grid-template-columns:repeat(${X.length},1fr)` }, X.map(([k, t]) => h("button", { type: "button", "aria-pressed": String(form[key] === k), onclick: () => { form[key] = k; if (fn) fn(); render(); } }, t)));
  const go = (meet, only) => { form.name = clean(form.name, 14); if (!form.name) { $("#nm").focus(); return; } if (!L.length) return; const p = prevOf(form.name); const o = { name: form.name, grade: form.grade, list: L, len: form.len, meet, only: !!only, solo: !!solo, from: p && form.cont !== false ? carry(p) : null, hi: hiFor(form.name), used: p ? p.plan.filter((x) => x.k === "it").map((x) => qKey(x.q)) : [] }; form = { ...form, name: "", list: null, solo: false, cont: true }; tact({ type: "setup", o }); };
  return h("div.setup", {}, h("label", { for: "nm" }, "שם פרטי של הילד"), h("input#nm", { value: form.name, maxlength: 14, autocomplete: "off", oninput: (e) => { const a = !!prevOf(form.name) || !!parentsOf(form.name); form.name = e.target.value; const I = parentsOf(form.name); if (I && I.grade && !prevOf(form.name)) { form.grade = I.grade; form.list = parentPick(I, form.grade); render(); return; } if (a || prevOf(form.name)) { const p = prevOf(form.name); if (p) form.grade = p.grade; render(); } } }), prevBox(), parBox(), h("p.lab", {}, "כיתה"), h("div.glv", { role: "group", "aria-label": "כיתה" }, ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ז׳", "ח׳", "ט׳", "י׳", "י״א", "י״ב"].map((t, i) => h("button", { type: "button", "aria-pressed": String(Math.floor(form.grade) === i + 1), onclick: () => { form.grade = i + 1; form.list = null; const I = parentsOf(form.name); if (I) form.list = parentPick(I, form.grade); render(); } }, t))), form.grade >= 9 && [h("p.lab", {}, form.grade < 10 ? "הקבצה במתמטיקה" : "יחידות במתמטיקה"), seg("grade", form.grade < 10 ? [[9, "הקבצה ב׳"], [9.5, "הקבצה א׳"]] : [[Math.floor(form.grade), "3 יח״ל"], [Math.floor(form.grade) + .5, "4–5 יח״ל"]], () => (form.list = null))], h("p.lab", {}, "אורך השיעור"), seg("len", [[45, "45"], [50, "50"], [60, "60"]]),
    h("details", {}, h("summary", {}, `מה בודקים: ${L.map((k) => tn(k, (S && S.grade) || form.grade)).join(", ")}`), Object.entries(SUBJ).map(([s, n]) => [h("p.lab", {}, n), h("div.flags", {}, all.filter((k) => TP[k].s === s).map((k) => btn(tn(k, form.grade), tog(k), "chip", { "aria-pressed": String(L.includes(k)) })))]), h("p.note", {}, "בשיעור עצמו אתה בוחר בכל פעם מה בא עכשיו. אלה רק הנושאים שיופיעו ראשונים.")),
    h("p.lab", {}, "מה עושים היום?"), btn("היכרות ואז בדיקה", () => go(true)), btn("רק בדיקה", () => go(false), "second"), btn("רק היכרות", () => go(true, true), "second"));
}
function vRemote() {
  if (link === "busy") return h("main.mid", {}, h("h1", {}, "כבר מחובר פלאפון אחר"), btn("לדף הפתיחה", reset, "second"));
  if (!S && isZoom()) return vFarWait();
  if (!S) return h("main.mid", {}, h("h1", {}, link === "failed" ? "עוד לא מצליחים להתחבר" : "מתחברים למחשב…"), link === "failed" && h("p.lead", {}, "ממשיכים לנסות. כדאי לבדוק שהדף פתוח במחשב ושיש שם אינטרנט."), btn("לדף הפתיחה", reset, "link"));
  if (S.screen === "lobby") return h("main", {}, h("h1", {}, "מי לומד עכשיו?"), vSetup(false), hist());
  return S.screen === "report" ? vReport() : vTeach();
}
function reset() { net.stop(); if (mode === "desk") delActive(); store.del("zinuk-tab"); S = null; mode = null; link = "off"; sheet = null; sure = ""; form.solo = false; if (location.hash) history.replaceState(null, "", location.pathname + location.search); render(); }


let ac = null;
function drum(k) {
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch { return; }
  const t = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
  if (k === 0 || k === 3) { const o = ac.createOscillator(), f = k ? 190 : 130; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(k ? 85 : 42, t + .22); g.gain.setValueAtTime(.8, t); g.gain.exponentialRampToValueAtTime(.001, t + (k ? .35 : .4)); o.connect(g); o.start(t); o.stop(t + .45); return; }
  const d = k === 1 ? .2 : .06, b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
  const n = ac.createBufferSource(), fl = ac.createBiquadFilter(); n.buffer = b; fl.type = "highpass"; fl.frequency.value = k === 1 ? 1200 : 7000; g.gain.setValueAtTime(k === 1 ? .45 : .3, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(fl); fl.connect(g); n.start(t);
}
const PADS = [["בס", "1"], ["סנר", "2"], ["מצילה", "3"], ["טם", "4"]];
