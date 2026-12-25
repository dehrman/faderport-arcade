'use strict';{
// ---------- Simon Says ----------
game({id:'simon',title:'Simon Says',short:'SIMON',display:'deck',par:200,tagline:'Copy the lights, then copy the faders. The pattern grows by one each round.',
  how:[['Watch','Buttons light up and faders jump by themselves.'],['Repeat','Press the same Select buttons in the same order. If a fader jumped, push that fader up.']],
  ai:(g,a,n)=>{if(g.phase==='in'&&n%6===0){const e=g.seq[g.k];if(e.f){if(g.arm[e.i])a.fader(e.i,.8)}else a.sel(e.i)}}},class extends Cab{
  init(){Object.assign(this,{seq:[],phase:'ok',w:.8,k:0,lit:Array(8).fill(0),up:Array(8).fill(0),arm:Array(8).fill(true)});this.lives=1}
  pulse(e){this.lit[e.i]=.32;if(e.f&&this.phase==='show')this.up[e.i]=.32;this.tone([60,62,64,67,69,72,74,76][e.i],.3,e.f?4:1,110)}
  tick(dt){for(const i of R8){this.lit[i]-=dt;this.up[i]-=dt;this.M[i]=this.up[i]>0?.85:0;if(this.F[i]<.3)this.arm[i]=true}this.w-=dt;if(this.w>0)return;const n=this.seq.length;
    if(this.phase==='ok'){this.seq.push({i:this.I(8),f:n>=3&&this.rnd()<.4});this.phase='show';this.k=0;this.w=.3}
    else if(this.phase==='show'){if(this.k<n){this.pulse(this.seq[this.k++]);this.w=max(.42,.75-n*.02)}else{this.phase='in';this.k=0;this.w=6}}
    else this.end('Too slow')}
  input(i,f){if(this.phase!=='in')return;const e=this.seq[this.k];if(e.i!==i||e.f!==f){this.lose('Wrong one');return}this.pulse(e);this.k++;this.w=6;this.score+=10;if(this.k===this.seq.length){this.phase='ok';this.w=1;this.score+=10*this.k;this.level=this.k+1}}
  onSel(i){this.input(i,false)}
  onFader(i,v){if(v>.6&&this.arm[i]){this.arm[i]=false;this.input(i,true)}if(v<.3)this.arm[i]=true}
  show(o){for(const i of R8)o.sel[i]=this.lit[i]>0?[127,127,127]:hsv(i/8,1,.25);o.spell(this.phase==='in'?'YOU':this.phase==='ok'?'GOOD':'WATCH');o.top[3]='round';o.top[4]=this.seq.length;if(this.phase==='in')for(const i of R8)o.bar[i]=this.w/6}
});
// ---------- Whac-A-Mole ----------
game({id:'moles',title:'Whac-A-Mole',short:'MOLES',display:'deck',par:1200,tagline:'Faders pop up. Slap them down, but never touch a bomb.',
  how:[['Moles','Green button and (oo): shove that fader down.'],['Gold','Yellow is worth five.'],['Bombs','Red button and XX: keep your hands off until it sinks. Even touching it costs a life.']],
  ai:(g,a,n)=>{if(n%5===0){const i=g.L.findIndex(l=>l.k&&l.k!=='bomb'&&l.age>.35);if(i>=0)a.fader(i,.05)}}},class extends Cab{
  init(){this.L=R8.map(()=>({k:null,t:0,age:0}));this.next=.6;this.time=60;this.combo=0}
  tick(dt){this.time-=dt;if(this.time<=0)return this.end('Time up');this.next-=dt;
    if(this.next<=0){const c=R8.filter(i=>!this.L[i].k&&!this.held(i)&&this.F[i]<.1);if(c.length){const i=this.pick(c),r=this.rnd();this.L[i]={k:r<.2?'bomb':r<.28?'gold':'mole',t:max(.95,2.1-.02*(60-this.time)),age:0};this.M[i]=.85;this.tone(50+i,.08,0,70)}this.next=this.R(.35,1)*max(.5,1.1-.01*(60-this.time))}
    this.L.forEach((l,i)=>{if(!l.k)return;l.age+=dt;l.t-=dt;if(l.t<=0){if(l.k!=='bomb')this.combo=0;l.k=null;this.M[i]=0}})}
  bomb(i){this.L[i].k=null;this.M[i]=0;this.combo=0;this.lose('Boom')}
  onTouch(i,d){if(d&&this.L[i].k==='bomb'&&this.L[i].age>.2)this.bomb(i)}
  onFader(i,v){const l=this.L[i];if(!l.k||l.age<.15)return;if(l.k==='bomb')return this.bomb(i);if(v<.2){this.combo++;this.score+=(l.k==='gold'?250:50)+5*min(20,this.combo);this.flash(i,[127,127,127],.2);this.hit(i);this.good(min(10,this.combo));l.k=null;this.M[i]=0}}
  show(o){this.L.forEach((l,i)=>{o.sel[i]=l.k==='mole'?[0,120,20]:l.k==='gold'?[127,90,0]:l.k==='bomb'?(int(this.t*8)%2?[127,0,0]:[50,0,0]):[0,6,14];o.big[i]=l.k==='bomb'?'XX':l.k==='gold'?'($$)':l.k?'(oo)':'';o.inv[i]=l.k==='bomb';o.mute[i]=l.k==='bomb'});o.low[3]='TIME';o.low[4]=Math.ceil(this.time);o.mix=min(5,int(this.combo/4))}
});
// ---------- Safecracker ----------
game({id:'safe',title:'Safecracker',short:'SAFE',display:'deck',par:900,secs:120,tagline:'Turn the dial and feel for the numbers. Two faders jump when you land on one.',
  how:[['Turn','Turn a knob the way the arrows point. Going the wrong way tells you nothing.'],['Feel','Faders 4 and 5 stir when you are one away and jump when you are on the number.'],['Lock it','Press Play on the number. Three wrong presses set off the alarm.']],
  ai:(g,a,n)=>{if(n%3===0){if(g.dial===g.code[g.k]&&g.dir===g.need)a.play();else a.knob(1,g.need)}}},class extends Cab{
  init(){this.dial=0;this.setup()}
  setup(){this.code=[];let p=this.dial;for(let i=0;i<min(6,2+this.level);i++){p=(p+8+this.I(24))%40;this.code.push(p)}this.k=0;this.need=1;this.dir=0;this.time=max(28,58-4*this.level)}
  off(){const d=abs(this.dial-this.code[this.k]);return min(d,40-d)}
  onKnob(k,d){for(let i=0;i<abs(d);i++){this.dial=(this.dial+sgn(d)+40)%40;this.dir=sgn(d);if(this.dir===this.need&&this.off()===0){this.tone(36,.12,0,127);this.on0=this.t}else this.tone(96,.02,1,35)}}
  onPlay(){if(this.off()===0&&this.dir===this.need){this.k++;this.need*=-1;this.score+=100;this.good(this.k*2);if(this.k===this.code.length){this.score+=int(this.time)*10*this.level;this.level++;this.flashAll([127,100,0],.8);this.setup()}}else this.lose('Alarm!')}
  tick(dt){this.time-=dt;if(this.time<=0)return this.end('Caught');const o=this.dir===this.need?this.off():9;this.M[3]=this.M[4]=o===0?.6:o===1?.14:0}
  show(o){const n=this.code.length;for(const i of R8){o.sel[i]=i<this.k?[0,120,30]:i<n?[60,35,0]:[0,0,0];o.big[i]=i<this.k?String(this.code[i]):i===3||i===4?'':''}
    o.big[5]=this.need>0?'>>>':'<<<';o.big[6]=String(this.dial).padStart(2,'0');o.inv[6]=true;o.top[5]='turn';o.top[6]='dial';o.top[0]='safe '+this.level;o.low[3]='TIME';o.low[4]=Math.ceil(this.time);o.bar[6]=this.dial/39;o.play=true}
});
// ---------- Tug of War ----------
game({id:'tug',title:'Tug of War',short:'TUG',display:'deck',par:900,tagline:'Four faders each. Yank yours down again and again to drag the rope.',
  how:[['Pull','Yank faders 1 to 4 down, then let go so they spring back up. Every full yank pulls the rope your way.'],['Rival','Faders 5 to 8 pull by themselves. If a second player touches them, they take over.']],
  ai:(g,a,n)=>{if(n%5===0){const i=[0,1,2,3].find(i=>g.arm[i]);if(i!==undefined)a.fader(i,.1)}}},class extends Cab{
  init(){this.p=0;this.arm=Array(8).fill(false);this.kick=Array(8).fill(0);this.cw=2;this.two=this.playing?false:this.two;this.lives=1}
  onTouch(i,d){if(d&&i>3)this.two=true}
  onFader(i,v){if(i>3)this.two=true;if(v<.25&&this.arm[i]){this.arm[i]=false;this.pull(i)}}
  pull(i){this.p+=i<4?-.055:.055;this.hit(i);this.flash(i,i<4?[0,60,127]:[127,40,0],.15);if(i<4)this.score+=5}
  tick(dt){for(const i of R8){this.kick[i]-=dt;this.M[i]=this.kick[i]>0?.1:.9;if(this.F[i]>.7)this.arm[i]=true}
    if(!this.two){this.cw-=dt*(2.3+.55*this.level)*this.R(.6,1.4);if(this.cw<=0){this.cw=1;const i=4+this.I(4);this.kick[i]=.2;this.pull(i)}}
    if(this.p>=1){if(this.two)this.score=0;this.end(this.two?'Right side wins':'Dragged in')}
    else if(this.p<=-1){this.score+=500*this.level;if(this.two)return this.end('Left side wins');this.level++;this.p=0;this.flashAll([0,127,60],.8);this.good()}}
  show(o){const k=clamp((this.p+1)*4,0,7.99);for(const i of R8){o.sel[i]=i+.5<k?[90,25,0]:[0,35,100];o.big[i]=i===int(k)?'<O>':'---';o.inv[i]=i===int(k);o.solo[i]=i===int(k)}o.top[0]='YOU';o.top[7]=this.two?'RIVAL':'CPU';o.top[3]='round';o.top[4]=this.level}
});
// ---------- Punch-Out ----------
game({id:'punch',title:'Glass Jaw',short:'BOXER',display:'deck',par:900,tagline:'A boxer stares out of the screens. Read the wind-up, block it, then hit back.',
  how:[['Read','Rising faders show where the punch is coming from: left, right or middle.'],['Block','Shove one of those faders down before the punch lands.'],['Counter','He is dazed after a block. Hit the lit Select button, over and over.']],
  ai:(g,a,n)=>{if(n%5)return;if(g.ph==='wind'&&g.w<g.wt*.5&&g.up)a.fader(g.set[0],.1);if(g.ph==='open')a.sel(g.tgt)}},class extends Cab{
  init(){this.lives=5;this.ph='idle';this.w=1.4;this.hp=this.max=6+2*this.level;this.set=[]}
  tick(dt){this.w-=dt;
    if(this.ph==='wind'){const p=1-this.w/this.wt;for(const i of this.set){this.M[i]=.3+.65*p;if(this.F[i]>.33)this.up=true}}else this.M.fill(0);
    if(this.w>0)return;
    if(this.ph==='idle'){this.ph='wind';this.set=this.pick([[0,1],[6,7],[3,4]]);this.wt=this.w=max(.6,1.35-.12*this.level)*this.R(.8,1.2);this.up=false;this.tone(45,.4,4,90)}
    else if(this.ph==='wind'){this.ph='idle';this.w=this.R(.7,1.4);this.tone(30,.3,2,127);this.lose('Knocked out')}
    else{this.ph='idle';this.w=this.R(.5,1.2)}}
  onFader(i,v){if(this.ph==='wind'&&this.up&&this.set.includes(i)&&v<.25){this.ph='open';this.w=1.9;this.tgt=2+this.I(4);this.score+=50;this.hit(8);this.flash(i,[127,127,127])}}
  onSel(i){if(this.ph!=='open')return;if(i!==this.tgt){this.w-=.4;return}this.hp--;this.score+=50;this.hit(20);this.tone(60,.1,2,110);this.flash(i,[127,127,0],.15);this.tgt=2+(this.tgt-2+1+this.I(3))%4;if(this.hp<=0){this.score+=500*this.level;this.level++;this.lives=min(5,this.lives+1);this.good();this.flashAll([0,127,40],.8);this.ph='idle';this.w=2.2;this.hp=this.max=6+2*this.level}}
  show(o){const f=this.ph==='open'?['x ','x ','~~~']:this.ph==='wind'?['>_','_<','===']:['o_','_o','---'];o.big[3]=f[0];o.big[4]=f[1];o.low[3]=o.low[4]=f[2];o.top[3]=o.top[4]='/////';
    if(this.ph==='wind'){for(const i of this.set){o.big[i]=int(this.t*10)%2?'O':'(O)';o.inv[i]=true;o.sel[i]=[127,30,0];o.mute[i]=int(this.t*12)%2===0}}else o.big[1]=o.big[6]='(O)';
    if(this.ph==='open'){o.sel[this.tgt]=int(this.t*12)%2?[127,127,0]:[0,127,30];o.top[2]=o.top[5]='* *'}for(const i of R8)o.bar[i]=this.hp/this.max*8-i}
});
// ---------- Minesweeper ----------
game({id:'mines',title:'Minesweeper',short:'MINES',display:'deck',par:900,tagline:'The buttons are the grid and the screens show the numbers.',
  how:[['The grid','Three rows of eight: the Select row, the M row and the S row. The three lines on each screen match them.'],['Dig','Press a button to dig. A number counts the mines touching that square, including diagonals.'],['Flag','Play switches flagging on and off. Dig every safe square to clear the field.']],
  ai:(g,a,n)=>{if(n%10===0){const c=[...Array(24).keys()].find(i=>!g.open[i]&&!g.mine[i]);if(c!==undefined)a.btn([SEL,MUTE,SOLO][int(c/8)]+c%8)}}},class extends Cab{
  init(){this.lives=1;this.field()}
  field(){this.mine=Array(24).fill(false);this.open=Array(24).fill(false);this.flag=Array(24).fill(false);this.laid=false;this.fm=false}
  near(c){const r=int(c/8),x=c%8,l=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&r+a>=0&&r+a<3&&x+b>=0&&x+b<8)l.push((r+a)*8+x+b);return l}
  cnt(c){return this.near(c).filter(k=>this.mine[k]).length}
  hitc(c){if(this.open[c])return;if(this.fm){this.flag[c]=!this.flag[c];this.tone(70,.08);return}if(this.flag[c])return;
    if(!this.laid){this.laid=true;let m=min(8,2+this.level);const ban=new Set([c,...this.near(c)]);while(m){const k=this.I(24);if(!this.mine[k]&&!ban.has(k)){this.mine[k]=true;m--}}}
    if(this.mine[c]){this.open.fill(true);this.lose('Boom');return}
    const q=[c];while(q.length){const k=q.pop();if(this.open[k])continue;this.open[k]=true;this.score+=10;if(!this.cnt(k))q.push(...this.near(k).filter(j=>!this.open[j]))}this.tone(64+this.cnt(c)*3,.12);
    if(this.open.every((v,i)=>v||this.mine[i])){this.score+=200*this.level;this.level++;this.good();this.flashAll([0,127,40],.8);this.field()}}
  onSel(i){this.hitc(i)} onM(i){this.hitc(8+i)} onS(i){this.hitc(16+i)} onPlay(){this.fm=!this.fm}
  tick(dt){}
  show(o){const ch=c=>this.flag[c]?'F':!this.open[c]?'[ ]':this.mine[c]?'*':this.cnt(c)||'-';for(const i of R8){o.top[i]=ch(i);o.big[i]=ch(8+i);o.low[i]=ch(16+i);o.sel[i]=this.flag[i]?[127,50,0]:this.open[i]?[0,0,0]:[0,30,110];o.mute[i]=this.flag[8+i]?int(this.t*4)%2===0:!this.open[8+i];o.solo[i]=this.flag[16+i]?int(this.t*4)%2===0:!this.open[16+i]}o.play=this.fm;o.nav=this.level}
});
// ---------- Reactor Meltdown ----------
game({id:'reactor',title:'Reactor Meltdown',short:'Reactor',display:'deck',par:900,secs:120,tagline:'Rods creep up, valves run dry and alarms go off. Keep it all under control.',
  how:[['Rods','Any fader that creeps up is a rod overheating. Shove it to the bottom to settle it.'],['Valves','The two knobs are coolant valves. Turn them right to pump, and keep both bars between a quarter and nearly full.'],['Alarms','Press flashing Select and M buttons before they run out.']],
  ai:(g,a,n)=>{if(n%6)return;const k=[0,1].find(k=>g.v[k]<.55);const r=R8.reduce((b,i)=>g.r[i]&&g.F[i]>(b<0?.3:g.F[b])?i:b,-1),s=g.al.findIndex(x=>x>0),m=g.br.findIndex(x=>x>0);if(r>=0)a.fader(r,.02);else if(s>=0)a.sel(s);else if(m>=0)a.btn(MUTE+m);else if(k!==undefined)a.knob(k,3)}},class extends Cab{
  init(){Object.assign(this,{core:100,v:[.7,.7],r:Array(8).fill(0),al:Array(8).fill(0),br:Array(8).fill(0),n1:1.5,n2:4,n3:9});this.lives=0}
  onKnob(k,d){this.v[k]=clamp(this.v[k]+d*.022);this.tone(50+int(this.v[k]*30),.04,0,45)}
  onFader(i,v){this.M[i]=v;if(v<.1&&this.r[i]){this.r[i]=0;this.M[i]=0;this.score+=20;this.good()}}
  onSel(i){if(this.al[i]>0){this.al[i]=0;this.score+=25;this.good(3)}}  onM(i){if(this.br[i]>0){this.br[i]=0;this.score+=25;this.good(5)}}
  tick(dt){const h=min(1,this.el/110);this.score+=10*dt;let dmg=0;
    for(const i of R8){if(this.r[i]&&!this.held(i))this.M[i]=min(1,this.M[i]+this.r[i]*dt);if(this.F[i]>.97)dmg+=5;for(const l of[this.al,this.br])if(l[i]>0){l[i]-=dt;if(l[i]<=0){this.core-=8;this.bad();this.flash(i,[127,0,0],.6)}}}
    for(const k of[0,1]){this.v[k]=max(0,this.v[k]-dt*(.022+.03*h));if(this.v[k]<.25||this.v[k]>.95)dmg+=2.5}
    this.core-=dmg*dt;if(dmg&&int(this.t*3)!==int((this.t-dt)*3))this.tone(44,.15,3,70);
    if((this.n1-=dt)<=0){const c=R8.filter(i=>!this.r[i]&&!this.held(i));if(c.length)this.r[this.pick(c)]=.07+.1*h;this.n1=this.R(1.2,2.8)*(1.2-.75*h)}
    if((this.n2-=dt)<=0){this.al[this.I(8)]=4.5-1.5*h;this.tone(84,.12,1,90);this.n2=this.R(2.4,5)*(1.2-.7*h)}
    if((this.n3-=dt)<=0){this.br[this.I(8)]=5-1.5*h;this.tone(79,.12,1,90);this.n3=this.R(3,6)*(1.2-.7*h)}
    if(this.core<=0)this.end('Meltdown')}
  show(o){const b=int(this.t*9)%2===0;for(const i of R8){const h=this.F[i];o.sel[i]=this.al[i]>0?(b?[127,127,127]:[127,0,0]):this.r[i]?mix([30,50,0],[127,10,0],h):[0,18,30];o.mute[i]=this.br[i]>0&&b;o.big[i]=this.al[i]>0?'SEL!':this.br[i]>0?'M !':this.r[i]?(h>.7?'HOT':'rod'):'';o.inv[i]=h>.85&&b}
    o.bar[0]=this.v[0];o.bar[7]=this.v[1];o.top[0]='L VALVE';o.top[7]='R VALVE';o.top[3]='CORE';o.top[4]=int(this.core)+'%';o.bar[3]=o.bar[4]=this.core/100;o.hull=Math.ceil(this.core/100*6);o.nav=0}
});
// ---------- Spaceteam ----------
const FT=[['bottom',.08,0],['half',.5,.5],['top',.92,1]];
game({id:'crew',title:'Bridge Crew',short:'CREW',display:'deck',par:700,tagline:'The ship barks orders. One to four people race to obey them.',
  how:[['Read','Each pair of screens shows one order, with a bar for the time left.'],['Obey','Move that fader, hit that button or crank that knob (L is the small one, R the big one). Get your friends to shout.'],['Survive','Miss an order and the hull takes a hit. Orders come faster and pile up.']],
  ai:(g,a,n)=>{if(n%8)return;const q=g.Q.filter(Boolean).sort((x,y)=>x.w-y.w)[0];if(!q)return;if(q.k==='f')a.fader(q.i,FT[q.p][2]);else if(q.k==='s')a.sel(q.i);else if(q.k==='m')a.btn(MUTE+q.i);else if(q.k==='o')a.btn(SOLO+q.i);else a.knob(q.i,q.p*3)}},class extends Cab{
  init(){this.Q=[null,null,null,null];this.n=.5;this.lives=6;this.done=0}
  make(){for(let z=0;z<40;z++){const k=this.pick(['f','f','s','m','o','k']),i=k==='k'?this.I(2):this.I(8),p=k==='k'?this.pick([-1,1]):this.I(3);if(this.Q.some(q=>q&&q.i===i&&q.k===k)||k==='f'&&abs(this.F[i]-FT[p][1])<.2)continue;const w=max(4,9-.22*this.done);return{k,i,p,w,W:w,c:0}}return null}
  ok(q){this.Q[this.Q.indexOf(q)]=null;this.done++;this.level=1+int(this.done/8);this.score+=30+int(q.w/q.W*40);this.good(this.done%8);this.n=min(this.n,.5)}
  chk(k,i){const q=this.Q.find(q=>q&&q.k===k&&q.i===i);if(q)this.ok(q)}
  onSel(i){this.chk('s',i)} onM(i){this.chk('m',i)} onS(i){this.chk('o',i)}
  onKnob(k,d){const q=this.Q.find(q=>q&&q.k==='k'&&q.i===k);if(q&&sgn(d)===q.p&&(q.c+=abs(d))>=14)this.ok(q)}
  onFader(i,v){this.M[i]=null;const q=this.Q.find(q=>q&&q.k==='f'&&q.i===i);if(q&&abs(v-FT[q.p][1])<.09)this.ok(q)}
  tick(dt){for(const q of[...this.Q])if(q){q.w-=dt;if(q.w<=0){this.Q[this.Q.indexOf(q)]=null;if(this.lose('Hull breach'))return}}
    if((this.n-=dt)<=0){const s=this.Q.indexOf(null),open=this.Q.filter(Boolean).length;if(s>=0&&open<min(4,1+int(this.done/5))){this.Q[s]=this.make();this.tone(70,.08)}this.n=max(.6,2-.05*this.done)}}
  show(o){this.Q.forEach((q,s)=>{if(!q)return;const a=2*s,b=a+1,[A,B,C,D]=q.k==='f'?['FADER',q.i+1,'move to',FT[q.p][0]]:q.k==='k'?['CRANK',q.i?'R':'L','knob',q.p>0?'>>>':'<<<']:['PRESS',{s:'Sel',m:'M',o:'S'}[q.k],'number',q.i+1];
      o.top[a]=A;o.big[a]=B;o.top[b]=C;o.big[b]=D==='bottom'?'low':D;o.bar[a]=q.w/q.W*2;o.bar[b]=q.w/q.W*2-1;o.sel[a]=o.sel[b]=q.w<2.5?(int(this.t*8)%2?[127,0,0]:[40,0,0]):hsv(.12+s*.2,1,.6)});o.nav=min(8,this.level);o.hull=this.lives}
});
// ---------- DJ Battle ----------
const LAY=['KICK','SNARE','HATS','BASS','CHORDS','ARP','LEAD','NOISE'],MOOD=[['CHILL',[0,0,.5,.5,1,.5,0,0]],['GROOVE',[1,.5,.5,1,.5,0,0,0]],['BUILD',[.5,1,1,0,.5,1,0,1]],['DROP',[1,1,1,1,0,0,1,.5]],['DREAMY',[0,0,0,.5,1,1,.5,0]],['PEAK',[1,1,1,1,.5,1,1,0]]];
game({id:'dj',title:'DJ Battle',short:'DJ',display:'deck',par:900,tagline:'Eight faders, eight layers of real music. Give the crowd the mix it wants.',
  how:[['Mix','Each screen asks for its layer to be off, half or full. The button goes green when you match it.'],['Scratch','When SCRATCH appears, spin that knob back and forth.'],['The crowd','Match the mood and the energy rises. Let it fall to nothing and they leave.']],
  ai:(g,a,n)=>{if(n%4)return;const i=R8.find(i=>abs(g.F[i]-g.want[i])>.12);if(g.scr)a.knob(g.scr.k,n%8?3:-3);else if(i!==undefined)a.fader(i,g.want[i]*.9+.05)}},class extends Cab{
  init(){this.en=.6;this.mood=1;this.want=[...MOOD[1][1]];this.mw=11;this.sw=9;this.scr=null;this.q=0;this.qs=0;this.lives=0}
  onFader(i){this.M[i]=null}
  onKnob(k,d){this.tone(60+this.I(24),.05,2,80);const s=this.scr;if(s&&s.k===k&&sgn(d)!==s.d){s.d=sgn(d);if(++s.c>=6){this.scr=null;this.en=min(1,this.en+.12);this.score+=150;this.good();this.sw=this.R(7,12)}}}
  beat(){const s=this.qs++%32,F=this.F,b=[45,41,48,43][int(s/8)],v=i=>F[i]>.07?F[i]*105:0,p=(i,on,c,n,d,m=1)=>{if(on&&v(i))this.tone(n,d,c,v(i)*m)};
    p(0,s%4===0,0,33,.16,1.2);p(1,s%8===4,2,55,.12);p(2,s%2===1,2,100,.03,.45);p(3,[0,3,6].includes(s%8),0,b,.18);if(s%8===0)[12,15+(b===45||b===43?0:1),19].forEach(k=>p(4,true,4,b+k,1.1,.45));p(5,true,1,b+[24,27,31,36][s%4],.12,.4);p(6,[0,3,6,8,11,14,20,22,27].includes(s),3,b+[24,31,29,27][int(s/3)%4],.22,.55);p(7,s===28||s===30,2,80,.3,.7)}
  tick(dt){this.q-=dt;if(this.q<=0){this.q+=60/118/4;this.beat()}
    const m=R8.filter(i=>abs(this.F[i]-this.want[i])<.18).length/8;this.score+=22*m*dt;this.en=clamp(this.en+(m-.66)*dt*(m>.66?.16:.09+.012*this.level),-1,1);
    if((this.mw-=dt)<=0){this.mood=(this.mood+1+this.I(MOOD.length-1))%MOOD.length;this.want=[...MOOD[this.mood][1]];this.level++;this.mw=max(6,11-.3*this.level);this.flashAll([80,0,127],.3)}
    if(this.scr){if((this.scr.w-=dt)<=0){this.scr=null;this.en-=.1;this.bad();this.sw=this.R(7,12)}}else if((this.sw-=dt)<=0)this.scr={k:this.I(2),d:0,c:0,w:4};
    if(this.en<=0)this.end('They left')}
  show(o){for(const i of R8){const ok=abs(this.F[i]-this.want[i])<.18;o.low[i]=LAY[i];o.big[i]=['off','half','Full'][Math.round(this.want[i]*2)];o.bar[i]=this.want[i];o.sel[i]=ok?[0,70+50*(this.qs%4===0),20]:[110,20,0];o.inv[i]=!ok;o.mute[i]=!ok;o.solo[i]=this.qs%8===i}
    o.top[3]=MOOD[this.mood][0];o.top[0]='CROWD';o.top[1]=int(this.en*100)+'%';o.top[7]=int(this.score);o.hull=Math.ceil(this.en*6);if(this.scr)for(const i of this.scr.k?[5,6]:[1,2]){o.big[i]=i%2?'Scr':'atch';o.top[i]=this.scr.k?'BIG':'SMALL';o.inv[i]=int(this.t*8)%2===0}}
});
// ---------- Haunted Mixer ----------
const WH=['it hears','you','stay','not','alone','behind','you...','shhh','cold','let me','in'];
game({id:'haunt',title:'Haunted Mixer',short:'Haunted',display:'deck',par:600,secs:120,tagline:'Turn the lights off. Hold the doors shut. Do not move when it listens.',
  how:[['Doors','A fader rising by itself is a door opening. Put a finger on it and hold it until the thing goes away.'],['Silence','When every light turns red, take your hands off everything and do not move.'],['Candles','Each fright blows out a candle. Last until dawn.']],
  ai:(g,a,n)=>{if(n%3)return;if(g.quiet>-1){for(const i of R8)a.free(i);return}let c=0;for(const i of R8)if(g.dr[i]&&c<3){c++;a.hold(i)}else a.free(i)}},class extends Cab{
  init(){Object.assign(this,{dr:Array(8).fill(0),n:2.5,quiet:-9,nq:13,hr:0,wh:Array(8).fill(''),nw:1,tw:0});this.lives=5}
  tick(dt){this.hr+=dt/12;this.score+=8*dt;if(this.hr>=6){this.hr=0;this.level++;this.score+=500;this.good();this.flashAll([127,90,30],1.2);this.lives=min(5,this.lives+1)}
    if((this.nw-=dt)<=0){this.wh.fill('');if(this.rnd()<.6)this.wh[this.I(8)]=this.pick(WH);this.nw=this.R(.8,3);if(this.rnd()<.25){this.tw=this.I(8)+1;this.tone(28,.5,4,60)}else this.tw=0}
    if(this.quiet>-1){this.quiet-=dt;if(this.quiet<2.2&&this.quiet>0&&(R8.some(i=>this.touch[i])||this.moved)){this.quiet=-9;this.nq=this.R(10,17);this.tone(90,.8,3,127);if(this.lose('It found you'))return}this.moved=false;if(this.quiet<=0&&this.quiet>-1){this.quiet=-9;this.score+=60;this.nq=this.R(10,17)/(1+.1*this.level)}return}
    if((this.nq-=dt)<=0){this.quiet=3.4;this.moved=false;this.tone(24,3,4,120);return}
    for(const i of R8){if(!this.dr[i]){this.M[i]=this.tw===i+1&&int(this.t*14)%2?.05:0;continue}
      if(this.held(i)){this.dr[i]-=dt;if(this.dr[i]<=0){this.dr[i]=0;this.score+=40;this.tone(52,.4,4,70)}}
      else{this.M[i]=min(1,this.F[i]+dt*(.13+.03*this.level));if(this.F[i]>.96){this.dr[i]=0;this.M[i]=0;this.tone(92,.7,3,127);this.tone(38,.8,2,127);if(this.lose('It got in'))return}}}
    if((this.n-=dt)<=0){const c=R8.filter(i=>!this.dr[i]);if(this.dr.filter(Boolean).length<min(4,1+this.level)&&c.length){this.dr[this.pick(c)]=1.8;this.tone(26+this.I(6),1.4,4,90)}this.n=this.R(2,4.2)/(1+.15*this.level)}}
  onFader(i,v,b){if(abs(v-b)>.004)this.moved=true}  onSel(){this.moved=true} onKnob(){this.moved=true}
  show(o){const q=this.quiet>-1,f=this.rnd()<.04;for(const i of R8){o.sel[i]=q?[this.quiet<2.2?120:50,0,0]:this.dr[i]?[0,int(this.t*5)%2?25:8,30]:f?[30,30,40]:[0,0,0];o.big[i]=!q&&this.dr[i]?(this.held(i)?'Hold':'Tap!'):'';o.top[i]=q?'':this.wh[i]}
    if(q)o.spell(this.quiet<2.2?'HUSH':'LET GO');o.nav=this.lives;o.low[3]='night '+this.level;o.low[4]=(int(this.hr)||12)+' AM'}
});
// ---------- Lock Picking ----------
game({id:'lock',title:'Lock Picking',short:'LOCK',display:'deck',par:500,secs:120,tagline:'Every fader is a pin. Keep the tension steady and find where each one sets.',
  how:[['Tension','Turn either knob to keep the tension bar in the middle. Too much and every pin drops. Too little and they slip.'],['Pins','Only one pin binds at a time: its button is lit. Slide that fader slowly. Blue is cold, red is hot.'],['Set','Hold still when it is hottest until it clicks.']],
  ai:(g,a,n)=>{if(g.ten<.5&&n%3===0)a.knob(1,2);else if(n%6===0&&g.set.includes(false)){const i=g.ord[g.k];a.fader(i,g.F[i]+clamp(g.pin[i]-g.F[i],-.12,.12))}}},class extends Cab{
  init(){this.lock();this.lives=0}
  lock(){const n=min(8,3+this.level);this.ord=R8.map(i=>[this.rnd(),i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1]);this.pin=R8.map(()=>this.R(.2,.9));this.set=R8.map(i=>!this.ord.includes(i));this.k=0;this.w=0;this.ten=.5;this.time=45+6*n;for(const i of R8)this.put(i,0)}
  onKnob(k,d){this.ten=clamp(this.ten+d*.02);if(this.ten>.85)this.drop('Too tight')}
  drop(){if(!this.k&&this.ten<.85)return;this.k=0;this.w=0;this.ten=.5;for(const i of this.ord){this.set[i]=false;this.put(i,0)}this.bad();this.flashAll([127,0,0]);this.shake=.3}
  tick(dt){this.time-=dt;if(this.time<=0)return this.end('Out of time');this.ten=max(0,this.ten-.022*dt*(1+.1*this.level));if(this.ten<.18&&this.k){this.drop()}
    const i=this.ord[this.k];if(abs(this.F[i]-this.pin[i])<.045&&this.ten>.25){this.w+=dt;if(this.w>.3){this.set[i]=true;this.M[i]=this.pin[i];this.k++;this.w=0;this.score+=50;this.tone(88,.05);this.hit(14);this.flash(i,[127,127,127],.2);if(this.k===this.ord.length){this.score+=int(this.time)*5+150*this.level;this.level++;this.good();this.flashAll([0,127,40],.8);this.lock()}}}else this.w=0}
  show(o){for(const i of R8){const used=this.ord.includes(i),b=used&&this.ord[this.k]===i,d=abs(this.F[i]-this.pin[i]);o.sel[i]=!used?[0,0,0]:this.set[i]?[0,110,30]:b?hsv(.66*clamp(d*2.2),1,.9):[6,6,14];o.solo[i]=b;o.big[i]=!used?'':this.set[i]?'SET':b?(d<.045?'!!!':d<.13?'hot':d<.3?'near':'cold'):'. .';o.inv[i]=b&&d<.045}
    o.top[3]='TENSION';o.top[4]=int(this.ten*100)+'%';o.bar[3]=this.ten*2;o.bar[4]=this.ten*2-1;o.low[3]='TIME';o.low[4]=Math.ceil(this.time);o.nav=this.level}
});
}
