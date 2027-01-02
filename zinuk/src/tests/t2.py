import subprocess,time,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8216','-d','/home/claude/derech'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto('http://127.0.0.1:8216/');g.wait_for_timeout(500)
    print(g.evaluate(r'''()=>{const L=[];const run=(gr,t,bad,n0)=>{let s=newState({name:"בדיקה",grade:gr,meet:false});const X=[];let n=0;const B=new Set(bad);reduce(s,"g",{type:"build",v:"ball"});reduce(s,"h",{type:"goto",v:{t,n:n0}});
      while(n++<16){const st=s.plan[s.i],i=s.i;if(st.k==="teach"){X.push("[תקוע: "+N[st.n].t+" | בסיס: "+basesOf(s,t,st.n).map(x=>N[x].t).join(", ")+"]");reduce(s,"h",{type:"taught",i});continue}if(st.k!=="it")break;const ok=!B.has(st.n),q=st.q;X.push(N[st.n].t+(st.win?" (עידוד)":"")+(ok?" ✓":" ✗"));
        if(q.t==="aloud")reduce(s,"h",q.L?{type:"rate",i,miss:ok?[]:q.L}:{type:"rate",i,v:ok?2:0});else{if(q.t==="mc"){reduce(s,"g",{type:"sel",i,v:ok?0:1});reduce(s,"g",{type:"submit",i})}else if(q.t==="order")reduce(s,"g",{type:"submit",i,seq:q.w.map((_,j)=>j)});else reduce(s,"g",{type:"submit",i,text:ok?String(q.a):"997"});reduce(s,"h",{type:"judge",i,v:""})}if(s.i===i)break}
      L.push("כיתה "+gr+", "+TP[t].t+": "+X.join(" → "))};
      run(6,"frac",["frd2","frd","fre","mul","div"]);run(6,"dec",["dec10","decm","place"]);run(6,"word",["w2","w1"]);run(6,"geo",["tri","area"]);run(8,"geo",["pyt","sqr","mul","iso"]);run(8,"alg",["eqc","eqb","eqa","subs","order"]);run(8,"eword",["v4","v7"]);run(5,"big",["mul22","mul21","mul"]);run(8,"geo",[],"pyt");return L.join("\n\n")}'''))
finally:srv.kill()
