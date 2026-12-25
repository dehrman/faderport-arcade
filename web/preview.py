"""Draws the link preview picture, site/preview-2.jpg (1200x630). Run it, then open http://127.0.0.1:48617/ in a browser; it saves and exits."""
import os,http.server,threading
d=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(d)
s=open(os.path.join(root,'FaderPort Arcade.html'),encoding='utf8').read();i=s.rindex('<script>');assert 'start()' in s[i:]
s=s[:i]+'''<script>(async()=>{
const cv=document.createElement('canvas');cv.width=1200;cv.height=630;const g=cv.getContext('2d');
const pic=svg=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=no;m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
const logo=async(id,x,y,w,h)=>{const tmp=document.createElement('div');tmp.innerHTML=logoSVG(id,id);let v=new XMLSerializer().serializeToString(tmp.firstChild);const b=/viewBox="([^"]+)"/.exec(v)[1].split(' ').map(Number),k=Math.min(w/b[2],h/b[3]),W=b[2]*k,H=b[3]*k,m=30;
  v=v.replace(/viewBox="[^"]+"/,`viewBox="${b[0]-m} ${b[1]-m} ${b[2]+2*m} ${b[3]+2*m}" width="${(b[2]+2*m)*k*2}" height="${(b[3]+2*m)*k*2}"`);g.drawImage(await pic(v),x+(w-W)/2-m*k,y+(h-H)/2-m*k,W+2*m*k,H+2*m*k)};
rect(g,0,0,1200,630,'#100928');const bg=/url\\("(data:image\\/svg[^"]+)"\\)/.exec(document.querySelector('style').textContent)[1],t=new Image();t.src=bg;await t.decode();g.globalAlpha=.45;for(let x=0;x<1200;x+=360)for(let y=0;y<630;y+=360)g.drawImage(t,x,y);g.globalAlpha=1;
rect(g,22,22,1156,586,'#160d33',34);for(let k=0;k<41;k++){const x=40+k*28,c=k%2?'#ffe9a8':'#ff9a3a';circ(g,x,22,8,c);circ(g,x,608,8,c)}for(let k=0;k<20;k++){const y=50+k*28,c=k%2?'#ffe9a8':'#ff9a3a';circ(g,22,y,8,c);circ(g,1178,y,8,c)}
await logo('site',230,46,740,256);
const m=new MiniDeck(),w='LETSPLAY';for(const i of R8){m.f[i]=.5+.45*sin(i*.85+.4);m.c[SEL+i]=hsv(i/8,1,1);m.T[i][1]=[w[i],i===3];m.B[i]=[127*m.f[i],2];m.l[MUTE+i]=i%4===0;m.l[SOLO+i]=i%4===2}
rect(g,330,320,540,276,'#07050f',22);rect(g,336,326,528,264,'#4a4f5c',18);g.save();g.beginPath();g.roundRect(346,336,508,244,10);g.clip();g.translate(346,336);g.scale(508/1600,244/860);m.paint(g);g.restore();
for(const[id,x,y]of[['pong',52,330],['mixdoom',52,464],['lander',892,330],['invade',892,464]]){const L=LG[id];rect(g,x,y,256,122,L.c,18);g.save();g.beginPath();g.roundRect(x+5,y+5,246,112,14);g.clip();const q=g.createLinearGradient(0,y,0,y+122);q.addColorStop(0,L.bg[0]);q.addColorStop(1,L.bg[1]);rect(g,x,y,256,122,q);await logo(id,x+20,y+14,216,94);g.restore()}
const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));await fetch('/save',{method:'POST',body:b});document.body.replaceChildren(cv);document.title='saved '+b.size})().catch(e=>{document.title='failed '+e;document.body.textContent=e.stack})</script></body></html>'''
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_GET(self):self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(s.encode())
    def do_POST(self):
        b=self.rfile.read(int(self.headers['Content-Length']));open(os.path.join(root,'site','preview-2.jpg'),'wb').write(b);self.send_response(204);self.end_headers();print(len(b)//1024,'KB saved');threading.Thread(target=v.shutdown).start()
v=http.server.ThreadingHTTPServer(('127.0.0.1',48617),H);threading.Timer(90,v.shutdown).start();v.serve_forever();os._exit(0)
