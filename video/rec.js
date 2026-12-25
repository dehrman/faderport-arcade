'use strict';
/* Films the arcade for the reel. Each clip plays the real game at 60 steps a second. A player's hands must reach a control before it works.
   Saves, per frame: the game picture, the FaderPort's lights and screens (as a flat texture), and where faders, knobs and hands are. */
const FPS=60,PX=.3658,mmx=x=>(x-486.5)*PX,mmy=y=>(436-y)*PX;           // layout is in pixels of a straight-on photo, 334 mm wide
const SX=i=>181+55.45*i,CY=v=>641-257*v;                                 // strip centre, cap centre
const BT={};{const BL=[70,140,255],GR=[70,235,160],YE=[255,190,50],RD=[255,52,62],b=(n,x,y,w,h,l,c,s='rect')=>BT[n]={x,y,w,h,l,c,s};
  for(const i of R8){b(SEL+i,SX(i),214,35,22,'Select',null);b(MUTE+i,SX(i)-13.3,262,16,17,'M',RD);b(SOLO+i,SX(i)+13.7,262,16,17,'S',YE)}
  [[0,213,'ARM',RD],[1,262,'Solo|Clear',YE],[2,302,'Mute|Clear',RD],[3,342,'Bypass',null],[4,382,'Macro',null],[5,423,'Link',null]].forEach(([n,y,l,c])=>b(n,97,y,35,22,l,c));
  b(6,96,471,36,36,'Shift',YE,'shift');b(0x46,652,472,36,36,'Shift',YE,'shift');
  [[0x28,94,'Track'],[0x2b,134,'Edit|Plugins'],[0x29,175,'Sends'],[0x2a,215,'Pan']].forEach(([n,y,l])=>b(n,652,y,36,22,l,BL));
  ['Audio','VI','Bus','VCA','All'].forEach((l,k)=>b(MIX[k],652,264+40.2*k,36,22,l,null));
  ['Latch','Trim','Off','Touch','Write','Read'].forEach((l,k)=>b(HULL[k],726+65*(k%3),k<3?215:264,45,22,l,null));
  ['Channel','Zoom','Scroll','Bank','Master','Click','Section','Marker'].forEach((l,k)=>b(NAV[k],708+55.6*(k%4),k<4?384:425,35,23,l,k<4?BL:[YE,RD,GR,GR][k-4]));
  b(0x2e,726,323,36,25,'',BL,'left');b(0x2f,856,323,36,25,'',BL,'right');
  [[LOOP,736,505,36,'loop',BL],[0x5b,791,505,36,'rew',GR],[0x5c,847,505,36,'ff',GR],[STOP,708,552,36,'stop',YE],[REC,875,552,36,'rec',RD],[PLAY,791,577,58,'play',GR]].forEach(([n,x,y,r,l,c])=>b(n,x,y,r,r,l,c,'round'))}
