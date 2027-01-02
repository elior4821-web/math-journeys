/* ---------- ציור המסך ---------- */
const app = $("#app"); let lastKey = "", drawer = false;
function render() {
  if (WS.busy && Date.now() - WS.busy < 900) { clearTimeout(WS.rt); WS.rt = setTimeout(render, 350); return; }   /* באמצע קו: לא מציירים את המסך מחדש */
  const f = document.activeElement, keep = f && f.id && app.contains(f) && /^(TEXTAREA|INPUT)$/.test(f.tagName) ? { id: f.id, k: f.dataset.k, s: f.selectionStart, e: f.selectionEnd } : null;
  let v, cls = "";
  if (page && (mode !== "desk" || page.k === "ws") && mode !== "home" && mode !== "par") v = vPage(); else if (!mode) v = vHome(); else if (mode === "home") { v = vHome1(); cls = "desk"; } else if (mode === "par") v = vPar(); else if (mode === "file") { v = vReport(); cls = "rep"; } else if (mode === "remote") { v = vRemote(); cls = S && S.screen === "report" ? "rep" : "phone"; }
  else if (S.screen === "lobby") v = vLobbyDesk(); else { v = vKid(); cls = "desk"; if (bdOn()) v = h("div.bdw", {}, v, bdBox("g")); }
  const solo = mode === "desk" && S && (S.screen === "run" || S.screen === "report") && S.solo;
  const off = mode === "desk" && S && S.screen === "run" && !S.solo && link !== "on" ? (far ? h("p.offl", { role: "status" }, "החיבור למורה נפל לרגע. אפשר להמשיך לענות, והתשובות יישלחו כשהוא יחזור.") : h("p.offl", { role: "status" }, "הפלאפון של המורה לא מחובר. אפשר להמשיך לענות. ", qrBtn("link"), " ", btn("להמשיך בלי פלאפון", () => tact({ type: "solo", v: true }), "link"))) : null;
  if (link === "on") showQR = false;
  const qrp = mode === "desk" && S && S.screen === "run" && link !== "on" && !far ? [S.solo && qrBtn("link"), qrPanel()] : [];
  const dr = solo ? (S.screen === "report" ? h("div.drawer", {}, btn(drawer ? "להסתיר" : "למורה: הדוח", () => { drawer = !drawer; render(); }, "chip"), drawer && vReport()) : h("div.drawer", {}, btn(drawer ? "להסתיר" : "למורה", () => { drawer = !drawer; render(); }, "chip"), (drawer || needsT()) && vTeach())) : null;
  document.documentElement.dataset.look = lookOf(); const kd = lookOf() === "kid" && (mode !== "home" || Home.a) && S && (S.screen === "report" || !["break", "sheet"].includes(S.plan[S.i].k)); scn.f = kd ? (S.screen === "report" ? 1 : S.home ? (S.plan[S.i].k === "hend" ? 1 : hDone(S) / hTotal(S)) : progress(S)) : null; scene(scn.f);
  app.className = cls; const arcLive = arc.i != null && S && S.i === arc.i;
  app.replaceChildren(...[off, ...qrp, v, dr].filter(Boolean));
  if (keep) { const n = document.getElementById(keep.id); if (n && n.dataset.k === keep.k) { n.focus({ preventScroll: true }); try { n.setSelectionRange(keep.s, keep.e); } catch {} } }
  if (arc.i != null && !(arc.root && arc.root.isConnected) && !(S && S.paused && arcLive)) arcStop();
  const key = S && S.plan ? S.screen + S.i + (S.plan[S.i].k === "meet" ? Meet.key(S.meet) : "") + (mode === "remote" ? !!S.r[S.i]?.done : "") : "home" + (S ? S.screen : ""); if (key !== lastKey) { lastKey = key; if (mode === "remote" && sheet !== "note" && sheet !== "foc") { if (sheet && !(sheet === "how" && howV && !howV.now && ["choose", "pick"].includes(S.plan[S.i].k))) { sheet = null; render(); } } scrollTo(0, 0); if ($("input.bx")) focusBox(); const a = $("#pl-0") || $("#ans"); if (a && matchMedia("(pointer:fine)").matches) a.focus({ preventScroll: true }); }
}
const needsT = () => { const st = S.plan[S.i]; return st.k === "choose" || st.k === "teach" || (st.k === "it" && (st.q.t === "aloud" || st.q.t === "write")); };
setInterval(() => { document.querySelectorAll("[data-rd]").forEach((e) => { e.textContent = mmss(rd0.ms + (rd0.t ? Date.now() - rd0.t : 0)); }); document.querySelectorAll("[data-until]").forEach((e) => { e.textContent = mmss(+e.dataset.until - Date.now()); }); document.querySelectorAll("[data-left]").forEach((e) => { e.textContent = tl(+e.dataset.left - Date.now()); }); }, 1000);
addEventListener("hashchange", () => { const c = location.hash.slice(1); if (/^[brhkt]=/.test(c)) location.reload(); else if (CODE.test(c) && mode !== "desk") openRemote(c); else if (FAR.test(c)) location.reload(); });
(() => { const c = location.hash.slice(1); const o = disk.get("zinuk-active"); const B = /^([bh])=([2-9A-HJKMNP-Z]{8})(?:\.([\w-]{20,200}))?(?:~(.+))?$/.exec(c), K1 = /^k=(.+)$/.exec(c), R1 = /^r=(.+)$/.exec(c), T1 = /^t=(.+)$/.exec(c); if (B) { if (B[3] && !Cloud.me()) disk.set("derech-cloud", { id: B[3] }); return B[1] === "h" ? openPar(B[2]) : openHome(B[2], B[4]); } if (K1) { const k = unzip(K1[1]); history.replaceState(null, "", location.pathname + location.search); if (k && k.id && k.key) { disk.set("derech-cloud", { id: k.id, key: k.key }); page = { k: "conn", just: 1 }; Cloud.pull(); } return render(); } if (T1) { const n = planTake(unzip(T1[1])); history.replaceState(null, "", location.pathname + location.search); page = n ? { k: "kid", name: n, got: 1 } : null; render(); if (Cloud.me()) Cloud.pull(); return; } if (R1) { const n = resTake(unzip(R1[1])); history.replaceState(null, "", location.pathname + location.search); page = n ? { k: "kid", name: n } : null; return render(); } const me = disk.get("derech-me"); if (!c && me && !disk.get("derech-kids") && !disk.get("zinuk-history")) return openHome(me.code); if (CODE.test(c)) openRemote(c); else if (FAR.test(c)) openFar(FAR.exec(c)[1]); else if (o && o.S && store.get("zinuk-tab") === o.code) openDesk(o); else { render(); if (Cloud.me()) Cloud.pull(); } })();

</script>
</body>
</html>

