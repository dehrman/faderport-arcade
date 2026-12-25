'use strict';{
const bg=(g,a,b)=>{const q=g.createLinearGradient(0,0,0,860);q.addColorStop(0,a);q.addColorStop(1,b);rect(g,0,0,1600,860,q)};
const lerpc=(i,n)=>`hsl(${int(i/n*300)} 80% 60%)`;
// ---------- Pong ----------
game({id:'pong',title:'Ghost Pong',short:'PONG',par:100,secs:150,tagline:'Fader 1 is your paddle. Fader 8 plays by itself, against you.',
  how:[['Your paddle','Fader 1 moves the left paddle. Hit the ball near the edge of the paddle to angle it.'],['The ghost','Fader 8 is the opponent, moving on its own. If a friend grabs it, they are playing instead.'],['To win','First to seven.']],
  ai:(g,a,n)=>{if(n%2===0)a.fader(0,1-(g.b.y+60*sin(g.t*3)-90)/680)}},class extends Cab{
  init(){this.p=[0,0];this.nolives=true;this.lives=1;this.two=false;this.rally=0;this.put(0,.5);this.M[7]=.5;this.serve(1)}
  serve(d){this.b={x:800,y:430,vx:d*520,vy:this.R(-260,260)};this.wait=1}
  py(i){return 90+(1-this.F[i])*680}
  onTouch(i,d){if(i===7&&d){this.two=true;this.M[7]=null}}
  tick(dt){if(!this.two){const t=1-(this.b.y-90)/680,v=(.5+.07*this.p[0])*dt;this.M[7]=clamp(this.M[7]+clamp((this.b.vx>0?t:.5)-this.M[7],-v,v))}
    if((this.wait-=dt)>0)return;const b=this.b;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<30&&b.vy<0||b.y>830&&b.vy>0){b.vy*=-1;this.sfx('wall',0,1,b.x)}
    [[0,70,-1],[7,1530,1]].forEach(([i,x,s])=>{if(b.vx*s>0&&abs(b.x-x)<26&&abs(b.y-this.py(i))<105){const o=(b.y-this.py(i))/105;b.vx=-s*min(1250,abs(b.vx)*1.06);b.vy=o*620;this.rally++;this.score+=5;this.sfx(i&&!this.two?'ghosthit':'hit',0,1,b.x);this.flash(i,[127,127,127],.15);this.boom(b.x,b.y,'#fff',8)}});
    if(b.x<-20||b.x>1620){const w=b.x<0?1:0;this.p[w]++;if(!w){this.score+=100;this.good()}else this.bad();if(this.p[w]>=7)return this.end(w?(this.two?'Right side wins':'The ghost wins'):(this.two?'Left side wins':'You beat the ghost'));this.serve(w?-1:1)}}
  show(o){const c=clamp(int(this.b.x/200),0,7);o.sel[c]=[127,127,127];o.big[0]=String(this.p[0]);o.big[7]=String(this.p[1]);o.top[0]='YOU';o.top[7]=this.two?'RIVAL':'GHOST';o.big[c]=o.big[c]||'O';o.bar[0]=this.F[0];o.bar[7]=this.F[7];o.nav=0}
  art(g){rect(g,0,0,1600,860,'#0b2b2a');for(let y=10;y<860;y+=50)rect(g,794,y,12,28,'#1f5a55');txt(g,this.p[0],560,430,300,'#14423f');txt(g,this.p[1],1040,430,300,'#14423f');rect(g,48,this.py(0)-85,24,170,'#ffcf5c',10);g.globalAlpha=this.two?1:.65;rect(g,1528,this.py(7)-85,24,170,this.two?'#ff7f6b':'#bfe9ff',10);g.globalAlpha=1;circ(g,this.b.x,this.b.y,17,'#fff')}
});
// ---------- Breakout ----------
// The eight faders are one springy sheet. V[i] is how fast a hand is lifting fader i, remembered for a moment so the timing is forgiving
const REST=.35,YS=h=>835-h*230;
game({id:'bricks',title:'Breakout',short:'BRICKS',par:900,secs:90,tagline:'Your faders are a trampoline. Snap one up as the ball lands and send it flying.',
  how:[['Bounce','The faders are one springy floor. Snap a fader up just as the ball lands on it for a big hit. A really hard snap sets the ball on fire, and it burns straight through bricks.'],['Steer','The ball bounces off the slope. Raise the fader on one side of it to send it the other way.'],['Hold on','When a lane flashes red, grab that fader or the floor tears there, and a ball in the hole is lost.'],['Bombs','Smash a brick with a fuse and a bomb drops. Snap it back up to blow a hole in the wall. Let it land and it tears the floor.'],['Button bricks','The two lowest rows are the Select, M and S buttons. Each goes dark when you smash it.']],
  ai:(g,a,n)=>{const b=g.b;for(const i of R8){if(g.warn?.l.includes(i))a.hold(i);else if(g.touch[i])a.free(i)}if(n%2)return;const hit=(o,vy)=>{const i=clamp(int(o.x/200),0,7),t=(YS(g.F[i])-o.y)/max(80,vy);if(t<.1&&t>-.05){a.fader(i,min(.95,g.F[i]+.3))}};if(!b.live)a.fader(3,g.F[3]>.6?.2:g.F[3]+.3);else if(b.vy>0){hit(b,b.vy);const e=b.x<300?0:b.x>1300?7:-1;if(e>=0&&b.y>450&&b.y<640)a.fader(e,.6)}for(const m of g.bombs)if(m.vy>0)hit(m,m.vy);for(const i of R8)if(g.F[i]>.7&&n%6===0)a.fader(i,.35)}},class extends Cab{
  init(){this.spd=2.4;this.V=Array(8).fill(0);this.P=[...this.F];this.torn=Array(8).fill(0);this.warn=null;this.nw=9;this.bombs=[];this.wob=Array(8).fill(0);this.rack();this.sit()}
  sit(){this.b={live:false,x:700,y:700,vx:0,vy:0,hot:0,tr:[]};this.sk=0;this.torn.fill(0);this.warn=null;this.nw=8;this.bombs=[]}
  rack(){this.br=[];for(let r=0;r<3;r++)for(const i of R8)this.br.push({x:i*200+8,y:110+r*50,w:184,h:40,r,on:true});for(let k=0;k<min(7,2+this.level);){const q=this.pick(this.br);if(!q.bomb){q.bomb=true;k++}}
    for(const i of R8)this.br.push({x:i*200+8,y:275,w:184,h:46,r:3,on:true,i});for(let k=0;k<16;k++)this.br.push({x:k*100+8,y:335,w:84,h:46,r:4,on:true,i:k>>1,s:k&1})}
  h(x,A=this.F){const p=x/200-.5,i=clamp(int(p),0,6),f=clamp(p-i),v=k=>this.torn[k]>0?0:A[k],b=v(i),c=v(i+1),a=i?v(i-1):b,d=i<6?v(i+2):c;return clamp(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))),-.05,1.05)}
  lift(x){const p=x/200-.5,i=clamp(int(p),0,6),f=clamp(p-i);return max(this.V[i]*(1-f),this.V[i+1]*f,f<.5?this.V[i]*.8:this.V[i+1]*.8)*230}
  onPlay(){if(!this.b.live)this.launch(650)}
  launch(v){Object.assign(this.b,{live:true,vx:this.R(-160,160),vy:-v});this.sfx('launch')}
  smash(h,x){h.on=false;this.score+=10*(5-h.r);this.sfx('brick',this.sk++,1,h.x+h.w/2);this.boom(h.x+h.w/2,h.y+h.h/2,lerpc(h.r,5),10);if(h.i!==undefined)this.flash(h.i,[127,127,127],.12);if(h.bomb)this.bombs.push({x:h.x+h.w/2,y:h.y+30,vx:this.R(-40,40),vy:0})}
  blast(x,y,r){this.boom(x,y,'#ffb040',46,460);this.shake=.35;this.sfx('blast',0,1,x);for(const q of this.br)if(q.on&&abs(q.x+q.w/2-x)<r+q.w/2-40&&abs(q.y+q.h/2-y)<r){q.bomb=false;this.smash(q)}}
  tear(i){if(this.torn[i]>0)return;this.torn[i]=6.5;this.M[i]=0;this.flash(i,[127,0,0],.5);this.sfx('tear',0,1,X8(i));this.boom(X8(i),YS(REST),'#ff6b8a',22)}
  onFader(i){if(this.torn[i]<=0)this.M[i]=REST}
  tick(dt){const b=this.b,G=440;for(const i of R8){const v=this.held(i)?(this.F[i]-this.P[i])/dt:0;this.V[i]=max(v,this.V[i]*Math.exp(-dt*13));this.P[i]=this.F[i];this.wob[i]*=Math.exp(-dt*5);if(this.torn[i]>0&&(this.torn[i]-=dt)<=0){this.sfx('mend');this.flash(i,[0,127,60],.4)}this.M[i]=this.torn[i]>0?0:REST}
    if(b.live&&!this.warn&&(this.nw-=dt)<0){const ok=R8.filter(i=>this.torn[i]<=0),n=min(3,1+int(this.level/2)+(this.rnd()<.3));this.warn={l:ok.map(i=>[this.rnd(),i]).sort((p,q)=>p[0]-q[0]).slice(0,n).map(q=>q[1]),t:1.7};this.sfx('warn')}
    if(this.warn&&(this.warn.t-=dt)<0){let s=0;for(const i of this.warn.l)if(this.held(i)){s++;this.score+=50;this.flash(i,[0,127,60],.4)}else this.tear(i);if(s)this.sfx('saved');this.warn=null;this.nw=max(3.5,9-this.level)*this.R(.8,1.2)}
    if(!b.live){b.y=YS(this.h(b.x))-15;const u=this.lift(b.x);if(u>260)this.launch(600+min(500,u*.4))}
    const T=dt*(1+.07*(this.level-1)),K=6,q=T/K;
    for(let z=0;z<K&&b.live;z++){b.vy+=G*q;b.x+=b.vx*q;b.y+=b.vy*q;if(b.x<16&&b.vx<0||b.x>1584&&b.vx>0)b.vx*=-1,this.sfx('wall',0,1,b.x);if(b.y<92&&b.vy<0)b.vy*=-1,this.sfx('wall',0,1,b.x);
      const ln=clamp(int(b.x/200),0,7),ys=YS(this.h(b.x));if(b.vy>-50&&b.y+15>=ys&&this.torn[ln]<=0&&b.y<ys+70){const m=(YS(this.h(b.x+12))-YS(this.h(b.x-12)))/24,l=hyp(m,1),nx=m/l,ny=-1/l,vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=2*vn*nx;b.vy-=2*vn*ny}
        const u=min(1900,this.lift(b.x)),s=clamp(max(600,abs(b.vy)*.88)+u*.36,600,1230);b.vy=-s;b.vx=clamp(b.vx,-.75*s,.75*s);b.y=ys-15;b.hot=u>1000?5:0;this.sk=0;this.wob[ln]=1;this.sfx(b.hot?'snap':'hit',0,.5+min(.5,s/1500),b.x);this.flash(ln,b.hot?[127,60,0]:[60,60,60],.18);if(b.hot)this.say('Fireball!',clamp(b.x,150,1450),ys-60,'#ffb040');this.boom(b.x,ys,b.hot?'#ff8a2a':'#fff',b.hot?22:6)}
      const h=this.br.find(q=>q.on&&b.x>q.x-14&&b.x<q.x+q.w+14&&b.y>q.y-14&&b.y<q.y+q.h+14);
      if(h){this.smash(h);if(b.hot>0)b.hot--;else{const ox=min(b.x-h.x+14,h.x+h.w+14-b.x),oy=min(b.y-h.y+14,h.y+h.h+14-b.y);if(ox<oy)b.vx=abs(b.vx)*(b.x<h.x+h.w/2?-1:1);else b.vy=abs(b.vy)*(b.y<h.y+h.h/2?-1:1)}}
      if(b.y>900){b.live=false;if(!this.lose('Through the floor'))this.sit();return}}
    if(b.live){b.tr.push([b.x,b.y]);if(b.tr.length>9)b.tr.shift()}else b.tr=[];
    for(const m of[...this.bombs]){m.vy+=(m.up?0:230)*dt;m.x=clamp(m.x+m.vx*dt,20,1580);m.y+=m.vy*dt;const i=clamp(int(m.x/200),0,7),out=()=>this.bombs.splice(this.bombs.indexOf(m),1);if(m.up){if(m.y<100||this.br.some(q=>q.on&&m.x>q.x-10&&m.x<q.x+q.w+10&&m.y<q.y+q.h+12&&m.y>q.y)){out();this.score+=100;this.blast(m.x,m.y,170)}continue}
      if(m.y>900)out();else if(this.torn[i]<=0&&m.y+18>=YS(this.h(m.x))&&m.y<YS(this.h(m.x))+60){if(this.lift(m.x)>330){m.up=true;m.vy=-820;this.wob[i]=1;this.sfx('snap',0,1,m.x);this.say('Returned!',clamp(m.x,150,1450),m.y-70,'#ffe08a')}else{out();this.boom(m.x,m.y,'#ff6b3a',40,380);this.shake=.35;this.sfx('blast',0,1,m.x);this.tear(i)}}}
    if(!this.br.some(q=>q.on)){this.level++;this.score+=300;this.good();this.flashAll([0,127,60]);this.rack();this.sit();this.say('Level '+this.level,800,500)}}
  show(o){const b=this.b,c=clamp(int(b.x/200),0,7),on=int(this.t*9)%2===0;for(const q of this.br)if(q.on){if(q.r===3)o.sel[q.i]=[0,90,60];if(q.r===4)q.s?o.solo[q.i]=true:o.mute[q.i]=true}for(const i of R8)o.bar[i]=this.torn[i]>0?0:this.F[i];
    for(const m of this.bombs){const i=clamp(int(m.x/200),0,7);o.big[i]=m.up?'^':'BOMB';o.inv[i]=!m.up&&on}o.big[c]=o.big[c]||'O';for(const i of R8){if(this.torn[i]>0){o.big[i]='X';o.top[i]='torn';o.sel[i]=[50,0,0]}if(this.warn?.l.includes(i)){o.big[i]='Hold';o.inv[i]=on;o.sel[i]=on?[127,0,0]:[25,0,0]}}if(!b.live){o.top[3]='snap up';o.play=on}}
  art(g){bg(g,'#1a1330','#3b1d4a');for(const q of this.br)if(q.on){rect(g,q.x,q.y,q.w,q.h,q.r===3?'#2fd8a0':q.r===4?(q.s?'#ffc04a':'#ff5a5a'):['#7c6cff','#5aa2ff','#48cfe8'][q.r],8);if(q.bomb){const x=q.x+q.w/2,y=q.y+22;circ(g,x,y,13,'#170c24');path(g,[[x+8,y-9],[x+16,y-17]],'#170c24',4);circ(g,x+17,y-18,3+2*abs(sin(this.t*9+q.x)),'#ffe04a')}}
    const on=int(this.t*9)%2===0,P=x=>YS(this.h(x))+this.wob[clamp(int(x/200),0,7)]*10*sin(this.t*48)*sin((x%200)/200*Math.PI);
    if(this.warn)for(const i of this.warn.l){if(on)rect(g,i*200,400,200,460,'rgba(255,70,60,.3)');txt(g,this.held(i)?'Held':'Hold!',X8(i),560,42,this.held(i)?'#8affb0':'#fff')}
    for(let i=0;i<8;){if(this.torn[i]>0){const y=YS(this.F[i]);txt(g,'Torn '+Math.ceil(this.torn[i]),X8(i),790,30,'#ff8aa0');for(const s of[0,1]){const x=i*200+s*200,z=YS(REST)+30;path(g,[[x,z],[x+(s?-26:26),z+36],[x+(s?-10:10),z+70]],'#ff5c8a',7)}i++;continue}
      let j=i;while(j<8&&!(this.torn[j]>0))j++;const L=[];for(let x=i*200;x<=j*200;x+=10)L.push([x,P(x)]);path(g,[[i*200,870],...L,[j*200,870]],'rgba(255,92,138,.16)',0,true);path(g,L,'#ff5c8a',15);path(g,L,'#ffd0de',4);i=j}
    for(const i of R8)if(!(this.torn[i]>0)){const y=P(X8(i)),v=min(1,this.V[i]/6);path(g,[[X8(i),y+12],[X8(i)-9,y+26],[X8(i)+9,y+42],[X8(i)-9,y+58],[X8(i),y+72],[X8(i),870]],this.held(i)?'#ffb840':'#8a5a9a',5);if(v>.2)path(g,[[X8(i)-34,y+30],[X8(i)-34,y+30+60*v]],'#ffe08a',5),path(g,[[X8(i)+34,y+30],[X8(i)+34,y+30+60*v]],'#ffe08a',5)}
    const b=this.b;b.tr.forEach(([x,y],k)=>circ(g,x,y,14*k/9,b.hot?`rgba(255,120,30,${k/12})`:`rgba(255,224,138,${k/30})`));circ(g,b.x,b.y,b.hot?18:15,b.hot?'#ff8a2a':'#ffe08a');if(b.hot)circ(g,b.x,b.y,9,'#fff3c0');for(const m of this.bombs){circ(g,m.x,m.y,19,'#0d0716');circ(g,m.x,m.y,19,m.up?'#ffe04a':'#ff5a4a',4);circ(g,m.x+13,m.y-19,5+3*abs(sin(this.t*20)),'#ffe04a')}
    if(!b.live&&this.playing)txt(g,'Snap fader 4 up to launch',700,590,38)}
});
// ---------- Rhythm ----------
const SC=[57,60,62,64,67,69,72,74],CH=[45,41,48,43];
// the band, one eighth note at a time: bar chords, so whatever you hit fits over them
const band=(s,k,at,lv)=>{const r=CH[int(k/8)%4],q=k%8,B=(i,n,d,v)=>s.inst(i,n,d,v,at,s.mus);B('hat',0,0,k%2?.5:.9);if(q===0||q===3||q===4||lv>2&&q===7)B('kick',0,0,1);if(k%4===2)B('snare',0,0,1);if(k%32===0)B('crash',0,0,.8);if(k%32>29)B('tom',50-k%2*5,.1,.8);B('bass',r-12,.2,.9);if(q===0)B('gtr',r-5+(r>45?-12:0)+5,.75,.55);else if(q===3||q===6)B('gtr',r+(r>45?-12:0),.22,.5);else B('chug',r+(r>45?-12:0),.1,.45)};
game({id:'hero',title:'Fader Hero',short:'HERO',par:1500,secs:60,tagline:'Eight lanes of notes. Hit the buttons in time, and throw the faders for slides.',
  how:[['Notes','Press the Select button as a round note reaches the line.'],['Slides','For a tall arrow, shove that fader up as it reaches the line, then let it drop back.'],['Encore','Finish the song and the faders play it back to you, then the next song is faster.']],
  ai:(g,a,n)=>{for(const q of g.N)if(!q.d&&abs(q.t-g.c)<.03){if(q.f)a.fader(q.i,.9);else a.sel(q.i);break}}},class extends Cab{
  init(){this.rock=.6;this.lives=1;this.nolives=true;this.combo=0;this.pump=Array(8).fill(0);this.arm=Array(8).fill(true);this.song()}
  song(){const b=60/(96+10*this.level);this.b=b;this.N=[];let p=3;const mot=Array.from({length:8},()=>[this.rnd(),this.I(5)-2]);for(let k=8;k<72;k++){const m=mot[k%8],dens=.45+.05*min(6,this.level);if(k%4===0||m[0]<dens){p=clamp(p+(m[1]||1),0,7);if(k%16===0)p=[0,4,1,5][int(k/16)%4];const last=this.N.filter(q=>q.i===p).at(-1);this.N.push({t:k*b,i:p,f:k%8===7&&(!last||last.t<(k-3)*b),d:false});if(this.level>2&&this.rnd()<.15)this.N.push({t:(k+.5)*b,i:(p+2)%8,f:false,d:false})}}this.c=0;this.len=74*b;this.bk=-1;this.rep=null}
  judge(q){const e=abs(q.t-this.c);q.d=true;this.combo++;this.score+=(e<.06?100:60)*(1+min(3,int(this.combo/10)));this.rock=min(1,this.rock+.03);if(!this.s.tune)this.sfx('hit');this.s.inst('solo',SC[q.i]+12,.32,.8);this.pump[q.i]=.12;this.flash(q.i,[127,127,127],.15);this.boom(X8(q.i),730,lerpc(q.i,8),14);if(e<.06)this.say('Perfect',X8(q.i),650)}
  find(i,f){return this.N.find(q=>!q.d&&q.i===i&&q.f===f&&abs(q.t-this.c)<.16)}
  onSel(i){if(this.rep)return;const q=this.find(i,false);if(q)this.judge(q);else{this.combo=0;this.rock-=.02;this.sfx('miss')}}
  onFader(i,v){if(this.rep)return;if(v>.6&&this.arm[i]){this.arm[i]=false;const q=this.find(i,true);if(q)this.judge(q)}if(v<.3)this.arm[i]=true}
  tick(dt){for(const i of R8){this.pump[i]-=dt;this.M[i]=this.pump[i]>0?(this.rep?.7:.3):0;if(this.F[i]<.3)this.arm[i]=true}
    this.c+=dt*(this.rep?2:1);if(this.c<this.len)for(const sp=this.rep?2:1;(this.bk+1)*this.b/2<this.c+.13*sp;){const k=++this.bk,at=(k*this.b/2-this.c)/sp;if(at>-.05&&this.s.tune)band(this.s,k,max(0,at),this.level)}
    if(this.rep){for(const q of this.N)if(!q.r&&q.t<=this.c){q.r=true;this.pump[q.i]=.13;this.lit=q.i;this.flash(q.i,hsv(q.i/8),.15);this.s.inst('solo',SC[q.i]+12,.2,.7)}if(this.c>this.len*.45){this.level++;this.song()}return}
    for(const q of this.N)if(!q.d&&this.c-q.t>.16){q.d=true;q.miss=true;if(this.combo>4)this.sfx('miss');this.combo=0;this.rock-=.07;this.flash(q.i,[90,0,0],.2)}
    if(this.rock<=0)return this.end('Booed off stage');if(this.c>this.len){this.score+=1000;this.good();this.rep=true;this.c=6*this.b;this.bk=11;for(const q of this.N)q.r=q.t<this.c}}
  show(o){for(const q of this.N){const e=q.t-this.c;if(!q.d&&e<.9&&e>-.16){o.sel[q.i]=hsv(q.i/8,1,clamp(1-e));o.big[q.i]=q.f?'/|\\':'O';o.bar[q.i]=1-e/.9;if(q.f)o.mute[q.i]=true}}o.mix=1+min(4,int(this.combo/10));o.hull=Math.ceil(this.rock*6);o.nav=0;if(this.rep)o.spell('ENCORE')}
  art(g){bg(g,'#12061f','#4a1040');const Y=t=>740-(t-this.c)*430;for(const i of R8){rect(g,i*200+6,0,188,860,`hsla(${i*37} 80% 60% / .08)`);circ(g,X8(i),740,58,`hsl(${i*37} 70% 60%)`,6);txt(g,i+1,X8(i),822,32,'#cdb6d8')}
    for(const q of this.N){const y=Y(q.t);if(q.d||y<-80||y>900)continue;const c=`hsl(${q.i*37} 85% 62%)`,x=X8(q.i);if(q.f){path(g,[[x,y-85],[x+52,y-20],[x+22,y-20],[x+22,y+50],[x-22,y+50],[x-22,y-20],[x-52,y-20]],c);}else{circ(g,x,y,46,c);circ(g,x,y,20,'#fff')}}
    rect(g,500,28,600,22,'rgba(255,255,255,.18)',11);rect(g,500,28,600*clamp(this.rock),22,this.rock<.3?'#ff5a5a':'#5af0a0',11);if(this.combo>4&&!this.rep)txt(g,this.combo+' in a row',800,95,44);if(this.rep)txt(g,'Encore! Watch the faders',800,430,80,'#ffcf5c')}
});
// ---------- Lunar Lander ----------
game({id:'lander',title:'Lunar Lander',short:'LANDER',par:300,tagline:'Fader 1 is thrust, a knob is rotation, and your fuel gauge is a fader that sinks.',
  how:[['Fly','Push fader 1 up for thrust. Turn either knob to tilt the ship.'],['Fuel','Fader 8 is the fuel gauge. It drops as you burn.'],['Land','Touch down on a bright pad slowly and upright. Small pads pay more.']],
  ai:(g,a,n)=>{if(n%2)return;const s=g.p,dx=g.pads[0].x-s.x,wv=clamp(dx*.35,-70,70),wa=clamp((wv-s.vx)*.02,-.5,.5),low=g.gy(s.x)-s.y;a.knob(1,clamp((wa-s.a)/.06,-3,3));const far=abs(dx)>45,vy=far&&low<260?-25:min(75,max(20,low*.32));a.fader(0,clamp(.36+(s.vy-vy)*.03)/cos(s.a))}},class extends Cab{
  init(){this.site();this.reset()}
  site(){this.gr=[];for(let i=0;i<=32;i++)this.gr.push(this.R(560,790));this.pads=[];for(const[w,m]of[[2,1],[1,3]]){let k;do k=3+this.I(26);while(this.pads.some(p=>abs(p.k-k)<5));const y=this.gr[k];for(let j=0;j<=w;j++)this.gr[k+j]=y;this.pads.push({k,x:k*50+w*25,w:w*50,y,m})}this.fuel=1}
  reset(){this.p={x:200,y:120,vx:60,vy:0,a:0};this.put(0,0);this.wait=0}
  gy(x){const p=clamp(x/50,0,31.99),i=int(p);return this.gr[i]+(this.gr[i+1]-this.gr[i])*(p-i)}
  onKnob(k,d){this.p.a=clamp(this.p.a+d*.06,-1.6,1.6)}
  tick(dt){const s=this.p;this.M[7]=this.fuel;if(this.wait>0){if((this.wait-=dt)<=0){if(this.won){this.level++;this.site()}this.reset()}return}
    const th=this.fuel>0?this.F[0]:0;this.fuel=max(0,this.fuel-th*dt*(.028+.003*this.level));this.th=th;s.vx+=th*100*sin(s.a)*dt;s.vy+=(36+2*this.level-th*100*cos(s.a))*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.x<20||s.x>1580){s.x=clamp(s.x,20,1580);s.vx*=-.4}if(s.y<20){s.y=20;s.vy=max(0,s.vy)}
    if(s.y+30>=this.gy(s.x)){const p=this.pads.find(p=>abs(s.x-p.x)<p.w/2-4),soft=s.vy<62&&abs(s.vx)<42&&abs(s.a)<.35;this.won=!!p&&soft;this.wait=1.8;if(this.won){const q=150*p.m+int(this.fuel*200);this.score+=q;this.say('+'+q,s.x,s.y-60);this.good();this.flashAll([0,127,60])}else{this.boom(s.x,s.y,'#ffb05a',50,380);this.dead=true;this.fuel=max(.35,this.fuel);if(this.lose('Crashed'))return}}
  }
  show(o){const s=this.p;o.big[0]=int(this.F[0]*99)+'%';o.top[0]='thrust';o.big[7]=int(this.fuel*99)+'%';o.top[7]='fuel';o.inv[7]=this.fuel<.2;o.top[2]='down';o.big[2]=int(s.vy);o.inv[2]=s.vy>62;o.top[3]='across';o.big[3]=int(abs(s.vx));o.inv[3]=abs(s.vx)>42;o.top[4]='tilt';o.big[4]=int(s.a*57);for(const p of this.pads)o.sel[clamp(int(p.x/200),0,7)]=[0,90,60];o.sel[clamp(int(s.x/200),0,7)]=[127,127,127]}
  art(g){rect(g,0,0,1600,860,'#05070f');for(let i=0;i<90;i++)rect(g,(i*397)%1600,(i*211)%600,2+i%2,2+i%2,'#9fb0d8');circ(g,1330,170,80,'#3f6fae');circ(g,1310,150,40,'#5f9f78');
    path(g,[[0,860],...this.gr.map((y,i)=>[i*50,y]),[1600,860]],'#8b8f9c',0,true);for(const p of this.pads){rect(g,p.x-p.w/2,p.y-5,p.w,12,'#7dffb0');txt(g,'x'+p.m,p.x,p.y+34,28,'#0b2a18')}
    if(this.wait>0&&!this.won)return;const s=this.p;if(this.th>.03&&!(this.wait>0))path(g,spin([[-9,22],[0,30+50*this.th+8*sin(this.t*50)],[9,22]],s.a,s.x,s.y),'#ffb03a',0,true);path(g,spin([[-20,24],[-12,10],[12,10],[20,24]],s.a,s.x,s.y),'#c9ced8',5);path(g,spin([[-15,12],[-17,-8],[-8,-22],[8,-22],[17,-8],[15,12]],s.a,s.x,s.y),'#f0f2f6',0,true);circ(g,...spin([[0,-6]],s.a,s.x,s.y)[0],7,'#3f6fae')}
});
// ---------- Missile Command ----------
game({id:'missile',title:'Missile Command',short:'MISSILE',par:600,tagline:'Set the height with a fader and fire with Select. Save the cities.',
  how:[['Aim','Each fader sets how high the shot above that city will burst.'],['Fire','Press Select to launch. Catch missiles inside the blast.'],['Cities','An M light is a living city. When it goes dark, it is gone.']],
  ai:(g,a,n)=>{if(n%7)return;const m=[...g.E].filter(e=>e.y>60).sort((p,q)=>q.y-p.y).find(e=>!g.S.some(s=>abs(s.i*200+100-e.x)<110)&&!g.B.some(b=>hyp(b.x-e.x,b.y-e.y)<130));if(!m)return;const y=m.y+m.vy*.45,x=m.x+m.vx*.45,i=clamp(int(x/200),0,7);if(g.re[i]>0)return;a.fader(i,(720-y)/600);a.sel(i)}},class extends Cab{
  init(){this.city=Array(8).fill(true);this.S=[];this.B=[];this.E=[];this.re=Array(8).fill(0);this.left=10;this.n=1;this.nolives=true;for(const i of R8)this.M[i]=null}
  onFader(i){this.M[i]=null}
  onSel(i){if(this.re[i]>0)return;this.re[i]=.45;this.S.push({i,y:760,ty:720-this.F[i]*600});this.sfx('fire',0,1,X8(i))}
  tick(dt){for(const i of R8)this.re[i]-=dt;
    if((this.n-=dt)<=0&&this.left>0){this.left--;const c=this.pick(R8.filter(i=>this.city[i])),x=this.R(50,1550),v=60+11*this.level,T=780/v;this.E.push({x,y:0,sx:x,vx:(X8(c)-x)/T,vy:v,c});this.n=this.R(.4,2)/(1+.13*this.level)}
    for(const s of[...this.S]){s.y-=1300*dt;if(s.y<=s.ty){this.S.splice(this.S.indexOf(s),1);this.B.push({x:X8(s.i),y:s.ty,l:1.1});this.sfx('burst',0,1,X8(s.i))}}
    for(const b of this.B)b.l-=dt;this.B=this.B.filter(b=>b.l>0);
    for(const e of[...this.E]){e.x+=e.vx*dt;e.y+=e.vy*dt;if(this.B.some(b=>hyp(b.x-e.x,b.y-e.y)<this.rad(b))){this.E.splice(this.E.indexOf(e),1);this.score+=25;this.sfx('zap',0,1,e.x);this.boom(e.x,e.y)}else if(e.y>775){this.E.splice(this.E.indexOf(e),1);this.boom(e.x,e.y,'#ff6b3a',40);if(this.city[e.c]){this.city[e.c]=false;this.bad();this.shake=.35;this.flash(e.c,[127,0,0],.7);if(!this.city.some(Boolean))return this.end('The cities are gone')}}}
    if(!this.left&&!this.E.length){this.score+=100*this.city.filter(Boolean).length;this.level++;this.left=9+3*this.level;this.n=2.5;this.good();this.say('Wave '+this.level,800,380)}}
  rad(b){return 105*sin(min(1,(1.1-b.l)/.9)*Math.PI*.75)}
  show(o){for(const i of R8){o.mute[i]=this.city[i];const e=this.E.filter(e=>int(e.x/200)===i).sort((a,b)=>b.y-a.y)[0];o.sel[i]=e?mix([20,50,0],[127,0,0],e.y/780):this.re[i]>0?[0,0,0]:[0,30,60];o.bar[i]=this.F[i];o.big[i]=e?'V':'';o.top[i]=e?int((780-e.y)/8)+' m':''}o.nav=this.city.filter(Boolean).length}
  art(g){bg(g,'#0a0b24','#5a1f3a');for(const i of R8){const x=X8(i),y=720-this.F[i]*600;g.globalAlpha=.55;path(g,[[x-28,y],[x+28,y]],'#8ff',3);path(g,[[x,y-28],[x,y+28]],'#8ff',3);g.globalAlpha=1;if(this.city[i])[[-60,44],[-34,70],[-6,52],[20,82],[46,40]].forEach(([d,h],k)=>rect(g,x+d,812-h,24,h,k%2?'#ffd27a':'#f0a85a'));else rect(g,x-60,804,130,8,'#3a2430')}rect(g,0,810,1600,50,'#1c0d1c');
    for(const e of this.E){path(g,[[e.sx,0],[e.x,e.y]],'rgba(255,110,90,.55)',4);circ(g,e.x,e.y,8,'#fff')}for(const s of this.S)path(g,[[X8(s.i),s.y],[X8(s.i),s.y+50]],'#9ff',6);for(const b of this.B){circ(g,b.x,b.y,this.rad(b),'rgba(255,190,90,.55)');circ(g,b.x,b.y,this.rad(b)*.6,'#fff3cf')}}
});
// ---------- Tetris ----------
const PC=[[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,1],[1,1],[1,0],[2,0]],[[0,0],[1,0],[1,1],[2,1]]],PCC=['#4fd8f0','#ffd24a','#b57cff','#5a86ff','#ff9a4a','#5fe07a','#ff5f6d'];
const norm=c=>{const x=min(...c.map(p=>p[0])),y=min(...c.map(p=>p[1]));return c.map(p=>[p[0]-x,p[1]-y])},rot=c=>norm(c.map(([x,y])=>[-y,x]));
game({id:'blocks',title:'Stack',short:'STACK',par:500,secs:120,tagline:'Falling blocks, eight columns. Your faders rise with the stack.',
  how:[['Move','Turn the big knob to slide the piece, or press Select to jump to a column.'],['Turn','Turn the small knob, or push it in, to rotate.'],['Drop','Push the big knob in. The faders show how high each column is.']],
  ai:(g,a,n)=>{if(n%4)return;if(g.plan!==g.id){g.plan=g.id;let b=-1e9,c=g.c;g.best_=[0,0];for(let r=0;r<4;r++){const w=max(...c.map(p=>p[0]));for(let x=0;x<=7-w;x++){let y=0;while(g.fits(c,x,y+1))y++;const B=g.B.map(r=>[...r]);for(const[u,v]of c)if(y+v<14)B[y+v][x+u]=1;let ln=0,ho=0,hh=0;for(const r of B)if(r.every(Boolean))ln++;for(let q=0;q<8;q++){let s=false;for(let k=0;k<14;k++){if(B[k][q]){if(!s)hh+=(14-k)**1.5;s=true}else if(s)ho++}}const v=ln*30-ho*14-hh;if(v>b){b=v;g.best_=[r,x]}}c=rot(c)}g.rt=g.best_[0]}if(g.rt){g.rt--;a.btn(0x5c)}else if(g.x_!==g.best_[1])a.knob(1,2*sgn(g.best_[1]-g.x_));else a.play()}},class extends Cab{
  smallPush=0x5c;
  init(){this.B=Array.from({length:14},()=>Array(8).fill(0));this.lines=0;this.lives=1;this.nolives=true;this.nx=this.I(7);this.id=0;this.acc=0;this.ac0=0;this.spawn()}
  spawn(){this.k=this.nx;this.nx=this.I(7);this.c=PC[this.k];this.x_=2;this.y_=0;this.id++;this.f=0;return this.fits(this.c,this.x_,0)}
  fits(c,x,y){return c.every(([u,v])=>x+u>=0&&x+u<8&&y+v<14&&(y+v<0||!this.B[y+v][x+u]))}
  move(d){if(this.fits(this.c,this.x_+d,this.y_)){this.x_+=d;this.sfx('move')}}
  turn(){const c=rot(this.c);for(const d of[0,-1,1,-2])if(this.fits(c,this.x_+d,this.y_)){this.c=c;this.x_+=d;this.sfx('turn');return}}
  onKnob(k,d){if(k){this.acc+=d;while(abs(this.acc)>=2){this.move(sgn(this.acc));this.acc-=2*sgn(this.acc)}}else{this.ac0+=d;if(abs(this.ac0)>=3){this.turn();this.ac0=0}}}
  onBtn(n){if(n===0x5c||n===0x5b)this.turn()}
  onSel(i){const w=max(...this.c.map(p=>p[0])),x=min(i,7-w);let s=sgn(x-this.x_);while(s&&this.x_!==x&&this.fits(this.c,this.x_+s,this.y_)){this.x_+=s;this.sfx('move')}}
  onPlay(){while(this.fits(this.c,this.x_,this.y_+1)){this.y_++;this.score++}this.lock()}
  lock(){for(const[u,v]of this.c)this.B[this.y_+v][this.x_+u]=this.k+1;this.hit();const full=this.B.filter(r=>r.every(Boolean)).length;if(full){this.B=this.B.filter(r=>!r.every(Boolean));while(this.B.length<14)this.B.unshift(Array(8).fill(0));this.lines+=full;this.score+=[0,100,300,600,1000][full]*this.level;this.level=1+int(this.lines/6);this.good(full);this.flashAll([127,127,127],.25)}if(!this.spawn())this.end('Stacked out')}
  tick(dt){this.f+=dt;if(this.f>max(.1,.75-.06*this.level)){this.f=0;if(this.fits(this.c,this.x_,this.y_+1))this.y_++;else this.lock()}for(const i of R8){const k=this.B.findIndex(r=>r[i]);this.M[i]=k<0?0:(14-k)/14}}
  show(o){for(const[u]of this.c)o.sel[this.x_+u]=[0,100,127];for(const i of R8){o.bar[i]=this.F[i];if(this.F[i]>.7)o.mute[i]=int(this.t*6)%2===0}o.top[3]='LINES';o.top[4]=this.lines;o.top[0]='next';o.big[0]=['IIII','OO','T','J','L','S','Z'][this.nx];o.nav=min(8,this.level)}
  art(g){rect(g,0,0,1600,860,'#141a2e');const S=58,X=568,Y=24;rect(g,X-10,Y-10,S*8+20,S*14+20,'#0a0e1c',8);const cell=(x,y,c)=>{rect(g,X+x*S+2,Y+y*S+2,S-4,S-4,c,7)};for(let y=0;y<14;y++)for(let x=0;x<8;x++)this.B[y][x]?cell(x,y,PCC[this.B[y][x]-1]):rect(g,X+x*S+2,Y+y*S+2,S-4,S-4,'#121932',7);
    let y=this.y_;while(this.fits(this.c,this.x_,y+1))y++;g.globalAlpha=.25;for(const[u,v]of this.c)cell(this.x_+u,y+v,PCC[this.k]);g.globalAlpha=1;for(const[u,v]of this.c)cell(this.x_+u,this.y_+v,PCC[this.k]);txt(g,'Next',1230,140,38,'#aab4d6');for(const[u,v]of PC[this.nx])rect(g,1150+u*52,190+v*52,48,48,PCC[this.nx],7);txt(g,'Lines '+this.lines,1230,400,42);txt(g,'Level '+this.level,1230,460,42)}
});
// ---------- Space Invaders ----------
game({id:'invade',title:'Space Invaders',short:'INVADE',par:500,tagline:'Your faders are the shields. Every hit knocks one down.',
  how:[['Move','Turn the big knob to slide your ship.'],['Fire','Push the big knob in. Hold your nerve: only three shots at once.'],['Shields','Each fader is a shield. Enemy fire shoves it down, and your own shots do too.']],
  ai:(g,a,n)=>{const f=g.A.filter(q=>q.on).sort((p,q)=>q.r-p.r||abs(g.ax(p)-g.px)-abs(g.ax(q)-g.px))[0];if(!f)return;const dan=g.E.find(e=>e.y>560&&abs(e.x-g.px)<50&&g.hp[clamp(int(e.x/200),0,7)]<.05);let tx=g.ax(f)+g.dir*40;if(dan)tx=g.px+(dan.x>g.px?-120:120);a.knob(1,clamp((tx-g.px)/18,-3,3));if(n%10===0&&abs(tx-g.px)<60)a.play()}},class extends Cab{
  init(){this.px=800;this.hp=Array(8).fill(.8);this.wave()}
  wave(){this.A=[];for(let r=0;r<4;r++)for(let c=0;c<9;c++)this.A.push({r,c,on:true});this.ox=120;this.oy=100+20*min(5,this.level);this.dir=1;this.S=[];this.E=[];this.n=1}
  ax(q){return this.ox+q.c*110}  ay(q){return this.oy+q.r*75}
  onKnob(k,d){this.px=clamp(this.px+d*22,40,1560)}
  onPlay(){if(this.S.length<3){this.S.push({x:this.px,y:770});this.sfx('fire',0,1,this.px)}}
  sh(p){const i=clamp(int(p.x/200),0,7),h=this.hp[i];if(h>.02&&abs(p.x-X8(i))<62&&p.y>700-h*110&&p.y<705){this.hp[i]=max(0,h-.13);this.flash(i,[127,60,0],.15);this.boom(p.x,p.y,'#6fe08a',8);this.sfx('shield',0,1,p.x);return true}}
  tick(dt){const L=this.A.filter(q=>q.on),v=(28+9*this.level)*(1+2.4*(1-L.length/36));this.ox+=this.dir*v*dt;const xs=L.map(q=>this.ax(q));if(max(...xs)>1550&&this.dir>0||min(...xs)<50&&this.dir<0){this.dir*=-1;this.oy+=22;this.sfx('step')}
    if((this.n-=dt)<=0){const q=this.pick(L);this.E.push({x:this.ax(q),y:this.ay(q)+20});this.n=this.R(.4,1.5)/(1+.12*this.level)}
    for(const s of[...this.S]){s.y-=900*dt;const h=L.find(q=>q.on&&abs(this.ax(q)-s.x)<38&&abs(this.ay(q)-s.y)<28);if(h){h.on=false;this.score+=10*(5-h.r);this.boom(s.x,s.y,'#ffe27a');this.sfx('squish',3-h.r,1,s.x)}if(h||s.y<0||this.sh(s))this.S.splice(this.S.indexOf(s),1)}
    for(const e of[...this.E]){e.y+=(300+15*this.level)*dt;const hit=abs(e.x-this.px)<34&&e.y>765&&e.y<815;if(hit||e.y>860||this.sh(e))this.E.splice(this.E.indexOf(e),1);if(hit){this.boom(this.px,790,'#fff',40);this.E=[];if(this.lose('Ship destroyed'))return}}
    for(const i of R8)this.M[i]=this.hp[i];if(L.some(q=>q.on&&this.ay(q)>690))return this.end('They landed');if(!this.A.some(q=>q.on)){this.level++;this.score+=200;this.hp=this.hp.map(h=>min(.8,h+.3));this.good();this.wave()}}
  show(o){const c=int(this.px/200);for(const i of R8){o.sel[i]=[0,int(110*this.hp[i]),30];o.bar[i]=this.hp[i];o.big[i]=this.E.some(e=>int(e.x/200)===i)?'!':'';o.mute[i]=!!o.big[i]}o.solo[c]=true;o.big[c]='/^\\'}
  art(g){rect(g,0,0,1600,860,'#070b12');for(let i=0;i<70;i++)rect(g,(i*331)%1600,(i*173+this.t*14*(1+i%3))%860,2,2,'#5a6a88');const f=int(this.t*3)%2;for(const q of this.A)if(q.on){const x=this.ax(q),y=this.ay(q),c=['#ff6b8a','#c58aff','#6fc8ff','#7df0a0'][q.r];rect(g,x-26,y-14,52,24,c,5);rect(g,x-16,y-24,32,14,c,4);rect(g,x-14,y-8,8,8,'#070b12');rect(g,x+6,y-8,8,8,'#070b12');rect(g,x-(f?30:22),y+8,8,16,c);rect(g,x+(f?22:14),y+8,8,16,c)}
    for(const i of R8){const h=this.F[i]*110;rect(g,X8(i)-62,700-h,124,h,'#47c46a',10)}for(const s of this.S)rect(g,s.x-3,s.y-18,6,26,'#fff');for(const e of this.E)path(g,[[e.x,e.y-20],[e.x+7,e.y-10],[e.x-7,e.y],[e.x,e.y+10]],'#ff8a5a',5);path(g,[[this.px-34,812],[this.px-34,792],[this.px-8,786],[this.px,764],[this.px+8,786],[this.px+34,792],[this.px+34,812]],'#8ff0ff',0,true)}
});
}
