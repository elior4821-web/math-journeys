# בדיקת השלבים: כל תרגיל, כל שיטה. המשבצת האחרונה = התשובה, כל שוויון נכון מספרית, והציורים תקינים
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
subprocess.run(['python3','build.py'],check=True)
srv=subprocess.Popen(['python3','-m','http.server','8231','-d','/home/claude/derech'],stdout=-3,stderr=-3);time.sleep(1)
JS=r'''(only)=>{
 const ev=(t)=>{let s=String(t).replace(/\[([^\]|]*)(\|[^\]]*)?\]/g,"$1").replace(/[−]/g,"-").replace(/×|·/g,"*").replace(/:/g,"/").replace(/(\d) (\d+)\/(\d+)/g,"($1+$2/$3)").replace(/(\d+)\/(\d+)/g,(m,a,b)=>"("+a+"/"+b+")").replace(/%/g,"/100").replace(/(\d+|\))²/g,"$1**2").replace(/(\d+|\))³/g,"$1**3").replace(/√(\d+)/g,"Math.sqrt($1)");if(!/^[\d\s().+*\/-]|Math/.test(s)||/[a-zא-ת°,]/i.test(s.replace(/Math\.sqrt/g,"")))return null;try{const v=Function("return ("+s+")")();return typeof v==="number"?v:null}catch(e){return null}};
 const out={},T=Object.keys(STP).filter(n=>N[n]&&(!only||only.includes(n)));
 for(const n of T){const E=new Set();let c=0,eq=0;for(let k=0;k<160;k++){let q;try{q=N[n].gen?N[n].gen(k,{miss:[]}):N[n].I[k%N[n].I.length]}catch(e){E.add("gen "+e.message);continue}
  for(const m of (MTH[n]?MTH[n].o.map(x=>x[0]):[null])){let L;try{L=STP[n](q.sx?{...q,x:q.sx}:q,m)}catch(e){E.add("throw "+e.message+" | "+(q.x||q.q));continue}
   if(!L||!L.length){E.add("none: "+(q.x||q.q));continue}c++;
   const id=(q.x||q.q)+(m?" ["+m+"]":"");let fin=null;
   L.forEach((s,i)=>{if(!s.d)E.add("no d: "+id);if(/undefined|NaN|null|Infinity/.test(JSON.stringify([s.d,s.x,s.y])))E.add("bad text: "+id+" "+JSON.stringify([s.d,s.x,s.y]).slice(0,200));
    for(const x of s.x){const M=[...x.matchAll(/\[([^\]]*)\]/g)];M.forEach(z=>{const o=z[1].split("|");fin=o[0];if(!o[0])E.add("empty blank "+id);if(new Set(o).size<o.length)E.add("dup option "+id+" "+x)});
     const core=x.replace(/^[^\d[{(√−-]*(?=.*=)/,"");if(x.includes("=")&&!/[א-ת]/.test(x)){const P0=x.split("=").map(ev);if(P0.every(v=>v!=null)){eq++;if(P0.some(v=>Math.abs(v-P0[0])>1e-6))E.add("WRONG EQ "+id+" :: "+x)}}else if(/=/.test(x)){const y=x.replace(/^.*[א-ת?:]\s*/,"");const P0=y.split("=").map(ev);if(P0.length>1&&P0.every(v=>v!=null)){eq++;if(P0.some(v=>Math.abs(v-P0[0])>1e-6))E.add("WRONG EQ2 "+id+" :: "+x)}}}
    for(const t of [s.y,...(s.x||[]),s.d])for(const g of String(t||"").matchAll(/\{([^}]*=[^}]*)\}/g)){const P0=g[1].split("=").map(ev);if(P0.every(v=>v!=null)){eq++;if(P0.some(v=>Math.abs(v-P0[0])>1e-6))E.add("WRONG why "+id+" :: "+g[1])}}
    if(s.p){try{const e=picture(s.p);if(!e)E.add("no pic "+JSON.stringify(s.p).slice(0,80));else if(/NaN|undefined|Infinity/.test(e.outerHTML))E.add("bad pic "+id+" "+JSON.stringify(s.p).slice(0,90))}catch(x){E.add("pic throw "+x.message+" "+JSON.stringify(s.p).slice(0,80))}}
   });
   const key=q.t==="num"?String(q.a):q.o[0],norm=t=>String(t==null?"":t).replace(/−/g,"-").replace(/,/g,"").trim();
   const last=[...L].reverse().find(s=>s.x.some(x=>/\[/.test(x)));if(last){const line=[...last.x].reverse().find(x=>/\[/.test(x)).replace(/\[([^\]|]*)(\|[^\]]*)?\]/g,"$1"),a=ev(line.split("=").pop()),b=ev(key);const okk=(a!=null&&b!=null&&Math.abs(a-b)<1e-6)||norm(line).endsWith(norm(key))||norm(fin)===norm(key)||norm(line.replace(/ [>] /,"~")).startsWith(norm(key)+"~");if(!okk)E.add("FINAL "+id+" :: "+line+" vs "+key)}
  }}
  out[n]={c,eq,E:[...E].slice(0,6),ne:E.size}}
 return out}'''
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]));g.goto('http://127.0.0.1:8231/');g.wait_for_timeout(500);print(er)
    o=g.evaluate(JS,sys.argv[1].split(',') if len(sys.argv)>1 else None);bad=0
    for n,v in o.items():
        if v['ne']: bad+=1;print(n,v['c'],v['eq'],v['ne'],*v['E'],sep='\n   ')
    print('topics',len(o),'bad',bad,'equations',sum(v['eq'] for v in o.values()))
    miss=g.evaluate('()=>Object.keys(N).filter(n=>N[n].s==="ma"&&!STP[n])');print('no steps yet:',len(miss),' '.join(miss))
finally:srv.kill()
