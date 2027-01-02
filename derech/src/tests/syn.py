# בדיקת תחביר ושמות כפולים
import subprocess,re
s=open('/home/claude/derech/index.html',encoding='utf8').read()
J=[x for x in re.findall(r'<script>(.*?)</script>',s,re.S)]
open('/tmp/all.js','w',encoding='utf8').write(J[-1]);r=subprocess.run(['node','--check','/tmp/all.js'],capture_output=True,text=True);print((r.stderr or 'syntax ok')[:600])
