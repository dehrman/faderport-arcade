'use strict';{
const bg=(g,a,b)=>{const q=g.createLinearGradient(0,0,0,860);q.addColorStop(0,a);q.addColorStop(1,b);rect(g,0,0,1600,860,q)};
const lerpc=(i,n)=>`hsl(${int(i/n*300)} 80% 60%)`;
// ---------- Pong ----------
game({id:'pong',title:'Ghost Pong',short:'PONG',display:'page',par:100,secs:150,tagline:'Fader 1 is your paddle. Fader 8 plays by itself, against you.',
  how:[['Your paddle','Fader 1 moves the left paddle. Hit the ball near the edge of the paddle to angle it.'],['The ghost','Fader 8 is the opponent, moving on its own. If a friend grabs it, they are playing instead.'],['To win','First to seven.']],
  ai:(g,a,n)=>{if(n%2===0)a.fader(0,1-(g.b.y+60*sin(g.t*3)-90)/680)}},class extends Cab{
  init(){this.p=[0,0];this.nolives=true;this.lives=1;this.two=false;this.rally=0;this.put(0,.5);this.M[7]=.5;this.serve(1)}
  serve(d){this.b={x:800,y:430,vx:d*520,vy:this.R(-260,260)};this.wait=1}
  py(i){return 90+(1-this.F[i])*680}
  onTouch(i,d){if(i===7&&d){this.two=true;this.M[7]=null}}
  tick(dt){if(!this.two){const t=1-(this.b.y-90)/680,v=(.5+.07*this.p[0])*dt;this.M[7]=clamp(this.M[7]+clamp((this.b.vx>0?t:.5)-this.M[7],-v,v))}
    if((this.wait-=dt)>0)return;const b=this.b;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<30&&b.vy<0||b.y>830&&b.vy>0){b.vy*=-1;this.tone(60,.05,0)}
    [[0,70,-1],[7,1530,1]].forEach(([i,x,s])=>{if(b.vx*s>0&&abs(b.x-x)<26&&abs(b.y-this.py(i))<105){const o=(b.y-this.py(i))/105;b.vx=-s*min(1250,abs(b.vx)*1.06);b.vy=o*620;this.rally++;this.score+=5;this.hit(i?12:6);this.flash(i,[127,127,127],.15);this.boom(b.x,b.y,'#fff',8)}});
    if(b.x<-20||b.x>1620){const w=b.x<0?1:0;this.p[w]++;if(!w){this.score+=100;this.good()}else this.bad();if(this.p[w]>=7)return this.end(w?(this.two?'Right side wins':'The ghost wins'):(this.two?'Left side wins':'You beat the ghost'));this.serve(w?-1:1)}}
  show(o){const c=clamp(int(this.b.x/200),0,7);o.sel[c]=[127,127,127];o.big[0]=String(this.p[0]);o.big[7]=String(this.p[1]);o.top[0]='YOU';o.top[7]=this.two?'RIVAL':'GHOST';o.big[c]=o.big[c]||'O';o.bar[0]=this.F[0];o.bar[7]=this.F[7];o.nav=0}
  art(g){rect(g,0,0,1600,860,'#0b2b2a');for(let y=10;y<860;y+=50)rect(g,794,y,12,28,'#1f5a55');txt(g,this.p[0],560,430,300,'#14423f');txt(g,this.p[1],1040,430,300,'#14423f');rect(g,48,this.py(0)-85,24,170,'#ffcf5c',10);g.globalAlpha=this.two?1:.65;rect(g,1528,this.py(7)-85,24,170,this.two?'#ff7f6b':'#bfe9ff',10);g.globalAlpha=1;circ(g,this.b.x,this.b.y,17,'#fff')}
});
// ---------- Breakout ----------
game({id:'bricks',title:'Breakout',short:'BRICKS',display:'page',par:500,tagline:'The big knob is your paddle, and the bottom rows of bricks are real buttons.',
  how:[['Move','Turn the big knob. Press Play to launch.'],['Button bricks','The two lowest rows are the Select, M and S buttons. Each goes dark when you smash it.']],
  ai:(g,a,n)=>{if(!g.b.live)a.play();a.knob(1,clamp((g.b.x+40*sin(g.t*2)-g.px)/20,-3,3));a.knob(1,clamp((g.b.x+40*sin(g.t*2)-g.px)/20,-3,3))}},class extends Cab{
  init(){this.px=800;this.rack();this.b={live:false,x:800,y:760,vx:0,vy:0}}
  rack(){this.br=[];for(let r=0;r<3;r++)for(const i of R8)this.br.push({x:i*200+8,y:110+r*50,w:184,h:40,r,on:true});for(const i of R8)this.br.push({x:i*200+8,y:275,w:184,h:46,r:3,on:true,i});for(let k=0;k<16;k++)this.br.push({x:k*100+8,y:335,w:84,h:46,r:4,on:true,i:k>>1,s:k&1})}
  onKnob(k,d){this.px=clamp(this.px+d*26,100,1500)}
  onPlay(){if(!this.b.live)Object.assign(this.b,{live:true,vx:this.R(-250,250),vy:-560-40*this.level})}
  tick(dt){const b=this.b;if(!b.live){b.x=this.px;b.y=758;return}
    for(let z=0;z<3;z++){b.x+=b.vx*dt/3;b.y+=b.vy*dt/3;if(b.x<16&&b.vx<0||b.x>1584&&b.vx>0)b.vx*=-1;if(b.y<90&&b.vy<0)b.vy*=-1;
      if(b.vy>0&&b.y>758&&b.y<795&&abs(b.x-this.px)<112){const v=min(1050,hyp(b.vx,b.vy)*1.015),a=(b.x-this.px)/112*1.05;b.vx=v*sin(a);b.vy=-v*cos(a);this.hit(6)}
      const h=this.br.find(q=>q.on&&b.x>q.x-14&&b.x<q.x+q.w+14&&b.y>q.y-14&&b.y<q.y+q.h+14);
      if(h){h.on=false;this.score+=10*(5-h.r);this.tone(60+h.r*4,.1);this.boom(h.x+h.w/2,h.y+h.h/2,lerpc(h.r,5),10);if(h.i!==undefined)this.flash(h.i,[127,127,127],.12);const ox=min(b.x-h.x+14,h.x+h.w+14-b.x),oy=min(b.y-h.y+14,h.y+h.h+14-b.y);if(ox<oy)b.vx=abs(b.vx)*(b.x<h.x+h.w/2?-1:1);else b.vy=abs(b.vy)*(b.y<h.y+h.h/2?-1:1)}
      if(b.y>880){b.live=false;this.lose('Out of balls');return}}
    if(!this.br.some(q=>q.on)){this.level++;this.score+=300;this.good();this.rack();b.live=false}}
  show(o){for(const q of this.br)if(q.on){if(q.r===3)o.sel[q.i]=[0,90,60];if(q.r===4)q.s?o.solo[q.i]=true:o.mute[q.i]=true}const c=clamp(int(this.px/200),0,7);o.big[c]='===';if(!this.b.live)o.play=int(this.t*3)%2===0}
  art(g){bg(g,'#1a1330','#3b1d4a');for(const q of this.br)if(q.on)rect(g,q.x,q.y,q.w,q.h,q.r===3?'#2fd8a0':q.r===4?(q.s?'#ffc04a':'#ff5a5a'):['#7c6cff','#5aa2ff','#48cfe8'][q.r],8);rect(g,this.px-105,775,210,24,'#fff',12);circ(g,this.b.x,this.b.y,15,'#ffe08a')}
});
// ---------- Platform runner ----------
game({id:'level',title:'You Are the Level',short:'RUNNER',display:'page',par:600,tagline:'A little runner never stops. Your faders are the platforms.',
  how:[['Build stairs','Keep each platform close to the one before. The runner can climb a small step but not a tall one.'],['Pipes','Pipes are stuck: you cannot move those faders, so work around them.'],['Coins and spikes','Match a platform to the coin to collect it, and keep away from floating spikes. Stay ahead of the shadow.']],
  ai:(g,a,n)=>{if(n%2)return;const i=R8.find(i=>g.pipe[i]===null&&abs(g.F[i]-g.w[i])>.03&&i>=int(g.rx/200));if(i!==undefined)a.fader(i,g.w[i])}},class extends Cab{
  init(){this.rx=60;this.cx=-500;this.stage=0;this.gen()}
  gen(){let h=this.R(.2,.5);this.w=[];this.pipe=[];this.coin=[];this.spike=[];for(const i of R8){this.w.push(h);const p=i>0&&i<7&&this.rnd()<.12+.04*min(5,this.stage);this.pipe.push(p?h:null);this.coin.push(!p&&this.rnd()<.6?h:null);const far=h>.5?h-.35:h+.38;this.spike.push(!p&&this.rnd()<.15+.05*min(6,this.stage)?far:null);h=clamp(h+this.R(-.16,.16),.08,.85)}for(const i of R8)if(this.pipe[i]!==null)this.M[i]=this.pipe[i];else this.M[i]=null}
  H(i){return this.pipe[i]??this.F[i]}
  onFader(i,v){if(this.pipe[i]===null)this.M[i]=null}
  tick(dt){const v=125+11*this.stage,i=clamp(int(this.rx/200),0,7),n=i+1;let go=true;this.score+=6*dt;
    if(this.rx%200>172&&n<8&&this.H(n)-this.H(i)>.18){go=false;if(int(this.t*4)!==int((this.t-dt)*4))this.tone(40,.05,0,60)}this.stuck=!go;if(go)this.rx+=v*dt;this.cx+=v*(this.rx-this.cx>700?1.15:.72)*dt;
    const x=this.rx%200;if(abs(x-100)<20){if(this.coin[i]!==null&&abs(this.H(i)-this.coin[i])<.09){this.coin[i]=null;this.score+=50;this.good(i);this.boom(this.rx,this.Y(this.H(i))-60,'#ffd84a')}if(this.spike[i]!==null&&abs(this.H(i)-this.spike[i])<.14){this.spike[i]=null;return this.oops('Spiked')}}
    if(this.rx>=1595){this.rx=5;this.cx-=1600;this.stage++;this.level=this.stage+1;this.score+=100;this.tone(84,.2);this.gen()}
    if(this.cx>this.rx-30)this.oops('Caught by the shadow')}
  oops(m){this.boom(this.rx,this.Y(this.H(clamp(int(this.rx/200),0,7)))-40,'#ff6b5a',30);if(!this.lose(m))this.cx=this.rx-600}
  Y(h){return 790-h*560}
  show(o){const c=clamp(int(this.rx/200),0,7);for(const i of R8){o.sel[i]=this.pipe[i]!==null?[0,90,0]:this.coin[i]!==null?[110,80,0]:this.spike[i]!==null?[100,0,0]:[0,10,30];o.big[i]=i===c?'\\o/':this.pipe[i]!==null?'PIPE':'';o.bar[i]=this.coin[i];o.top[i]=this.coin[i]!==null?'coin at':''}o.sel[c]=[127,127,127]}
  art(g){bg(g,'#79c8f2','#d8f1ff');for(let k=0;k<5;k++){const x=(k*390+this.t*12)%1800-120;circ(g,x,150+k%3*60,46,'#fff');circ(g,x+50,140+k%3*60,58,'#fff');circ(g,x+108,155+k%3*60,42,'#fff')}
    for(const i of R8){const y=this.Y(this.H(i)),p=this.pipe[i]!==null;if(p){rect(g,i*200+24,y,152,900,'#2fa84f');rect(g,i*200+8,y,184,46,'#3cc463',6)}else{rect(g,i*200+2,y,196,900,'#b86b3a',8);rect(g,i*200+2,y,196,26,'#5fc24a',8)}
      if(this.coin[i]!==null){const w=20*abs(cos(this.t*3+i))+3;g.fillStyle='#ffcf2e';g.beginPath();g.ellipse(i*200+100,this.Y(this.coin[i])-52,w,24,0,0,TAU);g.fill()}
      if(this.spike[i]!==null){const y=this.Y(this.spike[i])-50,p=[];for(let k=0;k<16;k++){const r=k%2?18:38;p.push([i*200+100+r*cos(k/16*TAU+this.t),y+r*sin(k/16*TAU+this.t)])}path(g,p,'#4a2036')}}
    const i=clamp(int(this.rx/200),0,7),y=this.Y(this.H(i)),s=this.stuck?0:sin(this.t*16)*14;path(g,[[this.rx-s,y-2],[this.rx,y-24],[this.rx+s,y-2]],'#28324a',9);rect(g,this.rx-15,y-56,30,36,'#e8453c',8);circ(g,this.rx,y-70,18,'#ffd9b0');rect(g,this.rx-19,y-90,40,13,'#e8453c',5);
    const q=g.createLinearGradient(this.cx-400,0,this.cx+40,0);q.addColorStop(0,'rgba(20,8,40,.95)');q.addColorStop(1,'rgba(20,8,40,0)');rect(g,-20,0,max(0,this.cx+60),860,q)}
});
// ---------- Rhythm ----------
const SC=[57,60,62,64,67,69,72,74],CH=[45,41,48,43];
game({id:'hero',title:'Fader Hero',short:'HERO',display:'page',par:1500,secs:60,tagline:'Eight lanes of notes. Hit the buttons in time, and throw the faders for slides.',
  how:[['Notes','Press the Select button as a round note reaches the line.'],['Slides','For a tall arrow, shove that fader up as it reaches the line, then let it drop back.'],['Encore','Finish the song and the faders play it back to you, then the next song is faster.']],
  ai:(g,a,n)=>{for(const q of g.N)if(!q.d&&abs(q.t-g.c)<.03){if(q.f)a.fader(q.i,.9);else a.sel(q.i);break}}},class extends Cab{
  init(){this.rock=.6;this.lives=1;this.nolives=true;this.combo=0;this.pump=Array(8).fill(0);this.arm=Array(8).fill(true);this.song()}
  song(){const b=60/(96+10*this.level);this.b=b;this.N=[];let p=3;const mot=Array.from({length:8},()=>[this.rnd(),this.I(5)-2]);for(let k=8;k<72;k++){const m=mot[k%8],dens=.45+.05*min(6,this.level);if(k%4===0||m[0]<dens){p=clamp(p+(m[1]||1),0,7);if(k%16===0)p=[0,4,1,5][int(k/16)%4];const last=this.N.filter(q=>q.i===p).at(-1);this.N.push({t:k*b,i:p,f:k%8===7&&(!last||last.t<(k-3)*b),d:false});if(this.level>2&&this.rnd()<.15)this.N.push({t:(k+.5)*b,i:(p+2)%8,f:false,d:false})}}this.c=0;this.len=74*b;this.bk=-1;this.rep=null}
  judge(q){const e=abs(q.t-this.c);q.d=true;this.combo++;this.score+=(e<.06?100:60)*(1+min(3,int(this.combo/10)));this.rock=min(1,this.rock+.03);this.tone(SC[q.i]+12,.3,3,100);this.pump[q.i]=.12;this.flash(q.i,[127,127,127],.15);this.boom(X8(q.i),730,lerpc(q.i,8),14);if(e<.06)this.say('Perfect',X8(q.i),650)}
  find(i,f){return this.N.find(q=>!q.d&&q.i===i&&q.f===f&&abs(q.t-this.c)<.16)}
  onSel(i){if(this.rep)return;const q=this.find(i,false);if(q)this.judge(q);else{this.combo=0;this.rock-=.02;this.tone(38,.06,0,60)}}
  onFader(i,v){if(this.rep)return;if(v>.6&&this.arm[i]){this.arm[i]=false;const q=this.find(i,true);if(q)this.judge(q)}if(v<.3)this.arm[i]=true}
  tick(dt){for(const i of R8){this.pump[i]-=dt;this.M[i]=this.pump[i]>0?(this.rep?.7:.3):0;if(this.F[i]<.3)this.arm[i]=true}
    this.c+=dt*(this.rep?2:1);const k=int(this.c/this.b*2);if(k!==this.bk){this.bk=k;const r=CH[int(k/32)%4];if(k%2===0)this.tone(k%4===0?r-12:r,.15,0,75);this.tone(k%4===2?60:100,.05,2,k%4===2?70:22)}
    if(this.rep){for(const q of this.N)if(!q.r&&q.t<=this.c){q.r=true;this.pump[q.i]=.13;this.lit=q.i;this.flash(q.i,hsv(q.i/8),.15);this.tone(SC[q.i]+12,.2,3,80)}if(this.c>this.len*.45){this.level++;this.song()}return}
    for(const q of this.N)if(!q.d&&this.c-q.t>.16){q.d=true;q.miss=true;this.combo=0;this.rock-=.07;this.flash(q.i,[90,0,0],.2)}
    if(this.rock<=0)return this.end('Booed off stage');if(this.c>this.len){this.score+=1000;this.good();this.rep=true;this.c=6*this.b;for(const q of this.N)q.r=q.t<this.c}}
  show(o){for(const q of this.N){const e=q.t-this.c;if(!q.d&&e<.9&&e>-.16){o.sel[q.i]=hsv(q.i/8,1,clamp(1-e));o.big[q.i]=q.f?'/|\\':'O';o.bar[q.i]=1-e/.9;if(q.f)o.mute[q.i]=true}}o.mix=1+min(4,int(this.combo/10));o.hull=Math.ceil(this.rock*6);o.nav=0;if(this.rep)o.spell('ENCORE')}
  art(g){bg(g,'#12061f','#4a1040');const Y=t=>740-(t-this.c)*430;for(const i of R8){rect(g,i*200+6,0,188,860,`hsla(${i*37} 80% 60% / .08)`);circ(g,X8(i),740,58,`hsl(${i*37} 70% 60%)`,6);txt(g,i+1,X8(i),822,32,'#cdb6d8')}
    for(const q of this.N){const y=Y(q.t);if(q.d||y<-80||y>900)continue;const c=`hsl(${q.i*37} 85% 62%)`,x=X8(q.i);if(q.f){path(g,[[x,y-85],[x+52,y-20],[x+22,y-20],[x+22,y+50],[x-22,y+50],[x-22,y-20],[x-52,y-20]],c);}else{circ(g,x,y,46,c);circ(g,x,y,20,'#fff')}}
    rect(g,500,28,600,22,'rgba(255,255,255,.18)',11);rect(g,500,28,600*clamp(this.rock),22,this.rock<.3?'#ff5a5a':'#5af0a0',11);if(this.combo>4&&!this.rep)txt(g,this.combo+' in a row',800,95,44);if(this.rep)txt(g,'Encore! Watch the faders',800,430,80,'#ffcf5c')}
});
// ---------- Lunar Lander ----------
game({id:'lander',title:'Lunar Lander',short:'LANDER',display:'page',par:300,tagline:'Fader 1 is thrust, a knob is rotation, and your fuel gauge is a fader that sinks.',
  how:[['Fly','Push fader 1 up for thrust. Turn either knob to tilt the ship.'],['Fuel','Fader 8 is the fuel gauge. It drops as you burn.'],['Land','Touch down on a bright pad slowly and upright. Small pads pay more.']],
  ai:(g,a,n)=>{if(n%2)return;const s=g.p,dx=g.pads[0].x-s.x,wv=clamp(dx*.35,-70,70),wa=clamp((wv-s.vx)*.02,-.5,.5),low=g.gy(s.x)-s.y;a.knob(1,clamp((wa-s.a)/.06,-3,3));const far=abs(dx)>45,vy=far&&low<260?-25:min(75,max(20,low*.32));a.fader(0,clamp(.36+(s.vy-vy)*.03)/cos(s.a))}},class extends Cab{
  init(){this.site();this.reset()}
  site(){this.gr=[];for(let i=0;i<=32;i++)this.gr.push(this.R(560,790));this.pads=[];for(const[w,m]of[[2,1],[1,3]]){let k;do k=3+this.I(26);while(this.pads.some(p=>abs(p.k-k)<5));const y=this.gr[k];for(let j=0;j<=w;j++)this.gr[k+j]=y;this.pads.push({k,x:k*50+w*25,w:w*50,y,m})}this.fuel=1}
  reset(){this.p={x:200,y:120,vx:60,vy:0,a:0};this.put(0,0);this.wait=0}
  gy(x){const p=clamp(x/50,0,31.99),i=int(p);return this.gr[i]+(this.gr[i+1]-this.gr[i])*(p-i)}
  onKnob(k,d){this.p.a=clamp(this.p.a+d*.06,-1.6,1.6)}
  tick(dt){const s=this.p;this.M[7]=this.fuel;if(this.wait>0){if((this.wait-=dt)<=0){if(this.won){this.level++;this.site()}this.reset()}return}
    const th=this.fuel>0?this.F[0]:0;this.fuel=max(0,this.fuel-th*dt*(.028+.003*this.level));this.th=th;s.vx+=th*100*sin(s.a)*dt;s.vy+=(36+2*this.level-th*100*cos(s.a))*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(th>.05&&int(this.t*12)!==int((this.t-dt)*12))this.tone(30,.08,2,40*th);
    if(s.x<20||s.x>1580){s.x=clamp(s.x,20,1580);s.vx*=-.4}if(s.y<20){s.y=20;s.vy=max(0,s.vy)}
    if(s.y+30>=this.gy(s.x)){const p=this.pads.find(p=>abs(s.x-p.x)<p.w/2-4),soft=s.vy<62&&abs(s.vx)<42&&abs(s.a)<.35;this.won=!!p&&soft;this.wait=1.8;if(this.won){const q=150*p.m+int(this.fuel*200);this.score+=q;this.say('+'+q,s.x,s.y-60);this.good();this.flashAll([0,127,60])}else{this.boom(s.x,s.y,'#ffb05a',50,380);this.dead=true;this.fuel=max(.35,this.fuel);if(this.lose('Crashed'))return}}
  }
  show(o){const s=this.p;o.big[0]=int(this.F[0]*99)+'%';o.top[0]='thrust';o.big[7]=int(this.fuel*99)+'%';o.top[7]='fuel';o.inv[7]=this.fuel<.2;o.top[2]='down';o.big[2]=int(s.vy);o.inv[2]=s.vy>62;o.top[3]='across';o.big[3]=int(abs(s.vx));o.inv[3]=abs(s.vx)>42;o.top[4]='tilt';o.big[4]=int(s.a*57);for(const p of this.pads)o.sel[clamp(int(p.x/200),0,7)]=[0,90,60];o.sel[clamp(int(s.x/200),0,7)]=[127,127,127]}
  art(g){rect(g,0,0,1600,860,'#05070f');for(let i=0;i<90;i++)rect(g,(i*397)%1600,(i*211)%600,2+i%2,2+i%2,'#9fb0d8');circ(g,1330,170,80,'#3f6fae');circ(g,1310,150,40,'#5f9f78');
    path(g,[[0,860],...this.gr.map((y,i)=>[i*50,y]),[1600,860]],'#8b8f9c',0,true);for(const p of this.pads){rect(g,p.x-p.w/2,p.y-5,p.w,12,'#7dffb0');txt(g,'x'+p.m,p.x,p.y+34,28,'#0b2a18')}
    if(this.wait>0&&!this.won)return;const s=this.p;if(this.th>.03&&!(this.wait>0))path(g,spin([[-9,22],[0,30+50*this.th+8*sin(this.t*50)],[9,22]],s.a,s.x,s.y),'#ffb03a',0,true);path(g,spin([[-20,24],[-12,10],[12,10],[20,24]],s.a,s.x,s.y),'#c9ced8',5);path(g,spin([[-15,12],[-17,-8],[-8,-22],[8,-22],[17,-8],[15,12]],s.a,s.x,s.y),'#f0f2f6',0,true);circ(g,...spin([[0,-6]],s.a,s.x,s.y)[0],7,'#3f6fae')}
});
// ---------- Missile Command ----------
game({id:'missile',title:'Missile Command',short:'MISSILE',display:'page',par:600,tagline:'Set the height with a fader and fire with Select. Save the cities.',
  how:[['Aim','Each fader sets how high the shot above that city will burst.'],['Fire','Press Select to launch. Catch missiles inside the blast.'],['Cities','An M light is a living city. When it goes dark, it is gone.']],
  ai:(g,a,n)=>{if(n%7)return;const m=[...g.E].filter(e=>e.y>60).sort((p,q)=>q.y-p.y).find(e=>!g.S.some(s=>abs(s.i*200+100-e.x)<110)&&!g.B.some(b=>hyp(b.x-e.x,b.y-e.y)<130));if(!m)return;const y=m.y+m.vy*.45,x=m.x+m.vx*.45,i=clamp(int(x/200),0,7);if(g.re[i]>0)return;a.fader(i,(720-y)/600);a.sel(i)}},class extends Cab{
  init(){this.city=Array(8).fill(true);this.S=[];this.B=[];this.E=[];this.re=Array(8).fill(0);this.left=10;this.n=1;this.nolives=true;for(const i of R8)this.M[i]=null}
  onFader(i){this.M[i]=null}
  onSel(i){if(this.re[i]>0)return;this.re[i]=.45;this.S.push({i,y:760,ty:720-this.F[i]*600});this.tone(70,.15,2,70)}
  tick(dt){for(const i of R8)this.re[i]-=dt;
    if((this.n-=dt)<=0&&this.left>0){this.left--;const c=this.pick(R8.filter(i=>this.city[i])),x=this.R(50,1550),v=60+11*this.level,T=780/v;this.E.push({x,y:0,sx:x,vx:(X8(c)-x)/T,vy:v,c});this.n=this.R(.4,2)/(1+.13*this.level)}
    for(const s of[...this.S]){s.y-=1300*dt;if(s.y<=s.ty){this.S.splice(this.S.indexOf(s),1);this.B.push({x:X8(s.i),y:s.ty,l:1.1});this.tone(38,.35,2,110)}}
    for(const b of this.B)b.l-=dt;this.B=this.B.filter(b=>b.l>0);
    for(const e of[...this.E]){e.x+=e.vx*dt;e.y+=e.vy*dt;if(this.B.some(b=>hyp(b.x-e.x,b.y-e.y)<this.rad(b))){this.E.splice(this.E.indexOf(e),1);this.score+=25;this.tone(64,.12);this.boom(e.x,e.y)}else if(e.y>775){this.E.splice(this.E.indexOf(e),1);this.boom(e.x,e.y,'#ff6b3a',40);if(this.city[e.c]){this.city[e.c]=false;this.bad();this.shake=.35;this.flash(e.c,[127,0,0],.7);if(!this.city.some(Boolean))return this.end('The cities are gone')}}}
    if(!this.left&&!this.E.length){this.score+=100*this.city.filter(Boolean).length;this.level++;this.left=9+3*this.level;this.n=2.5;this.good();this.say('Wave '+this.level,800,380)}}
  rad(b){return 105*sin(min(1,(1.1-b.l)/.9)*Math.PI*.75)}
  show(o){for(const i of R8){o.mute[i]=this.city[i];const e=this.E.filter(e=>int(e.x/200)===i).sort((a,b)=>b.y-a.y)[0];o.sel[i]=e?mix([20,50,0],[127,0,0],e.y/780):this.re[i]>0?[0,0,0]:[0,30,60];o.bar[i]=this.F[i];o.big[i]=e?'V':'';o.top[i]=e?int((780-e.y)/8)+' m':''}o.nav=this.city.filter(Boolean).length}
  art(g){bg(g,'#0a0b24','#5a1f3a');for(const i of R8){const x=X8(i),y=720-this.F[i]*600;g.globalAlpha=.55;path(g,[[x-28,y],[x+28,y]],'#8ff',3);path(g,[[x,y-28],[x,y+28]],'#8ff',3);g.globalAlpha=1;if(this.city[i])[[-60,44],[-34,70],[-6,52],[20,82],[46,40]].forEach(([d,h],k)=>rect(g,x+d,812-h,24,h,k%2?'#ffd27a':'#f0a85a'));else rect(g,x-60,804,130,8,'#3a2430')}rect(g,0,810,1600,50,'#1c0d1c');
    for(const e of this.E){path(g,[[e.sx,0],[e.x,e.y]],'rgba(255,110,90,.55)',4);circ(g,e.x,e.y,8,'#fff')}for(const s of this.S)path(g,[[X8(s.i),s.y],[X8(s.i),s.y+50]],'#9ff',6);for(const b of this.B){circ(g,b.x,b.y,this.rad(b),'rgba(255,190,90,.55)');circ(g,b.x,b.y,this.rad(b)*.6,'#fff3cf')}}
});
// ---------- Tetris ----------
const PC=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,1],[1,1],[1,0],[2,0]],[[0,0],[1,0],[1,1],[2,1]]],PCC=['#4fd8f0','#ffd24a','#b57cff','#5a86ff','#ff9a4a','#5fe07a','#ff5f6d'];
const norm=c=>{const x=min(...c.map(p=>p[0])),y=min(...c.map(p=>p[1]));return c.map(p=>[p[0]-x,p[1]-y])},rot=c=>norm(c.map(([x,y])=>[-y,x]));
game({id:'blocks',title:'Stack',short:'STACK',display:'page',par:500,secs:120,tagline:'Falling blocks, eight columns. Your faders rise with the stack.',
  how:[['Move','Turn the big knob to slide the piece, or press Select to jump to a column.'],['Turn','Turn the small knob, or press Fast Forward, to rotate.'],['Drop','Press Play. The faders show how high each column is.']],
  ai:(g,a,n)=>{if(n%4)return;if(g.plan!==g.id){g.plan=g.id;let b=-1e9,c=g.c;g.best_=[0,0];for(let r=0;r<4;r++){const w=max(...c.map(p=>p[0]));for(let x=0;x<=7-w;x++){let y=0;while(g.fits(c,x,y+1))y++;const B=g.B.map(r=>[...r]);for(const[u,v]of c)if(y+v<14)B[y+v][x+u]=1;let ln=0,ho=0,hh=0;for(const r of B)if(r.every(Boolean))ln++;for(let q=0;q<8;q++){let s=false;for(let k=0;k<14;k++){if(B[k][q]){if(!s)hh+=(14-k)**1.5;s=true}else if(s)ho++}}const v=ln*30-ho*14-hh;if(v>b){b=v;g.best_=[r,x]}}c=rot(c)}g.rt=g.best_[0]}if(g.rt){g.rt--;a.btn(0x5c)}else if(g.x_!==g.best_[1])a.knob(1,2*sgn(g.best_[1]-g.x_));else a.play()}},class extends Cab{
  init(){this.B=Array.from({length:14},()=>Array(8).fill(0));this.lines=0;this.lives=1;this.nolives=true;this.nx=this.I(7);this.id=0;this.acc=0;this.ac0=0;this.spawn()}
  spawn(){this.k=this.nx;this.nx=this.I(7);this.c=PC[this.k];this.x_=2;this.y_=0;this.id++;this.f=0;return this.fits(this.c,this.x_,0)}
  fits(c,x,y){return c.every(([u,v])=>x+u>=0&&x+u<8&&y+v<14&&(y+v<0||!this.B[y+v][x+u]))}
  move(d){if(this.fits(this.c,this.x_+d,this.y_)){this.x_+=d;this.tone(60,.03,0,50)}}
  turn(){const c=rot(this.c);for(const d of[0,-1,1,-2])if(this.fits(c,this.x_+d,this.y_)){this.c=c;this.x_+=d;this.tone(72,.05);return}}
  onKnob(k,d){if(k){this.acc+=d;while(abs(this.acc)>=2){this.move(sgn(this.acc));this.acc-=2*sgn(this.acc)}}else{this.ac0+=d;if(abs(this.ac0)>=3){this.turn();this.ac0=0}}}
  onBtn(n){if(n===0x5c||n===0x5b)this.turn()}
  onSel(i){const w=max(...this.c.map(p=>p[0])),x=min(i,7-w);let s=sgn(x-this.x_);while(s&&this.x_!==x&&this.fits(this.c,this.x_+s,this.y_))this.x_+=s}
  onPlay(){while(this.fits(this.c,this.x_,this.y_+1)){this.y_++;this.score++}this.lock()}
  lock(){for(const[u,v]of this.c)this.B[this.y_+v][this.x_+u]=this.k+1;this.hit();const full=this.B.filter(r=>r.every(Boolean)).length;if(full){this.B=this.B.filter(r=>!r.every(Boolean));while(this.B.length<14)this.B.unshift(Array(8).fill(0));this.lines+=full;this.score+=[0,100,300,600,1000][full]*this.level;this.level=1+int(this.lines/6);this.good(full*2);this.flashAll([127,127,127],.25)}if(!this.spawn())this.end('Stacked out')}
  tick(dt){this.f+=dt;if(this.f>max(.1,.75-.06*this.level)){this.f=0;if(this.fits(this.c,this.x_,this.y_+1))this.y_++;else this.lock()}for(const i of R8){const k=this.B.findIndex(r=>r[i]);this.M[i]=k<0?0:(14-k)/14}}
  show(o){for(const[u]of this.c)o.sel[this.x_+u]=[0,100,127];for(const i of R8){o.bar[i]=this.F[i];if(this.F[i]>.7)o.mute[i]=int(this.t*6)%2===0}o.top[3]='LINES';o.top[4]=this.lines;o.top[0]='next';o.big[0]=['IIII','OO','T','J','L','S','Z'][this.nx];o.nav=min(8,this.level)}
  art(g){rect(g,0,0,1600,860,'#141a2e');const S=58,X=568,Y=24;rect(g,X-10,Y-10,S*8+20,S*14+20,'#0a0e1c',8);const cell=(x,y,c)=>{rect(g,X+x*S+2,Y+y*S+2,S-4,S-4,c,7)};for(let y=0;y<14;y++)for(let x=0;x<8;x++)this.B[y][x]?cell(x,y,PCC[this.B[y][x]-1]):rect(g,X+x*S+2,Y+y*S+2,S-4,S-4,'#121932',7);
    let y=this.y_;while(this.fits(this.c,this.x_,y+1))y++;g.globalAlpha=.25;for(const[u,v]of this.c)cell(this.x_+u,y+v,PCC[this.k]);g.globalAlpha=1;for(const[u,v]of this.c)cell(this.x_+u,this.y_+v,PCC[this.k]);txt(g,'Next',1230,140,38,'#aab4d6');for(const[u,v]of PC[this.nx])rect(g,1150+u*52,190+v*52,48,48,PCC[this.nx],7);txt(g,'Lines '+this.lines,1230,400,42);txt(g,'Level '+this.level,1230,460,42)}
});
// ---------- Space Invaders ----------
game({id:'invade',title:'Space Invaders',short:'INVADE',display:'page',par:500,tagline:'Your faders are the shields. Every hit knocks one down.',
  how:[['Move','Turn the big knob to slide your ship.'],['Fire','Press Play. Hold your nerve: only three shots at once.'],['Shields','Each fader is a shield. Enemy fire shoves it down, and your own shots do too.']],
  ai:(g,a,n)=>{const f=g.A.filter(q=>q.on).sort((p,q)=>q.r-p.r||abs(g.ax(p)-g.px)-abs(g.ax(q)-g.px))[0];if(!f)return;const dan=g.E.find(e=>e.y>560&&abs(e.x-g.px)<50&&g.hp[clamp(int(e.x/200),0,7)]<.05);let tx=g.ax(f)+g.dir*40;if(dan)tx=g.px+(dan.x>g.px?-120:120);a.knob(1,clamp((tx-g.px)/18,-3,3));if(n%10===0&&abs(tx-g.px)<60)a.play()}},class extends Cab{
  init(){this.px=800;this.hp=Array(8).fill(.8);this.wave()}
  wave(){this.A=[];for(let r=0;r<4;r++)for(let c=0;c<9;c++)this.A.push({r,c,on:true});this.ox=120;this.oy=100+20*min(5,this.level);this.dir=1;this.S=[];this.E=[];this.n=1}
  ax(q){return this.ox+q.c*110}  ay(q){return this.oy+q.r*75}
  onKnob(k,d){this.px=clamp(this.px+d*22,40,1560)}
  onPlay(){if(this.S.length<3){this.S.push({x:this.px,y:770});this.tone(78,.1,2,60)}}
  sh(p){const i=clamp(int(p.x/200),0,7),h=this.hp[i];if(h>.02&&abs(p.x-X8(i))<62&&p.y>700-h*110&&p.y<705){this.hp[i]=max(0,h-.13);this.flash(i,[127,60,0],.15);this.boom(p.x,p.y,'#6fe08a',8);return true}}
  tick(dt){const L=this.A.filter(q=>q.on),v=(28+9*this.level)*(1+2.4*(1-L.length/36));this.ox+=this.dir*v*dt;const xs=L.map(q=>this.ax(q));if(max(...xs)>1550&&this.dir>0||min(...xs)<50&&this.dir<0){this.dir*=-1;this.oy+=22;this.hit(-6)}
    if((this.n-=dt)<=0){const q=this.pick(L);this.E.push({x:this.ax(q),y:this.ay(q)+20});this.n=this.R(.4,1.5)/(1+.12*this.level)}
    for(const s of[...this.S]){s.y-=900*dt;const h=L.find(q=>q.on&&abs(this.ax(q)-s.x)<38&&abs(this.ay(q)-s.y)<28);if(h){h.on=false;this.score+=10*(5-h.r);this.boom(s.x,s.y,'#ffe27a');this.tone(50,.12,2,90)}if(h||s.y<0||this.sh(s))this.S.splice(this.S.indexOf(s),1)}
    for(const e of[...this.E]){e.y+=(300+15*this.level)*dt;const hit=abs(e.x-this.px)<34&&e.y>765&&e.y<815;if(hit||e.y>860||this.sh(e))this.E.splice(this.E.indexOf(e),1);if(hit){this.boom(this.px,790,'#fff',40);this.E=[];if(this.lose('Ship destroyed'))return}}
    for(const i of R8)this.M[i]=this.hp[i];if(L.some(q=>q.on&&this.ay(q)>690))return this.end('They landed');if(!this.A.some(q=>q.on)){this.level++;this.score+=200;this.hp=this.hp.map(h=>min(.8,h+.3));this.good();this.wave()}}
  show(o){const c=int(this.px/200);for(const i of R8){o.sel[i]=[0,int(110*this.hp[i]),30];o.bar[i]=this.hp[i];o.big[i]=this.E.some(e=>int(e.x/200)===i)?'!':'';o.mute[i]=!!o.big[i]}o.solo[c]=true;o.big[c]='/^\\'}
  art(g){rect(g,0,0,1600,860,'#070b12');for(let i=0;i<70;i++)rect(g,(i*331)%1600,(i*173+this.t*14*(1+i%3))%860,2,2,'#5a6a88');const f=int(this.t*3)%2;for(const q of this.A)if(q.on){const x=this.ax(q),y=this.ay(q),c=['#ff6b8a','#c58aff','#6fc8ff','#7df0a0'][q.r];rect(g,x-26,y-14,52,24,c,5);rect(g,x-16,y-24,32,14,c,4);rect(g,x-14,y-8,8,8,'#070b12');rect(g,x+6,y-8,8,8,'#070b12');rect(g,x-(f?30:22),y+8,8,16,c);rect(g,x+(f?22:14),y+8,8,16,c)}
    for(const i of R8){const h=this.F[i]*110;rect(g,X8(i)-62,700-h,124,h,'#47c46a',10)}for(const s of this.S)rect(g,s.x-3,s.y-18,6,26,'#fff');for(const e of this.E)path(g,[[e.x,e.y-20],[e.x+7,e.y-10],[e.x-7,e.y],[e.x,e.y+10]],'#ff8a5a',5);path(g,[[this.px-34,812],[this.px-34,792],[this.px-8,786],[this.px,764],[this.px+8,786],[this.px+34,792],[this.px+34,812]],'#8ff0ff',0,true)}
});
}
