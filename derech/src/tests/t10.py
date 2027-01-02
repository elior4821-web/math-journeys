# תצוגה: המורה במחשב רחב, הילד בפלאפון
import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8235','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        g=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:400]));return g
    U='http://127.0.0.1:8235/';T=dev(1280,800);K=dev(390,780,has_touch=True,is_mobile=True);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=250:T.wait_for_timeout(ms)
    T.goto(U);B(T,'לפתוח שיעור בזום');K.goto(T.locator('.link0').inner_text());T.wait_for_selector('#nm');T.fill('#nm','נועם');B(T,'ה׳',True);B(T,'רק בדיקה');(K.wait_for_timeout(300),K.locator('.bpick button').count() and K.locator('.bpick button').first.click());W()
    T.evaluate('([t,n])=>openHow(t,n)',['big','divl']);W();T.screenshot(path='/tmp/w0.png');B(T,'להתחיל',True);W()
    B(T,'לפתוח את השלב');W();B(T,'לפתוח את השלב');W();T.screenshot(path='/tmp/w1.png');K.screenshot(path='/tmp/w1k.png',full_page=True)
    T.evaluate('tact({type:"how",how:{g:"with"},go:true})');W();A=K.evaluate('blanks(stepsOf(S.plan[S.i])[0])');K.fill('#bx-0-0',A[0]);K.fill('#bx-0-1','9');W();T.screenshot(path='/tmp/w2.png');K.screenshot(path='/tmp/w2k.png',full_page=True)
    T.evaluate('tact({type:"goto",v:{t:"frac",n:"frd2",how:{g:"own",ty:"calc",c:5}}})');W(400);K.screenshot(path='/tmp/w3k.png',full_page=True)
    T.evaluate('tact({type:"goto",v:{t:"heb"}})');W(400);K.screenshot(path='/tmp/w4k.png');T.screenshot(path='/tmp/w4.png');print(er)
finally:srv.kill();ps.kill()
