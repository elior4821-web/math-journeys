# קישור מהמסך הפרטי: מטרה ותוכנית נכנסות לתיק, ומופיעות בזמן השיעור
import subprocess,time,re
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8263','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        x=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();x.set_default_timeout(7000);x.on('pageerror',lambda e:er.append(str(e)[:500]));return x
    U='http://127.0.0.1:8263/';T=dev(390,844);K=dev(1180,820);B=lambda q,n,e=False:q.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=250:T.wait_for_timeout(ms)
    u=open('/tmp/tlink.txt').read();T.goto(U+u[u.index('#'):]);W();print(T.locator('#app').inner_text()[:500].replace('\n',' | '));T.screenshot(path='/tmp/t1.png',full_page=True);T.goto('about:blank')
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.fill('#nm','נועם');W(100);print('grade from file',T.evaluate('form.grade'));T.evaluate('render()');W(100);print('plan topic offered',T.locator('.pset .chip').all_inner_texts()[:4]);T.screenshot(path='/tmp/t0.png',full_page=True);B(T,'היכרות או בדיקה');W(80);B(T,'ו׳',True);B(T,'רק בדיקה');W(400);K.locator('.bpick button').first.click();W(400);T.screenshot(path='/tmp/t2.png',full_page=True);print(T.locator('.pnow').inner_text().replace('\n',' | '));T.locator('.pnow .chip').first.click();W();B(T,'להתחיל',True);W();print('now',K.evaluate('S.plan[S.i].k+" "+S.plan[S.i].n'));T.evaluate('tact({type:"finish"})');W(500);T.screenshot(path='/tmp/t3.png',full_page=True);B(T,'עשינו את זה היום');W();print('next',T.evaluate('planNext("נועם").t'));print(er)
finally:srv.kill();ps.kill()
