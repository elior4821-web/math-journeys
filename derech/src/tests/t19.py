# בדיקת תוכן בשפה: כל שאלה, כל תשובה וכל שלב, באנגלית ובלשון
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8271','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:500]));g.goto('http://127.0.0.1:8271/')
    print(g.evaluate('''(nodes)=>{const out=[];const all=nodes||Object.keys(N).filter(n=>["la","en"].includes(N[n].s));
      for(const n of all){const D=N[n];let bad=0,ns=0,cnt=0;const seen=new Set(),msgs=[];const QS=[];if(D.gen)for(let k=0;k<1200;k++)QS.push(D.gen(k,{miss:[],tm:k%2===1&&k>600}));(D.I||[]).forEach(q=>QS.push(q));
        for(const q of QS){cnt++;seen.add(qKey(q));const fail=(m)=>{bad++;msgs.push(m)};if(q.t==="mc"){if(q.o.length<2||new Set(q.o).size!==q.o.length||q.o.some(x=>x==null||x===""||/undefined|NaN/.test(x)))fail("opts "+JSON.stringify(q.o)+" "+(q.x||q.q))}if(/undefined|NaN|\\{\\}|null/.test(JSON.stringify([q.q,q.x||"",q.why,q.weak,Object.values(q.diag||{})])))fail("txt "+q.why);for(const k of Object.keys(q.diag||{}))if(q.t==="mc"&&!q.o.includes(k))fail("diag key missing "+k+" in "+JSON.stringify(q.o));
          if(STP[n]){let L=null;try{L=STP[n](q)}catch(e){fail("steps err "+e.message+" "+(q.x||q.q));continue}if(!L){ns++;continue}for(const s of L){if(!s||!s.d||/undefined|NaN|null,null/.test(JSON.stringify([s.d,s.x,s.y||""])))fail("step "+JSON.stringify(s).slice(0,200));for(const x of s.x)for(const m of x.matchAll(/\\[([^\\]]+)\\]/g)){const O=m[1].split("|");if(O.length>1&&new Set(O).size!==O.length)fail("dup in step "+m[1]);if(O.some(z=>!z))fail("empty opt "+m[1]+" @ "+(q.x||q.q));if(O.length<2&&!/כותבים אותה/.test(s.d))fail("single opt "+m[1]+" @ "+s.d);if(O.some(z=>z.length>88))fail("long "+m[1])}}
            const last=L[L.length-1].x.join(" "),ba=[...last.matchAll(/\\[([^\\]]+)\\]/g)].map(m=>m[1].split("|")[0]).pop();if(q.t==="mc"&&ba!=null&&ba!==q.o[0])fail("last!=key "+ba+" / "+q.o[0]);if(L.every(s=>!(s.z&&s.z.length>1)))fail("no z")}}
        out.push(n+" "+D.t+": "+cnt+" q, "+seen.size+" שונות, בלי שלבים "+ns+(bad?" BAD "+bad+" "+[...new Set(msgs)].slice(0,4).join(" || "):""))}
      return out.join("\\n")}''',sys.argv[1:] or None))
    b.close()
finally: srv.kill()
