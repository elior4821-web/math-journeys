# תרגול בבית: קטע שלם באנגלית, עם תרגום למילים ושאלה פתוחה. שימוש: t32.py נושא כיתה
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
nd=sys.argv[1] if len(sys.argv)>1 else 'e7';gr=int(sys.argv[2]) if len(sys.argv)>2 else 7
srv=subprocess.Popen(['python3','-m','http.server','8284','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);time.sleep(1);er=[];bad=[]
def ck(n,ok,x=''): print('ok ' if ok else 'BAD',n,str(x)[:160]); (ok or bad.append(n))
try:
  with sync_playwright() as p:
    b=p.chromium.launch();T=b.new_context(viewport={'width':390,'height':800},device_scale_factor=2,reduced_motion='reduce').new_page();T.set_default_timeout(6000);T.on('pageerror',lambda e:er.append(str(e)[:300]));T.goto('http://127.0.0.1:8284/')
    T.fill('#kn','נועם');T.get_by_role('button',name='להוסיף').click();T.wait_for_timeout(100);T.evaluate('kidPut("נועם",{g:'+str(gr)+',htx:["'+{'e5':'e5c','e6':'e6a','e7':'e7a','e8':'e8d','e9':'e9d','e10':'e10c'}[nd]+'"]});openPage({k:"hw",name:"נועם"})');T.evaluate('hwD={L:[hwRow("'+nd+'",{...kidOf("נועם"),mth:{}})],tr:2,add:false,t:null};render()');T.wait_for_timeout(150);T.screenshot(path='/tmp/hw1.png',full_page=True)
    ck('unread text first',T.evaluate('hwD.L[0].si[0]')==1,T.evaluate('JSON.stringify(hwD.L)'));T.get_by_role('button',name='לשמור ולהכין הודעה').click();T.wait_for_timeout(150);u=T.evaluate('homeUrl("נועם")');WN=T.evaluate('N["'+nd+'"].sets[hwD&&hwD.L?hwD.L[0].si[0]:1].filter(q=>q.t==="aloud").length') if T.evaluate('!!(typeof hwD!=="undefined"&&hwD&&hwD.L)') else T.evaluate('N["'+nd+'"].sets[1].filter(q=>q.t==="aloud").length');ck('assigned texts kept',T.evaluate('kidOf("נועם").htx.length')==3,T.evaluate('JSON.stringify(kidOf("נועם").htx)'))
    K=b.new_context(viewport={'width':1100,'height':760},reduced_motion='reduce').new_page();K.set_default_timeout(6000);K.on('pageerror',lambda e:er.append('K '+str(e)[:300]));K.goto(u);K.wait_for_timeout(300);K.screenshot(path='/tmp/hw2.png');ck('home list',True,K.locator('.hwl').inner_text().replace('\n',' | '));K.get_by_role('button',name='מתחילים').click();n=0;seen=[]
    for z in range(60):
        K.wait_for_timeout(40);I=K.evaluate('(()=>{const st=S.plan[S.i],r=S.r[S.i]||{};return {k:st.k,n:st.n,t:st.q&&st.q.t,tx:st.q&&st.q.tx,q:st.q&&st.q.q,done:!!r.done,tries:r.tries||0,sim:!!st.sim}})()')
        if I['k']=='hend':break
        if I['k']=='teach':
            b0=K.locator('main button.primary').last;tx=b0.inner_text();z==0 or None;K.screenshot(path=f"/tmp/hw-t{I['n']}.png",full_page=True);b0.click();teach=globals().get('teach',0)+1;continue
        if n==1 and not globals().get('gw'):
            gw=1;K.locator('.gw').nth(1).click();K.wait_for_timeout(60);ck('word opens at home',K.locator('.gwt').count()==1);K.screenshot(path='/tmp/hw-gw.png',full_page=True)
        if I['done']:
            if not K.locator('#hnx').count(): whyq=globals().get('whyq',0)+1;K.screenshot(path='/tmp/hw-why.png',full_page=True);K.locator('.whyq .opt').first.click();K.wait_for_timeout(40)
            K.locator('#hnx').click();continue
        if not seen or seen[-1]!=I['q']: seen.append(I['q'])
        if I['sim']: bad.append('sim in reading')
        if I['t']=='write': K.fill('#ans','Yes, because we can talk to friends.');K.wait_for_timeout(50);K.screenshot(path=f"/tmp/hw-w{I['n']}.png",full_page=True);K.locator('#sub').click();continue
        n+=0 if I['tries'] else 1;w=n%3==2;K.evaluate('(w)=>{const st=S.plan[S.i],r=S.r[S.i]||{};send("sel",{v:w?st.ord.find(x=>x!==0&&!(r.bx||[]).includes(x)):0})}',w);K.wait_for_timeout(30);K.locator('#sub').click()
        if w and I['tries']: K.wait_for_timeout(60);K.screenshot(path='/tmp/hw-bad.png',full_page=True)
    ck('one why question for a text',globals().get('whyq',0)<=1,globals().get('whyq',0));ck('solved question and model text first',globals().get('teach',0)>=3,globals().get('teach',0));ck('whole text once',len(seen)==len(set(seen)),len(seen));K.wait_for_timeout(100);K.screenshot(path='/tmp/hw3.png');R=K.evaluate('JSON.stringify(hResult(S))');ck('written rows',sum(1 for x in json.loads(R)['L'] if x[4]==6)>=WN,[x[4] for x in json.loads(R)['L']]);print(K.locator('main').inner_text()[:300].replace('\n',' | '))
    T.evaluate('(R)=>{resTake(JSON.parse(R));openPage({k:"kid",name:"נועם"})}',R);T.wait_for_timeout(200);T.evaluate('document.querySelectorAll("details").forEach(d=>d.open=true)');T.wait_for_timeout(150);T.screenshot(path='/tmp/hw4.png',full_page=True);ck('teacher sees the writing',True,T.locator('.ansl').first.inner_text()[:300].replace('\n',' | '))
    print('ERRORS',er);print('BAD',bad)
finally: srv.kill()
