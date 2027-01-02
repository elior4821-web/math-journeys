# שיעור בשני מכשירים: הבנת הנקרא בשלבים (שאלה פתורה, ביחד, לבד), סימון בקטע, וכתיבה עם תכנון, טיוטה ושיפור
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8283','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];bad=[]
def ck(n,ok,x=''): print('ok ' if ok else 'BAD',n,str(x)[:200]); (ok or bad.append(n))
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        g=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:400]));return g
    U='http://127.0.0.1:8283/';T=dev(390,800,device_scale_factor=2);K=dev(1100,800);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=200:T.wait_for_timeout(ms)
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.evaluate('tact({type:"setup",o:{name:"נועם",grade:5,len:50,meet:false,list:DEF[5]}})');K.wait_for_function('S&&S.screen==="run"');K.evaluate('S.build="ball";S.plan=[{k:"choose"}];S.i=0;commit()');T.wait_for_function('S.plan[0].k==="choose"')
    Q=lambda g=None:(g or K).evaluate('(()=>{const st=S.plan[S.i],r=S.r[S.i]||{};return {i:S.i,k:st.k,n:st.n,g:st.g||"",t:st.q&&st.q.t,tx:st.q&&st.q.tx,q:st.q&&st.q.q,done:!!r.done,at:r.at||0}})()')
    def sync():
        for _ in range(40):
            if T.evaluate('S.i')==K.evaluate('S.i'): break
            W(60)
        W(120)
    # reading: choose a text by name
    T.evaluate('openHow("heb","h5")');W(100);T.evaluate('document.querySelectorAll(".sheet details").forEach(d=>d.open=true)');T.screenshot(path='/tmp/a0.png',full_page=True);B(T,'תקועים במעלית');W(80);B(T,'להתחיל',True);K.wait_for_function('S.plan[S.i].k==="teach"');sync();ck('chosen text',Q()['tx']=='d5',Q());first=Q()['q']
    L=K.evaluate('stepsOf(S.plan[S.i]).length');ck('same steps',T.evaluate('JSON.stringify(stepsOf(S.plan[S.i]))')==K.evaluate('JSON.stringify(stepsOf(S.plan[S.i]))'))
    for i in range(L): B(T,'לפתוח את השלב');W(100)
    W();ck('sentence marked for the child',K.locator('mark.evm').count()==1,K.locator('mark.evm').all_inner_texts());T.screenshot(path='/tmp/a1.png',full_page=True);K.screenshot(path='/tmp/a1k.png',full_page=True)
    B(T,'עכשיו עונים ביחד');K.wait_for_function('S.plan[S.i].g==="with"');sync();ck('next question of the same text',Q()['tx']=='d5' and Q()['q']!=first,Q());ck('same steps with',T.evaluate('JSON.stringify(stepsOf(S.plan[S.i]))')==K.evaluate('JSON.stringify(stepsOf(S.plan[S.i]))'))
    # step 1 wrong then right, step 2 with a hint
    K.locator('.co').nth(0).click();W(60);FILL='(()=>{const st=S.plan[S.i],r=S.r[S.i]||{},i=r.at||0,L=stepsOf(st);mine();blanks(L[i]).forEach((a,k)=>setCell(i,k,a.split("|")[0]));clearTimeout(draftT);send("draft",{b:local.b});render()})()'
    K.evaluate(FILL);W(100);K.locator('#sub').click();W(150);B(T,'לפתוח את השלב הבא');W(150);B(T,'לתת לו רמז');W(200);ck('hint marks the paragraph only',K.locator('p.pm').count()==1 and K.locator('mark.evm').count()==0);K.screenshot(path='/tmp/a2k.png',full_page=True);T.screenshot(path='/tmp/a2.png',full_page=True)
    K.evaluate(FILL);W(100);K.locator('#sub').click();W(150);ck('sentence marked after the step',K.locator('mark.evm').count()==1);B(T,'לפתוח את השלב הבא');W(150);K.evaluate(FILL);W(100);K.locator('#sub').click();W(200);ck('question finished',Q()['done'],Q());T.screenshot(path='/tmp/a3.png',full_page=True)
    B(T,'עכשיו הוא לבד, עם משבצת לכל שלב');K.wait_for_function('S.plan[S.i].g==="own"');sync();T.screenshot(path='/tmp/a4.png',full_page=True);K.screenshot(path='/tmp/a4k.png',full_page=True)
    K.evaluate('(()=>{const st=S.plan[S.i],L=stepsOf(st);mine();L.forEach((p,i)=>blanks(p).forEach((a,k)=>setCell(i,k,a.split("|")[i===1?1:0])));clearTimeout(draftT);send("draft",{b:local.b});render()})()');W(120);K.locator('#sub').click();W(250);ck('teacher sees where he fell',T.locator('.p.res, p.res').first.inner_text().startswith('נפל בשלב 2'),T.locator('p.res').first.inner_text());T.screenshot(path='/tmp/a5.png',full_page=True);B(T,'לא מבין. לשאלה הבאה');sync();I=Q();ck('goes on in the same text',I['tx']=='d5',I)
    # only an answer, with a mark from the teacher
    T.evaluate('tact({type:"how",how:{g:"ask",c:null}})');W(200);sync();I=Q();print('   ',I);T.screenshot(path='/tmp/a6.png',full_page=True)
    if T.get_by_role('button',name='את הפסקה',exact=True).count(): B(T,'את הפסקה',True);W(200);ck('teacher marks a paragraph',K.locator('p.pm').count()==1);B(T,'את המשפט שעוזר',True);W(200);ck('teacher marks the sentence',K.locator('mark.evm').count()==1);ck('counts as help',K.evaluate('!!S.r[S.i].help'))
    n=0;txs=[]
    while n<14:
        I=Q();n+=1
        if I['k']!='it': break
        txs.append((I['tx'],I['q'][:28]))
        if I['t']=='mc':
            K.evaluate('send("sel",{v:0})');W(80);K.locator('#sub').click();W(120);T.evaluate('tact({type:"judge",i:S.i,v:""})')
        else: T.evaluate('tact({type:"rate",i:S.i,v:2})')
        W(200);sync()
    ck('no question twice',len(txs)==len(set(txs)),txs)
    # writing
    T.evaluate('openHow("wr","wstr")');W(100);T.screenshot(path='/tmp/b0.png',full_page=True);B(T,'להתחיל',True);K.wait_for_function('S.plan[S.i].k==="teach"');sync();L=K.evaluate('stepsOf(S.plan[S.i]).length')
    for i in range(L): B(T,'לפתוח את השלב');W(90)
    W();T.screenshot(path='/tmp/b1.png',full_page=True);K.screenshot(path='/tmp/b1k.png',full_page=True);ck('full model text',K.locator('.wfull').count()==1)
    B(T,'עכשיו הוא כותב');K.wait_for_function('S.plan[S.i].k==="it"&&S.plan[S.i].q.t==="write"');sync();K.screenshot(path='/tmp/b2k.png',full_page=True)
    K.fill('#pl-0','דני בספרייה');K.fill('#pl-1','מצא פתק');W(300);ck('teacher sees the plan',T.locator('.plv dd').count()==2,T.locator('.plv').inner_text().replace('\n',' | '))
    K.fill('#ans','יום אחד דני מצא פתק.');K.locator('#ans').press('End');B(K,'פתאום',True);W(60);B(K,'אחר כך',True);ck('words go in',K.input_value('#ans')=='יום אחד דני מצא פתק. פתאום אחר כך ',repr(K.input_value('#ans')));K.locator('#ans').press('End');K.keyboard.type('הוא רץ לכיתה.');K.check('#ck-0');W(300);ck('live text',T.locator('.kidb p.live').inner_text().endswith('הוא רץ לכיתה.'),T.locator('.kidb').inner_text()[-90:].replace('\n',' | '));T.screenshot(path='/tmp/b3.png',full_page=True);K.screenshot(path='/tmp/b3k.png',full_page=True)
    K.locator('#sub').click();W(250);ck('sent',Q()['done']);T.screenshot(path='/tmp/b4.png',full_page=True);B(T,'להוסיף פרטים',True);W(300);ck('back to the child with a request',K.locator('.fb.alm').inner_text().find('להוסיף פרטים')>=0 and K.input_value('#ans').startswith('יום אחד'),K.locator('.fb.alm').inner_text().replace('\n',' '));ck('plan kept',K.input_value('#pl-0')=='דני בספרייה');K.screenshot(path='/tmp/b5k.png',full_page=True)
    K.locator('#ans').press('End');K.keyboard.type(' הלב שלו דפק חזק.');W(300);T.screenshot(path='/tmp/b5.png',full_page=True);K.locator('#sub').click();W(250)
    for i in range(4): T.locator('.judge .flags').nth(-4+i).locator('button').nth(2).click();W(60)
    B(T,'לשמור ולהמשיך');W(300);sync();print('   ',Q())
    T.evaluate('openHow("wr","wsum")');W(80);T.get_by_role('radio',name='הוא כותב').click();W(60);B(T,'להתחיל',True);K.wait_for_function('S.plan[S.i].q&&S.plan[S.i].q.tx&&S.plan[S.i].q.t==="write"');sync();K.screenshot(path='/tmp/b6k.png',full_page=True);T.screenshot(path='/tmp/b6.png',full_page=True)
    T.evaluate('tact({type:"finish"})');T.wait_for_function('S.screen==="report"');W(200);T.screenshot(path='/tmp/b7.png',full_page=True);ck('report shows the writing',T.locator('.wrb blockquote').count()>=1,T.locator('.wrb').first.inner_text()[:160].replace('\n',' | '))
    print('ERR',er);print('BAD',bad)
finally: srv.kill();ps.kill()
