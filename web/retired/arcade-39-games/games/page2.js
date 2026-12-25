'use strict';{
const bg=(g,a,b)=>{const q=g.createLinearGradient(0,0,0,860);q.addColorStop(0,a);q.addColorStop(1,b);rect(g,0,0,1600,860,q)};
// closest point on a segment
const near=(px,py,[ax,ay,bx,by])=>{const dx=bx-ax,dy=by-ay,t=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy));return[ax+dx*t,ay+dy*t]};
// ---------- Pinball ----------
const WL=[[490,190,490,640],[490,640,640,762],[1060,640,910,762],[1060,215,1060,860],[1112,200,1112,860],[1112,200,1085,110],[1085,110,1010,50],[1010,50,900,25],[900,25,680,25],[680,25,560,60],[560,60,490,190],[570,520,570,600],[570,600,640,655],[980,520,980,600],[980,600,910,655]];
const BM=[[680,300],[870,300],[775,420],[775,200]];
game({id:'pinball',title:'Pinball',short:'PINBALL',display:'page',par:900,secs:150,tagline:'Buttons are flippers, a fader is the plunger, and bumpers kick the faders.',
  how:[['Launch','Pull fader 8 down and let go, or just press Play.'],['Flip','Any of Select 1 to 4 is the left flipper and 5 to 8 the right. Hold to keep it up.'],['Score','Hit bumpers, and light all eight lamps at the top for a bonus.']],
  ai:(g,a,n)=>{const b=g.b;if(b.lane&&n%40===0)a.play();for(const s of[0,1]){const on=!b.lane&&b.vy>-200&&b.y>690&&b.y<800&&(s?b.x>790&&b.x<930:b.x>620&&b.x<760);const i=s?6:1;if(on&&!g.dn[s])a.down(i);else if(!on&&g.dn[s])a.up(i)}}},class extends Cab{
  init(){this.fa=[.45,.45];this.dn=[false,false];this.tg=Array(8).fill(false);this.bk=[0,0,0,0];this.mult=1;this.ball();this.put(7,.9)}
  ball(){this.b={x:1086,y:800,vx:0,vy:0,lane:true};this.low=1;this.put(7,.9)}
  onSel(i){this.dn[i>3?1:0]=true;this.tone(90,.03,2,60)} offSel(i){this.dn[i>3?1:0]=false}
  shoot(p){if(!this.b.lane)return;this.b.vy=-(950+450*p);this.b.lane=false;this.tone(40,.3,2,110);this.put(7,.9);this.low=1}
  onPlay(){this.shoot(this.R(.5,1))}
  onFader(i,v){if(i===7){this.low=min(this.low,v);if(v>this.low+.25&&this.low<.7)this.shoot(1-this.low)}}
  onTouch(i,d){if(i===7&&!d&&this.F[7]<.7)this.shoot(1-this.F[7])}
  flip(s){const px=s?910:640,a=this.fa[s],l=108;return[px,762,px+(s?-1:1)*l*cos(a),762+l*sin(a)]}
  tick(dt){const N=10,h=dt/N,b=this.b;for(let i=0;i<4;i++){this.bk[i]-=dt;for(const k of[i*2,i*2+1])if(k<7)this.M[k]=this.bk[i]>0?.55:0}
    for(let z=0;z<N;z++){const om=[0,0];for(const s of[0,1]){const t=this.dn[s]?-.5:.45,o=this.fa[s];this.fa[s]+=clamp(t-o,-16*h,12*h);om[s]=(this.fa[s]-o)/h}
      if(b.lane)break;b.vy+=760*h;b.x+=b.vx*h;b.y+=b.vy*h;const v=hyp(b.vx,b.vy);if(v>1500){b.vx*=1500/v;b.vy*=1500/v}
      const bounce=(q,e,sv)=>{const dx=b.x-q[0],dy=b.y-q[1],d=hyp(dx,dy);if(d<14&&d>.001){const nx=dx/d,ny=dy/d;b.x=q[0]+nx*14;b.y=q[1]+ny*14;const rv=(b.vx-sv[0])*nx+(b.vy-sv[1])*ny;if(rv<0){b.vx-=(1+e)*rv*nx;b.vy-=(1+e)*rv*ny}return true}};
      for(const w of WL)bounce(near(b.x,b.y,w),.45,[0,0]);
      for(const s of[0,1]){const f=this.flip(s),q=near(b.x,b.y,f),w=om[s]*(s?-1:1);bounce(q,.35,[-w*(q[1]-f[1]),w*(q[0]-f[0])])}
      BM.forEach(([x,y],i)=>{const dx=b.x-x,dy=b.y-y,d=hyp(dx,dy);if(d<54&&d>.01){b.x=x+dx/d*54;b.y=y+dy/d*54;const k=max(520,-(b.vx*dx+b.vy*dy)/d);const rv=(b.vx*dx+b.vy*dy)/d;b.vx+=(k-rv)*dx/d;b.vy+=(k-rv)*dy/d;this.bk[i]=.16;this.score+=25*this.mult;this.tone([72,76,79,84][i],.12);this.boom(x+dx/d*40,y+dy/d*40,'#ffd24a',8)}});
      if(b.x<1055&&b.y>100&&b.y<150){const i=clamp(int((b.x-500)/68),0,7);if(!this.tg[i]){this.tg[i]=true;this.score+=50*this.mult;this.tone(88,.1);if(this.tg.every(Boolean)){this.score+=1000*this.mult;this.mult++;this.tg.fill(false);this.good();this.say('Bonus x'+this.mult,775,140)}}}
      if(b.x>1062&&b.y>800&&b.vy>0){b.x=1086;b.y=800;b.vx=b.vy=0;b.lane=true;return}
      if(b.y>880){if(this.lose('Tilt'))return;this.ball();return}}
    if(!b.lane&&hyp(b.vx,b.vy)<12){this.st=(this.st||0)+dt;if(this.st>1.5){b.vx=this.R(-200,200);b.vy=-300;this.st=0}}else this.st=0}
  show(o){for(const i of R8){o.sel[i]=this.dn[i>3?1:0]?[127,127,127]:i<4?[0,30,110]:[110,20,0];o.solo[i]=this.tg[i];o.mute[i]=this.bk[int(i/2)]>0}o.big[1]=o.big[2]='<<';o.big[5]=o.big[6]='>>';o.top[1]='left';o.top[6]='right';if(this.b.lane){o.top[7]='plunger';o.big[7]='pull';o.play=int(this.t*3)%2===0}o.mix=min(5,this.mult)}
  art(g){bg(g,'#2a0f3f','#0f1a45');rect(g,478,10,646,850,'#101634',30);for(const i of R8)circ(g,534+i*68,125,20,this.tg[i]?'#ffe05a':'#2c3566');for(const w of WL)path(g,[[w[0],w[1]],[w[2],w[3]]],'#8fa2ff',9);
    BM.forEach(([x,y],i)=>{const k=this.bk[i]>0;circ(g,x,y,k?47:40,k?'#fff':'#ff5a8a');circ(g,x,y,24,'#ffd24a');});for(const s of[0,1]){const f=this.flip(s);path(g,[[f[0],f[1]],[f[2],f[3]]],s?'#ff7a4a':'#4ab0ff',20)}
    rect(g,1072,820+40*(1-this.F[7]),30,60,'#c9ced8',4);circ(g,this.b.x,this.b.y,14,'#fff');txt(g,'x'+this.mult,240,400,150,'#5a4a9a');txt(g,'multiplier',240,500,36,'#8a7ac8')}
});
// ---------- Lemmings ----------
game({id:'herd',title:'Herd Home',short:'HERD',display:'page',par:400,secs:150,tagline:'Shape the ground to walk a crowd home without losing them.',
  how:[['Safe zone','Keep each platform inside its clear band. Lava is below it and spikes are above.'],['Slopes','They climb gentle hills. At a steep one they turn round.'],['Sinking','The ground slowly sinks and the bands drift, so keep tending it. Get most of them home.']],
  ai:(g,a,n)=>{if(n%3)return;let i=-1,e=.04;for(const k of R8){const[l,h]=g.band(k),d=abs(g.F[k]-(l+h)/2);if(d>e){e=d;i=k}}if(i>=0){const[l,h]=g.band(i);a.fader(i,(l+h)/2)}}},class extends Cab{
  init(){this.nolives=true;this.lives=1;this.lay()}
  lay(){let c=this.R(.35,.65);this.bs=R8.map(i=>{if(i)c=clamp(c+this.R(-.17,.17),.25,.75);return{c,w:max(.13,.24-.012*this.level),a:i&&i<7?this.R(0,.03+.012*min(6,this.level)):0,p:this.R(0,6)}});this.W=[];this.out=14;this.n=4;this.home=this.lost=0;for(const i of R8)this.put(i,.4)}
  band(i){const b=this.bs[i],c=b.c+b.a*sin(this.t*.7+b.p);return[c-b.w,c+b.w]}
  onFader(i){this.M[i]=null}
  y(x){const p=x/200-.5,i=clamp(int(p),0,6),f=clamp(p-i),w=f*f*(3-2*f);return this.F[i]+(this.F[i+1]-this.F[i])*w}
  tick(dt){for(const i of R8)if(!this.held(i))this.F[i]=max(0,this.F[i]-.011*dt*(1+.15*this.level));
    if((this.n-=dt)<=0&&this.out){this.out--;this.W.push({x:10,d:1,v:this.R(80,96)+4*this.level,h:this.I(360)});this.n=.75}
    for(const w of[...this.W]){const sl=(this.y(w.x+18*w.d)-this.y(w.x))/18*560;if(sl>.95)w.d*=-1;w.x+=w.d*w.v*dt*(sl<-.6?1.4:1);if(w.x<8)w.d=1;const i=clamp(int(w.x/200),0,7),[l,h]=this.band(i),y=this.y(w.x);
      if(w.x>1590){this.W.splice(this.W.indexOf(w),1);this.home++;this.score+=30;this.tone(72+this.home,.12)}else if(w.x%200>45&&w.x%200<155&&(y<l||y>h)){this.W.splice(this.W.indexOf(w),1);this.lost++;this.boom(w.x,this.Y(y)-20,y<l?'#ff8a3a':'#d8dcf0');this.tone(45,.2,3,80);this.flash(i,[127,0,0])}}
    if(!this.out&&!this.W.length){if(this.home<8)return this.end('Only '+this.home+' of 14 made it');this.score+=100*this.level+(this.home===14?200:0);this.level++;this.good();this.flashAll([0,127,60]);this.lay();this.say('Level '+this.level,800,300)}}
  Y(h){return 760-h*600}
  show(o){for(const i of R8){const[l,h]=this.band(i),f=this.F[i],ok=f>l+.03&&f<h-.03,n=this.W.filter(w=>int(w.x/200)===i).length;o.sel[i]=ok?[0,70,30]:int(this.t*8)%2?[127,10,0]:[40,0,0];o.mute[i]=!ok;o.big[i]=n?n+' o/':'';o.bar[i]=f;o.top[i]=f<l+.03?'raise':f>h-.03?'lower':''}o.low[3]='home';o.low[4]=this.home+'/14'}
  art(g){bg(g,'#123a3f','#2f7a68');for(const i of R8){const[l,h]=this.band(i);rect(g,i*200+45,this.Y(l),110,900,'#ff6a2a');rect(g,i*200+45,this.Y(l),110,10,'#ffd05a');rect(g,i*200+45,0,110,this.Y(h)-26,'#5f6a80');for(let k=0;k<5;k++)path(g,[[i*200+45+k*22,this.Y(h)-26],[i*200+67+k*22,this.Y(h)-26],[i*200+56+k*22,this.Y(h)]],'#c4ccdc',0,true)}
    const p=[];for(let x=0;x<=1600;x+=10)p.push([x,this.Y(this.y(x))]);g.globalAlpha=.9;path(g,[[0,900],...p,[1600,900]],'#3a2a20',0,true);g.globalAlpha=1;path(g,p,'#9be05a',9);
    rect(g,1545,this.Y(this.F[7])-92,46,90,'#ffcf5c',8);rect(g,1553,this.Y(this.F[7])-80,30,78,'#5a3418',4);for(const w of this.W){const y=this.Y(this.y(w.x)),s=sin(this.t*14+w.h)*7;path(g,[[w.x-s,y-2],[w.x,y-14],[w.x+s,y-2]],'#f0f4ff',4);rect(g,w.x-7,y-34,14,20,`hsl(${w.h} 75% 65%)`,4);circ(g,w.x,y-41,8,'#ffe0c0')}
    txt(g,`Home ${this.home}   Lost ${this.lost}   To come ${this.out}`,1564,50,36,'#fff','right')}
});
// ---------- Etch A Sketch ----------
const SH=[['square',[[0,0],[1,0],[1,1],[0,1],[0,0]]],['stairs',[[0,1],[0,.75],[.25,.75],[.25,.5],[.5,.5],[.5,.25],[.75,.25],[.75,0],[1,0]]],['house',[[0,1],[0,.45],[.5,0],[1,.45],[1,1],[0,1]]],['zigzag',[[0,.5],[.17,0],[.33,1],[.5,0],[.67,1],[.83,0],[1,.5]]],['heart',[[.5,1],[0,.4],[.05,.12],[.25,0],[.5,.22],[.75,0],[.95,.12],[1,.4],[.5,1]]],['spiral',[...Array(28).keys()].map(i=>[.5+.5*(1-i/30)*cos(i*.62),.5+.5*(1-i/30)*sin(i*.62)])],['star',[...Array(11).keys()].map(i=>[.5+(i%2?.2:.5)*sin(i*TAU/10),.5-(i%2?.2:.5)*cos(i*TAU/10)])]];
game({id:'sketch',title:'Etch',short:'ETCH',display:'page',par:500,secs:150,tagline:'One knob draws across, the other draws up and down. Trace the shape, then shake it clear.',
  how:[['Draw','The small knob moves the pen left and right. The big knob moves it up and down.'],['Trace','Pass over every dot before time runs out.'],['Shake','When the shape is done, the faders pop up. Sweep them all down to wipe the screen.']],
  ai:(g,a,n)=>{if(g.wipe){const i=g.wipe.findIndex(Boolean);if(i>=0&&n%4===0)a.fader(i,.05);return}const q=g.dots.filter(d=>!d.on).sort((p,q)=>hyp(p.x-g.x_,p.y-g.y_)-hyp(q.x-g.x_,q.y-g.y_))[0];if(!q)return;const dx=q.x-g.x_,dy=q.y-g.y_;if(abs(dx)>8)a.knob(0,clamp(dx/8,-3,3));if(abs(dy)>8)a.knob(1,clamp(-dy/8,-3,3))}},class extends Cab{
  init(){this.lives=1;this.nolives=true;this.time=50;this.n=0;this.next()}
  next(){const[nm,p]=SH[this.n%SH.length];this.nm=nm;const q=p.map(([x,y])=>[450+x*700,150+y*540]);this.dots=[];for(let i=0;i<q.length-1;i++){const[a,b]=[q[i],q[i+1]],L=hyp(b[0]-a[0],b[1]-a[1]),k=max(1,Math.round(L/60));for(let j=0;j<k;j++)this.dots.push({x:a[0]+(b[0]-a[0])*j/k,y:a[1]+(b[1]-a[1])*j/k,on:false})}this.shape=q;this.x_=q[0][0];this.y_=q[0][1];this.ink=[[this.x_,this.y_]];this.wipe=null}
  onKnob(k,d){if(this.wipe)return;if(k)this.y_=clamp(this.y_-d*8,60,800);else this.x_=clamp(this.x_+d*8,290,1310);this.ink.push([this.x_,this.y_]);this.touchDots()}
  touchDots(){let c=0;for(const q of this.dots)if(!q.on&&hyp(q.x-this.x_,q.y-this.y_)<24){q.on=true;c++;this.score+=10}if(c)this.tone(60+this.dots.filter(q=>q.on).length,.07);if(this.dots.every(q=>q.on)&&!this.wipe){this.good();this.score+=100;this.wipe=Array(8).fill(true);this.M.fill(.9);this.up=this.t}}
  onFader(i,v){if(this.wipe&&this.wipe[i]&&v<.3&&this.t-this.up>.25){this.wipe[i]=false;this.M[i]=0;this.hit(i);this.flash(i,[127,127,127]);if(!this.wipe.some(Boolean)){this.n++;this.level=this.n+1;this.time=min(75,this.time+max(8,24-this.n));this.good();this.next()}}}
  tick(dt){this.time-=dt;if(this.time<=0)return this.end('Out of time');if(!this.wipe)this.touchDots()}
  show(o){const p=this.dots.filter(q=>q.on).length/this.dots.length;for(const i of R8){o.sel[i]=this.wipe?(this.wipe[i]?[127,60,0]:[0,0,0]):p*8>i?[0,100,60]:[10,10,14];o.bar[i]=p*8-i}if(this.wipe)o.spell('SHAKE IT');else{o.top[0]='small';o.big[0]='<->';o.top[7]='big';o.big[7]='^ v';o.top[3]='trace a';o.top[4]=this.nm}o.low[3]='TIME';o.low[4]=Math.ceil(this.time);o.nav=0}
  art(g){rect(g,0,0,1600,860,'#c9342c');rect(g,250,30,1100,800,'#c8ccc4',26);path(g,this.shape,'rgba(60,70,70,.22)',14);for(const q of this.dots)circ(g,q.x,q.y,q.on?6:10,q.on?'rgba(60,70,70,.35)':'#c9342c');const w=this.wipe?this.wipe.filter(Boolean).length/8:1;g.globalAlpha=w;path(g,this.ink,'#33393b',6);g.globalAlpha=1;circ(g,this.x_,this.y_,9,'#111');circ(g,125,740,70,'#f4f2ea');circ(g,1475,740,70,'#f4f2ea');if(this.wipe)txt(g,'Shake it! Sweep every fader down',800,430,58,'#7a1a14')}
});
// ---------- Labyrinth ----------
game({id:'maze',title:'Marble Labyrinth',short:'MAZE',display:'page',par:400,secs:150,tagline:'Tilt the board with both knobs and slide the gates open with your faders.',
  how:[['Tilt','The small knob tilts left and right, the big knob tilts up and down. The board always leans a little to the right.'],['Gates','Faders 1 to 7 slide the gap in each wall up and down.'],['Holes','Roll the marble to the far side without dropping it.']],
  ai:(g,a,n)=>{const c=clamp(int(g.bx/200),0,7),sy=g.safe[c],gy=c<7?(g.safe[c]+g.safe[c+1])/2:sy;if(n%4===0&&c<7&&abs(g.gate(c)-g.by)>14)a.fader(c,1-(g.by-90)/680);const ty=g.safe[c]*.4+g.safe[min(7,c+1)]*.6;const want=clamp((ty-g.by)*.008-g.vy*.009,-.8,.8),wx=abs(ty-g.by)>60?-.4-g.vx*.006:.12-g.vx*.003;a.knob(1,clamp((g.ty-want)*14,-3,3));if(n%2)a.knob(0,clamp((wx-g.tx)*14,-3,3))}},class extends Cab{
  init(){this.lay();for(const i of R8)this.put(i,.5)}
  lay(){this.safe=[430];this.H=[];for(let c=1;c<8;c++)this.safe.push(clamp(this.safe[c-1]+this.R(-190,190),150,710));for(let c=1;c<8;c++)for(let k=0;k<1+min(3,int((this.level+1)/2));k++){const y=this.R(110,750);if(abs(y-this.safe[c])>115&&abs(y-this.safe[c-1])>95&&!this.H.some(h=>int(h[0]/200)===c&&abs(h[1]-y)<90))this.H.push([c*200+this.R(80,130),y])}this.reset()}
  reset(){this.bx=60;this.by=this.safe[0];this.vx=this.vy=0;this.tx=this.ty=0;this.wait=.8}
  gate(i){return 90+(1-this.F[i])*680}
  onKnob(k,d){if(k)this.ty=clamp(this.ty-d*.07,-1,1);else this.tx=clamp(this.tx+d*.07,-1,1)}
  onFader(i){this.M[i]=null}
  tick(dt){const f=.55**dt;this.tx*=f;this.ty*=f;if((this.wait-=dt)>0)return;for(let z=0;z<3;z++){const h=dt/3;this.vx+=((this.tx+.09)*620-this.vx*.7)*h;this.vy+=(this.ty*620-this.vy*.7)*h;this.bx+=this.vx*h;this.by+=this.vy*h;if(this.by<56){this.by=56;this.vy=abs(this.vy)*.4}if(this.by>804){this.by=804;this.vy=-abs(this.vy)*.4}if(this.bx<22){this.bx=22;this.vx=abs(this.vx)*.4}
      for(let i=0;i<7;i++){const w=(i+1)*200,d=this.bx-w;if(abs(d)<28&&abs(this.by-this.gate(i))>58){const s=d<0?-1:1;this.bx=w+s*28;if(this.vx*s<0)this.vx*=-.35}}
      if(this.H.some(([x,y])=>hyp(x-this.bx,y-this.by)<27)){this.tone(35,.4,1,110);if(!this.lose('Down the hole'))this.reset();return}
      if(this.bx>1570){this.score+=200+50*this.level;this.level++;this.good();this.flashAll([0,127,60]);this.lay();return}}
    const c=int(this.bx/200);if(c>(this.far||0))this.score+=20;this.far=c}
  show(o){const c=clamp(int(this.bx/200),0,7);for(const i of R8){o.sel[i]=i===c?[127,127,127]:i<7?[50,28,8]:[0,110,40];o.bar[i]=i<7?this.F[i]:null}if(c<7){const d=this.gate(c)-this.by;o.top[c]='gate';o.big[c]=abs(d)<50?'OK':d>0?'up':'down';o.inv[c]=abs(d)>=50}o.top[2]='tilt';o.top[7]='goal'}
  art(g){rect(g,0,0,1600,860,'#6d431f');rect(g,22,32,1556,796,'#dba45c',14);for(let i=0;i<9;i++)rect(g,22,60+i*88,1556,3,'#d0964c');for(const[x,y]of this.H){circ(g,x,y,31,'#a5712f');circ(g,x,y,27,'#1c0f06')}rect(g,1560,36,18,788,'#5fd07a');for(let i=0;i<7;i++){const y=this.gate(i),x=(i+1)*200-9;rect(g,x,32,18,max(0,y-78-32),'#5a3010',5);rect(g,x,y+78,18,max(0,828-y-78),'#5a3010',5)}
    circ(g,this.bx+5+this.tx*8,this.by+7+this.ty*8,20,'rgba(0,0,0,.3)');circ(g,this.bx,this.by,20,'#b9c3d2');circ(g,this.bx-6,this.by-7,6,'#fff');circ(g,1500,130,52,'rgba(40,20,5,.55)');circ(g,1500+this.tx*38,130+this.ty*38,13,'#ffe08a')}
});
// ---------- Tempest ----------
game({id:'tube',title:'Tempest',short:'TEMPEST',display:'page',par:600,tagline:'Whip round the rim of the tube and shoot what climbs out.',
  how:[['Aim','The big knob spins you round the eight lanes. Each lane is a fader.'],['Fire','Press Play. Enemies push their faders up as they climb, and shoving that fader down knocks them back once.'],['Superzap','Wind the small knob to charge up, then press Loop to clear the tube.']],
  ai:(g,a,n)=>{if(n%3===0){const e=[...g.E].sort((p,q)=>q.z-p.z)[0];if(e){if(e.i!==g.p){const d=((e.i-g.p+12)%8)-4;a.knob(1,2*sgn(d||1))}else if(n%6===0)a.play()}if(n%9===0)a.knob(0,2);if(g.ch>=1&&g.E.filter(e=>e.z>.6).length>2)a.btn(LOOP)}}},class extends Cab{
  init(){this.p=0;this.E=[];this.S=[];this.n=1.2;this.ch=0;this.acc=0;this.kills=0;this.kn=Array(8).fill(0)}
  onKnob(k,d){if(k){this.acc+=d;while(abs(this.acc)>=2){this.p=(this.p+sgn(this.acc)+8)%8;this.acc-=2*sgn(this.acc);this.tone(80,.02,0,40)}}else this.ch=min(1,this.ch+abs(d)*.006)}
  onPlay(){if(this.S.filter(s=>s.i===this.p).length<3){this.S.push({i:this.p,z:1});this.tone(84,.08,3,60)}}
  onBtn(n){if(n===LOOP&&this.ch>=1){this.ch=0;for(const e of this.E){this.score+=40;const q=this.pt(e.i+.5,e.z);this.boom(q[0],q[1],'#fff')}this.kills+=this.E.length;this.E=[];this.flashAll([127,127,127],.6);this.tone(28,1,2,127)}}
  onFader(i,v,b){if(v<b-.03&&this.kn[i]<=0){const L=this.E.filter(e=>e.i===i&&e.z>.2);if(L.length&&v<.25){for(const e of L)e.z=max(.05,e.z-.45);this.kn[i]=5;this.M[i]=0;this.hit(3);this.flash(i,[0,127,127])}}}
  pt(l,z){const r=60+330*z**1.6,a=-Math.PI/2+l*TAU/8;return[800+r*1.55*cos(a),435+r*sin(a)]}
  tick(dt){for(const i of R8)this.kn[i]-=dt;if((this.n-=dt)<=0){this.E.push({i:this.I(8),z:0,v:this.R(.09,.15)*(1+.13*this.level),h:this.I(3),f:this.R(1,3)});this.n=this.R(.5,1.7)/(1+.14*this.level)}
    for(const s of this.S)s.z-=2.6*dt;for(const s of[...this.S]){const e=this.E.find(e=>e.i===s.i&&abs(e.z-s.z)<.08);if(e){this.E.splice(this.E.indexOf(e),1);this.S.splice(this.S.indexOf(s),1);const q=this.pt(e.i+.5,e.z);this.boom(q[0],q[1],'#ff6bd0');this.score+=25+int(25*(1-e.z));this.tone(55,.12,2,90);if(++this.kills>=10+4*this.level){this.kills=0;this.level++;this.score+=200;this.good();this.say('Level '+this.level,800,430)}}else if(s.z<0)this.S.splice(this.S.indexOf(s),1)}
    for(const e of this.E){e.z+=e.v*dt;if(e.h&&this.level>1&&(e.f-=dt)<=0&&e.z<.8){e.i=(e.i+(e.h>1?1:7))%8;e.f=this.R(1,2.5)}}
    if(this.E.some(e=>e.z>=1)){this.E=this.E.filter(e=>e.z<.55);if(this.lose('Dragged under'))return}
    for(const i of R8)this.M[i]=this.E.filter(e=>e.i===i).reduce((m,e)=>max(m,e.z),0)}
  show(o){for(const i of R8){const z=this.E.filter(e=>e.i===i).reduce((m,e)=>max(m,e.z),0);o.sel[i]=i===this.p?[127,127,0]:z?mix([20,0,40],[127,0,60],z):[0,8,30];o.big[i]=i===this.p?'\\_/':z?'><':'';o.bar[i]=z;o.mute[i]=z>.75&&int(this.t*10)%2===0}o.solo[this.p]=true;o.loop=this.ch>=1&&int(this.t*6)%2===0;o.hull=int(this.ch*6);o.top[0]='zap';o.top[1]=int(this.ch*100)+'%'}
  art(g){rect(g,0,0,1600,860,'#04040c');for(const i of R8)path(g,[this.pt(i,0),this.pt(i,1)],i===this.p||i===(this.p+1)%8?'#ffe25a':'#3f5cff',i===this.p||i===(this.p+1)%8?5:2);for(const z of[0,.35,.7,1])path(g,R8.map(i=>this.pt(i,z)),z===1?'#5f8aff':'#22308a',z===1?5:2,true);
    for(const e of this.E){const m=this.pt(e.i+.5,e.z),s=6+30*e.z,w=sin(this.t*9+e.h)*.4;path(g,spin([[-1,-.6],[1,.6],[1,-.6],[-1,.6]],(e.i+.5)*TAU/8+w,m[0],m[1],s),['#ff5fc8','#ff7a4a','#7dff8a'][e.h],3+3*e.z,true)}for(const s of this.S){const m=this.pt(s.i+.5,s.z);circ(g,m[0],m[1],3+7*s.z,'#fff')}
    const a=this.pt(this.p+.08,1),b=this.pt(this.p+.92,1),c=this.pt(this.p+.5,1.12),d=this.pt(this.p+.5,.9);path(g,[a,c,b,d],'#ffe25a',6,true);txt(g,'Superzap '+int(this.ch*100)+'%',1564,820,34,this.ch>=1?'#ffe25a':'#6f7ab8','right')}
});
// ---------- Tank duel ----------
const BW=[[330,170,60,220],[330,520,60,190],[1210,150,60,190],[1210,470,60,220],[640,390,320,70]];
const inW=(x,y,r)=>x<r||x>1600-r||y<r||y>860-r||BW.some(([a,b,w,h])=>x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r);
game({id:'tanks',title:'Tank Duel',short:'TANKS',display:'page',par:200,secs:120,tagline:'One knob for each tread. Turn both to drive, or opposite ways to spin.',
  how:[['Drive','The small knob drives your left tread, the big knob your right. Turn both the same way to go straight.'],['Spin','Turn them opposite ways to spin on the spot.'],['Fire','Press Play. Shells stop at walls.']],
  ai:(g,a,n)=>{const e=g.E[0];if(!e)return;const p=g.p,d=wrapA(atan2(e.y-p.y,e.x-p.x)-p.a);if(n%2===0){if(abs(d)>.06){const s=clamp(d*4,-2,2);a.knob(0,s||1);a.knob(1,-s||-1)}else if(hyp(e.x-p.x,e.y-p.y)>300||!g.clear(p,e)){a.knob(0,2);a.knob(1,2)}}if(abs(d)<.12&&n%8===0)a.play()}},class extends Cab{
  init(){this.p={x:140,y:430,a:0,l:0,r:0,cd:0};this.S=[];this.E=[];this.kills=0;this.foe()}
  foe(){let x,y;do{x=this.R(900,1500);y=this.R(80,780);if(this.p.x>800)x=1600-x}while(inW(x,y,45));this.E.push({x,y,a:Math.PI,cd:2.5,tw:0,ta:0})}
  onKnob(k,d){const q=k?'r':'l';this.p[q]=clamp(this.p[q]+d*26,-230,230)}
  onPlay(){const p=this.p;if(p.cd<=0){p.cd=.45;this.shot(p,1)}}
  shot(p,me){this.S.push({x:p.x+46*cos(p.a),y:p.y+46*sin(p.a),vx:cos(p.a)*620,vy:sin(p.a)*620,me});this.tone(me?42:36,.2,2,90)}
  clear(p,q){for(let k=1;k<20;k++)if(inW(p.x+(q.x-p.x)*k/20,p.y+(q.y-p.y)*k/20,4))return false;return true}
  go(t,v,dt){const x=t.x+cos(t.a)*v*dt,y=t.y+sin(t.a)*v*dt;let ok=true;if(!inW(x,t.y,30))t.x=x;else ok=false;if(!inW(t.x,y,30))t.y=y;else ok=false;return ok}
  tick(dt){const p=this.p,f=.32**dt;p.cd-=dt;p.a=wrapA(p.a+(p.l-p.r)/115*dt);this.go(p,(p.l+p.r)/2,dt);p.l*=f;p.r*=f;
    for(const e of this.E){e.cd-=dt;const see=this.clear(e,p);if((e.tw-=dt)<=0){e.tw=this.R(.6,1.8);e.ta=see?atan2(p.y-e.y,p.x-e.x)+this.R(-.25,.25)*(3/(2+this.level)):this.R(-3,3)}const d=wrapA(e.ta-e.a);e.a=wrapA(e.a+clamp(d,-1.5*dt,1.5*dt));if(abs(d)<.5&&!this.go(e,70+7*this.level,dt))e.tw=min(e.tw,.15);if(see&&e.cd<=0&&abs(wrapA(atan2(p.y-e.y,p.x-e.x)-e.a))<.2){this.shot(e,0);e.cd=max(.9,2.3-.12*this.level)}}
    for(const s of[...this.S]){s.x+=s.vx*dt;s.y+=s.vy*dt;let dead=inW(s.x,s.y,3);if(dead)this.boom(s.x,s.y,'#d8c8a0',6);if(s.me){const e=this.E.find(e=>hyp(e.x-s.x,e.y-s.y)<36);if(e){dead=true;this.E.splice(this.E.indexOf(e),1);this.boom(e.x,e.y,'#ff9a3a',45,380);this.score+=100;this.good();this.kills++;this.level=1+int(this.kills/2);this.nf=1}}else if(hyp(p.x-s.x,p.y-s.y)<34){this.S=[];this.boom(p.x,p.y,'#8fd0ff',45,380);if(this.lose('Destroyed'))return;Object.assign(p,{x:140,y:430,a:0,l:0,r:0});if(this.E.some(e=>hyp(e.x-140,e.y-430)<300)){this.E=[];this.foe()}return}if(dead)this.S.splice(this.S.indexOf(s),1)}
    if(this.E.length<min(3,1+int(this.level/3))&&(this.nf=(this.nf??1)-dt)<=0){this.foe();this.nf=2}}
  show(o){const p=this.p,a=v=>v>12?'^^':v<-12?'vv':'--';o.top[0]='L tread';o.top[7]='R tread';o.big[0]=a(p.l);o.big[7]=a(p.r);o.bar[0]=.5+p.l/460;o.bar[7]=.5+p.r/460;for(const e of this.E){const d=wrapA(atan2(e.y-p.y,e.x-p.x)-p.a),i=clamp(Math.round(3.5+d*2.6),0,7);o.sel[i]=[127,20,0];o.big[i]=o.big[i]||'<X>'}o.top[3]='enemy';o.top[4]='bearing';o.play=p.cd<=0}
  art(g){rect(g,0,0,1600,860,'#5c6b3a');for(let i=0;i<60;i++)rect(g,(i*283)%1600,(i*149)%860,26,8,'#66763f',4);for(const[x,y,w,h]of BW){rect(g,x+8,y+10,w,h,'#414c28',6);rect(g,x,y,w,h,'#c9b98a',6)}const T=(t,c,k)=>{const q=(p)=>spin(p,t.a,t.x,t.y);path(g,q([[-34,-30],[34,-30],[34,-16],[-34,-16]]),'#22261a',0,true);path(g,q([[-34,16],[34,16],[34,30],[-34,30]]),'#22261a',0,true);path(g,q([[-28,-18],[28,-18],[28,18],[-28,18]]),c,0,true);path(g,q([[0,0],[48,0]]),k,11);circ(g,t.x,t.y,14,k)};T(this.p,'#4aa3e8','#1f5f96');for(const e of this.E)T(e,'#e8573f','#8f2a1c');for(const s of this.S)circ(g,s.x,s.y,7,s.me?'#eaf6ff':'#ffd9c0')}
});
// ---------- Warlords ----------
game({id:'walls',title:'Warlords',short:'Warlord',display:'page',par:200,secs:180,tagline:'Two castles, one fireball. Your faders are the walls, and every hit knocks one down.',
  how:[['Your side','Turn the small knob to be the left castle or the big knob to be the right. The computer plays the other until someone turns the other knob.'],['Defend','Move your shield to bat the fireball back.'],['Break through','Each fader is a wall. Smash one flat, then hit the king behind it.']],
  ai:(g,a,n)=>{const s=(g.b.y+30*sin(g.t*2)-g.p[0])/14;a.knob(0,clamp(s,-3,3));a.knob(0,clamp(s,-3,3))}},class extends Cab{
  init(){this.p=[430,430];this.hum=[false,false];this.hp=Array(8).fill(.95);this.lives=1;this.nolives=true;this.serve()}
  serve(){const d=this.rnd()<.5?-1:1;this.b={x:800,y:430,vx:d*430,vy:this.R(-220,220)};this.wait=1.2}
  onKnob(k,d){this.hum[k]=true;this.p[k]=clamp(this.p[k]+d*18,90,770)}
  tick(dt){for(const i of R8)this.M[i]=this.hp[i];const b=this.b;for(const s of[0,1])if(!this.hum[s]){const v=(210+32*this.level)*dt;if((s?b.vx>0:b.vx<0))this.p[s]=clamp(this.p[s]+clamp(b.y-this.p[s],-v,v),90,770)}
    if((this.wait-=dt)>0)return;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<20&&b.vy<0||b.y>840&&b.vy>0){b.vy*=-1;this.tone(55,.04,0,60)}
    for(const s of[0,1]){const px=s?1230:370,o=s?1:-1;if(b.vx*o>0&&abs(b.x-px)<20&&abs(b.y-this.p[s])<88){const k=(b.y-this.p[s])/88;b.vx=-o*min(1150,abs(b.vx)*1.05);b.vy=clamp(b.vy*.4+k*480,-700,700);this.hit(8);if(this.hum[s])this.score+=5}
      const r=clamp(int(b.y/215),0,3),i=s*4+r,h=this.hp[i],edge=s?1480-h*170:120+h*170;if(b.vx*o>0&&h>.02&&(s?b.x>edge-14:b.x<edge+14)){this.hp[i]=max(0,h-.32);if(this.hp[i]<.05)this.hp[i]=0;b.vx*=-1;b.vy+=this.R(-90,90);this.flash(i,[127,40,0]);this.boom(b.x,b.y,'#d8b48a',22);this.tone(33,.3,2,110);if(!this.hum[s])this.score+=20}
      if(s?b.x>1560:b.x<40){const both=this.hum[0]&&this.hum[1],won=!this.hum[s];if(both)return this.end(s?'Left castle wins':'Right castle wins');if(!won)return this.end('Your king has fallen');this.score+=500;this.level++;this.good();for(const r of[0,1,2,3]){this.hp[s*4+r]=.95;const m=(1-s)*4+r;this.hp[m]=min(.95,this.hp[m]+.3)}this.say('Castle taken',800,300);this.serve();return}}}
  show(o){for(const i of R8){o.sel[i]=i<4?[0,int(20+90*this.hp[i]/7)*1,110*this.hp[i]]:[110*this.hp[i],int(40*this.hp[i]),0];o.big[i]=this.hp[i]>.6?'###':this.hp[i]>.3?'## ':this.hp[i]>0?'#':'---';o.bar[i]=this.hp[i];o.mute[i]=!this.hp[i]&&int(this.t*6)%2===0}o.top[0]='LEFT';o.top[1]=this.hum[0]?'small':'CPU';o.top[7]='RIGHT';o.top[6]=this.hum[1]?'big':'CPU'}
  art(g){bg(g,'#241a14','#4a2c1c');for(let i=0;i<4;i++){for(const s of[0,1]){const h=this.F[s*4+i]*170,y=i*215+4;rect(g,s?1480-h:120,y,h,207,s?'#b8583a':'#4a78b0',4);for(let k=0;k<3;k++)rect(g,s?1480-h:120,y+50+k*52,h,4,'rgba(0,0,0,.3)')}}for(const s of[0,1]){const x=s?1540:60;rect(g,s?1480:0,0,120,860,s?'#5a2418':'#1c3454');path(g,[[x-34,400],[x-34,360],[x-14,384],[x,350],[x+14,384],[x+34,360],[x+34,400]],'#ffd24a',0,true);circ(g,x,434,30,'#ffd9b0');rect(g,(s?1230:370)-10,this.p[s]-80,20,160,this.hum[s]?'#fff':'#b0a89c',9)}
    for(let k=5;k>0;k--)circ(g,this.b.x-this.b.vx*.012*k,this.b.y-this.b.vy*.012*k,18-2*k,'rgba(255,130,40,.3)');circ(g,this.b.x,this.b.y,18,'#ffb03a');circ(g,this.b.x,this.b.y,9,'#fff3c0')}
});
}
