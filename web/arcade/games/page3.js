'use strict';{
const bg=(g,a,b)=>{const q=g.createLinearGradient(0,0,0,860);q.addColorStop(0,a);q.addColorStop(1,b);rect(g,0,0,1600,860,q)};
// ---------- Asteroids ----------
game({id:'rocks',title:'Asteroids',short:'ROCKS',par:400,tagline:'Spin with the knob, thrust with a fader, and blast the rocks.',
  how:[['Fly','Turn either knob to rotate. Push fader 1 up to thrust, and pull it down to coast.'],['Fire','Push the big knob in.'],['Hyperspace','Press Loop to jump somewhere random. It is a gamble.']],
  ai:(g,a,n)=>{const p=g.p,r=[...g.A].sort((u,v)=>hyp(u.x-p.x,u.y-p.y)-u.r-hyp(v.x-p.x,v.y-p.y)+v.r)[0];if(!r)return;const D=hyp(r.x-p.x,r.y-p.y)/800,d=wrapA(atan2(r.y+r.vy*D-p.y,r.x+r.vx*D-p.x)-p.a);if(abs(d)>.05)a.knob(1,clamp(d*7,-3,3)||sgn(d));if(abs(d)<.2&&n%5===0)a.play()}},class extends Cab{
  init(){this.p={x:800,y:430,vx:0,vy:0,a:-1.57,inv:2};this.S=[];this.A=[];this.put(0,0);this.wave()}
  rock(x,y,r){const v=this.R(40,90)*(1+.1*this.level)*(70/r)**.5,a=this.R(0,TAU);this.A.push({x,y,r,vx:v*cos(a),vy:v*sin(a),s:Array.from({length:11},()=>this.R(.78,1.12)),a:0,w:this.R(-1,1)})}
  wave(){for(let i=0;i<2+this.level;i++){let x,y;do{x=this.R(0,1600);y=this.R(0,860)}while(hyp(x-this.p.x,y-this.p.y)<330);this.rock(x,y,70)}}
  onKnob(k,d){this.p.a+=d*.11}
  onPlay(){if(this.S.length<6){const p=this.p;this.S.push({x:p.x+26*cos(p.a),y:p.y+26*sin(p.a),vx:cos(p.a)*800+p.vx,vy:sin(p.a)*800+p.vy,l:1.1});this.sfx('fire',0,1,p.x)}}
  onBtn(n){if(n===LOOP)Object.assign(this.p,{x:this.R(100,1500),y:this.R(100,760),vx:0,vy:0,inv:.6}),this.sfx('warp')}
  tick(dt){const p=this.p,W=o=>{o.x=(o.x+1600)%1600;o.y=(o.y+860)%860};this.th=max(0,this.F[0]-.05);p.vx+=cos(p.a)*this.th*330*dt;p.vy+=sin(p.a)*this.th*330*dt;const f=.75**dt;p.vx*=f;p.vy*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;W(p);p.inv-=dt;
    for(const s of this.S){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;W(s)}for(const r of this.A){r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=r.w*dt;W(r)}
    for(const s of this.S){const r=this.A.find(r=>hyp(r.x-s.x,r.y-s.y)<r.r);if(r&&s.l>0){s.l=0;this.A.splice(this.A.indexOf(r),1);this.score+=r.r>60?20:r.r>30?50:100;this.boom(r.x,r.y,'#cfd6e8',20);this.sfx('rock',r.r>60?2:r.r>30?1:0,1,r.x);this.flash(clamp(int(r.x/200),0,7),[127,90,30],.15);if(r.r>25)for(let k=0;k<2;k++)this.rock(r.x,r.y,r.r*.55)}}this.S=this.S.filter(s=>s.l>0);
    if(p.inv<=0&&this.A.some(r=>hyp(r.x-p.x,r.y-p.y)<r.r+13)){this.boom(p.x,p.y,'#fff',50,400);if(this.lose('Smashed'))return;Object.assign(p,{x:800,y:430,vx:0,vy:0,inv:2.5});this.put(0,0)}
    if(!this.A.length){this.level++;this.score+=150;this.good();this.wave()}}
  show(o){const p=this.p;for(const r of this.A){const i=clamp(int(r.x/200),0,7);o.sel[i]=[min(127,o.sel[i][0]+int(r.r)),min(70,o.sel[i][1]+int(r.r/2)),10]}const c=clamp(int(p.x/200),0,7);o.sel[c]=[0,120,127];o.big[c]=['>','v','<','^'][Math.round(((p.a%TAU+TAU)%TAU)/(TAU/4))%4];o.top[0]='thrust';o.bar[0]=this.F[0];o.top[3]='rocks';o.top[4]=this.A.length;o.play=true}
  art(g){rect(g,0,0,1600,860,'#0a0c12');for(let i=0;i<80;i++)rect(g,(i*443)%1600,(i*197)%860,2,2,'#7a86a8');for(const r of this.A)path(g,r.s.map((k,i)=>[r.x+r.r*k*cos(i/11*TAU+r.a),r.y+r.r*k*sin(i/11*TAU+r.a)]),'#cfd6e8',4,true);for(const s of this.S)circ(g,s.x,s.y,4,'#ffe27a');const p=this.p;if(p.inv>0&&int(this.t*10)%2)return;if(this.th>.05)path(g,spin([[-14,-8],[-22-30*this.th,0],[-14,8]],p.a,p.x,p.y),'#ff9a3a',4);path(g,spin([[24,0],[-17,-15],[-10,0],[-17,15]],p.a,p.x,p.y),'#5fe8ff',4,true)}
});
// ---------- Night Driver ----------
game({id:'night',title:'Night Driver',short:'DRIVER',par:600,secs:120,tagline:'Steer with the knob and floor it with a fader while the road ripples through the desk.',
  how:[['Drive','Fader 1 is the gas. The big knob is the wheel.'],['Feel the road','Faders 2 to 8 show the bends ahead: high means a right turn, low means left.'],['Beat the clock','Reach checkpoints for more time. Stay off the grass and out of the traffic.']],
  ai:(g,a,n)=>{if(g.F[0]<.7)a.fader(0,.78);const c=g.C.find(c=>c.z-g.z>0&&c.z-g.z<130),t=c?(c.x>0?-.5:.5):0;const w=clamp((t-g.px)*1.6+g.curve(g.z+12)*.95*g.v,-1,1);if(abs(w-g.st)>.06)a.knob(1,clamp((w-g.st)*9,-3,3)||sgn(w-g.st))}},class extends Cab{
  init(){Object.assign(this,{z:0,px:0,st:0,v:0,time:42,cp:1000,C:[],ph:[this.R(0,6),this.R(0,6),this.R(0,6)]});this.lives=1;this.nolives=true;this.put(0,0)}
  curve(z){const k=clamp(z/400);return k*(.55*sin(z*.0041+this.ph[0])+.35*sin(z*.0113+this.ph[1])+.2*sin(z*.023+this.ph[2]))}
  onKnob(k,d){this.st=clamp(this.st+d*.07,-1,1)}
  tick(dt){this.time-=dt;const off=abs(this.px)>1,top=(off?.35:1)*this.F[0];this.v+=clamp(top-this.v,-.9*dt,.45*dt);this.z+=this.v*95*dt;this.score+=this.v*9.5*dt;this.px+=(this.st*1.5-this.curve(this.z)*1.35*this.v)*this.v*dt;this.px=clamp(this.px,-1.7,1.7);this.st*=.45**dt;
    
    if(this.C.length<3+min(4,this.level))this.C.push({z:this.z+this.R(260,620),x:this.pick([-.55,0,.55]),s:this.R(28,46),h:this.I(360)});for(const c of this.C){c.z+=c.s*dt;if(c.z<this.z&&!c.gone){c.gone=1;this.sfx('pass',0,.4+.6*this.v,800+(c.x-this.px)*700)}}
    const h=this.C.find(c=>abs(c.z-this.z-4)<5&&abs(c.x-this.px)<.36);if(h){this.v*=.15;this.C.splice(this.C.indexOf(h),1);this.time-=3;this.shake=.5;this.bad();this.flashAll([127,0,0]);this.say('Crash! 3 s lost',800,430)}this.C=this.C.filter(c=>c.z>this.z-15&&c.z<this.z+900);
    if(this.z>this.cp){this.cp+=1000+80*this.level;this.time+=max(9,16-this.level*.8);this.level++;this.score+=100;this.good();this.flashAll([0,127,60]);this.say('Checkpoint!',800,330)}
    for(let i=1;i<8;i++)this.M[i]=clamp(.5+.45*this.curve(this.z+i*28));if(this.time<=0)this.end('Out of time')}
  show(o){for(let i=1;i<8;i++){const c=this.curve(this.z+i*28);o.sel[i]=abs(c)<.15?[40,40,40]:c>0?[0,int(120*min(1,c*1.4)),20]:[int(120*min(1,-c*1.4)),0,60];o.big[i]=c>.3?'>>':c>.12?'>':c<-.3?'<<':c<-.12?'<':'|'}o.sel[0]=[60,60,60];o.top[0]='gas';o.big[0]=int(this.v*220);o.bar[0]=this.F[0];o.low[3]='TIME';o.low[4]=Math.ceil(this.time);if(abs(this.px)>1)for(const i of R8)o.mute[i]=int(this.t*8)%2===0}
  art(g){rect(g,0,0,1600,860,'#05060d');bg(g,'#05060d','#1a1f4a');rect(g,0,400,1600,460,'#0b1410');for(let i=0;i<50;i++)rect(g,((i*337-this.curve(this.z)*200)%1600+1600)%1600,(i*83)%360,2,2,'#cfd8ff');
    let x=0,dx=0;const N=70,row=[];for(let k=0;k<N;k++){const d=3+k*4,s=9/d;row.push([800+x*s*340-this.px*s*560,400+s*140,s,this.z+d]);dx+=this.curve(this.z+d)*.0105;x+=dx*4}
    for(let k=N-2;k>=0;k--){const[a,b,s,z]=row[k],[c,dd,q]=row[k+1],d=dd-1.5,w=s*560,u=q*560,o=int(z/12)%2;path(g,[[a-w*1.12,b],[a+w*1.12,b],[c+u*1.12,d],[c-u*1.12,d]],o?'#c23a3a':'#e8e8e8',0,true);path(g,[[a-w,b],[a+w,b],[c+u,d],[c-u,d]],o?'#24262e':'#2a2d36',0,true);if(o)path(g,[[a-w*.02,b],[a+w*.02,b],[c+u*.02,d],[c-u*.02,d]],'#ffe9a0',0,true)}
    const P=z=>{const k=clamp((z-this.z-3)/4,0,N-1.01),i=int(k),f=k-i,a=row[i],b=row[i+1];return a.map((v,j)=>v+(b[j]-v)*f)};for(let z=Math.ceil(this.z/40)*40+240;z>this.z+4;z-=40){const[a,b,s]=P(z);for(const o of[-1,1]){rect(g,a+o*s*690-3*s,b-60*s,6*s+1,60*s,'#888');circ(g,a+o*s*690,b-62*s,9*s,o<0?'#ff5a4a':'#ffe08a')}}
    const cz=this.cp-this.z;if(cz<275){const[a,b,s]=P(this.cp);rect(g,a-s*620,b-s*330,s*1240,s*70,'#5fe0a0');rect(g,a-s*620,b-s*330,s*16,s*330,'#5fe0a0');rect(g,a+s*604,b-s*330,s*16,s*330,'#5fe0a0')}
    for(const c of[...this.C].sort((p,q)=>q.z-p.z)){if(c.z-this.z<4||c.z-this.z>275)continue;const[a,b,s]=P(c.z),X=a+c.x*s*560;rect(g,X-s*105,b-s*90,s*210,s*70,`hsl(${c.h} 60% 45%)`,s*14);rect(g,X-s*78,b-s*135,s*156,s*52,`hsl(${c.h} 50% 30%)`,s*12);rect(g,X-s*98,b-s*70,s*40,s*20,'#ff3a2a');rect(g,X+s*58,b-s*70,s*40,s*20,'#ff3a2a');rect(g,X-s*95,b-s*24,s*42,s*24,'#111');rect(g,X+s*53,b-s*24,s*42,s*24,'#111')}
    const t=this.st*16;rect(g,690+t,742,220,74,'#ffb840',18);rect(g,725+t*1.6,694,150,56,'#c9821a',14);rect(g,738+t*1.6,702,124,38,'#1a2440',8);rect(g,700+t,764,46,20,'#ff3a2a',4);rect(g,854+t,764,46,20,'#ff3a2a',4);rect(g,700,806,48,34,'#0a0a0a',6);rect(g,852,806,48,34,'#0a0a0a',6);txt(g,int(this.v*220)+' km/h',1564,820,40,'#fff','right')}
});
// ---------- Snake ----------
const DX=[1,0,-1,0],DY=[0,1,0,-1];
game({id:'snake',title:'Snake',short:'SNAKE',par:250,secs:150,tagline:'Turn the knob to turn the snake. One fader rises to point at the food.',
  how:[['Turn','A click or two of the big knob right or left turns the snake that way.'],['Eat','The lit button and raised fader show the column and height of the food.'],['Survive','Do not bite the wall or yourself.']],
  ai:(g,a,n)=>{if(g.id===g.seen)return;g.seen=g.id;const[h]=g.B,room=(x,y)=>{const s=new Set([x+','+y]),q=[[x,y]];while(q.length&&s.size<g.B.length+8){const[u,v]=q.pop();for(let k=0;k<4;k++){const X=u+DX[k],Y=v+DY[k],K=X+','+Y;if(!s.has(K)&&g.free(X,Y)){s.add(K);q.push([X,Y])}}}return s.size};let b=null;for(const t of[0,-1,1]){const d=(g.dir+t+4)%4,x=h[0]+DX[d],y=h[1]+DY[d];if(!g.free(x,y))continue;const v=abs(x-g.f[0])+abs(y-g.f[1])+(room(x,y)<g.B.length?500:0);if(!b||v<b[0])b=[v,t]}if(b&&b[1])a.knob(1,2*b[1])}},class extends Cab{
  init(){this.B=[[10,10],[9,10],[8,10],[7,10]];this.dir=0;this.Q=[];this.acc=0;this.c=0;this.gr=0;this.lives=1;this.nolives=true;this.id=0;this.food()}
  free(x,y){return x>=0&&x<32&&y>=0&&y<16&&!this.B.some((b,i)=>i<this.B.length-1&&b[0]===x&&b[1]===y)}
  food(){do this.f=[this.I(32),this.I(16)];while(!this.free(...this.f))}
  onKnob(k,d){this.acc+=d;this.la=this.t;if(abs(this.acc)>=2){if(this.Q.length<2)this.Q.push(sgn(this.acc));this.acc=0;this.sfx('turn')}}
  tick(dt){if(this.acc&&this.t-this.la>.5)this.acc=0;this.c+=dt;if(this.c<max(.07,.17-.004*this.B.length*.6))return;this.c=0;this.id++;if(this.Q.length)this.dir=(this.dir+this.Q.shift()+4)%4;const h=[this.B[0][0]+DX[this.dir],this.B[0][1]+DY[this.dir]];if(!this.free(...h))return this.lose('Ouch');this.B.unshift(h);if(h[0]===this.f[0]&&h[1]===this.f[1]){this.gr+=2;this.score+=20+this.B.length;this.level=1+int(this.B.length/10);this.sfx('munch',int(this.B.length/3)%8,1,h[0]*50);this.boom(h[0]*50+25,h[1]*50+55,'#ff7a6a');this.flash(int(h[0]/4),[127,127,127]);this.food()}if(this.gr)this.gr--;else this.B.pop();
    for(const i of R8)this.M[i]=i===int(this.f[0]/4)?1-this.f[1]/15*.9:0}
  show(o){for(const[x]of this.B){const i=int(x/4);o.sel[i]=[0,min(127,o.sel[i][1]+18),10]}const f=int(this.f[0]/4),h=int(this.B[0][0]/4);o.sel[f]=int(this.t*5)%2?[127,20,0]:[70,10,0];o.big[f]='(@)';o.solo[h]=true;o.big[h]=['>','v','<','^'][this.dir];o.top[3]='length';o.top[4]=this.B.length}
  art(g){rect(g,0,0,1600,860,'#1f3d1a');for(let y=0;y<16;y++)for(let x=0;x<32;x++)rect(g,x*50,y*50+30,50,50,(x+y)%2?'#a8d64a':'#9fcc43');circ(g,this.f[0]*50+25,this.f[1]*50+57,19,'#e8362a');rect(g,this.f[0]*50+23,this.f[1]*50+32,5,12,'#5a3418');const p=this.B.map(([x,y])=>[x*50+25,y*50+55]);path(g,p,'#2a5ad0',40);path(g,p,'#4a7af0',26);const[a,b]=p[0],d=this.dir;for(const s of[-1,1]){const ex=a+DX[d]*8+DY[d]*s*10,ey=b+DY[d]*8+DX[d]*s*10;circ(g,ex,ey,8,'#fff');circ(g,ex+DX[d]*3,ey+DY[d]*3,4,'#111')}}
});
}
