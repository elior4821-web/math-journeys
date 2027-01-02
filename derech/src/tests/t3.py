import subprocess,time,sys,csv,glob
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8217','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[]
relay='--relay' in sys.argv; zoom='--phone' not in sys.argv
f=glob.glob('/tmp/claude-tool-results/*/mcp-Google_Drive-blob-1798724058066*.csv')[0];R=list(csv.reader(open(f,encoding='utf8')));q=lambda x:'"'+x.replace('"','""')+'"' if any(c in x for c in '\t\n"') else x
row='\t'.join(q(x) for x in R[1]).replace(R[1][1],'נועם לוי')
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h):
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce');g=c.new_page();g.set_default_timeout(15000)
        if relay:c.route('**/peerjs/**',lambda r:r.abort())
        g.on('pageerror',lambda e:er.append(str(e)[:300]));return g
    U='http://127.0.0.1:8217/';T=dev(900,860) if zoom else dev(390,800);K=dev(1200,760);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click()
    if zoom: T.goto(U);T.screenshot(path='/tmp/x0.png',full_page=True);B(T,'לפתוח שיעור בזום');K.goto(T.locator('.link0').inner_text())
    else: K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''))
    T.wait_for_selector('#nm');T.locator('summary',has_text='להדביק').click();T.fill('#par',row);B(T,'לקרוא את התשובות');T.wait_for_timeout(200);T.screenshot(path='/tmp/x1.png',full_page=True)
    print('grade',T.evaluate('form.grade'),T.evaluate('form.list'));B(T,'היכרות ואז בדיקה');K.wait_for_selector('.game');T.wait_for_timeout(300);K.screenshot(path='/tmp/x2.png');T.screenshot(path='/tmp/x3.png',full_page=True)
    def mis():
        T.wait_for_timeout(250)
        if T.locator('.mission button').count(): T.locator('.mission button').click();T.wait_for_timeout(150)
    # rank
    K.locator('.game',has_text='מדרגים').click()
    for i in range(3):
        for r in range(2):
            for g in (K,T):
                g.wait_for_function('()=>document.querySelectorAll(".meet .opt").length===4&&[...document.querySelectorAll("button")].some(b=>b.textContent==="זה הסדר")')
                for j in range(4): g.locator('.meet .opt').nth(j).click()
                B(g,'זה הסדר');g.wait_for_timeout(200)
        mis()
        if i==0:K.screenshot(path='/tmp/x4.png')
        T.get_by_role('button',name='לדירוג הבא' if i<2 else 'לסיום').click();T.wait_for_timeout(200)
    B(T,'לתפריט המשחקים')
    # truth
    K.locator('.game',has_text='שתי אמיתות').click()
    for g in (K,T):
        for j in range(3): g.fill('#tw%d'%j,'דבר %d'%j)
        g.locator('#twgo').click();g.wait_for_timeout(200)
    for g in (K,T): g.locator('.meet .opt:not([disabled])').first.click();g.wait_for_timeout(200);T.locator('main button.primary').first.click();T.wait_for_timeout(200)
    mis();B(T,'לתפריט המשחקים')
    # team
    K.locator('.game',has_text='הצוות שלנו').click();K.wait_for_selector('.shop')
    for j in range(3): (K if j%2 else T).locator('.item:not([disabled])[aria-pressed=false]').nth(j).click();T.wait_for_timeout(200)
    T.screenshot(path='/tmp/x5.png',full_page=True);B(K,'יוצאים לדרך');T.wait_for_timeout(200);B(T,'יוצאים לדרך');mis();print('team',K.locator('h1').first.inner_text());B(T,'לתפריט המשחקים')
    B(T,'סיימנו להכיר');(K.wait_for_timeout(300),K.locator('.bpick button').count() and K.locator('.bpick button').first.click());T.wait_for_timeout(300);print('kid waits:',K.locator('h1').inner_text(),K.locator('button').count(),'| teacher:',T.locator('h1').first.inner_text());T.screenshot(path='/tmp/x6.png',full_page=True)
    T.locator('.thead .item',has_text='גאומטריה').first.click();T.locator('.gop').first.click();B(T,'להתחיל',True);K.wait_for_selector('#ans');i0=T.evaluate('S.i');K.fill('#ans',T.locator('.keyl bdi').inner_text());K.locator('#sub').click();T.wait_for_timeout(300);K.screenshot(path='/tmp/x7.png');print('waits for teacher',T.evaluate('S.i')==i0,K.locator('.fb').inner_text().replace('\n',' '));B(T,'הסבר משכנע');T.wait_for_timeout(300)
    def goto(n):
        T.get_by_role('button',name='עוד',exact=True).click();T.wait_for_timeout(100);T.locator('.sheet .thead .item',has_text=n).first.click();T.wait_for_timeout(150);
        if T.locator('.gop').count():T.locator('.gop').first.click();B(T,'להתחיל',True)
        T.wait_for_timeout(400)
    goto('הבנת הנקרא');K.locator('.opt').first.click();K.wait_for_timeout(100);K.locator('#sub').click();T.wait_for_timeout(300);T.screenshot(path='/tmp/x8.png',full_page=True);print('nongated',T.evaluate('S.i'),K.locator('.fb').inner_text().replace('\n',' '));B(T,'לשאלה הבאה');T.wait_for_timeout(300)
    goto('קצב קריאה');T.screenshot(path='/tmp/x9.png',full_page=True);B(T,'הוא מתחיל לקרוא');T.wait_for_timeout(4300);B(T,'טעות',True);B(T,'הוא סיים');B(T,'לשמור ולהמשיך');T.wait_for_timeout(300)
    goto('גופים במרחב');K.wait_for_selector('.sol3');bx=K.locator('.sol3').bounding_box();h0=K.locator('.sol3').inner_html();K.mouse.move(bx['x']+100,bx['y']+100);K.mouse.down();K.mouse.move(bx['x']+180,bx['y']+60,steps=5);K.mouse.up();print('rotated',h0!=K.locator('.sol3').inner_html());K.screenshot(path='/tmp/x10.png')
    K.reload();K.wait_for_timeout(500);T.wait_for_timeout(8000);print('reload',K.evaluate('[link,S.i]'),T.evaluate('[link,S.i]'))
    B(T,'עוד',True);B(T,'לעצור כאן');B(T,'בטוח');T.wait_for_timeout(500);T.screenshot(path='/tmp/x11.png',full_page=True);T.evaluate('tact({type:"txt",k:"msg",v:"נערך"})');T.wait_for_timeout(300);print('edit kept',T.locator('#tx-msg').input_value(),'| parents on child device:',K.evaluate('localStorage.getItem("zinuk-parents")'),'| in state:',K.evaluate('JSON.stringify(S).includes("מקצועות קודש")'))
    print(er)
finally:srv.kill();ps.kill()
