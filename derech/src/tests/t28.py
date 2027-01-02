# נושאי א׳–ד׳ (או כל רשימה): תרגילים, אפשרויות, שלבים, ציורים, סיפורים וטעויות. t28.py [נושאים|all] [כמה דוגמאות]
import sys,re
from playwright.sync_api import sync_playwright
arg=sys.argv[1] if len(sys.argv)>1 else ''; show=int(sys.argv[2]) if len(sys.argv)>2 else 0
LOW='nxt,tens,cmpn,nlin,seq1,odd,plc3,rnd,mil,ten2,addu,mis,addv,x10,mten,divr,dv1,dv2,prm,orp,clk1,clk2,clk3,dur1,dur,rul,cmm,mon,pic1,pic2,tsd,tga,sym,per2,ar1'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('file:///home/claude/derech/dt/index.html');g.wait_for_timeout(300)
    nodes=g.evaluate('Object.keys(N).filter(n=>N[n].s==="ma")') if arg=='all' else (arg or LOW).split(',')
    r=g.evaluate('''(NN)=>NN.map(n=>{const D=N[n],o={n,bad:{},ex:[],seen:{},c:{}};const B=(t,x)=>{(o.bad[t]=o.bad[t]||[]).push(x)};if(!D){B("no node",n);return o}o.t=D.t;o.g=D.g;
      if(!topicOf(n))B("no family",n);for(const p of D.pre||[])if(!N[p])B("no pre",p);
      for(let i=0;i<360;i++){let q;try{q=D.gen?D.gen(i%12,{miss:[],tm:false}):D.I[i%D.I.length]}catch(e){B("gen "+e.message,i);continue}
        const T=[q.q,q.x,...(q.o||[]),q.why,...Object.values(q.diag||{})].join(" ~ ");if(/undefined|NaN|\\[object|null/.test(T.replace(/ ~ /g," ").replace(/null$/,""))&&/undefined|NaN|\\[object/.test(T))B("text",T.slice(0,160));
        if(q.t==="num"){if(!Number.isFinite(q.a))B("answer",q.q);if(q.a<0&&GR(n)[1]<7)B("negative",q.q+" "+q.x);for(const k of Object.keys(q.diag))if(k!==""&&+k===q.a)B("diag=answer",q.q+" "+q.x+" "+k)}
        else if(q.t==="mc"){if(new Set(q.o).size!==q.o.length)B("dup options",q.o.join());if(q.o.length<3)B("few options",q.o.join());for(const k of Object.keys(q.diag))if(q.diag[k]&&!q.o.includes(k))B("diag not option",q.q.slice(0,40)+" "+k);if(q.diag[q.o[0]])B("diag on right",q.o[0])}
        let L=null;const ms=MTH[n]?MTH[n].o.map(x=>x[0]):[null];for(const mt of ms){let raw=null;try{raw=STP[n]&&STP[n](q,mt)}catch(e){B("steps "+e.message,q.q+" "+(q.x||""));continue}
          L=stepsOf({n,q,mt});if(!L){B("no steps",q.q+" "+(q.x||""));continue}
          if(q.t==="order"){const w=q.w.join(" ").replace(" ?","?"),f=blanks(L[L.length-1])[0].split("|");if(f[0]!==w)B("order answer",w+" / "+f[0]);if(f.length<3)B("few sentences",f.join(" / "))}const A=L.flatMap(p=>blanks(p).map(a=>a.split("|")[0])),last=blanks(L[L.length-1]).map(a=>a.split("|")[0]),z=q.t==="num"?q.a:q.t==="order"?q.w.join(" ").replace(" ?","?"):q.o[0];
          const cm=x=>String(x).replace(/,/g,"");const hit=last.length===1&&/^[<>=]$/.test(last[0])?true:q.t==="num"?A.some(a=>parseNum(a)!=null&&Math.abs(parseNum(a)-q.a)<1e-9):(A.map(cm).includes(cm(z))||last.length>1||last.some(a=>cm(z).includes(cm(a))));if(!hit)B("answer not in steps",q.q+" "+(q.x||"")+" => "+z+" | "+last.join());
          if(!L.some(p=>p.y))B("no why",q.q);if(!L.some(p=>p.z))B("no wrong reasons",q.q.slice(0,50));
          for(const p of L){const S0=[p.d,...p.x,p.y||"",...(p.z||[])].join(" ~ ");if(/undefined|NaN|\\[object|\\[\\]/.test(S0))B("step text",S0.slice(0,200));for(const a of blanks(p)){const O=a.split("|");if(O.length>1&&new Set(O).size!==O.length)B("dup choice",a)}
            for(const y of [p.p,p.pb])if(y){try{const e=picture(y);if(!e)B("no picture",JSON.stringify(y).slice(0,80));else if(/NaN|undefined/.test(e.outerHTML))B("picture NaN",JSON.stringify(y).slice(0,120))}catch(e){B("picture "+e.message,JSON.stringify(y).slice(0,100))}}}}
        if(q.pic){try{const e=picture(q.pic);if(!e||/NaN|undefined/.test(e.outerHTML))B("q picture",JSON.stringify(q.pic).slice(0,100))}catch(e){B("q picture "+e.message,JSON.stringify(q.pic).slice(0,100))}}
        try{const w=storyOf(q,n);if(w){o.c.word=(o.c.word||0)+1;if(!o.w)o.w=[];if(o.w.length<40)o.w.push(w.q+" => "+(w.t==="num"?w.a:w.o[0]))}}catch(e){B("story "+e.message,q.q)}
        try{const w=errOf(q,n);if(w){o.c.err=(o.c.err||0)+1;if(w.o.length<3)B("err options",w.o.join())}}catch(e){B("err "+e.message,q.q)}
        const k=(q.q+" "+(q.x||"")).replace(/\\d+/g,"#");if(!o.seen[k]){o.seen[k]=1;o.ex.push([q.q,q.x||"",q.t==="num"?q.a:q.t==="order"?q.w.join(" "):q.o.join(" / "),q.why,Object.entries(q.diag||{}).filter(x=>x[1]).map(x=>x.join(": ")).join("; "),(L||[]).map(p=>p.d+" :: "+p.x.join(" ; ")+(p.y?" :: "+p.y:"")+(p.z?" :: ("+p.z.join(" / ")+")":""))])}}
      return o})''',nodes)
    nb=0
    for o in r:
        nb+=len(o['bad']);print(('BAD ' if o['bad'] else 'ok  ')+o['n'],o.get('t'),o.get('g'),o['c'])
        for k,v in o['bad'].items(): print('    !!',k,len(v),'|',' || '.join(dict.fromkeys(map(str,v[:60])))[:420])
        for e in o['ex'][:show]:
            print('   Q:',e[0],e[1],'=>',e[2]);print('      why:',e[3]);print('      diag:',e[4])
            for s in e[5]: print('      -',s)
        if show:
            for w in dict.fromkeys(re.sub(r'\d+','#',x) for x in o.get('w',[])): print('      story:',w)
    print('topics',len(r),'BAD',nb,'ERR',er)
