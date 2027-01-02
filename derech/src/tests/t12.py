# דוח אחרי שיעור עם הפסקה: שיאים עוברים לשיעור הבא
import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8241','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        x=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();x.set_default_timeout(9000);x.on('pageerror',lambda e:er.append(str(e)[:400]));return x
    U='http://127.0.0.1:8241/';T=dev(390,800);K=dev(1100,860);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=250:T.wait_for_timeout(ms)
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.evaluate('disk.set("zinuk-hi",{"נועם":{snake:[2,1]}})');T.fill('#nm','נועם');B(T,'ו׳',True);B(T,'רק בדיקה');(K.wait_for_timeout(300),K.locator('.bpick button').count() and K.locator('.bpick button').first.click());W()
    B(T,'הפסקה',True);W();B(T,'2 דקות');W();K.evaluate('arcPick("snake")');print('arc',K.evaluate('JSON.stringify([arc.i,arc.game,S.i,S.plan[S.i].k,arc.done])'));K.evaluate('arc.s.score=7;arcReport(true)');print('best',K.evaluate('JSON.stringify(S.r[S.i])'));W(400);print('T',T.locator('main').first.inner_text()[:220].replace('\n',' | '))
    K.evaluate('arcPick("xo")');W(300)
    for i in range(5):
        for D,me in ((K,'g'),(T,'h')):
            if K.evaluate('S.r[S.i].duo.w'):break
            if K.evaluate('S.r[S.i].duo.t')==me:D.locator('.xoc:not([disabled])').first.click();W(200)
    print(K.evaluate('JSON.stringify(S.r[S.i].duo)'));K.screenshot(path='/tmp/x1.png');T.screenshot(path='/tmp/x2.png',full_page=True)
    T.evaluate('tact({type:"finish"})');W(500);print('scr',T.evaluate('S.screen'),K.evaluate('S.screen'));print(T.evaluate('gameRows(S).join(" || ")'));print(T.evaluate('reportText(S,compute(S)).includes("משחקי ההפסקה")'),T.evaluate('JSON.stringify(disk.get("zinuk-hi"))'));print(er)
finally:srv.kill();ps.kill()
