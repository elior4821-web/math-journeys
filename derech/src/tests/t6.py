# שיעור שנשמר בגרסה של 31.12 עם רמה לפי מקצוע: ממשיך לפי נושא
import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8220','-d','/home/claude/derech'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://127.0.0.1:8220/');g.wait_for_timeout(300)
    print(g.evaluate('''()=>[curNew({ma:"fre",en:"lcase",la:"lfam"}),curNew({ma:"mul"}),curNew({frac:"frd"}),curNew(undefined)].map(x=>JSON.stringify(x)).join(" ")'''))
    print(g.evaluate('''()=>{let s=newState({name:"א",grade:6,meet:false,from:{cur:{ma:"fre",en:"lcase",la:"lfam"},base:{fre:"no",mul:"ok"}}});reduce(s,"g",{type:"build",v:"ball"});const o=[];for(const t of ["frac","eread","lang","geo","dec"]){reduce(s,"h",{type:"goto",v:{t}});o.push(t+":"+s.plan[s.i].n)}return o.join(" ")}'''),er)
finally:srv.kill()
