# סימולציה של שיעורים בכל צורות העבודה: דוגמה, ביחד, לבד במשבצות, רק תשובה, סיפור וטעות
import subprocess,time,json,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8233','-d','/home/claude/derech'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://127.0.0.1:8233/');g.wait_for_timeout(500)
    r=g.evaluate(r'''()=>{const bad=new Map(),B=(k,x)=>{if(!bad.has(k))bad.set(k,x||"")},C={};
      const fill=(st,ok)=>stepsOf(st).map(p=>blanks(p).map(a=>ok||Math.random()<.5?a.split("|")[0]:a.includes("|")?a.split("|")[1]:"997"));
      for(const gr of GLIST)for(let k=0;k<10;k++){let s=newState({name:"בדיקה",grade:gr,meet:false}),n=0;const T=topicsOf(gr).filter(t=>TP[t].s==="ma");if(!T.length)continue;
        while(n++<160&&s.screen==="run"){const st=s.plan[s.i],i=s.i,r=s.r[i]||{};C[st.k+(st.g?":"+st.g:"")+(st.er?":er":"")+(st.q&&st.q.sx?":word":"")]=(C[st.k+(st.g?":"+st.g:"")+(st.er?":er":"")+(st.q&&st.q.sx?":word":"")]||0)+1;
          try{
          if(st.k==="build")reduce(s,"g",{type:"build",v:"ball"});
          else if(st.k==="choose"){if(n>120)break;const t=P(T),g0=P(["chk","show","with","own","ask"]),n0=Math.random()<.5?P(subsOf(s,t)):undefined,tn0=n0||targetOf(s,t);if(!tn0){B("no target "+t+gr);break}reduce(s,"h",{type:"goto",v:{t,n:g0==="chk"?n0:tn0,how:g0==="chk"?undefined:{g:g0,ty:P(["calc","word","err","mix"]),c:P([3,5,null])},mt:MTH[tn0]?P(MTH[tn0].o)[0]:undefined}})}
          else if(st.k==="break")reduce(s,"g",{type:"resume",i});else if(st.k==="end")reduce(s,"g",{type:"go",i});
          else if(st.k==="teach"){const L=stepsOf(st);if(!L){reduce(s,"h",{type:"taught",i})}else if((r.sh||0)<L.length)reduce(s,"h",{type:P(["open","open","open","why","shw"]),i});else{const z=Math.random();if(z<.8)reduce(s,"h",{type:"how",how:{g:P(["with","own","ask"])},go:true});else if(z<.9)reduce(s,"h",{type:"explain",fresh:true});else reduce(s,"h",{type:"endT"})}}
          else if(st.k==="it"){if(Math.random()<.04){reduce(s,"h",{type:"how",how:{g:P(["with","own","ask"]),ty:P(["calc","word","err"])}});continue}if(Math.random()<.03){reduce(s,"h",{type:"explain"});continue}
            if(st.g==="with"){const L=stepsOf(st);if(!L){B("with no steps "+st.n);break}if(r.done){reduce(s,"h",{type:"judge",i,v:""});continue}const a=r.at||0;if((r.sv||[])[a]||!blanks(L[a]).length){reduce(s,"h",{type:"open",i});continue}const z=Math.random();if(z<.1)reduce(s,"h",{type:"reveal",i});else if(z<.2)reduce(s,"g",{type:"hint",i});else{reduce(s,"g",{type:"draft",i,b:fill(st,1)});reduce(s,"g",{type:"chk",i,b:fill(st,Math.random()<.7)})}}
            else if(st.g==="own"){if(!r.done){reduce(s,"g",Math.random()<.05?{type:"dk",i}:{type:"submit",i,b:fill(st,Math.random()<.6)});if(!(s.r[i]||{}).done)B("own not done "+st.n,JSON.stringify(st.q).slice(0,200))}else{if(!r.dk&&r.bad>=0&&Math.random()<.5)reduce(s,"h",{type:"refix",i});else{const v=verdict(st,r);if(r.o1&&r.o1.ok&&r.o1.bad<0&&!GOOD(v))B("verdict",st.n);reduce(s,"h",{type:"judge",i,v:P(["","good","un","slip"])})}}}
            else{const q=st.q;if(!r.done){const ok=Math.random()<.6;if(q.t==="mc"){reduce(s,"g",{type:"sel",i,v:ok?0:1});reduce(s,"g",{type:"submit",i})}else reduce(s,"g",{type:"submit",i,text:ok?String(q.a):"997"});if(!(s.r[i]||{}).done)B("not done "+st.n,JSON.stringify(q).slice(0,160))}else reduce(s,"h",{type:"judge",i,v:P(["","good","un","slip"])})}}
          }catch(e){B("THROW "+e.message+" "+st.k+" "+st.n,(e.stack||"").split("\n")[1]);break}
          /* ציור בשני המכשירים */
          if(Math.random()<.12){try{S=JSON.parse(JSON.stringify(s));mode="desk";link="on";vKid();mode="remote";vTeach();}catch(e){B("DRAW "+e.message+" "+(s.plan[s.i]||{}).k+" "+(s.plan[s.i]||{}).n,(e.stack||"").split("\n")[1])}mode=null}
          if(!s.plan[s.i]){B("no step");break}}
        finish(s);try{const R=compute(s);reportText(s,R);planText(s,R,4);msgText(s,R);S=s;mode="file";vReport();mode=null}catch(e){B("REPORT "+e.message,(e.stack||"").split("\n")[1])}}
      S=null;return [C,[...bad]]}''')
    print(json.dumps(r[0],ensure_ascii=False));print('BAD',len(r[1]));[print('  ',x) for x in r[1][:25]];print(er[:5])
finally:srv.kill()
