import subprocess,time,json,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8215','-d','/home/claude/derech'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://127.0.0.1:8215/');g.wait_for_timeout(500)
    print('load',er)
    print(g.evaluate(r'''()=>{const miss=Object.keys(N).filter(n=>!topicOf(n)),bad=FAMS.flatMap(t=>FAMX[t].filter(n=>!N[n]).map(n=>t+":"+n)),out=[];for(const g of GLIST)for(const t of topicsOf(g)){[...startsOf({grade:g,tier:{}},t),...((TP[t].up||{})[g]||[])].forEach(n=>{if(!famOf(t).has(n))out.push(g+":"+t+":"+n)})}return "no topic: "+miss.join(",")+" | unknown: "+bad.join(",")+" | start outside family: "+out.join(",")}'''))
    r=g.evaluate(r'''()=>{const out={},bad=new Set();const ans=(s,st,i,ok)=>{const q=st.q;if(q.t==="aloud")reduce(s,"h",q.L?{type:"rate",i,miss:ok?[]:q.L}:{type:"rate",i,v:ok?2:0,sec:q.wpm?40:0,err:2});else{if(!ok&&Math.random()<.3)reduce(s,"g",{type:"dk",i});else if(q.t==="write")reduce(s,"g",{type:"submit",i,text:"טקסט"});else if(q.t==="mc"){reduce(s,"g",{type:"sel",i,v:ok?0:1});reduce(s,"g",{type:"submit",i})}else if(q.t==="order")reduce(s,"g",{type:"submit",i,seq:ok?q.w.map((_,j)=>j):q.w.map((_,j)=>j).reverse()});else reduce(s,"g",{type:"submit",i,text:ok?String(q.a):"997"});if(q.t==="write")reduce(s,"h",{type:"rub",i,v:ok?[3,2,2,2]:[0,1,1,1]});else reduce(s,"h",{type:"judge",i,v:ok?(Math.random()<.5?"good":""):P(["","un","slip"])})}};
      for(const gr of GLIST)for(const [nm,pr] of [["חזק",.9],["בינוני",.6],["מתקשה",.3]]){const A={les:0,q:0,mis:0,low:0,probe:0,teach:0,sw:0};let prev=null;
        for(let k=0;k<14;k++){const ab={};const can=(n)=>ab[n]??(ab[n]=Math.random()<pr);const from=prev&&Math.random()<.5?carry(prev):{};let s=newState({name:"בדיקה",grade:gr,meet:false,from}),n=0,acted=false;const T=topicsOf(gr);A.les++;let last=null;
          while(n++<220&&s.screen==="run"){const st=s.plan[s.i],i=s.i;const ad=advice(s);if(ad&&ad.t!==st.t)bad.add("advice other topic");
            if(st.k==="build")reduce(s,"g",{type:"build",v:"ball"});
            else if(st.k==="choose"){if(A.q>0&&Math.random()<.08)break;const t=P(T),L=[...famOf(t)];acted=Math.random()<.4&&L.length>1;reduce(s,"h",{type:"goto",v:{t,n:acted?P(L):undefined}});A.mis++;last=null}
            else if(st.k==="break")reduce(s,"g",{type:"resume",i});else if(st.k==="end")reduce(s,"g",{type:"go",i});
            else if(st.k==="teach"){A.teach++;const B=basesOf(s,st.t,st.n);if(B.length&&Math.random()<.4)reduce(s,"h",{type:"base",n:P(B)});else if(Math.random()<.3)reduce(s,"h",{type:"endT"});else reduce(s,"h",{type:"taught",i})}
            else if(st.k==="it"){A.q++;if(!st.pr&&!famOf(st.t).has(st.n))bad.add("outside "+st.t+":"+st.n);if(st.pr)A.probe++;else{if(last&&last!==st.n)A.sw++;last=st.n}
              if(!st.pr&&!acted&&!st.stay&&!st.win&&!inLevel(s,st.n)&&!from.cur&&!startsOf(s,st.t).includes(st.n))  {A.low++;bad.add("below floor "+gr+":"+st.t+":"+st.n)}
              const z=Math.random();if(z<.03){reduce(s,"h",{type:"level",i,v:-1});acted=true}else if(z<.06)reduce(s,"h",{type:"level",i,v:1});else if(z<.1&&s.cur[st.t])reduce(s,"h",{type:"raise",t:st.t,f:s.cur[st.t]}),acted=true;else if(z<.12&&s.cur[st.t])reduce(s,"h",{type:"closeT",t:st.t,f:s.cur[st.t]});else if(z<.16&&basesOf(s,st.t,st.n).length)reduce(s,"h",{type:"base",n:P(basesOf(s,st.t,st.n))});else if(z<.18)reduce(s,"h",{type:"endT"});else if(z<.2)reduce(s,"h",{type:"back"});else ans(s,st,i,Math.random()<(can(st.n)?.9:.15));
              if(adviceT(s,st.t)&&!N[adviceT(s,st.t).f])bad.add("adv");
            }
            const a2=s.plan[s.i];if(!a2){bad.add("no step "+st.k);break}}
          {const C={};s.plan.forEach(x=>{if(x.k==="it")C[x.m]=(C[x.m]||0)+1});const mx=Math.max(0,...Object.values(C));if(mx>48)bad.add("mission of "+mx)}finish(s);try{const R=compute(s);reportText(s,R);planText(s,R,4);msgText(s,R)}catch(e){bad.add("report "+e.message)}
          prev=JSON.parse(JSON.stringify(s))}
        out[gr+" "+nm]=A}
      return [out,[...bad]]}''')
    for k,v in r[0].items():
      if k.split()[0] in('5','6','8','10.5'): print(k,v)
    print('BAD',r[1][:30],er[:5])
finally:srv.kill()
