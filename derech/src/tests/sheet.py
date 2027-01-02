# דף מגע: כל השלבים של נושאים נבחרים, כמו שהילד רואה בדוגמה הפתורה
import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8234','-d','/home/claude/derech'],stdout=-3,stderr=-3);time.sleep(1)
L=sys.argv[2].split(',');out=sys.argv[1];k=int(sys.argv[3]) if len(sys.argv)>3 else 0;cols=int(sys.argv[4]) if len(sys.argv)>4 else 4
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':cols*400+20,'height':900});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://127.0.0.1:8234/');g.wait_for_timeout(400)
    g.evaluate(r'''([L,k,cols])=>{document.body.innerHTML="";const W=h("div",{style:`columns:${cols};column-gap:14px;padding:8px`});document.body.append(W);for(const z of L){const [n,mt]=z.split(":"),q=N[n].gen?N[n].gen(k,{miss:[]}):N[n].I[k%N[n].I.length],st={n,q,mt:mt||(MTH[n]?MTH[n].o[0][0]:null),k:"teach"};const S0=stepsOf(st);W.append(h("div.kidb",{style:"break-inside:avoid;margin-bottom:14px;border:2px solid #333;border-radius:12px"},h("b",{style:"font-size:13px;color:#a00"},n+(mt?":"+mt:"")+" · "+N[n].t),h("section.exq",{},qBody(q)),h("ol.sxs",{},S0.map((p,i)=>stepRow(i,p,{s0:"now",lines:stepLines(p,(k,a)=>cellDone(a.split("|")[0],".f")),pic:true,why:true})))))}}''',[L,k,cols])
    g.wait_for_timeout(200);g.screenshot(path=out,full_page=True);print(er,g.evaluate('document.body.scrollHeight'))
finally:srv.kill()