const KN=[[98,112],[795,323]];
// ---------- flat drawings of the front panel ----------
const TW=1826,TH=1608,TS=TW/913;                                       // covers the body: px 30..943 by 34..838
function shape(g,b,x=0){g.beginPath();const{x:X,y:Y,w,h,s}=b;if(s==='round')g.arc(X,Y,w/2+x,0,7);else if(s==='left'||s==='right'){const k=s==='left'?-1:1;g.moveTo(X-k*(w/2+x),Y-h/2-x);g.lineTo(X+k*w*.1,Y-h/2-x);g.lineTo(X+k*(w/2+x),Y);g.lineTo(X+k*w*.1,Y+h/2+x);g.lineTo(X-k*(w/2+x),Y+h/2+x);g.closePath()}else g.roundRect(X-w/2-x,Y-h/2-x,w+2*x,h+2*x,3+x)}
const ft=(g,s,x,y,z,c,w=600,al='center')=>{g.font=`${w} ${z}px "Segoe UI",sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
function label(g,n,b,c){const L=b.l;g.strokeStyle=g.fillStyle=c;g.lineWidth=2;const X=b.x,Y=b.y;
  if(b.s==='round'){const tri=(x,s,k=1)=>{g.beginPath();g.moveTo(x-s*k,Y-s);g.lineTo(x+s*k,Y);g.lineTo(x-s*k,Y+s);g.fill()};if(L==='play'){tri(X-9,8.5);g.fillRect(X+3,Y-8.5,5,17);g.fillRect(X+12,Y-8.5,5,17)}else if(L==='stop')g.fillRect(X-6,Y-6,12,12);else if(L==='rec'){g.beginPath();g.arc(X,Y,6,0,7);g.fill()}else if(L==='rew'){tri(X-4,4.5,-1);tri(X+4,4.5,-1)}else if(L==='ff'){tri(X-4,4.5);tri(X+4,4.5)}else{g.beginPath();g.roundRect(X-10,Y-5.5,20,11,5.5);g.stroke()}return}
  if(b.s==='shift'){g.fillStyle='#16120a';g.beginPath();g.roundRect(X-12,Y-12,24,24,2);g.fill();return ft(g,L,X,Y,9,'#ffd24a')}
  const p=L.split('|');p.forEach((s,k)=>ft(g,s,X,Y+(k-(p.length-1)/2)*8.6,p.length>1?8.6:n>=8&&n<24?11:9.6,c))}
function panel(){const c=new OffscreenCanvas(TW*2,TH*2),g=c.getContext('2d');g.scale(TS*2,TS*2);g.translate(-30,-34);g.fillStyle='#0b0b0d';g.fillRect(0,0,1000,900);
  const G='#4c5058',bx=(x0,y0,x1,y1,r=3)=>{g.fillStyle=G;g.beginPath();g.roundRect(x0,y0,x1-x0,y1-y0,r);g.fill()};bx(70,71,126,237);bx(70,191,680,237);bx(625,72,680,237);bx(70,242,126,322);bx(70,242,680,284);bx(625,242,680,448);bx(70,327,126,448);bx(70,452,126,498);bx(625,453,680,499);bx(686,291,899,453);
  g.fillStyle='#0b0b0d';g.beginPath();g.roundRect(687.5,292.5,210,60,2);g.fill();g.beginPath();g.arc(795,330,34,0,7);g.fill();
  g.strokeStyle='#d8dade';g.lineWidth=1;for(let i=0;i<7;i++){const x=SX(i)+27.5;g.beginPath();g.moveTo(x,88);g.lineTo(x,191);g.moveTo(x,284);g.lineTo(x,682);g.stroke();g.strokeStyle='#15161a';g.beginPath();g.moveTo(x,191);g.lineTo(x,284);g.stroke();g.strokeStyle='#d8dade'}
  for(const i of R8){const x=SX(i);g.fillStyle='#020203';g.beginPath();g.roundRect(x-4,357,8,322,4);g.fill();ft(g,'dB',x+17,364,9,'#e8eaee');const M=[['10',384],['5',414],['U',449.5],['5',485],['10',516],['20',545],['30',575],['40',605],['50',617],['60',629],['∞',641]];
    for(const[s,y]of M){g.fillStyle='#e8eaee';const u=s==='U';g.fillRect(x+7,y-(u?2.5:.9),u?5:6,u?5:1.8);ft(g,s,x+19.5,y,9,'#e8eaee');g.fillRect(x-18,y-(u?2.5:.9),12,u?5:1.8)}for(let k=0;k<M.length-1;k++){const a=M[k][1],b=M[k+1][1],n=Math.max(1,Math.round((b-a)/6));for(let j=1;j<n;j++){g.fillStyle='#b9bcc4';g.fillRect(x-17,a+(b-a)*j/n-.5,10,1)}}}
  g.save();g.translate(792,134);g.scale(1.12,1);ft(g,'FADERPORT 8',0,0,26,'#eceef2',600);g.restore();ft(g,'Production Controller',792,158,17,'#eceef2',400);ft(g,'Pan/Param',99,140,9.5,'#dfe1e6',500);ft(g,'Prev',729,342,8,'#dfe1e6',500);ft(g,'Next',852,342,8,'#dfe1e6',500);ft(g,'RTZ',819,531.5,8,'#dfe1e6',500);g.strokeStyle='#dfe1e6';g.lineWidth=.9;g.beginPath();g.moveTo(791,526);g.lineTo(791,531);g.lineTo(808,531);g.moveTo(830,531);g.lineTo(847,531);g.lineTo(847,526);g.stroke();
  const sub=(s,x,y,w=34)=>{g.fillStyle='#111216';g.fillRect(x-w/2,y-4,w,8);ft(g,s,x,y,7.6,'#eceef2',500)};sub('Arm All',97,230);['All','Open','Lock'].forEach((s,k)=>sub(s,97,360.5+40.3*k));sub('Timecode',652,112.5);['Inputs','MIDI','Outputs','FX','User'].forEach((s,k)=>sub(s,652,281.5+40.2*k));['F1','F2','F3','F4','F5','F6','F7','F8'].forEach((s,k)=>sub(s,708+55.6*(k%4),k<4?402.5:443));['Save','Redo','Undo','User 1','User 2','User 3'].forEach((s,k)=>{g.fillStyle='#34363c';g.fillRect(709+65*(k%3),k<3?230:278.5,34,8);ft(g,s,726+65*(k%3),k<3?234:282.5,7.6,'#cfd2d8',500)});
  g.fillStyle='#000';g.fillRect(30,706,913,1.2);
  // buttons switched off: milky plastic with a hint of their colour
  for(const n in BT){const b=BT[n],c=b.c||[215,215,222];shape(g,b,1.6);g.fillStyle='#050506';g.fill();shape(g,b);const q=c.map(v=>int(v*.30+88)*.62);g.fillStyle=`rgb(${q.map(int)})`;g.fill();label(g,+n,b,'#141519')}
  for(const i of R8){g.fillStyle='#08070c';g.beginPath();g.roundRect(SX(i)-21,85.5,42,55,2);g.fill()}return c}
class Flat{                                                               // takes what a Device shows
  constructor(){this.l={};this.c={};this.T=R8.map(()=>[['',0],['',0],['',0]]);this.B=R8.map(()=>[0,4]);this.F=Array(8).fill(0);this.spun=[0,0];this.cv=new OffscreenCanvas(TW,TH);this.g=this.cv.getContext('2d')}
  led(n,v){this.l[n]=v} rgb(n,c){this.c[n]=c} fader(i,v){this.F[i]=v} text(i,l,t,inv){this.T[i][l]=[t,inv]} bar(i,v,m){this.B[i]=[v,m]} spin(){}
  paint(){const g=this.g;g.setTransform(TS,0,0,TS,-30*TS,-34*TS);g.fillStyle='#000';g.fillRect(0,0,1000,900);
    for(const n in BT){const b=BT[n];let c;if(b.c)c=this.l[n]?b.c:null;else{const q=this.c[n]||[0,0,0],m=max(...q);c=m>3?q.map(v=>255*(v/127)**.7):null}if(!c)continue;const m=max(...c);
      g.save();shape(g,b,2.2);g.fillStyle=`rgba(${c.map(int)},.35)`;g.fill();shape(g,b);const gr=g.createRadialGradient(b.x,b.y,1,b.x,b.y,b.w*.62),k=m/255,w=c.map(v=>int((v*.5+m*.5)));gr.addColorStop(0,`rgb(${w})`);gr.addColorStop(1,`rgb(${c.map(int)})`);g.fillStyle=gr;g.fill();label(g,+n,b,'rgba(20,8,14,.86)');g.restore()}
    for(const i of R8){const x=SX(i)-21,y=85.5;g.save();g.beginPath();g.roundRect(x,y,42,55,2);g.clip();g.fillStyle='#160f2c';g.fillRect(x,y,42,55);const S=(q,z)=>{g.font=`700 ${z}px Arial`};
      [[1.5,10,7.6],[12.8,18,15],[32,10,7.6]].forEach(([dy,h,z],l)=>{const[t,v]=this.T[i][l];if(v){g.fillStyle='#eef0ff';g.fillRect(x+1.5,y+dy,39,h)}if(t)S(0,z),g.textAlign='center',g.textBaseline='middle',g.fillStyle=v?'#160f2c':'#eef0ff',g.fillText(t,x+21,y+dy+h/2+.6,39)});
      const[v,m]=this.B[i];if(m!==4){g.strokeStyle='#eef0ff';g.lineWidth=.9;g.strokeRect(x+2.5,y+44.5,37,8);g.fillStyle='#eef0ff';g.fillRect(x+2.5,y+44.5,37*v/127,8)}g.restore()}return this.cv}
}
// ---------- hands ----------
const ease=p=>p*p*(3-2*p);
class Hand{      // goals: {k:'fad',map:{finger:strip}}  {k:'knob',w:0|1}  {k:'btn',n,f}  {k:'rest'}. fingers: 0 thumb ... 4 little
  constructor(s,film){this.s=s;this.f=film;this.a=this.b={k:'away'};this.p=1;this.T=1;this.want={};this.q=0;this.ang=[0,0];this.grip=0;this.re=0;this.push=false;this.pz=0;this.pressed=0;this.job=null}
  get ready(){return this.p>=1} is(k){return this.b.k===k&&this.p>=1}
  go(g,T=.3){this.drop();this.a=this.b;this.b=g;this.p=0;this.T=T;this.q=0;this.grip=0}
  drop(){if(this.b.k==='fad'&&this.p>=1)for(const f in this.b.map)this.f.ev({type:'touch',i:this.b.map[f],down:false});if(this.pressed){this.pressed=0;this.f.ev({type:'release',n:PLAY})}this.push=false}
  step(dt){const g=this.f.now;
    if(this.p<1){this.p=min(1,this.p+dt/this.T);if(this.p>=1){if(this.b.k==='fad')for(const f in this.b.map){const i=this.b.map[f];this.f.ev({type:'touch',i,down:true});this.v={...this.v,[i]:0}}}}
    else if(this.b.k==='fad')for(const f in this.b.map){const i=this.b.map[f],w=this.want[i],F=this.f.F(i);if(w===undefined)continue;let v=clamp((w-F)*16,-this.max||-4.5,this.max||4.5);this.v[i]+=clamp(v-this.v[i],-70*dt,70*dt);v=clamp(F+this.v[i]*dt);if(abs(v-F)>.0004)this.f.ev({type:'fader',i,v})}
    else if(this.b.k==='knob'){const w=this.b.w;
      if(this.re>0){this.re-=dt;this.grip-=this.g0*dt/.13;if(this.re<=0)this.grip=0}
      else if(this.q){const s=sgn(this.q),n=min(abs(this.q),.62*(this.fast||1));this.acc=(this.acc||0)+s*n;this.q-=s*n;if(abs(this.q)<.02)this.q=0;while(abs(this.acc)>=1){this.acc-=s;this.f.ev({type:'knob',k:w,d:s});this.ang[w]+=s*4.5;this.grip+=s*4.5}if(abs(this.grip)>(this.push?70:44)){this.re=.13;this.g0=this.grip}}
      this.pz=clamp(this.pz+(this.push?1:-1)*dt/.045);if(this.pz>.8&&!this.pressed){this.pressed=1;this.f.ev({type:'press',n:PLAY})}if(this.pz<.3&&this.pressed){this.pressed=0;this.f.ev({type:'release',n:PLAY})}}
    else if(this.b.k==='btn'){this.pz=clamp(this.pz+(this.push?1:-1)*dt/.045)}
    if(this.job&&this.job.next().done)this.job=null}
  *tap(n,T=.2,hold=.05,f){this.go({k:'btn',n,f},T);while(!this.ready)yield;this.push=true;while(this.pz<.9)yield;this.f.ev({type:'press',n});for(let t=0;t<hold;t+=1/FPS)yield;this.push=false;this.f.ev({type:'release',n});while(this.pz>.3)yield}
  *wait(t){for(;t>0;t-=1/FPS)yield}
  out(){const S=g=>g.k==='fad'?{k:'fad',m:Object.entries(g.map).map(([f,i])=>[+f,i,+this.f.F(i).toFixed(4)])}:g.k==='knob'?{k:'knob',w:g.w,g:+this.grip.toFixed(2),re:+(this.re>0?sin(this.re/.13*Math.PI):0).toFixed(2),z:+this.pz.toFixed(2)}:g.k==='btn'?{k:'btn',x:BT[g.n].x,y:BT[g.n].y,f:g.f??1,z:+this.pz.toFixed(2)}:{k:g.k};return{a:S(this.a),b:S(this.b),p:+ease(this.p).toFixed(4)}}
}
const LEFT4={4:0,3:1,2:2,1:3},RIGHT4={1:4,2:5,3:6,4:7};
// ---------- film ----------
const put=(p,b)=>fetch('/video/out/'+p,{method:'POST',body:b}).then(r=>{if(!r.ok)throw Error('save '+p)}),pad=n=>String(n).padStart(4,'0');
const film={n:0,data:[],keep:true,
  F(i){const g=this.now;return(g.vis||g.F)[i]},
  ev(e){if(this.on)this.now.on(e)},
  async logos(){this.logo={};for(const id of['site',...CLIPS.map(c=>c.id)].filter(id=>LG[id])){const d0=document.createElement('div');d0.innerHTML=logoSVG(id,'x');const v=d0.querySelector('svg');v.setAttribute('width',1400);v.setAttribute('height',560);const im=new Image();im.src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(v)],{type:'image/svg+xml'}));await im.decode();const c=new OffscreenCanvas(1400,560),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,1400,560).data;let a=1400,b=0,t=560,u=0;for(let y=0;y<560;y+=2)for(let x=0;x<1400;x+=2)if(d[(y*1400+x)*4+3]>20){a=min(a,x);b=max(b,x);t=min(t,y);u=max(u,y)}this.logo[id]={c,a,t,w:b-a,h:u-t}}},
  title(g,id,t){const L=this.logo[id],T=2.1;if(t>T||!L)return;const k=min(560/L.w,190/L.h),q=clamp(t/.16),s=(q<1?1.7-.7*ease(q):1+.05*sin(min(1,(t-.16)/.2)*Math.PI))*k,a=min(q*1.5,clamp((T-t)/.25));g.save();g.globalAlpha=a;g.translate(60+L.w*k/2,1010-L.h*k/2-(1-clamp((T-t)/.25))*-60);g.scale(s,s);g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=26;g.drawImage(L.c,L.a,L.t,L.w,L.h,-L.w/2,-L.h/2,L.w,L.h);g.restore()},
  start(id){const c=this.clip=CLIPS.find(c=>c.id===id)||CLIPS[0],m=this.meta=c.make?{id:c.id,create:c.make}:Arcade.games.find(g=>g.id===c.id);this.flat.l={};this.flat.c={};this.dev=new Device(this.flat);this.dev.c={};this.on=false;
    const g=this.now=m.create({dev:this.dev,sound:{...HUSH},exit(){}});g.persist=false;g.best=c.best||0;if(c.seed)g.rnd=rngOf(c.seed);for(const h of[this.L,this.R]){h.job=null;h.want={};h.max=0;h.fast=1;h.q=0;h.push=false}for(const k of['f','c','g','pt','busy','w','P','i','p','m','up'])if(k!=='id')delete c[k];g.on({type:'press',n:PLAY});this.on=true;c.prep?.(g,this);(c.hands||(()=>{}))(this.L,this.R);this.ct=0},
  tick(){const c=this.clip,g=this.now;c.think?.(g,this.L,this.R,this.ct,this);this.L.step(1/FPS);this.R.step(1/FPS);g.step(1/FPS);if(this.k%2===0)g.draw();this.k++;this.ct+=1/FPS},
  small:new OffscreenCanvas(1600,860),big:new OffscreenCanvas(1920,1080),
  picture(){const g=this.small.getContext('2d');this.now.paint(g);const b=this.big.getContext('2d');b.imageSmoothingQuality='high';b.drawImage(this.small,0,0,1920,1080);this.title(b,this.meta.id,this.ct-.05);if(this.ct<.1){b.fillStyle=`rgba(255,255,255,${.75*(1-this.ct/.1)})`;b.fillRect(0,0,1920,1080)}},
  record(){this.data.push({c:this.clip.id,t:+this.ct.toFixed(3),F:this.flat.F.map((_,i)=>+this.F(i).toFixed(4)),k:[this.L.ang[0]+this.R.ang[0],this.L.ang[1]+this.R.ang[1]],L:this.L.out(),R:this.R.out()})},
  async save(){const j=(c,q)=>c.convertToBlob({type:'image/jpeg',quality:q}),n=pad(this.n);const P=[j(this.big,.95).then(b=>put('game/'+n+'.jpg',b)),j(this.flat.paint(),.92).then(b=>put('lit/'+n+'.jpg',b))];await Promise.all(P)},
  async run(ids,save=true){this.flat??=new Flat();this.L??=new Hand('L',this);this.R??=new Hand('R',this);if(!this.logo)await this.logos();this.k=0;
    for(const id of ids){this.start(id);const c=this.clip,N=Math.round(c.secs*FPS),sr=48000;c.first=this.n;
      const ac=new OfflineAudioContext(2,int(sr*(c.secs+1.4)),sr),S=new Sound();S.tune=true;S.offline=true;S.setup(ac);this.now.s=S;let i=0;
      const one=async()=>{if(i<N){this.tick();S.follow(c.id,this.now);if(save){this.picture();this.record();await this.save()}this.n++;i++}};
      for(let k=1;k<N;k++)ac.suspend(k/FPS).then(async()=>{try{await one()}catch(e){this.err??=id+' '+i+' '+e.stack}ac.resume()});await one();const b=await ac.startRendering();if(save)await put('audio/'+id+'.wav',wav(b));c.end={state:this.now.state,score:int(this.now.score),lives:this.now.lives};if(this.err)throw Error(this.err)}
    if(save)await put('data.json',JSON.stringify({clips:CLIPS.map(c=>({id:c.id,first:c.first,secs:c.secs})),frames:this.data}))}
};
function wav(b){const n=b.length,d=new DataView(new ArrayBuffer(44+n*4)),w=(o,s)=>[...s].forEach((c,i)=>d.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');d.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);d.setUint32(24,b.sampleRate,true);d.setUint32(28,b.sampleRate*4,true);d.setUint16(32,4,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,n*4,true);const A=b.getChannelData(0),B=b.getChannelData(1);for(let i=0;i<n;i++){d.setInt16(44+i*4,clamp(A[i],-1,1)*32767,true);d.setInt16(46+i*4,clamp(B[i],-1,1)*32767,true)}return d.buffer}
// headless warm-up with the game's own test player, until a good moment
function warm(g,m,until,max=200){const E=e=>g.on(e),a={sel:i=>{E({type:'press',n:SEL+i});E({type:'release',n:SEL+i})},down:i=>E({type:'press',n:SEL+i}),up:i=>E({type:'release',n:SEL+i}),btn:n=>E({type:'press',n}),play:()=>{E({type:'press',n:PLAY});E({type:'release',n:PLAY})},knob:(k,d)=>{if(d)E({type:'knob',k,d:clamp(int(abs(d))||1,1,3)*sgn(d)})},fader:(i,v)=>E({type:'fader',i,v:clamp(v)}),hold:i=>g.touch[i]||E({type:'touch',i,down:true}),free:i=>g.touch[i]&&E({type:'touch',i,down:false})};let n=0;while(g.playing&&g.t<max&&!until(g)){m.ai(g,a,n++);g.step(1/30)}return g}
// ---------- the clips ----------
const C4=3;
// The FaderPort on its own, showing off: faders ripple and the screens spell a word
class Show{constructor(x,end){this.d=x.dev;this.s=x.sound;this.end=end;this.t=0;this.F=Array(8).fill(0);this.state='play';this.i=0;this.lives=0;this.score=0;
    const N=[52,59,64,68,71,76,80,83];this.ev=[];if(!end){N.forEach((n,i)=>this.ev.push([.12+i*.11,'chip',n+12,.22,.22]));[0,.5,1,1.5,2,2.5].forEach(t=>this.ev.push([1.02+t*.75,'kick',45,.2,.5]));[1.4,2.15].forEach(t=>this.ev.push([t,'snare',45,.2,.4]));[[64,68,71],[66,69,73],[68,71,76],[71,76,80]].forEach((c,k)=>c.forEach(n=>this.ev.push([1.02+k*.42,'chip',n,.34,.13],[1.02+k*.42,'bass',c[0]-24,.36,.2])))}
    else{[[64,68,71,76],[69,73,76,81],[71,76,80,83],[76,80,83,88]].forEach((c,k)=>c.forEach(n=>this.ev.push([.25+k*.42,'chip',n,k<3?.36:1.6,.13],[.25+k*.42,'bass',c[0]-24,k<3?.38:1.5,.18])));[0,1,2,3].forEach(k=>this.ev.push([.25+k*.42,'kick',45,.2,.5]));N.forEach((n,i)=>this.ev.push([1.75+i*.07,'chip',n+12,.5,.12]))}
    this.ev.sort((a,b)=>a[0]-b[0])}
  on(){} paint(g){rect(g,0,0,1600,860,'#0d0820')}
  step(dt){this.t+=dt;const t=this.t;while(this.ev[this.i]?.[0]<=t){const[,n,k,d,v]=this.ev[this.i++];this.s.inst?.(n,k,d,v)}for(const i of R8){const u=this.end?clamp(t*1.2):clamp((t-.12-i*.11)*4),w=.5+.44*sin(t*5.2-i*.75),q=!this.end&&t<1.05?.94*u*Math.exp(-max(0,t-.3-i*.11)*1.2):u*w;this.F[i]+=clamp(q-this.F[i],-6*dt,6*dt)}}
  draw(){const d=this.d,t=this.t,w=this.end?'LETSPLAY':'LETSPLAY';for(const i of R8){const on=this.end||t>.12+i*.11;d.text(i,0,'');d.text(i,1,on?w[i]:'',int(t*8)%8===i);d.text(i,2,'');d.bar(i,this.F[i]*127,on?2:4);d.rgb(SEL+i,on?hsv(i/8+t*.3,1,.95):[0,0,0]);d.led(MUTE+i,on&&int(t*6+i)%4===0);d.led(SOLO+i,on&&int(t*6+i)%4===2);d.fader(i,this.F[i])}
    const k=this.end?1:clamp((t-.3)/1.1);[...HULL,...MIX].forEach((n,j,a)=>d.rgb(n,j/a.length<k?hsv(j/a.length+t*.4,1,.8):[0,0,0]));NAV.forEach((n,j)=>d.led(n,j/8<k&&(int(t*5)+j)%3>0));[LOOP,0x5b,0x5c,STOP,REC,PLAY,0x2e,0x2f,0x28,0x29,0x2a,0x2b,0,1,2].forEach((n,j)=>d.led(n,j/15<k))}}
const CLIPS=[
{id:'intro',secs:3,make:x=>new Show(x,0),think(g,L,R,t){if(t>2.1&&L.b.k==='away'){L.go({k:'rest'},.8);R.go({k:'rest'},.8)}}},
{id:'tremor',secs:9,seed:11,prep(g){const spots=[[2.6,.95],[4.3,2.35],[5.6,1.1],[3.9,.9],[2.5,2.4],[1.3,1.1],[3.0,1.3],[4.6,2.4],[3.2,1.0],[1.8,2.3],[3.6,1.2],[5.2,1.0]];let k=0;g.place=()=>{const[x,y]=spots[k++%spots.length];return{x,y}};g.gem=g.place();g.nextq=g.t+4.4;g.score=1180;g.mx=4;g.vx=-.5;g.left=38},
  hands(L,R){L.go({k:'fad',map:LEFT4},.5);R.go({k:'fad',map:RIGHT4},.5)},
  think(g,L,R,t){const G=g.gem,high=G.y>1.6,d=G.x-g.mx,a=clamp(5.5*d-3.0*g.vx,-4.6,4.6),sl=clamp(-a/6.4,-.62,.62)/2.7,base=high?.3:clamp((G.y-.42)/2.7,.2,.5);
    const v=R8.map(i=>base+clamp(sl*(i+.5-g.mx),-.33,.33));const lo=min(...v),hi=max(...v),sh=lo<.05?.05-lo:0;for(const i of R8)v[i]+=sh;
    if(high&&!this.f&&g.air<.05&&abs(d-g.vx*.22)<.3)this.f={t,i:clamp(int(g.mx+g.vx*.08),0,7),b:[...v]};
    if(this.f){const q=t-this.f.t,c=this.f.i;if(q<.22)for(const i of R8)v[i]=this.f.b[i]+(i===c?.42:abs(i-c)===1?.3:abs(i-c)===2?.08:0);else if(q>.8)this.f=null}
    for(const h of[L,R]){h.max=this.f?6:1.5;const I=Object.values(h.b.map||{}),m=I.reduce((s,i)=>s+v[i],0)/4;for(const i of I)h.want[i]=clamp(m+clamp(v[i]-m,-.36,.36),.03,.97)}}},
{id:'invade',secs:7,seed:5,best:2380,prep(g){for(const q of g.A)if((q.r*7+q.c*5)%11<3)q.on=false;g.score=840;g.px=600;[.8,.55,.25,.7,0,.45,.8,.65].forEach((h,i)=>g.hp[i]=g.F[i]=h);g.oy=150;g.level=3;g.ox=60},
  hands(L,R){L.go({k:'rest'},.45);R.go({k:'knob',w:1},.45)},
  think(g,L,R,t){if(!R.is('knob'))return;const A=g.A.filter(q=>q.on);if(!A.length)return;const hot=g.E.filter(e=>e.y>470&&abs(e.x-g.px)<70)[0];const V0=(28+9*g.level)*(1+2.4*(1-A.length/36)),X=q=>g.ax(q)+g.dir*V0*(770-g.ay(q))/900,clear=x=>{const i=clamp(int(x/200),0,7);return g.hp[i]<.02||abs(x-X8(i))>70};const low=A.filter(q=>!A.some(o=>o.c===q.c&&o.r>q.r)&&!g.S.some(s=>abs(X(q)-s.x)<30));const f=low.filter(q=>X(q)<1090&&clear(X(q))).sort((p,q)=>abs(X(p)-g.px)-abs(X(q)-g.px))[0];let x=f?X(f):g.px;if(hot)x=g.px+(hot.x>g.px?-150:150);x=clamp(x,90,1090);R.q=clamp((x-g.px)/22,-8,8);if(abs(R.q)<.5)R.q=0;
    this.c=(this.c||0)-1/FPS;if(this.c<=0&&f&&abs(x-g.px)<30&&!hot){R.push=true;this.c=.24}else if(this.c<.13)R.push=false}},
{id:'mixdoom',secs:10,seed:40,after:4,prep(g,f){const m=f.meta,c=f.clip;warm(g,m,g=>g.t>(c.after||9)&&g.foes.filter(e=>e.st!=='idle'&&e.hp>0&&V.dist(e.p,g.p)<15&&g.see(g.p,e.p)).length>=2,120);{const L=g.L,W=L.W,r=rngOf((c.seed||1)*77),open=[];for(let y=1;y<L.H-1;y++)for(let x=1;x<W-1;x++){const q=[x*C4,0,y*C4],d=V.dist(q,g.p),fl=g.flow[y*W+x];if(!g.solid(q[0],q[2])&&d>6&&d<21)open.push([q,g.see(g.p,q)])}
    const F=g.foes.filter(e=>e.k!=='O'&&e.hp>0);for(let k=0,n=F.length;F.length<13&&n;k++){const e=F[k%n],q={...e,p:[...e.p],trail:[],hp:e.max??e.hp,q:k*1.7,a:k*1.3};F.push(q);g.foes.push(q)}for(const e of F){if(V.dist(e.p,g.p)<13&&g.see(g.p,e.p)){e.st='go';continue}if(open.length){const o=open.splice(int(r()*open.length),1)[0];e.p=[...o[0]];e.st='go'}}}g.own=[true,true,true,true,false];g.am=[30,24,150,8,0];g.gun=0;g.hp=100;g.hint=9;g.hold=-1;g.trig=false;for(const i of R8)g.touch[i]=false;g.ah=-1},
  hands(L,R){L.go({k:'fad',map:{2:0,1:1}},.35);R.go({k:'knob',w:1},.35)},
  think(g,L,R,t){R.fast=1.2;const S=this;if(L.is('fad')){L.want[0]??=.5;L.want[1]??=.5}const pick=n=>{if(!L.job&&g.gun!==n-2&&t-(S.pt||-9)>1.6){S.pt=t;L.job=(function*(){const w={...L.want};yield*L.tap(n+SEL,.17,.04);L.go({k:'fad',map:{2:0,1:1}},.18);L.want=w})()}};
    const a={knob:(k,d)=>{if(R.is('knob'))R.q=clamp(d*1.6,-5,5)},fader:(i,v)=>{if(i<2)L.want[i]=v},down:n=>{S.g=n;pick(n);R.push=true},up:()=>{R.push=false},sel:n=>{if(n===7)pick(7)}};
    g.ah=g.ah??-1;const o=g.hold;Arcade.games.find(m=>m.id==='mixdoom').ai(g,a,film.k&1?0:1);film.k&1||0;
    const e=g.foes.filter(e=>e.st!=='idle'&&e.hp>0&&g.see(g.p,e.p)).length;S.up=e?0:(S.up||0)+1;if(S.up===24){const f=g.foes.filter(e=>e.hp>0&&e.k!=='O').sort((p,q)=>V.dist(q.p,g.p)-V.dist(p.p,g.p))[0],W=g.L.W;let b=null;for(let y=1;y<g.L.H-1;y++)for(let x=1;x<W-1;x++){const q=[x*3,0,y*3],d=V.dist(q,g.p);if(d<6||d>17||g.solid(q[0],q[2]))continue;const a=abs(wrapA(ang2(g.p,q)-g.yaw)),z=(g.see(g.p,q)?(a>.75&&a<1.7?0:9):3)+abs(d-10)*.1+a*.5;if(!b||z<b.z)b={z,q}}if(f&&b){f.p=[...b.q];f.st='go';f.cd=.6}}if(!e)R.push=false}},
{id:'missile',secs:8,seed:8,best:4100,prep(g){g.level=4;g.left=60;g.n=.1;g.score=1625;[.3,.55,.4,.62,.5,.35,.6,.45].forEach((v,i)=>g.F[i]=v);g.city[6]=false;for(let k=0;k<4;k++){const x=[250,620,940,1180][k],c=[1,3,4,5][k],v=95,T=780/v;g.E.push({x,y:0,sx:x,vx:(X8(c)-x)/T,vy:v,c})}for(const e of g.E){const s=1.2+.5*g.E.indexOf(e);e.x+=e.vx*s;e.y+=e.vy*s}},
  hands(L,R){L.go({k:'fad',map:{1:1}},.4);R.go({k:'fad',map:{1:5}},.4)},
  think(g,L,R,t){const S=this;S.busy??=new Set();g.n=min(g.n,.62);for(const[h,lo,hi]of[[L,0,3],[R,4,7]]){if(h.job||!h.ready)continue;const T=.62,c=g.E.filter(e=>!S.busy.has(e)&&e.y>70&&e.y<560).map(e=>{const y=e.y+e.vy*T,x=e.x+e.vx*T,i=clamp(int(x/200),0,7);return{e,x,y,i}}).filter(c=>c.i>=lo&&c.i<=hi&&abs(c.x-X8(c.i))<92&&c.y>120).sort((p,q)=>q.y-p.y)[0];if(!c)continue;S.busy.add(c.e);const i=c.i;
      h.job=(function*(){if(!(h.b.k==='fad'&&h.b.map[1]===i))h.go({k:'fad',map:{1:i}},.15);while(!h.ready)yield;const aim=()=>{const e=c.e,y=e.y+e.vy*.42;return clamp((720-y)/600,.02,.98)};for(let q=0;q<14;q++){h.want[i]=aim();yield;if(q>5&&abs(g.F[i]-h.want[i])<.015)break}delete h.want[i];yield*h.tap(SEL+i,.15,.03);for(const e of[...g.E])if(e!==c.e&&!g.E.includes(c.e))break})()}}},
{id:'sketch',secs:7.6,prep(g){g.n=4;g.next();g.score=820;g.time=43;const P=this.P=[];const s=g.shape;for(let i=0;i<s.length-1;i++){const[a,b]=[s[i],s[i+1]],L=hyp(b[0]-a[0],b[1]-a[1]);for(let d=0;d<L;d+=4)P.push([a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L])}P.push(s.at(-1));this.i=0;
    const m=g.onKnob.bind(g);const go=n=>{while(this.i<n){this.i++;const q=P[this.i];while(abs(q[0]-g.x_)>4.5)m(0,sgn(q[0]-g.x_));while(abs(q[1]-g.y_)>4.5)m(1,-sgn(q[1]-g.y_))}};go(int(P.length*.3))},
  hands(L,R){L.go({k:'knob',w:0},.45);R.go({k:'knob',w:1},.45)},
  think(g,L,R,t){const S=this;if(!g.wipe&&!S.w){if(!L.is('knob')||!R.is('knob'))return;L.fast=R.fast=1.15;while(S.i<S.P.length-1&&hyp(S.P[S.i][0]-g.x_,S.P[S.i][1]-g.y_)<18)S.i++;const q=S.P[S.i];L.q=(q[0]-g.x_)/8;R.q=-(q[1]-g.y_)/8;for(const h of[L,R]){h.q=clamp(h.q,-4,4);if(abs(h.q)<.55)h.q=0}}
    else if(!S.w){S.w=t;L.go({k:'fad',map:LEFT4},.5);R.go({k:'fad',map:RIGHT4},.5);for(const i of R8){L.want[i]=R.want[i]=undefined}}
    else{const q=t-S.w-.62;for(const h of[L,R]){h.max=3.6;if(q>0)for(const i of Object.values(h.b.map))h.want[i]=q<.42?.03:undefined}}}},
{id:'descent',secs:11.2,seed:2,prep(g,f){warm(g,f.meta,g=>g.core.hp<g.core.max*.72&&g.haveKey&&V.dist(g.sh.p,g.core.p)<15&&g.hp>30,400);g.hp=88;g.en=100;g.miss=5;g.lives=3;g.hint=9;g.core.hp=30;g.held1={};for(const i of R8)g.touch[i]=false;g.shots=g.shots.filter(q=>q.me)},
  hands(L,R){L.max=R.max=0;L.go({k:'fad',map:{3:0,2:1,1:2}},.35);R.go({k:'knob',w:1},.35)},
  think(g,L,R,t){const S=this;const a={knob:(k,d)=>{if(R.is('knob'))R.q=clamp(d,-4,4)},fader:(i,v)=>{if(i<3)L.want[i]=.5+clamp(v-.5,-.42,.42)},play:()=>{S.p=t},sel:n=>{if(n===2&&!L.job&&t-(S.m||-9)>2.2){S.m=t;L.job=(function*(){yield*L.tap(SEL+2,.17,.04);L.go({k:'fad',map:{3:0,2:1,1:2}},.18)})()}}};Arcade.games.find(m=>m.id==='descent').ai(g,a);R.push=S.p!==undefined&&t-S.p<.22}},
{id:'outro',secs:4.2,make:x=>new Show(x,1),hands(L,R){L.go({k:'away'},.8);R.go({k:'away'},.8)}}
];
// open these for a look: film.run(['tremor'],false)
document.body.innerHTML='<canvas id=v width=1920 height=1080 style="width:100%"></canvas>';
window.look=async(id,times)=>{const c=CLIPS.find(c=>c.id===id);film.flat??=new Flat();film.L??=new Hand('L',film);film.R??=new Hand('R',film);if(!film.logo)await film.logos();film.k=0;film.start(id);const v=document.getElementById('v');v.height=1080*Math.ceil(times.length/2);const g=v.getContext('2d');let j=0;const N=c.secs*60,log=[];for(let i=0;i<=N;i++){film.tick();if(j<times.length&&film.ct>=times[j]){film.picture();const x=960*(j%2),y=1080*int(j/2);g.drawImage(film.big,x,y,960,540);g.drawImage(film.flat.paint(),x,y+540,613,540);log.push([times[j],film.L.b.k,film.R.b.k,int(film.now.score),film.now.lives]);j++}}return{log,state:film.now.state,score:int(film.now.score),t:film.now.t}};

window.stats=(id,o={})=>{film.flat??=new Flat();film.L??=new Hand('L',film);film.R??=new Hand('R',film);const c=CLIPS.find(c=>c.id===id);Object.assign(c,o);film.k=0;film.start(id);const g=film.now,s0=g.score,n0=g.foes?.length;let vis=0,gap=0,mg=0;for(let i=0;i<c.secs*60;i++){film.tick();if(id==='mixdoom'){const v=g.foes.some(e=>e.st!=='idle'&&e.hp>0&&V.dist(e.p,g.p)<16&&g.see(g.p,e.p)&&abs(wrapA(ang2(g.p,e.p)-g.yaw))<.6);vis+=v;gap=v?0:gap+1;mg=max(mg,gap)}}return{...o,gain:int(g.score-s0),kills:n0-g.foes?.length,vis:+(vis/c.secs/60).toFixed(2),gap:+(mg/60).toFixed(1),hp:g.hp,state:g.state,gems:g.gems,lives:g.lives}};
const ang2=(a,b)=>atan2(b[0]-a[0],-(b[2]-a[2]));

window.trace=(id,f,every=20)=>{film.flat??=new Flat();film.L??=new Hand('L',film);film.R??=new Hand('R',film);film.k=0;film.start(id);const o=[];for(let i=0;i<film.clip.secs*60;i++){film.tick();if(i%every===0)o.push(f(film.now,film.clip,film))}return o};
window.hunt=(s,after)=>{film.flat??=new Flat();film.L??=new Hand('L',film);film.R??=new Hand('R',film);const c=CLIPS.find(c=>c.id==='mixdoom');Object.assign(c,{seed:s,after});film.k=0;film.start('mixdoom');const g=film.now,s0=g.score;let open=0,vis=0,run=0,worst=0,gap=0,wg=0,guns=new Set();const N=c.secs*60;for(let i=0;i<N;i++){film.tick();guns.add(g.gun);let near=0;for(const a of[-.55,-.3,0,.3])for(const d of[1.2,2.4]){const y=g.yaw+a;if(g.solid(g.p[0]+sin(y)*d,g.p[2]-cos(y)*d)){near++;break}}const ok=near<2;open+=ok;run=ok?0:run+1;worst=max(worst,run);const v=g.foes.some(e=>e.st!=='idle'&&e.hp>0&&V.dist(e.p,g.p)<14&&g.see(g.p,e.p)&&abs(wrapA(ang2(g.p,e.p)-g.yaw))<.55);vis+=v;gap=v?0:gap+1;wg=max(wg,gap)}return{s,after,open:+(open/N).toFixed(2),wall:+(worst/60).toFixed(1),vis:+(vis/N).toFixed(2),gap:+(wg/60).toFixed(1),gain:int(g.score-s0),guns:guns.size,hp:int(g.hp)}};
// record one clip again and slot it into the finished recording
window.redo=async(id,before)=>{const J=await(await fetch('out/data.json')).json(),c=J.clips.find(c=>c.id===id);film.L=new Hand('L',film);film.R=new Hand('R',film);film.L.b=before[0];film.R.b=before[1];film.n=c.first;film.data=[];await film.run([id]);J.frames.splice(c.first,film.data.length,...film.data);await put('data.json',JSON.stringify({clips:J.clips,frames:J.frames}));return[c.first,film.data.length,J.frames.length,int(film.now.score)]};
