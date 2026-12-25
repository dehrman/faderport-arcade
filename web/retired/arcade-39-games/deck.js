'use strict';
/* The FaderPort layer every game shares: Device (lights, screens, motors), Sound, and View (the on-screen FaderPort).
   Screens hold about 4 characters on the big line (1) and 7 on the small lines (0 and 2). */
// ---------- control map ----------
const SEL=24,MUTE=16,SOLO=8,MUTECLR=2,LOOP=0x56,STOP=0x5d,PLAY=0x5e,REC=0x5f;
const HULL=[0x4e,0x4c,0x4f,0x4d,0x4b,0x4a],NAV=[0x36,0x37,0x38,0x39,0x3a,0x3b,0x3c,0x3d],MIX=[0x3e,0x3f,0x40,0x41,0x42];
const RGBN=new Set([...Array(8).keys()].map(i=>SEL+i).concat(HULL,MIX,[0x28,0x29,0x2a,0x2b,3,4,5]));
const R8=[0,1,2,3,4,5,6,7];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),sin=Math.sin,int=Math.floor;
const hsv=(h,s=1,v=1)=>[5,3,1].map(n=>{const k=(n+(h-int(h))*6)%6;return 127*(v-v*s*Math.max(0,Math.min(k,4-k,1)))});
// ---------- device: remembers what is showing, forwards changes to the hardware and the on-screen view ----------
class Device{
  constructor(view){this.view=view;this.out=null;this.c={};this.id=2}   // id: 2 FaderPort 8, 0x16 FaderPort 16 (its first 8 strips play)
  attach(o){this.out=o;this.blank()}
  blank(){this.c={};for(let n=0;n<0x60;n++){RGBN.has(n)?this.rgb(n,[0,0,0]):this.led(n,false)}
    for(const i of R8){this.tx(0xF0,0,1,6,this.id,0x13,i,0x16,0xF7);for(let l=0;l<3;l++)this.text(i,l,'');this.bar(i,0,4);this.fader(i,0)}
    if(this.id===0x16)for(const k of R8){for(let l=0;l<4;l++)this.tx(0xF0,0,1,6,0x16,0x12,8+k,l,0,0xF7);this.tx(0xB0,0x48+k,4);this.tx(0x90,0x78+k,0)}}   // spare strips go dark
  tx(...b){if(this.out)try{this.out.send(b)}catch(e){console.warn('MIDI send failed',e.message)}}
  put(k,...b){const s=b.join();if(this.c[k]===s)return false;this.c[k]=s;this.tx(...b);return true}
  led(n,v){if(this.put('l'+n,0x90,n,v?127:0)&&!RGBN.has(n))this.view?.led(n,v)}
  rgb(n,c){c=c.map(x=>clamp(Math.round(x),0,127));this.led(n,c[0]+c[1]+c[2]>0);let ch=this.put('r'+n,0x91,n,c[0]);ch=this.put('g'+n,0x92,n,c[1])||ch;ch=this.put('b'+n,0x93,n,c[2])||ch;if(ch)this.view?.rgb(n,c)}
  fader(i,v){v=clamp(Math.round(v*255)/255);const x=Math.round(v*16383);if(this.put('f'+i,0xE0+i,x&127,x>>7))this.view?.fader(i,v)}
  moved(i,v){delete this.c['f'+i];if(v!==undefined)this.view?.fader(i,v)}
  text(i,l,t,inv=false){if(this.put('t'+i+l,0xF0,0,1,6,this.id,0x12,i,l,inv?4:0,...[...t].map(c=>c.charCodeAt(0)&127),0xF7))this.view?.text(i,l,t,inv)}
  bar(i,v,m){v=clamp(Math.round(v),0,127);const a=this.put('v'+i,0xB0,0x30+i,v),b=this.put('m'+i,0xB0,0x38+i,m);if(a||b)this.view?.bar(i,v,m)}
}
// ---------- sound ----------
class Sound{
  constructor(){this.on=true;this.ac=null}
  wake(){this.ac??=new AudioContext();if(this.ac.state==='suspended')this.ac.resume();if(!this.noise){const b=this.noise=this.ac.createBuffer(1,44100,44100),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}}
  n(c,note,vel=90,dur=.25,t=0){const a=this.ac;if(!this.on||!a||a.state!=='running')return;
    const T=a.currentTime+t,f=440*2**((note-69)/12),g=a.createGain(),lp=a.createBiquadFilter(),v=.22*clamp(vel/127),end=T+dur+(c===1||c===4?.5:.12);
    lp.frequency.value=[900,8000,500+vel*14,1500,600][c];lp.connect(g).connect(a.destination);
    g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(v,T+(c===4?.3:.008));g.gain.exponentialRampToValueAtTime(.0005,end);
    const src=c===2?[a.createBufferSource()]:(c===1?[1,2.7]:c===3?[1,1.006]:c===4?[1,1.004,.5]:[1]).map(k=>{const o=a.createOscillator();o.type=c===1?'sine':'sawtooth';o.frequency.value=f*k;return o});
    if(c===2)src[0].buffer=this.noise,src[0].loop=true;for(const s of src){s.connect(lp);s.start(T);s.stop(end)}}
}
// ---------- on-screen FaderPort ----------
class View{
  constructor(svg,send){this.svg=svg;this.send=send;this.e={};this.LX=R8.map(i=>285+130*i);
    const S=(t,a,p=svg,s)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);if(s)e.textContent=s;p.append(e);return e},box=(x0,y0,x1,y1,r,f)=>S('rect',{x:x0,y:y0,width:x1-x0,height:y1-y0,rx:r,fill:f});this.S=S;
    box(40,16,1880,830,16,'#202226');box(204,30,1262,248,8,'#101114');box(204,196,1262,308,6,'#2c2f35');box(66,196,184,612,8,'#2c2f35');box(1272,30,1376,612,8,'#2c2f35');box(1396,318,1866,548,8,'#2c2f35');
    S('text',{x:1630,y:92,'font-size':44,fill:'#bec2c8'},svg,'FADERPORT 8');
    const add=(n,x,y,w,h,col,l,r=8,fs=17)=>{const g=S('g',{class:'b'});const b=S('rect',{x:x-w/2,y:y-h/2,width:w,height:h,rx:r},g),t=S('text',{x,y,'font-size':fs},g,l);this.e[n]={b,t,col};if(col)this.led(n,false);else this.rgb(n,[0,0,0]);
      g.onpointerdown=ev=>{ev.preventDefault();send([0x90,n,127]);addEventListener('pointerup',()=>send([0x90,n,0]),{once:true})}};
    const B=[50,120,255],G=[60,235,150],Y=[255,190,60],D=[255,60,60];
    this.LX.forEach((x,i)=>{add(SEL+i,x,222,98,40,null,'Select');add(MUTE+i,x-29,280,42,34,D,'M',8,20);add(SOLO+i,x+29,280,42,34,Y,'S',8,20)});
    [[0,222,D,'ARM'],[1,280,Y,'Solo Clr'],[2,340,D,'Mute Clr'],[3,400,null,'Bypass'],[4,455,null,'Macro'],[5,510,null,'Link'],[6,574,Y,'Shift']].forEach(([n,y,c,l])=>add(n,125,y,92,38,c,l));
    [[0x28,64,'Track'],[0x2b,116,'Plugins'],[0x29,168,'Sends'],[0x2a,222,'Pan']].forEach(([n,y,l])=>add(n,1324,y,84,38,B,l));['Audio','VI','Bus','VCA','All'].forEach((l,k)=>add(MIX[k],1324,290+56*k,84,40,null,l));add(0x46,1324,574,84,38,Y,'Shift');
    ['Latch','Trim','Off','Touch','Write','Read'].forEach((l,k)=>add(HULL[k],1490+140*(k%3),200+62*int(k/3),112,42,null,l));
    ['Channel','Zoom','Scroll','Bank','Master','Click','Section','Marker'].forEach((l,k)=>add(NAV[k],1462+112*(k%4),458+56*int(k/4),96,40,k<4?B:[Y,D,G,G][k-4],l));
    add(0x2e,1488,376,70,38,B,'<');add(0x2f,1772,376,70,38,B,'>');[[LOOP,1500,612,56,B,'Loop'],[0x5b,1630,600,56,G,'<<'],[0x5c,1760,612,56,G,'>>'],[STOP,1488,716,60,Y,'Stop'],[PLAY,1630,712,104,G,'Play'],[REC,1772,716,60,D,'Rec']].forEach(([n,x,y,r,c,l])=>add(n,x,y,r,r,c,l,r/2,n===PLAY?22:17));
    const pt=ev=>{const m=svg.getScreenCTM().inverse();return new DOMPoint(ev.clientX,ev.clientY).matrixTransform(m)};
    this.lcds=this.LX.map(x=>{const s=S('svg',{x:x-58,y:44,width:116,height:142,class:'lcd'});S('rect',{width:116,height:142,fill:'#261e3a'},s);
      const ln=[[4,26,19],[33,46,36],[82,26,19]].map(([y,h,f])=>({r:S('rect',{x:3,y,width:110,height:h,fill:'none'},s),t:S('text',{x:58,y:y+h/2,'font-size':f,fill:'#f0f2ff','xml:space':'preserve'},s)}));return{ln,o:S('rect',{x:4,y:114,width:107,height:22,fill:'none',stroke:'#f0f2ff','stroke-width':2},s),v:S('rect',{x:4,y:114,width:0,height:22,fill:'#f0f2ff'},s)}});
    this.caps=this.LX.map((x,i)=>{S('rect',{x:x-4,y:340,width:8,height:450,rx:4,fill:'#060708'});for(let k=0;k<19;k++)S('line',{x1:x-38,x2:x-(k%3?20:12),y1:748-375*k/18,y2:748-375*k/18,stroke:'#6e7278'});
      const g=S('g',{class:'cap'});S('rect',{x:x-32,y:-40,width:64,height:80,rx:7,fill:'#96999f'},g);S('rect',{x:x-32,y:4,width:64,height:36,rx:7,fill:'#bcbfc5'},g);S('rect',{x:x-32,y:-3,width:64,height:7,fill:'#1c1d21'},g);
      g.onpointerdown=ev=>{ev.preventDefault();g.setPointerCapture(ev.pointerId);const y0=pt(ev).y,h0=this.h[i];send([0x90,104+i,127]);
        g.onpointermove=e=>{const v=Math.round(clamp(h0-(pt(e).y-y0)/375)*16383);send([0xE0+i,v&127,v>>7])};g.onpointerup=g.onpointercancel=()=>{g.onpointermove=g.onpointerup=g.onpointercancel=null;send([0x90,104+i,0])}};return g});
    this.h=Array(8).fill(0);R8.forEach(i=>this.fader(i,0));
    const spins=[[125,95,34,0x10],[1630,376,46,0x3c]].map(([X,Y,r,cc])=>{const k=S('g',{class:'knob'});S('circle',{cx:X,cy:Y,r,fill:'#284268',stroke:'#5c82b4','stroke-width':4},k);const m=S('line',{x1:X,y1:Y-r*.4,x2:X,y2:Y-r*.82,stroke:'#ebeef5','stroke-width':6,'stroke-linecap':'round'},k);let ang=0;
    const turn=d=>send([0xB0,cc,d>0?1:0x41]);
    k.onpointerdown=ev=>{ev.preventDefault();k.setPointerCapture(ev.pointerId);let x=pt(ev).x;k.onpointermove=e=>{const n=pt(e).x;while(Math.abs(n-x)>12){const s=Math.sign(n-x);x+=12*s;turn(s)}};k.onpointerup=()=>k.onpointermove=null};
    k.addEventListener('wheel',e=>{e.preventDefault();turn(e.deltaY<0?1:-1)},{passive:false});
      return d=>{ang+=d*12;m.setAttribute('transform',`rotate(${ang} ${X} ${Y})`)}});this.spin=(k,d)=>spins[k](d)}
  paint(n,c,lit){const e=this.e[n];if(!e)return;const l=.3*c[0]+.59*c[1]+.11*c[2],f=`rgb(${c.map(x=>Math.min(255,Math.round(x)))})`;e.b.setAttribute('fill',f);e.b.style.filter=lit?`drop-shadow(0 0 7px ${f})`:'';e.t.setAttribute('fill',l>105?'#0e1014':'#cdd0d6')}
  led(n,v){const e=this.e[n];if(e?.col)this.paint(n,e.col.map(x=>v?x+30:x*.3+12),v)}
  rgb(n,c){const e=this.e[n];if(!e)return;if(e.col)return;const v=Math.min(1,Math.max(...c)/127*1.6);this.paint(n,c.map((x,i)=>[62,65,72][i]*(1-v)+(x/127)**.6*255*v),v>.5)}
  fader(i,v){this.h[i]=v;this.caps[i].setAttribute('transform',`translate(0 ${748-v*375})`)}
  text(i,l,t,inv){const e=this.lcds[i].ln[l];e.t.textContent=t;e.t.setAttribute('fill',inv?'#261e3a':'#f0f2ff');e.r.setAttribute('fill',inv?'#f0f2ff':'none')}
  bar(i,v,m){const e=this.lcds[i];e.o.style.display=e.v.style.display=m===4?'none':'';e.v.setAttribute('width',107*v/127)}
}
// FaderPort 16: input from strips 9 to 16 (select, solo, touch, mute, faders), which the games do not use
const SPARE=new Set([7,0x21,0x22,0x23,0x24,0x25,0x26,0x27,0x50,0x51,0x52,0x58,0x54,0x55,0x59,0x57]);
const spare=b=>(b[0]&0xF0)===0xE0?(b[0]&15)>7:(b[0]&0xF0)===0x90&&(SPARE.has(b[1])||b[1]>=112);
// Turns raw MIDI into friendly events for games
function decode(b){const k=b[0]&0xF0,c=b[0]&15,n=b[1];
  if(k===0xE0&&c<8)return{type:'fader',i:c,v:(b[1]|b[2]<<7)/16383};
  if(k===0x90&&n>=104&&n<=111)return{type:'touch',i:n-104,down:b[2]>0};
  if(k===0x90)return b[2]===0?{type:'release',n}:b[2]>=64?{type:'press',n}:null;
  if(k===0xB0&&(n===0x3c||n===0x10))return{type:'knob',k:n===0x10?0:1,d:(b[2]&0x40?-1:1)*Math.max(1,Math.min(3,b[2]&0x3f))};   // k: 0 small knob, 1 big knob
  return null}
