"""Packs arcade/ into one self-contained file: FaderPort Arcade.html, and site/index.html ready to upload"""
import re,os,shutil
d=os.path.dirname(os.path.abspath(__file__));a=os.path.join(d,'arcade')
s=open(os.path.join(a,'index.html'),encoding='utf8').read()
s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+open(os.path.join(a,m[1]),encoding='utf8').read().replace('</script','<\\/script')+'</script>',s)
for out in('FaderPort Arcade.html','site/index.html'):
    p=os.path.join(d,'..',out);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8',newline='\n').write(s)
if os.path.exists(os.path.join(a,'reel.jpg')):shutil.copy(os.path.join(a,'reel.jpg'),os.path.join(d,'..','site','reel.jpg'))
print(len(s)//1024,'KB')
