import subprocess,time,sys
from playwright.sync_api import sync_playwright
from PIL import Image
srv=subprocess.Popen(['python3','-m','http.server','8218','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h):
        g=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce').new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:300]));return g
    U='http://127.0.0.1:8218/';T=dev(390,800);K=dev(1200,760);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda:T.wait_for_timeout(300)
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.fill('#nm','נועם');B(T,'ו׳',True);B(T,'רק בדיקה');(K.wait_for_timeout(300),K.locator('.bpick button').count() and K.locator('.bpick button').first.click());W()
    T.screenshot(path='/tmp/y1.png',full_page=True);T.locator('.trow',has_text='שברים').locator('.tog').first.click();W();T.screenshot(path='/tmp/y2.png',full_page=True)
    T.locator('.thead .item',has_text='שברים').first.click();W()
    def ans(ok,j=None):
        K.evaluate('''(ok)=>{const q=S.plan[S.i].q;if(q.t==="mc"){send("sel",{v:ok?0:1});send("submit")}else send("submit",{text:ok?String(q.a):"997"})}''',ok);W()
        if j:T.evaluate('(v)=>tact({type:"judge",i:S.i,v})',j if j!='ok' else '');W()
    def log():print(T.evaluate('S.plan[S.i].k+" "+(S.plan[S.i].n||"")+" cur="+JSON.stringify(S.cur)+" todo="+S.todo'))
    bad={'frd2','frd','fre','mul'};k=0
    while T.evaluate('S.plan[S.i].k')=='it' and k<20:
        k+=1;n=T.evaluate('S.plan[S.i].n');ans(n not in bad,'ok')
        if n=='fre' and k<12 and T.evaluate('S.plan[S.i].k')=='it' and T.locator('.bases').count(): T.screenshot(path='/tmp/y3.png',full_page=True)
    log();T.screenshot(path='/tmp/y4.png',full_page=True);B(T,'לבדוק עכשיו');W();log();T.screenshot(path='/tmp/y5.png',full_page=True);ans(False,'un');log()
    for _ in range(3): ans(True,'ok')
    log();T.screenshot(path='/tmp/y6.png',full_page=True)
    # עוברים לנושא אחר: ההודעה על הנושא הקודם לא נשארת
    T.get_by_role('button',name='עוד',exact=True).click();T.locator('.sheet .thead .item',has_text='היקף ושטח').first.click();W();log();print('level box on other topic:',T.locator('.lvl').count());T.screenshot(path='/tmp/y7.png',full_page=True)
    ans(True,'good');W();B(T,'עוד',True);W();T.screenshot(path='/tmp/y8.png',full_page=True);print(er)
finally:srv.kill();ps.kill()
I=[Image.open(f'/tmp/y{k}.png').convert('RGB') for k in range(1,9)];h=min(1700,max(i.height for i in I));c=Image.new('RGB',(400*8,h),'#888')
for k,i in enumerate(I):c.paste(i.crop((0,0,390,min(h,i.height))),(k*400,0))
c.save('/tmp/yy.png')
