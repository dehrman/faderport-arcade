'use strict';
/* Landing page life: every cabinet runs its real game with the test player at the controls, and the connect guide explains the MIDI pop-up. */
// A light stand-in for the FaderPort that can be painted onto a canvas
class MiniDeck{
  constructor(){this.l={};this.c={};this.f=Array(8).fill(0);this.T=R8.map(()=>[['',0],['',0],['',0]]);this.B=R8.map(()=>[0,4])}
  led(n,v){this.l[n]=v} rgb(n,c){this.c[n]=c} fader(i,v){this.f[i]=v} text(i,l,t,inv){this.T[i][l]=[t,inv]} bar(i,v,m){this.B[i]=[v,m]}
  paint(g){const bg=g.createLinearGradient(0,0,0,860);bg.addColorStop(0,'#2b2e36');bg.addColorStop(1,'#15161b');rect(g,0,0,1600,860,bg);
    for(const i of R8){const x=i*200,X=x+100;rect(g,x+8,12,184,250,'#0b0a12',10);rect(g,x+14,18,172,238,'#2a1f48',6);
      [[22,48,34],[72,82,66],[156,46,34]].forEach(([y,h,z],l)=>{const[t,v]=this.T[i][l];if(v)rect(g,x+18,y,164,h,'#f0f2ff',4);if(t){g.font=`700 ${z}px Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=v?'#2a1f48':'#f0f2ff';g.fillText(t,X,y+h/2+2,160)}});
      const[v,m]=this.B[i];if(m!==4){rect(g,x+20,214,160,32,'#1a1330',4);rect(g,x+23,217,154*v/127,26,'#cfd6ff',3)}
      const c=this.c[SEL+i]||[0,0,0],k=min(1,max(...c)/127*1.6),col=c.map((q,j)=>int([58,61,68][j]*(1-k)+(q/127)**.6*255*k)).join();if(k>.3){g.fillStyle=`rgba(${col},.28)`;g.beginPath();g.roundRect(x+2,270,196,86,24);g.fill()}rect(g,x+16,282,168,62,`rgb(${col})`,12);
      const b=(y,on,o,d,s)=>{rect(g,y,368,78,54,on?o:d,9);txt(g,s,y+39,396,30,on?'#111':'#a9a4a4')};b(x+18,this.l[MUTE+i],'#ff5c4a','#4a2020','M');b(x+104,this.l[SOLO+i],'#ffd04a','#4a3c18','S');
      rect(g,X-6,450,12,390,'#050506',6);g.fillStyle='#5d626c';for(let q=0;q<10;q++)g.fillRect(X-52,480+q*36,q%3?18:30,3);const y=800-this.f[i]*320;rect(g,X-44,y-46,88,92,'rgba(0,0,0,.45)',10);rect(g,X-42,y-52,84,92,'#8f949e',10);rect(g,X-42,y-2,84,42,'#c2c6ce',10);rect(g,X-42,y-9,84,8,'#17181c')}}
}
const mute={n(){},on:true,wake(){}};
class Reel{      // one game playing itself on a small canvas
  constructor(g,cv){this.g=g;this.cv=cv;this.c=cv.getContext('2d');this.on=false;this.o=null}
  begin(){const g=this.g;this.view=new MiniDeck();const d=new Device(g.display==='deck'?this.view:null),o=this.o=g.create({dev:d,sound:mute,exit(){}});o.persist=false;o.store=()=>{};this.n=0;this.end=0;const E=e=>o.on(e);
    if(g.id==='kraken'){o.save={best:0,learned:true};o.midi([0x90,LOOP,127])}else{E({type:'press',n:PLAY});
      this.a={sel:i=>{E({type:'press',n:SEL+i});E({type:'release',n:SEL+i})},down:i=>E({type:'press',n:SEL+i}),up:i=>E({type:'release',n:SEL+i}),btn:n=>E({type:'press',n}),play:()=>E({type:'press',n:PLAY}),knob:(k,v)=>{if(v)E({type:'knob',k,d:clamp(int(abs(v))||1,1,3)*sgn(v)})},fader:(i,v)=>{o.aim=o.aim||{};o.aim[i]=clamp(v)},hold:i=>o.touch[i]||E({type:'touch',i,down:true}),free:i=>o.touch[i]&&E({type:'touch',i,down:false})}}
    const w=(Reel.warm[g.id]??8)*30;for(let k=0;k<w;k++)this.step()}
  step(){const o=this.o,g=this.g;if(g.ai&&o.playing){g.ai(o,this.a,this.n);for(const i in o.aim||{}){const t=o.aim[i],f=o.F[i],v=f+clamp(t-f,-.3,.3);o.on({type:'fader',i:+i,v});if(v===t)delete o.aim[i]}}
    else if(g.id==='tremor'&&o.state==='play'&&this.n%4===0)for(const i of R8){const low=clamp((o.gem.y-.3)/3),v=low+(1-low)*abs(i+.5-o.gem.x)/max(o.gem.x-.5,7.5-o.gem.x);o.h[i]+=clamp(v-o.h[i],-.1,.1)}
    this.n++;o.step(1/30)}
  run(k){if(!this.o)this.begin();for(let i=0;i<k;i++)this.step();const s=this.o.state;if(s==='over'||s==='title'){if(++this.end>12)this.begin()}this.paint()}
  paint(){const c=this.c,k=this.cv.width/1600;c.setTransform(k,0,0,k,0,0);if(this.g.display==='deck'){this.o.draw();this.view.paint(c)}else this.o.paint(c)}
}
Reel.warm={kraken:12,simon:9,moles:14,safe:6,tug:5,punch:2,mines:2,reactor:22,crew:16,dj:11,haunt:12,lock:7,tremor:4,pong:5,bricks:9,level:8,hero:8,lander:7,missile:9,blocks:13,invade:7,pinball:7,herd:9,sketch:6,maze:5,tube:11,tanks:4,walls:6,crane:6,rocks:6,fish:8,sub:12,night:12,snake:16,surgeon:5};
const Reels={all:[],k:0,still:matchMedia('(prefers-reduced-motion: reduce)').matches,
  add(g,cv){const r=new Reel(g,cv);this.all.push(r);this.io??=new IntersectionObserver(es=>{for(const e of es){const r=this.all.find(r=>r.cv===e.target);r.on=e.isIntersecting}},{rootMargin:'120px'});this.io.observe(cv)},
  tick(){if(document.hidden)return;this.k++;let fresh=0;this.all.forEach((r,i)=>{if(!r.on)return;try{if(!r.o){if(fresh++<2)r.run(0);return}if(this.still||(i+this.k)%2)return;r.run(2)}catch(e){r.on=false;this.io.unobserve(r.cv);console.warn('teaser',r.g.id,e)}})}};
// ---------- connect guide: a looping cartoon of the pop-up, the click and the FaderPort waking up ----------
const Guide={t:0,deck:null,
  tick(dt){const cv=$('guidepic');if(cv.offsetParent===null)return;this.t=Reels.still?6.4:(this.t+dt)%10;const c=cv.getContext('2d'),k=cv.width/1000;c.setTransform(k,0,0,k,0,0);this.paint(c,this.t);
    const s=this.t<1.3?0:this.t<3?1:2;if(s!==this.s){this.s=s;document.querySelectorAll('#steps li').forEach((l,i)=>l.classList.toggle('now',i===s))}},
  paint(g,t){const E=x=>{x=clamp(x);return x*x*(3-2*x)},pop=E((t-.35)/.3)*(1-E((t-2.9)/.25)),live=E((t-4)/.4)*(1-E((t-9.4)/.5)),F='system-ui,"Segoe UI",sans-serif',tx=(s,x,y,z,c,al='left',w=600)=>{g.font=`${w} ${z}px ${F}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
    g.clearRect(0,0,1000,560);
    // cable
    const cab=[[600,250],[700,250],[760,262],[800,330]],B=u=>{const v=1-u,q=(a,b,c,d)=>v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d;return[q(...cab.map(p=>p[0])),q(...cab.map(p=>p[1]))]};path(g,Array.from({length:21},(_,i)=>B(i/20)),'#07050f',16);path(g,Array.from({length:21},(_,i)=>B(i/20)),t>3.1?'#3fe0c0':'#5a5478',7);
    if(t>3&&t<9.4)for(let k=0;k<4;k++){const u=((t-3)*1.1-k*.25);if(u>0){const[x,y]=B(u%1);circ(g,x,y,15,'rgba(255,224,74,.35)');circ(g,x,y,8,'#ffe04a')}}
    // browser window
    rect(g,8,18,640,372,'#07050f',18);rect(g,12,22,632,364,'#2b2b33',16);circ(g,38,46,7,'#ff5f57');circ(g,60,46,7,'#ffbd2e');circ(g,82,46,7,'#28c840');rect(g,28,68,600,38,'#17171d',19);tx('faderportarcade.com',96,88,20,'#e8e8f0');for(let k=0;k<3;k++){rect(g,52+k*9,78,5,19,'#c9c9d6',2)}
    rect(g,12,116,632,254,'#160d33');rect(g,12,360,632,26,'#160d33',16);tx('FADERPORT ARCADE',40,150,26,'#ffd23a','left',900);
    const on=t>3.9&&t<9.6;rect(g,440,130,184,42,on?'#3fd98a':'#ffb840',9);tx(on?'Connected':'Connect FaderPort',532,152,18,'#160d33','center',700);
    ['#38d9a8','#ff4a3a','#4fd8f0','#ffb53a','#ff2fa0','#5fe07a','#d99a3a','#7a8aff'].forEach((c,k)=>{const x=40+(k%4)*148,y=192+int(k/4)*88;rect(g,x,y,136,76,'#0a0618',8);rect(g,x+4,y+4,128,20,c,5);rect(g,x+10,y+32,116*(.4+.3*sin(t*2+k)),6,c,3);circ(g,x+68+40*sin(t*2+k*2),y+54,6,'#fff')});
    // the pop-up
    if(pop>.01){g.save();g.translate(44,112);g.scale(1,.7+.3*pop);g.globalAlpha=pop;rect(g,-4,-4,440,208,'rgba(0,0,0,.45)',18);rect(g,0,0,432,200,'#3a3a44',14);rect(g,1.5,1.5,429,197,'#24242b',13);tx('faderportarcade.com is asking you to',22,34,20,'#fff');tx('×',404,32,28,'#c9c9d6','center',400);for(let k=0;k<4;k++)rect(g,24+k*8,66+[6,0,3,8][k],5,24-[6,0,3,8][k]*1.4,'#c9c9d6',2);tx('Control and reprogram your MIDI devices',66,80,18,'#e8e8f0','left',400);
      const hot=t>2.1&&t<2.9,dn=t>2.45&&t<2.65;rect(g,170,130,118,46,hot?'#ffb840':'#4a4a78',23);tx('Allow',229,154,20+(dn?-2:0),hot?'#160d33':'#dfe0ff','center',700);rect(g,300,130,112,46,'#34344a',23);tx('Block',356,154,20,'#b9bad8','center',600);g.restore()}
    // FaderPort
    this.deck??=new MiniDeck();const d=this.deck,w='LETSPLAY';for(const i of R8){d.f[i]=live*(.5+.45*sin(t*5-i*.75));d.c[SEL+i]=live>.05?hsv(i/8+t*.15,1,live):[0,0,0];d.T[i]=[['',0],[live>.4?w[i]:'',live>.4&&int(t*4)%8===i],['',0]];d.B[i]=[live*127*(.5+.45*sin(t*5-i*.75)),live>.05?2:4];d.l[MUTE+i]=live>.3&&int(t*6+i)%4===0;d.l[SOLO+i]=live>.3&&int(t*6+i)%4===2}
    const bob=live*2*sin(t*20);g.save();g.translate(430,300+bob);rect(g,-10,-10,570,262,'#07050f',20);rect(g,-4,-4,558,250,live>.1?'#4a4f5c':'#33363f',16);g.beginPath();g.roundRect(6,6,430,231,10);g.clip();g.scale(430/1600,231/860);d.paint(g);g.restore();g.save();g.translate(430,300+bob);
    circ(g,495,78,34,'#284268');circ(g,495,78,34,'#5c82b4',4);const a=t*3*live;path(g,[[495+14*sin(a),78-14*cos(a)],[495+28*sin(a),78-28*cos(a)]],'#fff',6);circ(g,495,178,30,live>.3&&int(t*3)%2===0?'#3ceb96':'#1f5a40');path(g,[[487,164],[487,192],[509,178]],'#0b1a14',0,true);g.restore();
    if(live>.1)for(let k=0;k<7;k++){const u=(t*.55+k/7)%1,x=450+k*82+20*sin(t*2+k*3),y=300-u*110;g.globalAlpha=live*(1-u);tx(k%2?'♪':'♫',x,y,34,['#ff5c8a','#ffd23a','#3fe0c0'][k%3],'center')}g.globalAlpha=1;
    // cursor
    const m=E((t-1.1)/1),out=E((t-3.4)/1),cx=mix1(mix1(560,276,m),700,out),cy=mix1(mix1(330,270,m),470,out);if(t>2.45&&t<3){const r=(t-2.45)/.55;g.globalAlpha=1-r;circ(g,274,266,10+r*46,'#fff',5);g.globalAlpha=1}
    if(t<4.4){g.globalAlpha=1-E((t-3.9)/.4);const z=t>2.45&&t<2.65?1.35:1.6;const C=[[0,0],[0,25],[6,20],[10,30],[15,28],[11,18],[19,18]].map(([x,y])=>[cx+x*z,cy+y*z]);path(g,C,'#111',7,true);path(g,C,'#fff',0,true);g.globalAlpha=1}}
};
const mix1=(a,b,t)=>a+(b-a)*t;
