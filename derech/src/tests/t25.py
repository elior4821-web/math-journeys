# שיעור מסודר עם הבנת הנקרא וכתיבה: הסבר, ביחד, לבד, וחזרה לבחירה אחרי מספר השאלות שנקבע
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8284','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];bad=[]
def ck(n,ok,x=''): print('ok ' if ok else 'BAD',n,str(x)[:220]); (ok or bad.append(n))
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        g=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:400]));return g
    U='http://127.0.0.1:8284/';T=dev(390,800,device_scale_factor=2);K=dev(1100,800);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=200:T.wait_for_timeout(ms)
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.evaluate('tact({type:"setup",o:{name:"נועם",grade:6,len:50,meet:false,list:DEF[6],pl:[{k:"exp",m:15,n:"h6"},{k:"prac",m:15,n:"h6"},{k:"exp",m:10,n:"wopi"},{k:"prac",m:10,n:"wopi"},{k:"sum",m:5}]}})');K.wait_for_function('S&&S.screen==="run"');W(300)
    Q=lambda:K.evaluate('(()=>{const st=S.plan[S.i],r=S.r[S.i]||{};return {i:S.i,k:st.k,n:st.n,g:st.g||"",t:st.q&&st.q.t,tx:st.q&&st.q.tx,q:st.q&&st.q.q,done:!!r.done}})()')
    def sync():
        for _ in range(40):
            if T.evaluate('S.i')==K.evaluate('S.i'): break
            W(60)
        W(120)
    if Q()['k']=='build': K.evaluate('send("build",{v:"ball"})');W(200);sync()
    print('   ',Q());T.screenshot(path='/tmp/c0.png',full_page=True);ck('solved question offered',T.get_by_role('button',name='להתחיל בשאלה פתורה').count()==1)
    B(T,'להתחיל בשאלה פתורה');K.wait_for_function('S.plan[S.i].k==="teach"');sync();a=Q()
    for i in range(3): B(T,'לפתוח את השלב');W(80)
    B(T,'לעזוב את הנושא');W(250);sync()
    if Q()['k']=='end': T.evaluate('tact({type:"skip",i:S.i})');W(200);sync()
    print('   ',Q());B(T,'לענות ביחד על 3 שאלות');K.wait_for_function('S.plan[S.i].k==="it"');sync();n=0;qs=[a['q']]
    while Q()['k']=='it' and n<8:
        I=Q();qs.append(I['q']);n+=1
        if I['g']=='with':
            for j in range(3):
                K.evaluate('(()=>{const st=S.plan[S.i],r=S.r[S.i]||{},i=r.at||0,L=stepsOf(st);mine();blanks(L[i]).forEach((a,k)=>setCell(i,k,a.split("|")[0]));clearTimeout(draftT);send("draft",{b:local.b});render()})()');W(90);K.locator('#sub').click();W(90)
                if j<2: T.evaluate('tact({type:"open",i:S.i})');W(90)
            T.evaluate('tact({type:"judge",i:S.i,v:""})')
        elif I['t']=='aloud': T.evaluate('tact({type:"rate",i:S.i,v:2})')
        W(250);sync()
    ck('three together, then a choice',n==3 and Q()['k'] in ('choose','end'),(n,Q()));ck('all from one text, no repeat',len(set(qs))==4,qs)
    if Q()['k']=='end': T.evaluate('tact({type:"skip",i:S.i})');W(200);sync()
    B(T,'הלאה: תרגול');W(200);sync();T.screenshot(path='/tmp/c1.png',full_page=True);ck('practice offers questions',T.get_by_role('button',name='הוא לבד, 5 שאלות').count()==1,T.locator('main').inner_text()[:200].replace('\n',' | '));B(T,'הוא לבד, 5 שאלות');K.wait_for_function('S.plan[S.i].k==="it"');sync();n=0
    while Q()['k']=='it' and n<9:
        I=Q();qs.append(I['q']);n+=1
        if I['t']=='mc': K.evaluate('send("sel",{v:0})');W(80);K.locator('#sub').click();W(100);T.evaluate('tact({type:"judge",i:S.i,v:""})')
        else: T.evaluate('tact({type:"rate",i:S.i,v:2})')
        W(220);sync()
    ck('five alone',n==5,n);ck('still no repeat',len(set(qs))==len(qs),len(qs))
    if Q()['k']=='end': T.evaluate('tact({type:"skip",i:S.i})');W(200);sync()
    B(T,'הלאה: הסבר');W(200);sync();T.screenshot(path='/tmp/c2.png',full_page=True);B(T,'להראות כתיבה לדוגמה');K.wait_for_function('S.plan[S.i].k==="teach"');sync();ck('model opinion text',Q()['n']=='wopi');B(T,'לדלג לכתיבה');K.wait_for_function('S.plan[S.i].k==="it"');sync();ck('writes',Q()['t']=='write',Q())
    K.fill('#ans','לדעתי כדאי, כי זה עוזר.');W(200);K.locator('#sub').click();W(200);T.evaluate('tact({type:"rub",i:S.i,v:[2,2,2,2]})');W(250);sync();ck('one text, then a choice',Q()['k'] in ('choose','end'),Q())
    if Q()['k']=='end': T.evaluate('tact({type:"skip",i:S.i})');W(200);sync()
    B(T,'הלאה: תרגול');W(200);T.screenshot(path='/tmp/c3.png',full_page=True);B(T,'הוא כותב');K.wait_for_function('S.plan[S.i].k==="it"');sync();ck('another prompt',Q()['t']=='write',Q())
    txs0=K.evaluate('S.plan.filter(x=>x.q&&x.q.tx).map(x=>x.q.tx)')
    # a check of a whole text, and what is carried to the next lesson when stopped in the middle
    T.evaluate('openHow("heb","h6")');W(80);T.get_by_role('radio',name='לבדוק מה הוא יודע').click();W(80);B(T,'להתחיל',True);W(300);sync();I=Q();ck('whole text check, from a new text',I['k']=='it' and I['g']=='' and I['tx'] not in txs0 and I['t']=='mc',(I,txs0));K.evaluate('send("sel",{v:0})');W(80);K.locator('#sub').click();W(100);T.evaluate('tact({type:"judge",i:S.i,v:""})');W(250);sync();x=Q();T.evaluate('tact({type:"finish"})');T.wait_for_function('S.screen==="report"');W(200)
    c=K.evaluate('(()=>{const c=carry(S);return {set:c.set,sk:c.sk}})()');ck('carry knows what was asked',len((c.get('sk') or {}).get('h6',[]))>=1,c)
    print('ERR',er);print('BAD',bad)
finally: srv.kill();ps.kill()
