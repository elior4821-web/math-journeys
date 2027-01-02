# שיעור בשלבים בשני מכשירים: דוגמה, ביחד, לבד, סיפור, טעות
import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8232','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[]
topic=sys.argv[1] if len(sys.argv)>1 else 'frac'; node=sys.argv[2] if len(sys.argv)>2 else 'frd2'; gr=sys.argv[3] if len(sys.argv)>3 else 'ו׳'
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h):
        g=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce').new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:400]));return g
    U='http://127.0.0.1:8232/';T=dev(390,800);K=dev(1100,800);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=250:T.wait_for_timeout(ms)
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.fill('#nm','נועם');B(T,gr,True);B(T,'רק בדיקה');(K.wait_for_timeout(300),K.locator('.bpick button').count() and K.locator('.bpick button').first.click());W()
    T.evaluate('([t,n])=>openHow(t,n)',[topic,node]);W();T.screenshot(path='/tmp/s0.png',full_page=True);B(T,'להתחיל',True);W()
    print('teach',K.evaluate('S.plan[S.i].k+" "+S.plan[S.i].n+" "+(S.plan[S.i].q.x||S.plan[S.i].q.q)'));T.screenshot(path='/tmp/s1.png',full_page=True)
    n=T.evaluate('stepsOf(S.plan[S.i]).length')
    for i in range(n):
        B(T,'לפתוח את השלב');W(150)
        if i==1:K.screenshot(path='/tmp/s2k.png',full_page=True);T.screenshot(path='/tmp/s2.png',full_page=True)
    K.screenshot(path='/tmp/s3k.png',full_page=True);B(T,'עכשיו פותרים ביחד');W();print('with',K.evaluate('S.plan[S.i].g+" "+(S.plan[S.i].q.x||S.plan[S.i].q.q)'))
    n=K.evaluate('stepsOf(S.plan[S.i]).length')
    def fill(i,bad=False):
        A=K.evaluate('(i)=>blanks(stepsOf(S.plan[S.i])[i])',i)
        for k,a in enumerate(A):
            if '|' in a: K.locator('.co',has_text=a.split('|')[0]).first.click() if len(a.split('|')[0])>1 else K.locator('.co').filter(has_text=a.split('|')[0]).first.click()
            else: K.fill(f'#bx-{i}-{k}','77' if bad else a)
        W(250)
    for i in range(n):
        if i==1:
            fill(i,True);T.screenshot(path='/tmp/s4.png',full_page=True);print('mirror text',T.locator('.kidb .bv.ty').all_inner_texts());B(K,'בדיקה',True) if K.locator('#sub').count() else None;W();K.screenshot(path='/tmp/s4k.png',full_page=True);B(T,'לתת לו רמז');W();K.screenshot(path='/tmp/s5k.png',full_page=True)
        fill(i)
        if K.locator('#sub').count():K.locator('#sub').click();W()
        if i<n-1: B(T,'לפתוח את השלב הבא');W()
    T.screenshot(path='/tmp/s6.png',full_page=True);print('done',K.evaluate('JSON.stringify(S.r[S.i])')[:300]);B(T,'עכשיו הוא לבד');W()
    print('own',K.evaluate('S.plan[S.i].g+" "+(S.plan[S.i].q.x||S.plan[S.i].q.q)'))
    n=K.evaluate('stepsOf(S.plan[S.i]).length')
    for i in range(n): fill(i,i==min(1,n-1))
    T.screenshot(path='/tmp/s7.png',full_page=True);K.screenshot(path='/tmp/s7k.png',full_page=True);K.locator('#sub').click();W();T.screenshot(path='/tmp/s8.png',full_page=True);K.screenshot(path='/tmp/s8k.png',full_page=True)
    if T.get_by_role('button',name='שיתקן').count():
        B(T,'שיתקן');W();fill(min(1,n-1));K.locator('#sub').click();W()
    print('fixed',K.evaluate('JSON.stringify([verdict(S.plan[S.i],S.r[S.i]),S.r[S.i].o1])')[:200]);T.screenshot(path='/tmp/s9.png',full_page=True)
    T.locator('.judge button').first.click();W()
    for ty in ('word','err'):
        T.evaluate('(ty)=>tact({type:"how",how:{ty}})',ty);W();print(ty,K.evaluate('JSON.stringify([S.plan[S.i].g||"",!!S.plan[S.i].er,S.plan[S.i].q.q,S.plan[S.i].q.x,S.plan[S.i].q.o])')[:420]);K.screenshot(path=f'/tmp/s-{ty}k.png',full_page=True);T.screenshot(path=f'/tmp/s-{ty}.png',full_page=True)
    K.locator('.opt').first.click();K.locator('#sub').click();W();T.locator('.judge button').first.click();W();print('after err',K.evaluate('JSON.stringify([S.plan[S.i].g,S.plan[S.i].q.x])'))
    print(er)
finally:srv.kill();ps.kill()
