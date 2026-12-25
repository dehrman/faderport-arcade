'use strict';{
const NAMES=['KRAKEN','HYDRA','SCYLLA','LEVIATHAN','CTHULHU'],MAXAMMO=8,CHARGE=12;
// ---------- game ----------
const lane=()=>({h:0,vis:0,st:'calm',t:0,touch:false,lastpb:-9,pod:null,podmax:1,flash:0,fc:[0,0,0],grab:false,bot:false});
class Kraken{
  constructor(dev,snd,opt={}){Object.assign(this,{d:dev,s:snd,t:0,L:R8.map(lane),bot:false,rnd:opt.rnd||Math.random,persist:!opt.test,exit:opt.exit||(()=>{}),score:0,hull:0,wave:1,combo:0,ammo:0,aim:3,shots:[],eye:3,open:false,acc:0,ouch:-1,rage:0,hp:1,maxhp:1,lastf:-9,botnext:0});
    this.save={best:0,learned:!!opt.learned};if(this.persist)try{Object.assign(this.save,JSON.parse(localStorage['arcade.kraken']||'{}'))}catch{}
    this.stats={bites:0,pods:0,hits:0,repels:0,rages:0};this.go('title')}
  go(s){this.state=s;this.st0=this.t;this.stage=0}
  get el(){return this.t-this.st0}
  get mult(){return Math.min(5,1+int(this.combo/5))}
  uni(a,b){return a+(b-a)*this.rnd()}
  pick(a){return a[int(this.rnd()*a.length)]}
  // input
  midi(b){const k=b[0]&0xF0,c=b[0]&15;
    if(k===0xE0&&c<8){const l=this.L[c],v=(b[1]|b[2]<<7)/16383;l.h=l.vis=v;l.lastpb=this.t;this.d.moved(c,v);this.awake()}
    else if(k===0x90&&b[1]>=104&&b[1]<=111){this.L[b[1]-104].touch=b[2]>0;this.d.moved(b[1]-104);this.awake()}
    else if(k===0x90&&b[2]>=64)this.press(b[1]);
    else if(k===0xB0&&(b[1]===0x3c||b[1]===0x10))this.turn(b[2]&0x40?-1:1)}
  awake(){if(this.state==='title'&&this.el>60)this.st0=this.t-3}
  turn(d){this.acc+=d;if(Math.abs(this.acc)>=2){this.aim=clamp(this.aim+Math.sign(this.acc),0,7);this.acc=0}}
  held(l){return l.touch||this.t-l.lastpb<.2}
  press(n){
    if(n===MUTECLR){this.s.on=!this.s.on;return}
    if(this.state==='title'){if(n===STOP)return this.exit();if([PLAY,REC,LOOP].includes(n)){this.bot=n===LOOP;this.start(n===REC||(!this.save.learned&&n===PLAY))}return}
    if(this.bot&&(n===PLAY||n===STOP)){this.bot=false;return n===PLAY?this.start(!this.save.learned):this.title()}
    if(this.state==='pause'){if(n===PLAY){this.state=this.was;this.st0=this.t-this.wasel}else if(n===STOP)this.title();return}
    if(n===STOP){this.was=this.state;this.wasel=this.el;const s=this.stage;this.go('pause');this.stage=s;return}
    if(this.state==='over'){if(this.el>3&&n===PLAY)this.start(false);return}
    if(this.state==='learn'&&n===REC)return this.learned();
    if(this.state!=='play'&&this.state!=='learn')return;
    if(n>=SEL&&n<SEL+8)this.pop(n-SEL);else if(n>=SOLO&&n<SOLO+8){this.aim=n-SOLO;this.fire()}else if(n===PLAY)this.fire();else if(n===LOOP)this.depth()}
  // actions
  title(){for(const l of this.L){l.st='calm';l.pod=null;l.h=0;if(l.bot)l.touch=l.bot=false}this.shots=[];this.go('title')}
  start(learn){this.L=this.L.map(o=>Object.assign(lane(),{touch:o.touch&&!o.bot,vis:o.vis}));Object.assign(this,{score:0,hull:6,combo:0,ammo:3,shots:[],wave:1});this.newwave();if(learn)this.go('learn')}
  learned(){this.save.learned=true;this.store();this.start(false)}
  store(){if(this.persist)try{localStorage['arcade.kraken']=JSON.stringify(this.save)}catch{}}
  newwave(){const t=this.t;this.maxhp=this.hp=Math.min(16,4+2*this.wave);Object.assign(this,{raged:false,rage:0,ntent:t+3,npod:t+5,neye:0,open:false,shut:t+2});this.go('intro');for(const l of this.L){l.st='calm';l.h=0;l.pod=null}this.s.n(4,31,100,1.6);this.s.n(4,37,90,1.6,.4)}
  add(p){this.combo++;this.score+=p*this.mult}
  flash(i,c,t=.35){this.L[i].flash=t;this.L[i].fc=c}
  hurt(i){this.hull--;this.combo=0;this.stats.bites++;for(const j of R8)this.flash(j,[127,0,0],.5+Math.abs(i-j)*.05);this.s.n(3,30,120,.6);this.s.n(2,40,110,.5);
    if(this.hull<=0&&this.state==='play'){this.newbest=this.score>this.save.best;if(!this.bot){this.save.best=Math.max(this.score,this.save.best);this.store()}this.go('over');this.s.n(4,24,120,3)}}
  repel(i){const l=this.L[i];l.st='stun';l.t=1.2;l.h=0;this.add(100);this.ammo=Math.min(MAXAMMO,this.ammo+1);this.flash(i,[20,127,127]);this.stats.repels++;this.s.n(0,34+i,120,.2);this.s.n(1,74+i,70,.3);if(this.state==='learn'&&this.stage===0){this.stage=1;this.st1=this.t}}
  pop(i){const l=this.L[i];if(l.pod!==null){this.add(50+int(100*l.pod/l.podmax));l.pod=null;this.flash(i,[127,127,127],.25);this.stats.pods++;this.s.n(1,72+Math.min(24,this.combo),100,.25);if(this.state==='learn'&&this.stage===1){this.stage=2;this.ammo=Math.max(this.ammo,3)}}
    else if(this.state==='play'){this.combo=0;this.s.n(0,28,60,.1)}}
  fire(){if(this.ammo<=0)return this.s.n(0,26,70,.1);if(this.state==='play')this.ammo--;this.shots.push([this.aim,0]);this.s.n(2,80,100,.2)}
  depth(){if(this.combo<CHARGE)return;this.combo-=CHARGE;this.s.n(3,28,127,1);this.s.n(2,30,127,1);this.L.forEach((l,i)=>{if(l.st==='rise'||l.st==='warn'){l.st='stun';l.t=2;l.h=0;this.score+=100}l.pod=null;this.flash(i,[127,127,127],.4+.08*Math.abs(i-3.5))})}
  hiteye(){this.add(500);this.hp--;this.stats.hits++;this.open=false;this.shut=this.t+.9;this.ouch=this.t+.7;this.s.n(3,45,120,.5);this.s.n(1,60,110,.6);for(const j of R8)this.flash(j,[127,40,127],.15+.06*Math.abs(j-this.eye));
    if(this.state==='learn')return this.learned();
    if(this.hp<=0){this.score+=1000*this.wave;this.go('win');[60,64,67,72,76,79,84].forEach((n,k)=>this.s.n(3,n,110,.3,k*.13))}}
  // rules
  step(dt){this.t+=dt;if(this.state==='pause'){this.shiftTimers(dt);return}
    const e=this.el,L=this.L;for(const l of L)l.flash=Math.max(0,l.flash-dt);
    if(this.state==='title')L.forEach((l,i)=>l.h=e>60?0:clamp(.35+.3*sin(this.t*1.3+i*.75)));
    else if(this.state==='intro'){L.forEach((l,i)=>l.h=e<2.4?.45*Math.max(0,sin(e*3-i*.35)):0);if(e>2.8)this.state='play'}
    else if(this.state==='win'){L.forEach((l,i)=>l.h=e<1?clamp(1-e*1.5):e<3.2?.9*Math.abs(sin((e-1)*3+i*.4)):0);if(e>4){this.wave++;this.hull=Math.min(6,this.hull+1);this.ammo=Math.max(this.ammo,2);this.newwave()}}
    else if(this.state==='over'){for(const l of L){l.h=e<2.6?1:0;l.pod=null}if(e>14)this.title()}
    else{if(this.bot)this.think(dt);for(const f of['tent','pods','eyeshots'])if(this.state==='play'||this.state==='learn')this[f](dt)}}
  shiftTimers(dt){for(const k of['ntent','npod','neye','shut','rage','ouch','st1'])if(this[k])this[k]+=dt}      // a pause must not let events pile up
  grow(i,size,beat,warn=.6){Object.assign(this.L[i],{st:'warn',t:warn,stepsize:size,beat,h:0,grab:false})}
  tent(dt){const w=this.wave,g=this;
    for(const i of R8){const l=this.L[i],held=this.held(l);
      if(l.st==='warn'){l.t-=dt;if(l.t<=0){l.st='rise';l.t=0}}
      else if(l.st==='rise'){
        if(l.h<.05&&(held||l.grab)){this.repel(i);continue}
        if(held){l.grab=true;continue}
        l.grab=false;l.t-=dt;if(l.t<=0){l.h=Math.min(1,l.h+l.stepsize*this.uni(.7,1.3));l.t=l.beat;this.s.n(0,26+l.h*22,40+50*l.h,.12);if(l.h>=1){l.st='bite';l.t=.45}}}
      else if(l.st==='bite'){
        if(held&&l.h<.9){l.st='rise';l.t=l.beat;l.grab=true;continue}
        l.t-=dt;if(l.t<=0){if(this.state==='learn'){l.st='rise';l.h=.5;continue}
          l.st='stun';l.t=1.5;l.h=0;const r=this.t<=this.rage;if(!r||!this.ragehit)this.hurt(i);if(r)this.ragehit=true;if(this.state==='over')return}}
      else if(l.st==='stun'){l.t-=dt;if(l.t<=0)l.st='calm'}
      if((l.st==='calm'||l.st==='stun')&&!held)l.h=0}
    const busy=this.L.filter(l=>['warn','rise','bite'].includes(l.st)).length;
    if(this.state==='learn'){if(this.stage===0&&this.el>1&&!busy)this.grow(3,.12,.4);return}
    if(!this.raged&&this.hp<=this.maxhp/2){this.raged=true;this.rage=this.t+9;this.ragehit=false;this.stats.rages++;this.s.n(4,25,127,3);this.s.n(4,31,120,3);for(const l of this.L)l.pod=null;for(const i of R8)this.grow(i,.075,.42,1.2+.08*i);return}
    if(this.t>this.ntent&&this.t>this.rage&&busy<Math.min(5,1+int((w+1)/2)+(this.hp<this.maxhp/2?1:0))){const c=R8.filter(i=>this.L[i].st==='calm'&&!this.L[i].touch);if(c.length)this.grow(this.pick(c),Math.min(.22,.11+.015*w),Math.max(.24,.5-.03*w));this.ntent=this.t+this.uni(.7,1.6)*Math.max(.4,2.4-.3*w)}}
  pods(dt){for(const i of R8){const l=this.L[i];if(l.pod!==null){l.pod-=dt;if(l.pod<=0){if(this.state==='learn')l.pod=l.podmax;else{l.pod=null;this.hurt(i);if(this.state==='over')return}}}}
    if(this.state==='learn'){if(this.stage===1&&this.t>this.st1+.8&&this.L.every(l=>l.pod===null))this.L[5].pod=this.L[5].podmax=5;return}
    if(this.t>this.npod&&this.t>this.rage-3){const c=this.L.filter(l=>l.pod===null);if(c.length){const l=this.pick(c);l.pod=l.podmax=Math.max(1.5,4.4-.35*this.wave);this.s.n(1,55,60,.2)}this.npod=this.t+this.uni(.8,1.8)*Math.max(.45,3.2-.35*this.wave)}}
  eyeshots(dt){const learn=this.state==='learn';
    if(learn&&this.stage<2)this.open=false;
    else if(this.t>this.neye&&!(learn&&this.open)){if(this.t>this.shut){this.open=true;this.eye=learn?6:this.pick(R8.filter(i=>{const k=Math.abs(i-this.eye);return k>0&&k<4}));this.neye=this.t+Math.max(.9,2.5-.16*this.wave)*this.uni(.8,1.3);if(this.rnd()<.25)this.shut=this.neye+.7}else this.open=false}
    for(const s of[...this.shots]){s[1]+=dt/.28;if(s[1]>=1){this.shots.splice(this.shots.indexOf(s),1);if(this.open&&s[0]===this.eye){this.hiteye();if(this.state!=='play'&&this.state!=='learn')return}else if(this.state==='play'){this.combo=0;this.s.n(0,30,50,.15)}}}}
  think(dt){let busy=0;for(const l of this.L)if(l.bot){l.h=Math.max(0,l.h-dt*2.2);l.touch=l.h>0;if(l.h<=.04)l.touch=l.bot=false;else busy++}
    if(busy>=2||this.t<=this.botnext)return;const L=this.L;
    const up=R8.filter(i=>['rise','bite'].includes(L[i].st)&&L[i].h>.5&&!L[i].bot).sort((a,b)=>L[b].h-L[a].h),pods=R8.filter(i=>L[i].pod!==null&&L[i].podmax-L[i].pod>.55).sort((a,b)=>L[a].pod-L[b].pod);
    if(up.length){L[up[0]].bot=L[up[0]].touch=true;this.botnext=this.t+.3}
    else if(pods.length){this.pop(pods[0]);this.botnext=this.t+.3}
    else if(this.open&&this.ammo&&!this.shots.length&&this.t>this.shut){if(this.aim!==this.eye){this.aim+=Math.sign(this.eye-this.aim);this.botnext=this.t+.12}else{this.fire();this.botnext=this.t+.6}}
    else if(this.combo>=25&&Math.max(...L.map(l=>l.h))>.6)this.depth()}
  // drawing
  draw(){const d=this.d,t=this.t,st=this.state,live=st==='play'||st==='learn',raging=live&&t<this.rage,e=this.el;
    let top=Array(8).fill(''),big=Array(8).fill(''),low=Array(8).fill(''),inv=Array(8).fill(false),bars=Array(8).fill(0);
    const spell=w=>{const o=Math.max(0,(8-w.length)>>1);[...w].slice(0,8).forEach((c,k)=>big[o+k]=c)},all=f=>R8.map(f);
    const sea=(i,s=3)=>all(k=>k<7?(sin(t*s+i*2.1+k*.9)>0?'~':'-'):'').join('');
    if(st==='title'){if(t%9<5){spell('KRAKEN');inv=all(i=>!!big[i]&&int(t*4)%12===i);big[0]=big[7]='~'}else{big=['~','~','Hit','Play','to','dive','~','~'];inv[3]=int(t*3)%2===0}
      top=all(i=>sea(i));low=['BEST',String(this.save.best),'','PLAY=go','REC=how','LOOP=','demo','STOP=out']}
    else if(st==='intro'){const n=NAMES[(this.wave-1)%5];n.length>8?big=['','','LE','VI','AT','HAN','','']:spell(n);top=all(i=>sea(i,9));low=all(i=>i%2?String(this.wave):'WAVE')}
    else if(st==='win'){spell('VICTORY!');inv=all(i=>int(t*6+i)%2===0);low=all(i=>i%2?String(this.score):'SCORE');top=all(()=>'* * *')}
    else if(st==='over'){if(e<4.5){spell('DEVOURED');inv=all(()=>int(e*8)%2===0&&e<2);top=all(()=>'VVVVVVV');low=all(()=>'^^^^^^^')}else{spell(String(this.score));top=all(()=>this.newbest&&int(t*3)%2?'NEW BEST':'SCORE');low=['WAVE '+this.wave,'BEST',String(this.save.best),'','','PLAY =','again','']}}
    else if(st==='pause'){spell('PAUSED');low=['','PLAY =','resume','','','STOP =','quit','']}
    if(live){const hurt=t<this.ouch;
      for(const i of R8){const k=Math.abs(i-this.eye);top[i]=sea(i,2);
        if(this.open){if(k===0){big[i]=int(t*2)%5?'(@)':'(-)';inv[i]=true;top[i]='/#####\\'}else if(k===1){big[i]=i<this.eye?'((':'))';top[i]=i<this.eye?'_/###':'###\\_'}}
        else if(hurt){if(k===0){big[i]='X_X';inv[i]=int(t*14)%2===0}else if(k===1)big[i]='!!'}
        if(['rise','bite'].includes(this.L[i].st)&&!big[i])big[i]=int(t*5+i)%2?'}{':'{}';
        bars[i]=clamp(this.hp/this.maxhp*8-i);if(i===this.aim)low[i]='^ aim ^'}
      ['SCORE',String(this.score),'WAVE '+this.wave,'x'+this.mult,'HULL '+this.hull,'AMMO '+this.ammo,'BEST',String(Math.max(this.score,this.save.best))].forEach((x,i)=>low[i]=low[i]||x);
      if(raging&&t<this.rage-6.6){big=['ALL','Arms','','Hold','them','down','','!!!'];inv=all(()=>int(t*8)%2===0)}
      if(st==='learn'){const eye=big,s=this.stage,on=int(t*4)%2===0;
        big=[['','','Grab','THIS','Push','it','low!',''],['','','','','Hit','THIS','light',''],['Turn','big','knob','then','hit','Play',eye[6],eye[7]]][s];inv=Array(8).fill(false);
        if(s===0)inv[3]=on;if(s===1)inv[5]=on;if(s===2&&this.open){inv[6]=true;top[6]='SHOOT'}low=all(i=>i===this.aim&&s===2?'^ aim ^':'');low[0]=low[0]||'REC=skip'}}
    for(const i of R8){const l=this.L[i];d.text(i,0,top[i]);d.text(i,1,inv[i]?big[i]||' ':big[i],inv[i]);d.text(i,2,low[i]);d.bar(i,bars[i]*127,live?2:4);
      const w=.5+.5*sin(t*2.2+i*.8);let c=mix([0,2,14],[0,34,70],w*w);
      if(st==='title')c=hsv(.5+.22*sin(t*.7+i*.35),1,.15+.85*w*w);else if(st==='win')c=hsv(t*.8+i/8);else if(st==='over')c=e<4.5?[127*(.3+.7*w),0,0]:[20*w,0,30*w];else if(raging)c=mix([60,0,50],[127,0,20],.5+.5*sin(t*14+i));
      if(live&&l.pod!==null){const q=l.pod/l.podmax;c=q<.5?mix([127,0,0],[127,100,0],q*2):mix([127,100,0],[0,127,10],q*2-1);if(q<.35&&int(t*12)%2)c=[127,127,127]}
      if(l.flash>0)c=l.fc;let solo=false,mute=false;
      if(live){solo=i===this.aim&&(this.ammo>0||int(t*4)%2===0);mute=l.st==='warn'&&int(t*10)%2===0||['rise','bite'].includes(l.st)&&(l.h<.6||int(t*12)%2===0);for(const[a,p]of this.shots)if(a===i){if(p<.45){solo=int(p*20)%2===0;mute=true}else c=[127,127,127]}}
      else if(st==='title'||st==='win'){solo=int(t*6)%8===i;mute=int(t*6)%8===7-i}
      d.rgb(SEL+i,c.map(x=>Math.round(x/7)*7));d.led(SOLO+i,solo);d.led(MUTE+i,mute)}
    const full=live||['intro','win','pause'].includes(st);
    HULL.forEach((n,k)=>{let c=[0,0,0];if(full&&k<this.hull)c=this.hull>3?[0,110,40]:this.hull>1?[127,70,0]:int(t*5)%2?[127,0,0]:[30,0,0];else if(st==='title')c=hsv(t*.1+k/6,1,.7).map(x=>Math.round(x/9)*9);d.rgb(n,c)});
    NAV.forEach((n,k)=>d.led(n,full&&k<this.ammo));MIX.forEach((n,k)=>d.rgb(n,full&&k>=5-this.mult&&this.combo?[127,60,0]:[0,0,0]));
    d.led(PLAY,(live&&this.ammo>0&&this.aim===this.eye&&this.open)||(['title','pause','over'].includes(st)&&int(t*2)%2===0));d.led(REC,st==='title');d.led(STOP,st==='pause'||st==='title');d.led(LOOP,(live&&this.combo>=CHARGE&&int(t*8)%2===0)||st==='title');d.led(MUTECLR,!this.s.on);
    if(t-this.lastf>.045){this.lastf=t;this.L.forEach((l,i)=>{if(this.held(l)&&!l.bot)return;const g=live&&l.st==='warn'?(int(t*16)%2?.04:0):l.h;l.vis+=(g-l.vis)*.55;if(Math.abs(l.vis-g)<.006)l.vis=g;d.fader(i,l.vis)})}}
}

Arcade.register({id:'kraken',title:'KRAKEN',display:'deck',tagline:'The faders are tentacles. Beat them back with your bare hands and harpoon the eye.',
  how:[['Tentacles','When a red M flickers, that fader is about to rise. Shove it to the bottom to earn a harpoon.'],['Mines','A Select button turns green, yellow, then red. Press it before it blows.'],['The eye','Turn the big knob to aim and press Play to fire, or press S under the eye.'],['Depth charge','Twelve successes in a row make Loop flash. Press it to clear everything.']],
  create:x=>new Kraken(x.dev,x.sound,{exit:x.exit}),
  test:()=>{const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ok=(c,m)=>{if(!c)throw Error(m)},q={n(){},on:true},r=[];
  const mk=(s,l)=>new Kraken(new Device(null),q,{test:true,rnd:rng(s),learned:l});
  for(let s=0;s<12;s++){const g=mk(s,false);g.bot=true;g.start(true);while(g.state!=='over'&&g.t<900){g.step(1/30);g.draw();ok(g.ammo>=0&&g.ammo<=8&&g.hull<=6,'bounds')}r.push([g.wave,Math.round(g.t),g.state])}
  let g=mk(1,true);g.start(false);while(g.state!=='over'){g.step(1/30);ok(g.t<200,'idle hang')}const idle=Math.round(g.t);
  g=mk(2,true);g.midi([0x90,PLAY,127]);ok(g.state==='intro','start');let i=-1;while(i<0){g.step(1/30);i=g.L.findIndex(l=>l.st==='rise'&&l.h>.3)}const a=g.ammo;g.midi([0x90,104+i,127]);for(const v of[3000,1500,300]){g.midi([0xE0+i,v&127,v>>7]);g.step(1/30)}ok(g.ammo===a+1,'repel');g.midi([0x90,104+i,0]);
  g.midi([0x90,STOP,127]);const n=g.ntent-g.t;for(let k=0;k<150;k++)g.step(1/30);ok(g.state==='pause'&&Math.abs(g.ntent-g.t-n)<1e-6,'pause');g.midi([0x90,PLAY,127]);ok(g.state==='play','resume');return{games:r,idle}}});
}
