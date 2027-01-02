/* ---------- שליחה ושמירה ---------- */
let queue = [];
const netFlush = () => { const q = queue; queue = []; q.forEach((a) => net.send({ t: "act", a })); };
function dispatch(role, a) {
  if (a.type === "kept") return role === "h" ? kept(a.id) : undefined;
  if (role === "h" && a.type === "setup") { S = newState(a.o); commit(); return; }
  if (role === "h" && a.type === "lobby") { S = lobby(); delActive(); commit(); return; }
  const q = reduce(S, role, a); if (q === "quiet") { save(); if (a.type === "score") hiSave(S); if (role === "g") net.send({ t: "rec", i: S.i, r: S.r[S.i], id: S.id }); return; } commit();
}
const act = (a) => dispatch("g", a);                         /* הילד, במחשב */
function tact(a) {                                          /* המורה, מהפלאפון או מהמגירה שבמחשב */
  if (mode === "desk") return dispatch("h", a);
  if (S && S.screen === "report" && !["setup", "lobby", "back"].includes(a.type)) { const q = reduce(S, "h", a); archive(); if (mode === "remote") net.send({ t: "act", a }); if (q !== "quiet") render(); return; }
  if (mode !== "remote") return;
  if (link === "on" && net.conn && net.conn.open) net.send({ t: "act", a }); else { queue.push(a); render(); }
}
/* שתי לשוניות פתוחות: לשונית של שיעור ישן לא שומרת מעל שיעור חדש שעוד פתוח */
function ownsActive() { const a = disk.get("zinuk-active"); return !a || a.code === code || !a.S || a.S.screen !== "run" || !S || !S.date || a.S.date <= S.date; }
const delActive = () => { const a = disk.get("zinuk-active"); if (!a || a.code === code) disk.del("zinuk-active"); };
function save() { if (mode === "home") return homeSave(); if (mode !== "desk" || !S || S.screen === "lobby") return; if (S.screen === "report" && !far && (S.solo || keptBy !== S.id)) archive(); if (ownsActive()) disk.set("zinuk-active", { code, S, at: Date.now(), kept: keptBy }); }
/* הדוח הגיע לפלאפון של המורה: לא משאירים אותו במחשב של הילד. במכשיר שיש בו את הרשימה של המורה הוא נשאר */
let keptBy = "", keptTo = "";
const teachDev = () => !!disk.get("derech-kids") || Cloud.me();
function kept(id) { if (!S || S.id !== id || S.screen !== "report" || S.solo || teachDev()) return; keptBy = id; const L = (disk.get("zinuk-history") || []).filter((x) => x.id !== id); if (L.length) disk.set("zinuk-history", L); else disk.del("zinuk-history"); save(); }
function commit() { save(); hiSave(S); if (mode === "home") return render(); net.send({ t: "state", s: S }); render(); }
function archive() { if (!S || !S.id) return; Cloud.lesson(S); const L = (disk.get("zinuk-history") || []).filter((x) => x.id !== S.id); L.unshift(clone(S)); let k = 40; while (k > 1 && !disk.set("zinuk-history", L.slice(0, k))) k = Math.floor(k / 2); }

