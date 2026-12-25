'use strict';
/* The sound engine. Everything is synthesised here, no samples. What each game sounds like is in themes.js.
     s.fx(name,k,v,pan)      one of the game's own effects (or a BASE one). k is a number the effect can use, v loudness 0..1, pan -1..1
     s.inst(name,note,dur,v) one note on an instrument from INST
     s.hum(key,{...})        a sound that lasts (engine, rolling marble). Call it every tick; it fades out when the calls stop
     s.n(c,note,vel,dur,at)  plain notes, on the five instruments listed in the theme's voice:[...]
   A voice: w wave ('sine' 'square' 'sawtooth' 'triangle' 'p25' 'p12', 'n' noise, 'ks' soft string, 'kb' bright string), f Hz, to: slide to, sl: slide time,
     u:[ratios] stacked, m:[ratio,index,decay] FM, vib:[rate,cents], d length, a attack, s sustain level (else it just decays), r release, g gain,
     lp/hp/bp filter Hz, fto: filter slides to, q, rv reverb, ec echo, ds:1 distortion, pan, at delay */
const NF=n=>440*2**((n-69)/12);
const SCALES={minor:[0,2,3,5,7,8,10],major:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],phryg:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixo:[0,2,4,5,7,9,10],harm:[0,2,3,5,7,8,11],hijaz:[0,1,4,5,7,8,10],penta:[0,3,5,7,10],majp:[0,2,4,7,9]};
// Instruments: (Hz, seconds) => voices
const INST={
  bell:(f,d)=>[{w:'sine',f,m:[3.51,2.2,.25],d:d+.6,g:.2,rv:.35},{w:'sine',f:f*2,d:d*.6+.2,g:.06}],
  glass:(f,d)=>[{w:'sine',f,m:[7.1,.9,.08],d:d+.9,g:.17,rv:.5,ec:.2},{w:'sine',f:f*2.76,d:.35,g:.05}],
  chime:(f,d)=>[{w:'sine',f,u:[1,2.4,4.2],d:d+.7,g:.2,rv:.2},{w:'n',bp:f*4,q:3,d:.012,g:.2}],
  marimba:(f,d)=>[{w:'sine',f,d:.42,g:.34,a:.002},{w:'sine',f:f*3.95,d:.09,g:.12},{w:'n',bp:f*2,q:2,d:.02,g:.12}],
  kalimba:(f,d)=>[{w:'sine',f,m:[5.4,.8,.05],d:.75,g:.27,a:.002,rv:.22},{w:'sine',f:f*2,d:.2,g:.05}],
  harp:(f,d)=>[{w:'ks',f,d:d+1.3,g:.42,rv:.4}],
  lute:(f,d)=>[{w:'ks',f,d:d+.7,g:.5,rv:.15},{w:'n',bp:2400,q:1,d:.012,g:.06}],
  harpsi:(f,d)=>[{w:'kb',f,d:d+.45,g:.36,hp:180,rv:.16},{w:'kb',f:f*2.003,d:d+.2,g:.13,hp:300}],
  uke:(f,d)=>[{w:'ks',f,d:.65,g:.5,hp:150,rv:.08}],
  twang:(f,d)=>[{w:'kb',f,d:d+.5,g:.42,hp:160,rv:.45},{w:'kb',f:f*1.004,d:d+.3,g:.16,hp:400,rv:.5}],
  bass:(f,d)=>[{w:'ks',f,d:d+.3,g:.75,lp:900},{w:'sine',f,d:d+.12,g:.28}],
  sub:(f,d)=>[{w:'sine',f,d,s:.8,r:.08,g:.42},{w:'triangle',f,d,s:.5,r:.06,g:.12}],
  synbass:(f,d)=>[{w:'sawtooth',f,u:[1,1.006],d:d+.05,g:.27,lp:min2(f*12,2600),fto:f*2,q:3},{w:'sine',f,d:d+.05,g:.2}],
  chipbass:(f,d)=>[{w:'triangle',f,d,s:.85,r:.02,g:.4},{w:'square',f,d:.04,g:.05}],
  acid:(f,d)=>[{w:'sawtooth',f,d:d+.03,g:.2,lp:f*14,fto:f*1.8,q:11,ec:.12}],
  chip:(f,d)=>[{w:'p25',f,d,s:.55,dk:.06,r:.03,g:.13,ec:.12}],
  chip2:(f,d)=>[{w:'square',f,vib:[6,14],d,s:.6,dk:.08,r:.04,g:.09,ec:.2}],
  blip:(f,d)=>[{w:'square',f,d:min2(d,.09),g:.12,lp:5000}],
  lead:(f,d)=>[{w:'sawtooth',f,u:[1,1.007,.995],vib:[5.4,9],d,a:.012,s:.75,r:.12,g:.19,lp:3600,q:1.5,ec:.3,rv:.15}],
  arp:(f,d)=>[{w:'sawtooth',f,u:[1,1.005],d:d+.08,g:.15,lp:f*7,fto:f*2,q:4,ec:.3}],
  ep:(f,d)=>[{w:'sine',f,m:[1,1.3,.5],d:d+.5,g:.25,rv:.14},{w:'sine',f,m:[14,.35,.06],d:.3,g:.07}],
  pad:(f,d)=>[{w:'sawtooth',f,u:[1,1.006,.994],d,a:min2(.5,d*.3),s:.9,r:.7,g:.13,lp:950,rv:.4}],
  glow:(f,d)=>[{w:'triangle',f,u:[1,1.004,2.002],d,a:min2(.9,d*.35),s:.9,r:1.2,g:.16,lp:2200,rv:.6}],
  organ:(f,d)=>[{w:'sine',f,u:[1,2,3,4,.5],d,a:.03,s:.95,r:.18,g:.24,rv:.4},{w:'n',bp:f*2,q:4,d:.06,g:.05}],
  choir:(f,d)=>[{w:'sawtooth',f,u:[1,1.008,.992],vib:[4.6,14],d,a:min2(.35,d*.3),s:.9,r:.5,g:.24,bp:720,q:2.2,rv:.5},{w:'sawtooth',f:f*1.003,vib:[5.1,12],d,a:min2(.4,d*.3),s:.9,r:.5,g:.13,bp:1150,q:4,rv:.4}],
  strings:(f,d)=>[{w:'sawtooth',f,u:[1,1.007,.994],vib:[5.2,8],d,a:min2(.12,d*.3),s:.9,r:.25,g:.15,lp:2100,rv:.3}],
  brass:(f,d)=>[{w:'sawtooth',f,u:[1,1.004],d,a:.035,s:.8,r:.1,g:.2,lp:f*2,fto:f*5,q:1,rv:.22}],
  reed:(f,d)=>[{w:'p25',f,vib:[5.6,18],d,a:.03,s:.85,r:.07,g:.15,bp:1300,q:1,rv:.18},{w:'p12',f,d,a:.03,s:.8,r:.06,g:.04}],
  flute:(f,d)=>[{w:'triangle',f,vib:[4.8,12],d,a:.05,s:.85,r:.12,g:.21,lp:2600,rv:.3},{w:'n',bp:f*2,q:6,d:d*.8+.05,a:.03,g:.08}],
  whistle:(f,d)=>[{w:'sine',f,vib:[5.5,22],d,a:.04,s:.9,r:.08,g:.17,rv:.2},{w:'n',bp:f,q:12,d,a:.03,s:.6,r:.05,g:.09}],
  theremin:(f,d)=>[{w:'sine',f:f*.97,to:f,sl:.12,u:[1,2.001],vib:[5.8,38],d,a:.12,s:.95,r:.35,g:.15,rv:.55,ec:.2}],
  gtr:(f,d)=>[{w:'sawtooth',f,u:[1,1.498,2.003],d,a:.004,s:.8,r:.06,g:.33,ds:1}],                          // power chord
  chug:(f,d)=>[{w:'sawtooth',f,u:[1,1.498],d:min2(d,.11),a:.002,g:.42,lp:700,ds:1}],                       // palm mute
  solo:(f,d)=>[{w:'sawtooth',f:f*.985,to:f,sl:.05,vib:[5.8,20],d,a:.004,s:.85,r:.1,g:.3,ds:1}],
  kick:()=>[{w:'sine',f:150,to:46,sl:.09,d:.3,g:.85},{w:'n',lp:2500,d:.012,g:.2}],
  kick8:()=>[{w:'sine',f:190,to:42,sl:.07,d:.5,g:.85}],
  dkick:()=>[{w:'sine',f:170,to:52,sl:.05,d:.16,g:.8},{w:'n',bp:3500,q:1,d:.015,g:.45}],
  snare:()=>[{w:'n',hp:1200,d:.17,g:.4,rv:.12},{w:'triangle',f:240,to:170,d:.1,g:.3}],
  clap:()=>[0,.012,.026].map(at=>({w:'n',bp:1500,q:1.2,d:at>.02?.17:.02,g:.5,at,rv:.2})),
  rim:()=>[{w:'triangle',f:1700,d:.03,g:.24},{w:'n',bp:2600,q:3,d:.02,g:.2}],
  hat:()=>[{w:'n',hp:8000,d:.045,g:.2}],
  ohat:()=>[{w:'n',hp:7000,d:.26,g:.17}],
  shaker:()=>[{w:'n',bp:6000,q:1.2,a:.025,d:.08,g:.22}],
  brush:()=>[{w:'n',bp:3600,q:.7,a:.03,d:.18,g:.13}],
  tamb:()=>[{w:'n',hp:7500,d:.12,g:.15},{w:'square',f:6100,u:[1,1.37],d:.05,g:.02}],
  crash:()=>[{w:'n',hp:4200,d:1.5,g:.26,rv:.2},{w:'n',bp:9000,q:.7,d:.7,g:.12}],
  tom:(f)=>[{w:'sine',f:f*1.7,to:f,sl:.1,d:.35,g:.6},{w:'n',lp:1300,d:.03,g:.15}],
  conga:(f)=>[{w:'sine',f:f*1.25,to:f,sl:.03,d:.2,g:.5},{w:'n',bp:1100,q:2,d:.018,g:.25}],
  tabla:(f)=>[{w:'sine',f,to:f*1.18,sl:.12,m:[2.02,.8,.08],d:.26,g:.45},{w:'n',bp:1800,q:2,d:.012,g:.25}],
  taiko:(f)=>[{w:'sine',f:f*1.9,to:f,sl:.08,d:.7,g:.85,rv:.3},{w:'n',lp:700,d:.09,g:.45,rv:.2}],
  timp:(f,d)=>[{w:'sine',f:f*1.06,to:f,sl:.08,u:[1,1.5],d:1.1,g:.5,rv:.35},{w:'n',lp:500,d:.05,g:.25}],
  anvil:()=>[{w:'sine',f:1240,u:[1,1.71,2.43,3.17],d:.5,g:.18,rv:.3}],
  thud:(f,d)=>[{w:'sine',f:f*1.8,to:f,sl:.05,d:d+.1,g:.55},{w:'n',lp:600,d:.03,g:.2}],
  hiss:(f,d)=>[{w:'n',lp:f*12,d:d+.08,g:.32,rv:.1}],
  wash:(f,d)=>[{w:'n',lp:300,fto:1400,a:d*.4,d:d+.6,g:.4,rv:.3}]
};
const min2=Math.min;
// Effects every game has unless its theme says otherwise
const N=(i,n,d=.2,at=0,g=1)=>INST[i](NF(n),d).map(p=>({...p,at:(p.at||0)+at,g:p.g*g}));     // a note, for use inside effects
const run=(i,notes,gap,d=.2,g=1)=>notes.flatMap((n,k)=>N(i,n,d,k*gap,g));                     // a run of notes
const BASE={
  start:()=>run('bell',[72,79],.1),good:(k=0)=>run('bell',[76+k,83+k],.07),bad:()=>[{w:'sawtooth',f:90,to:45,d:.4,g:.3,lp:700},{w:'n',lp:900,d:.3,g:.3}],
  hit:()=>N('thud',45,.08),over:()=>run('brass',[67,63,60,55],.17,.3),record:()=>run('bell',[67,72,76,79,84,88],.09,.3)
};
class Sound{
  constructor(){this._on=true;this.ac=null;this.tune=true;try{this.tune=localStorage['arcade.music']!=='off'}catch{}this.th={};this.id=null;this.st='';this.hums={};this.last={};this.sq=null;this.mood=0;this.rate=1;this.missing=null}
  get on(){return this._on} set on(v){this._on=v;if(this.out)this.out.gain.setTargetAtTime(v?.95:0,this.ac.currentTime,.02)}
  wake(){if(!this.ac)this.setup(new AudioContext());if(this.ac.state==='suspended')this.ac.resume()}
  get live(){const a=this.ac;return!!a&&(a.state==='running'||!!this.offline)}
  setup(a){this.ac=a;const sr=a.sampleRate,G=(v,to)=>{const g=a.createGain();g.gain.value=v;g.connect(to);return g},buf=(sec,f,ch=1)=>{const b=a.createBuffer(ch,int(sr*sec),sr);for(let c=0;c<ch;c++)f(b.getChannelData(c),c);return b};
    this.out=G(this._on?.95:0,a.destination);const lim=a.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=14;lim.attack.value=.002;lim.release.value=.14;lim.connect(this.out);
    this.fxb=G(1,lim);this.mus=G(.5,lim);
    const cv=a.createConvolver();cv.buffer=buf(1.9,d=>{let y=0;for(let i=0;i<d.length;i++){const u=i/d.length;y+=(Math.random()*2-1-y)*(.75-.55*u);d[i]=y*(1-u)**3}},2);cv.connect(G(.8,lim));this.rev=G(1,cv);
    const dl=a.createDelay(1),fb=a.createGain(),lp=a.createBiquadFilter();dl.delayTime.value=.27;fb.gain.value=.34;lp.frequency.value=2600;dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(G(.7,lim));this.ech=G(1,dl);this.dl=dl;
    const ws=a.createWaveShaper(),cab=a.createBiquadFilter(),hp=a.createBiquadFilter();ws.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*7));ws.oversample='2x';cab.frequency.value=3300;cab.Q.value=.9;hp.type='highpass';hp.frequency.value=85;ws.connect(cab);cab.connect(hp);this.dso=G(.15,lim);hp.connect(this.dso);this.dst=G(1.4,ws);
    this.noise=buf(2,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});
    const ks=(damp,soft)=>buf(2.6,d=>{const P=Math.round(sr/220-.5),r=new Float32Array(P);let y=0;for(let i=0;i<P;i++)r[i]=y+=(Math.random()*2-1-y)*soft;const m=r.reduce((p,q)=>p+q)/P;let pk=0;for(let i=0;i<P;i++)pk=Math.max(pk,Math.abs(r[i]-=m));for(let i=0;i<d.length;i++){const j=i%P,v=r[j];d[i]=v/pk;r[j]=damp*(v+r[(j+1)%P])/2}});
    this.ks={ks:ks(.996,.35),kb:ks(.998,.95)};this.ksf=sr/(Math.round(sr/220-.5)-.5);
    const pw=w=>a.createPeriodicWave(new Float32Array(32),Float32Array.from({length:32},(_,n)=>n?2/(n*Math.PI)*Math.sin(n*Math.PI*w):0));this.pw={p25:pw(.25),p12:pw(.125)};this.level()}
  voice(p,T,vel,bus){const a=this.ac,G=(p.g??.2)*vel/Math.sqrt(p.u?.length||1);if(G<.0015)return;const at=p.a??.003,d=Math.max(p.d??.2,at+.01),g=a.createGain(),q=g.gain,r=p.r||.05,ends=p.s!==undefined?T+d+r*1.6:T+d+.02;
    q.setValueAtTime(0,T);q.linearRampToValueAtTime(G,T+at);if(p.s!==undefined){q.setTargetAtTime(G*p.s,T+at,p.dk||.1);q.setTargetAtTime(0,T+d,r/3)}else q.exponentialRampToValueAtTime(G*.0015,T+d);
    let into=g;const ft=p.lp?'lowpass':p.hp?'highpass':p.bp?'bandpass':null,cap=a.sampleRate*.45;if(ft){const f=a.createBiquadFilter(),v=clamp(p.lp||p.hp||p.bp,20,cap);f.type=ft;f.Q.value=p.q??.7;f.frequency.setValueAtTime(v,T);if(p.fto)f.frequency.exponentialRampToValueAtTime(clamp(p.fto,20,cap),T+d);f.connect(g);into=f}
    let o=g;if(p.pan){o=a.createStereoPanner();o.pan.value=clamp(p.pan,-1,1);g.connect(o)}o.connect(p.ds?this.dst:bus);if(p.rv){const s=a.createGain();s.gain.value=p.rv;o.connect(s);s.connect(this.rev)}if(p.ec){const s=a.createGain();s.gain.value=p.ec;o.connect(s);s.connect(this.ech)}
    const go=(s,off)=>{s.connect(into);off===undefined?s.start(T):s.start(T,off);s.stop(ends)};
    if(p.w==='n'){const s=a.createBufferSource();s.buffer=this.noise;s.loop=true;return go(s,Math.random()*1.5)}
    if(p.w==='ks'||p.w==='kb'){const s=a.createBufferSource();s.buffer=this.ks[p.w];s.playbackRate.value=p.f/this.ksf;return go(s)}
    for(const k of p.u||[1]){const s=a.createOscillator();if(this.pw[p.w])s.setPeriodicWave(this.pw[p.w]);else s.type=p.w;s.frequency.setValueAtTime(p.f*k,T);if(p.to)s.frequency.exponentialRampToValueAtTime(p.to*k,T+(p.sl||d));
      if(p.m){const m=a.createOscillator(),mg=a.createGain();m.frequency.value=p.f*k*p.m[0];mg.gain.setValueAtTime(p.f*k*p.m[1]*p.m[0]*.5,T);mg.gain.exponentialRampToValueAtTime(.01,T+p.m[2]*2);m.connect(mg);mg.connect(s.frequency);m.start(T);m.stop(ends)}
      if(p.vib){const m=a.createOscillator(),mg=a.createGain();m.frequency.value=p.vib[0];mg.gain.value=p.vib[1];m.connect(mg);mg.connect(s.detune);m.start(T);m.stop(ends)}go(s)}}
  fx(name,k=0,v=1,pan=0,at=0){const f=this.th.fx?.[name]||BASE[name];if(!f)return void console.warn('no sound called',name);if(!this.live||!this._on)return;const T=this.ac.currentTime+at;
    if(T-(this.last[name]??-9)<(this.th.gap?.[name]??.03))return;this.last[name]=T;for(const p of f(k))this.voice(pan?{...p,pan:(p.pan||0)+pan}:p,T+(p.at||0)+.002,v,this.fxb)}
  inst(name,n,d=.2,v=1,at=0,bus=this.fxb){if(!this.live||!this._on)return;const T=this.ac.currentTime+at+.002;for(const p of INST[name](NF(n),d))this.voice(p,T+(p.at||0),v,bus)}
  n(c,note,vel=90,dur=.25,at=0){this.inst((this.th.voice||['thud','bell','hiss','reed','pad'])[c],note,dur,vel/110,at)}
  hum(key,p){if(!this.live)return;const a=this.ac,t=a.currentTime;let h=this.hums[key];
    if(!h){const g=a.createGain(),f=a.createBiquadFilter();g.gain.value=0;f.type=p.bp?'bandpass':p.hp?'highpass':'lowpass';f.connect(g);g.connect(this.fxb);if(p.rv){const s=a.createGain();s.gain.value=p.rv;g.connect(s);s.connect(this.rev)}const src=(p.w==='n'?[1]:p.u||[1]).map(k=>{const s=p.w==='n'?a.createBufferSource():a.createOscillator();if(p.w==='n'){s.buffer=this.noise;s.loop=true}else if(this.pw[p.w])s.setPeriodicWave(this.pw[p.w]);else s.type=p.w;s.connect(f);p.w==='n'?s.start(0,Math.random()):s.start();return[s,k]});h=this.hums[key]={g,f,src};if(p.w!=='n')for(const[s,k]of src)s.frequency.value=p.f*k;f.frequency.value=p.lp||p.bp||p.hp||20000}
    h.seen=t;const L=p.sm||.06;h.g.gain.setTargetAtTime(p.g,t,L);h.f.frequency.setTargetAtTime(p.lp||p.bp||p.hp||18000,t,L);h.f.Q.value=p.q??.7;if(p.w!=='n')for(const[s,k]of h.src)s.frequency.setTargetAtTime(p.f*k,t,L)}
  // music. tracks: [instrument, loudness, bars, {o octave, fix ignore chords, lo/hi mood range, n drum pitch}]. A bar is 'x..x' for drums or '0 . 2 -' scale steps for notes
  static compile(S){const sc=SCALES[S.scale||'minor'],B=S.beats||4,ch=S.ch||[0],gcd=(a,b)=>b?gcd(b,a%b):a,bars=S.tr.reduce((m,t)=>{const n=[t[2]].flat().length;return m*n/gcd(m,n)},ch.length),out=[],deg=d=>12*Math.floor(d/sc.length)+sc[(d%sc.length+sc.length)%sc.length];
    if(bars>64)throw Error('song too long to loop: '+bars);
    for(let b=0;b<bars;b++){const ev=[];for(const[i,g,pat,o={}]of S.tr){if(!INST[i])throw Error('no instrument '+i);const P=[pat].flat(),s=P[b%P.length].trim(),mel=s.includes(' '),K=mel?s.split(/\s+/):[...s],st=B/K.length;
        K.forEach((k,j)=>{if(k==='.'||k==='-')return;let len=1;while(K[j+len]==='-')len++;let p=j*st;const e8=p*2%2,e16=p*4%2;if(S.sw&&e8===1)p+=S.sw*.5;if(S.sw16&&e16===1)p+=S.sw16*.25;
          const notes=mel?k.split(',').map(x=>{const m=/^(-?\d+)([#b]?)$/.exec(x);if(!m)throw Error(`bad note "${x}" for ${i}`);return S.root+12*(o.o||0)+deg(+m[1]+(o.fix?0:ch[b%ch.length]))+(m[2]==='#'?1:m[2]==='b'?-1:0)}):[o.n||45];
          ev.push({p,i,notes,l:len*st,g:g*(mel?1:k==='X'?1.25:k==='o'?.45:1),lo:o.lo??0,hi:o.hi??9})})}
      out.push(ev.sort((a,b)=>a.p-b.p))}return{bars:out,B,bpm:S.bpm}}
  load(id){this.id=id;this.th=THEMES[id]||{};this.st='';this.song(null);this.mood=0;this.rate=1;this.last={};const h=this.hums;this.hums={};if(this.ac)for(const k in h){h[k].g.gain.setTargetAtTime(0,this.ac.currentTime,.05);for(const[s]of h[k].src)s.stop(this.ac.currentTime+.4)}this.level()}
  level(){if(!this.ac)return;const[m,f]=this.th.mix||[1,1];this.mus.gain.value=.5*m;this.fxb.gain.value=f;this.dso.gain.value=.15*m;this.dl.delayTime.value=this.th.echo||.27}
  song(S){this.sq=S?{...(S.done??=Sound.compile(S)),b:0,i:0,p:0,t:null}:null}
  follow(id,g){if(id!==this.id)this.load(id);const st=g?.state||'',T=this.th;   // called every tick: starts, stops and steers the music
    if(st!==this.st){const was=this.st;this.st=st;if(st==='play'){this.rate=1;this.song(T.solo?null:T.song);T.begin?.(g,this)}else if(st==='title'&&g){this.rate=1;this.mood=T.title??0;if(was!=='')this.song(null);this.song(T.song)}else this.song(null)}
    if(st==='play'){this.mood=1;T.live?.(g,this)}this.pump()}
  pump(ahead=.22){if(!this.live)return;const t=this.ac.currentTime;for(const k in this.hums){const h=this.hums[k];if(t-h.seen>.2&&!h.off){h.g.gain.setTargetAtTime(0,t,.08);h.off=true}else if(t-h.seen<=.2)h.off=false}
    const q=this.sq;if(!q)return;if(!this.tune||!this._on){q.t=null;return}q.t??=t+.06;
    for(let k=0;k<400;k++){const e=q.bars[q.b][q.i],bt=60/(q.bpm*this.rate);let T=q.t+((e?e.p:q.B)-q.p)*bt;if(T<t-.12)q.t+=t+.02-T,T=t+.02;if(T>t+ahead)return;q.t=T;if(!e){q.p=0;q.i=0;q.b=(q.b+1)%q.bars.length;continue}
      q.p=e.p;q.i++;if(this.mood>=e.lo&&this.mood<=e.hi)for(const n of e.notes)this.inst(e.i,n,e.l*bt*.92,e.g/Math.sqrt(e.notes.length),Math.max(0,T-t),this.mus)}}
}
const HUSH={on:true,wake(){},n(){},fx(){},inst(){},hum(){}};      // for test players and the little screens on the front page
