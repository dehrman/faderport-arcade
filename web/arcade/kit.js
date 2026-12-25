'use strict';
/* Game kit. A game extends Cab and is registered with game({...},Class):
     init()            set up a new run (also called once for the title screen)
     tick(dt)          rules, only while playing
     show(o)           fill the FaderPort: o.sel[i]=[r,g,b], o.solo[i], o.mute[i], o.top/big/low[i], o.inv[i], o.bar[i]=0..1, o.nav/hull/mix, o.spell(word)
     art(g)            draw the page picture, 1600x860
     onSel onM onS(i), offSel(i), onPlay(), onBtn(n), onKnob(k,d) k 0=small 1=big, onFader(i,v,before), onTouch(i,down)
   F[i] is where fader i is. M[i] is where its motor wants it, or null to leave it alone. Motors never fight a hand. */
const rgbs=(c,a=1)=>`rgba(${c.map(x=>int(x*2)).join()},${a})`,X8=i=>100+200*i,TAU=Math.PI*2,cos=Math.cos,hyp=Math.hypot,abs=Math.abs,sgn=Math.sign,min=Math.min,max=Math.max,atan2=Math.atan2;
const wrapA=a=>atan2(sin(a),cos(a));
const rect=(g,x,y,w,h,c,r=0)=>{g.fillStyle=c;if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}else g.fillRect(x,y,w,h)};
const circ=(g,x,y,r,c,w)=>{g.beginPath();g.arc(x,y,max(0,r),0,TAU);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}};
const path=(g,p,c,w,close)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(close)g.closePath();if(w){g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke()}else{g.fillStyle=c;g.fill()}};
const txt=(g,s,x,y,z,c='#fff',al='center',w=700)=>{g.font=`${w} ${z}px "Segoe UI",sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
const spin=(pts,a,x,y,s=1)=>pts.map(([u,v])=>[x+s*(u*cos(a)-v*sin(a)),y+s*(u*sin(a)+v*cos(a))]);
class Cab{
  constructor(x,o){Object.assign(this,{x,d:x.dev,s:x.sound,meta:o,rnd:o.rnd||Math.random,persist:!o.test,t:0,st0:0,state:'title',F:Array(8).fill(0),M:Array(8).fill(0),touch:Array(8).fill(false),pb:Array(8).fill(-9),spd:5,score:0,lives:3,level:1,time:null,parts:[],says:[],fl:R8.map(()=>({t:0,c:[0,0,0]})),shake:0,msg:''});
    this.best=this.persist?+(localStorage['arcade.'+o.id]||0):0;this.init()}
  get el(){return this.t-this.st0}
  get playing(){return this.state==='play'}
  R(a,b){return a+(b-a)*this.rnd()}  I(n){return int(this.rnd()*n)}  pick(a){return a[this.I(a.length)]}
  held(i){return this.touch[i]||this.t-this.pb[i]<.2}
  put(i,v){this.F[i]=v;this.M[i]=null}                       // send a fader somewhere once, then leave it to the player
  tone(n,dur=.2,c=1,v=100,at=0){this.s.n(c,n,v,dur,at)}
  sfx(name,k=0,v=1,x){this.s.fx(name,k,v,x===undefined?0:(x/800-1)*.7)}   // a sound from the game's theme in themes.js; x places it left to right
  good(k=0){this.sfx('good',k)}  bad(){this.sfx('bad')}  hit(k=0){this.sfx('hit',k)}
  flash(i,c,t=.3){this.fl[i].t=t;this.fl[i].c=c}  flashAll(c,t=.35){for(const i of R8)this.flash(i,c,t)}
  boom(x,y,c='#ffd27a',n=18,v=260){for(let i=0;i<n;i++){const a=this.R(0,TAU),s=this.R(.2,1)*v;this.parts.push({x,y,vx:s*cos(a),vy:s*sin(a),l:this.R(.3,.8),c})}}
  say(s,x,y,c='#fff'){this.says.push({s,x,y,c,l:1})}
  lose(why){this.lives--;this.shake=.4;this.bad();this.flashAll([127,0,0],.5);if(this.lives<=0){this.end(why);return true}return false}
  end(msg='Game over'){if(!this.playing)return;this.state='over';this.st0=this.t;this.msg=msg;this.score=int(this.score);this.newbest=this.score>this.best;if(this.newbest){this.best=this.score;if(this.persist)try{localStorage['arcade.'+this.meta.id]=this.best}catch{}}
    this.M.fill(0);this.sfx(this.newbest?'record':'over')}
  start(){Object.assign(this,{score:0,lives:3,level:1,time:null,parts:[],says:[],state:'play',st0:this.t});this.M.fill(0);this.init();this.sfx('start')}
  on(e){const p=this.playing;
    if(e.type==='touch'){this.touch[e.i]=e.down;this.d.moved(e.i);if(p)this.onTouch?.(e.i,e.down)}
    else if(e.type==='fader'){const b=this.F[e.i];this.F[e.i]=e.v;this.pb[e.i]=this.t;this.d.moved(e.i,e.v);if(p)this.onFader?.(e.i,e.v,b)}
    else if(e.type==='knob'){if(p)this.onKnob?.(e.k,e.d)}
    else if(e.type==='release'){if(p&&e.n>=SEL&&e.n<SEL+8)this.offSel?.(e.n-SEL)}
    else if(e.type==='press'){const n=e.n;
      if(n===MUTECLR)this.s.on=!this.s.on;
      else if(n===STOP){if(this.state==='title')this.x.exit();else{this.state='title';this.st0=this.t}}
      else if(!p){if(n===PLAY&&(this.state==='title'||this.el>1))this.start()}
      else if(n>=SEL&&n<SEL+8)this.onSel?.(n-SEL);else if(n>=MUTE&&n<MUTE+8)this.onM?.(n-MUTE);else if(n>=SOLO&&n<SOLO+8)this.onS?.(n-SOLO);
      else if(n===PLAY)this.onPlay?.();else this.onBtn?.(n)}}
  step(dt){this.t+=dt;this.shake=max(0,this.shake-dt);for(const f of this.fl)f.t-=dt;
    for(const p of this.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}this.parts=this.parts.filter(p=>p.l>0).slice(-300);for(const s of this.says){s.l-=dt;s.y-=60*dt}this.says=this.says.filter(s=>s.l>0);
    if(this.state==='title')for(const i of R8)this.M[i]=this.el>40?0:.18+.14*sin(this.t*1.1+i*.8);
    for(const i of R8)if(!this.held(i)&&this.M[i]!==null)this.F[i]+=clamp(this.M[i]-this.F[i],-this.spd*dt,this.spd*dt);
    if(this.playing)this.tick(dt)}
  draw(){const d=this.d,t=this.t,z=v=>Array(8).fill(v),o={sel:R8.map(()=>[0,0,0]),solo:z(false),mute:z(false),top:z(''),big:z(''),low:z(''),inv:z(false),bar:z(null),nav:this.lives,hull:0,mix:0,play:false,loop:false,rec:false,
      spell(w,at){w=String(w).slice(0,8);const s=at??(8-w.length)>>1;[...w].forEach((c,k)=>o.big[s+k]=c.trim())}};
    if(this.playing){this.show(o);[[0,'SCORE'],[1,int(this.score)],[6,'BEST'],[7,max(this.best,int(this.score))]].forEach(([i,s])=>o.low[i]=o.low[i]||String(s))}
    else{const ov=this.state==='over',e=this.el;o.nav=0;for(const i of R8){const w=.5+.5*sin(t*2.4-i*.8);o.sel[i]=ov?[70*w,0,14*w]:hsv(.5+i*.06+t*.05,1,.12+.6*w);o.top[i]=ov?(this.newbest&&int(t*3)%2?'RECORD':'SCORE'):''}
      o.spell(ov?this.score:this.meta.short);o.play=int(t*2)%2===0;o.low=ov?['BEST',String(this.best),'','PLAY =','again','','','STOP=out']:['BEST',String(this.best),'','PLAY=go','','','','STOP=out'];o.solo=R8.map(i=>int(t*6)%8===i)}
    for(const i of R8){const f=this.fl[i];d.text(i,0,String(o.top[i]).slice(0,8));d.text(i,1,String(o.big[i]).slice(0,5)||(o.inv[i]?' ':''),!!o.inv[i]);d.text(i,2,String(o.low[i]).slice(0,8));d.bar(i,o.bar[i]===null?0:clamp(o.bar[i])*127,o.bar[i]===null?4:2);
      d.rgb(SEL+i,(f.t>0?f.c:o.sel[i]).map(x=>Math.round(x/7)*7));d.led(SOLO+i,!!o.solo[i]);d.led(MUTE+i,!!o.mute[i]);if(!this.held(i))d.fader(i,this.F[i])}
    NAV.forEach((n,k)=>d.led(n,k<o.nav));HULL.forEach((n,k)=>d.rgb(n,k<o.hull?[0,110,40]:[0,0,0]));MIX.forEach((n,k)=>d.rgb(n,k>=5-o.mix?[127,60,0]:[0,0,0]));
    d.led(PLAY,o.play);d.led(LOOP,o.loop);d.led(REC,o.rec);d.led(STOP,!this.playing);d.led(MUTECLR,!this.s.on)}
  paint(g){g.save();if(this.shake>0&&this.playing)g.translate((Math.random()-.5)*50*this.shake,(Math.random()-.5)*50*this.shake);this.art(g);
    for(const p of this.parts){g.globalAlpha=clamp(p.l*2.5);rect(g,p.x-5,p.y-5,10,10,p.c)}g.globalAlpha=1;for(const s of this.says){g.globalAlpha=clamp(s.l*2);txt(g,s.s,s.x,s.y,38,s.c)}g.restore();
    if(this.playing){txt(g,int(this.score),36,50,54,'#fff','left');if(this.time!==null)txt(g,Math.ceil(max(0,this.time))+' s',1564,50,54,this.time<8?'#ff8a7a':'#fff','right');for(let i=0;i<this.lives&&!this.nolives;i++)circ(g,800+(i-(this.lives-1)/2)*34,34,10,'#fff')}
    else{const ov=this.state==='over';rect(g,0,300,1600,260,'rgba(8,11,16,.86)');txt(g,ov?this.msg:this.meta.title,800,385,ov?84:110,'#ffb840','center',800);txt(g,ov?`Score ${this.score}. ${this.newbest?'New best!':'Best '+this.best+'.'} Press Play to go again`:'Press Play to start',800,490,38,'#fff','center',600)}}
}
// ---------- registration and self-test ----------
const rngOf=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function game(m,C){Arcade.register({...m,create:x=>new C(x,m),test:()=>trial(m,C)})}
function trial(m,C){const pen=new OffscreenCanvas(1600,860).getContext('2d'),mk=s=>new C({dev:new Device(null),sound:{...HUSH,fx(n){if(!THEMES[m.id]?.fx?.[n]&&!BASE[n])throw Error('no sound called '+n)}},exit(){}},{...m,test:true,rnd:rngOf(s)}),res=[];
  const act=g=>({sel:i=>{g.on({type:'press',n:SEL+i});g.on({type:'release',n:SEL+i})},down:i=>g.on({type:'press',n:SEL+i}),up:i=>g.on({type:'release',n:SEL+i}),btn:n=>g.on({type:'press',n}),play:()=>g.on({type:'press',n:PLAY}),knob:(k,d)=>{if(d)g.on({type:'knob',k,d:clamp(int(abs(d))||1,1,3)*sgn(d)})},fader:(i,v)=>g.on({type:'fader',i,v:clamp(v)}),hold:i=>g.touch[i]||g.on({type:'touch',i,down:true}),free:i=>g.touch[i]&&g.on({type:'touch',i,down:false})});
  const run=(s,secs,f)=>{const g=mk(s),a=act(g);g.paint?.call&&g.art&&g.paint(pen);g.on({type:'press',n:PLAY});if(!g.playing)throw Error('did not start');let n=0;while(g.playing&&g.t<secs){f(g,a,n);g.step(1/30);if(n%4===0)g.draw();if(n%20===0&&g.art)g.paint(pen);n++;
      if(![g.score,g.lives,...g.F].every(Number.isFinite)||g.M.some(v=>v!==null&&!Number.isFinite(v)))throw Error('bad number at '+g.t.toFixed(1))}g.draw();g.art&&g.paint(pen);return g};
  for(const s of[1,2,3]){const g=run(s,m.secs||90,m.ai);res.push([int(g.score),int(g.t),g.state,g.level])}
  for(const s of[4,5]){const r=rngOf(s+50);run(s,60,(g,a,n)=>{if(n%2)return;const i=int(r()*8);[()=>a.sel(i),()=>a.fader(i,r()),()=>a.knob(int(r()*2),r()*6-3),()=>a.play(),()=>a.btn(MUTE+i),()=>a.btn(SOLO+i),()=>a.hold(i),()=>a.free(i),()=>a.btn(LOOP),()=>a.btn(0x5c)][int(r()*10)]()})}
  const avg=res.reduce((a,r)=>a+r[0],0)/3;if(avg<m.par)throw Error('test player only scored '+JSON.stringify(res));return res}
