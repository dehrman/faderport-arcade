'use strict';
/* Arcade: menu, game switching, MIDI connection and the main loop.
   Add a game: see game({...}) in kit.js, or call Arcade.register({...}) directly. List new files in index.html.
     id, title, short (up to 7 letters, for the FaderPort menu), tagline, how: [[heading,text],...]
     create({dev,sound,exit}) returns {step(dt), draw(), on(event) or midi(bytes), paint(ctx) on a 1600x860 canvas} */
const Arcade={games:[],register(g){this.games.push(g)}};
const $=i=>document.getElementById(i);
class Menu{       // also runs on the FaderPort: eight games a page, press the lit Select button under one
  constructor(){this.t=0;this.pick=Menu.last||0;this.acc=0;if(performance.now()-hello<4000)hello=-1e9}
  move(p){this.pick=Menu.last=clamp(p,0,Arcade.games.length-1);mark(true)}
  on(e){if(e.type==='touch'||e.type==='fader'){if(performance.now()-hello<4000){hello=-1e9;for(const i of R8)if(i!==e.i)dev.fader(i,0)}return}const n=Arcade.games.length,pg=int(this.pick/8),pages=Math.ceil(n/8);
    if(e.type==='knob'){this.acc+=Math.sign(e.d);if(Math.abs(this.acc)>=2){this.move(this.pick+Math.sign(this.acc));this.acc=0}}
    if(e.type==='press'){const g=Arcade.games[pg*8+e.n-SEL];
      if(e.n===PLAY)open(Arcade.games[this.pick].id);else if(e.n>=SEL&&e.n<SEL+8){if(g){this.move(pg*8+e.n-SEL);open(g.id)}}
      else if(e.n===0x2f||e.n===0x5c)this.move((pg+1)%pages*8);else if(e.n===0x2e||e.n===0x5b)this.move((pg+pages-1)%pages*8);else if(e.n===MUTECLR)sound.on=!sound.on}}
  step(dt){this.t+=dt}
  draw(){const t=this.t,pg=int(this.pick/8),q=(performance.now()-hello)/1000;
    if(q<4){const w='LETSPLAY';for(const i of R8){dev.text(i,0,'');dev.text(i,1,q<3.6?w[i]:'',int(q*8)%8===i);dev.text(i,2,'');dev.rgb(SEL+i,hsv(i/8+q*.3,1,.9).map(x=>Math.round(x/7)*7));dev.fader(i,q<3.4?clamp(q*2)*(.5+.45*sin(q*5-i*.75)):0)}return}
    for(const i of R8){const k=pg*8+i,g=Arcade.games[k],p=k===this.pick;dev.text(i,0,g?'game':'');dev.text(i,1,g?String(k+1):'',p&&!!g);dev.text(i,2,g?g.short||g.title:'');dev.bar(i,0,4);
      const w=.5+.5*sin(t*3-i);dev.rgb(SEL+i,g?hsv(.48,1,p?.6+.4*w:.3).map(x=>Math.round(x/7)*7):[0,0,0]);dev.led(SOLO+i,p);dev.led(MUTE+i,false)}
    HULL.forEach((n,k)=>dev.rgb(n,k===pg?[0,110,127]:[0,0,0]));dev.led(PLAY,int(t*2)%2===0);dev.led(0x2e,true);dev.led(0x2f,true);dev.led(MUTECLR,!sound.on)}
}
// Pushing a knob in is the action button while playing, so a hand can stay on it. A game can give its small knob another job with smallPush
const KNOBS=[0x20,0x53],push=b=>(b[0]&0xF0)===0x90&&KNOBS.includes(b[1])?(b[2]===0||!cab||now.state==='play'?[b[0],b[1]===KNOBS[0]&&cab&&now.smallPush||PLAY,b[2]]:null):b;
const input=raw=>{const b=push(raw);if(!b)return;const e=decode(b);if(e?.type==='knob')view.spin(e.k,Math.sign(e.d));const n=now;n.midi?n.midi(b):e&&n.on(e)};
const sound=new Sound(),view=new View($('fp'),b=>{sound.wake();input(b)}),dev=new Device(view),stage=$('stage'),pen=stage.getContext('2d');
let hello=-1e9,homeY=0,now=new Menu(),cab=null,access=null,port=null;   // hello: when the FaderPort last connected, for its welcome wave
let pace=()=>{};   // games marked fast:true (the 3D ones) run at 60 frames a second, with the FaderPort still updated 30 times
function open(id){const g=Arcade.games.find(g=>g.id===id)||null;id=g?.id;if(!cab&&g)homeY=scrollY;cab=g;if(g)hush();sound.load(id??null);pace(g?.fast?16:33);dev.blank();now=g?g.create({dev,sound,exit:()=>open(null)}):new Menu();
  if(location.hash.slice(1)!==(id||''))history.replaceState(null,'',id?'#'+id:location.pathname+location.search);layout();scrollTo(0,g?0:homeY)}
function layout(){$('games').hidden=!!cab;$('back').hidden=$('tune').hidden=!cab;$('title').innerHTML=logoSVG(cab?cab.id:'site',cab?cab.title:'FaderPort Arcade');document.title=cab?cab.title+' | FaderPort Arcade':'FaderPort Arcade';document.body.classList.toggle('home',!cab);document.body.classList.toggle('linked',!!port);
  const page=!!cab;stage.hidden=!page;$('fp').style.display=!cab||page&&port?'none':'';$('fp').classList.toggle('small',page);
  $('how').replaceChildren(...(cab?[...cab.how,...(port?[]:[['No FaderPort?','Drag the on-screen faders and knobs, click a knob to push it, and click the buttons. Left and right arrows turn the big knob, up and down turn the small one, Space presses Play (or pushes the knob), 1 to 8 press Select, Escape presses Stop.']])]:[]).map(([a,b],i)=>{const d=document.createElement('div'),t=document.createElement('dt'),e=document.createElement('dd'),p=document.createElement('p'),c=CTL[cab.id]?.[i];t.textContent=a;p.textContent=b;if(c)e.innerHTML='<div class="ctl">'+c.split(' ').map(control).join('')+'</div>';e.append(p);d.append(t,e);return d}));mark()}
function mark(show){document.querySelectorAll('#games button').forEach((b,i)=>{const p=!cab&&i===now.pick;b.classList.toggle('pick',p);if(p&&show)b.scrollIntoView({block:'nearest'})})}
// connection
const say=t=>$('status').textContent=t,isFP=p=>/FP(8|16)|FaderPort ?(8|16)/i.test(p.name)&&p.state==='connected',is16=p=>/FP16|FaderPort ?16/i.test(p.name);
const pickFP=m=>{const a=[...m.values()].filter(isFP);return a.find(p=>!/MIDI(IN|OUT)\d|Port [2-9]/i.test(p.name))||a[0]};   // the first port is the one that talks to Studio One
const hint=()=>port&&say((dev.id===0x16?'FaderPort 16 support is experimental: the games use the first 8 faders. ':'')+(sound.ac?.state==='running'?'FaderPort connected.':'FaderPort connected. Click this page once to turn on sound.'));
// Every open arcade tab can reach the FaderPort, so only one may use it: the tab in front. Others let go, and take it back when you return to them.
let away=document.hidden;const chat=window.BroadcastChannel?new BroadcastChannel('faderport'):null;
function letGo(){away=true;if(!port)return;port=null;dev.out=null;for(const i of access.inputs.values())i.onmidimessage=null;for(const k of R8)input([0x90,104+k,0]);input([0x90,PLAY,0]);layout()}
function take(){if(document.hidden)return;chat?.postMessage('mine');if(!away)return;away=false;setTimeout(link,80)}   // the short wait lets the other tab finish first
if(chat)chat.onmessage=()=>{if(port){letGo();say('Another arcade window is using the FaderPort. Click this page to use it here.')}else away=true};
document.addEventListener('visibilitychange',()=>{if(document.hidden){letGo();sound.ac?.suspend()}else{if(sound.ac)sound.wake();take()}});addEventListener('focus',take);
async function link(){if(!access||away)return;const o=pickFP(access.outputs),i=pickFP(access.inputs);
  if(!o||!i){if(port){port=null;dev.out=null;for(const k of R8)input([0x90,104+k,0]);layout()}$('connect').hidden=false;return say('No FaderPort found yet. Check its USB cable and power. It connects by itself when it appears.')}
  if(port===o)return;
  try{await o.open();await i.open();if(away||port===o)return}catch{$('connect').hidden=false;return say('Another program is using the FaderPort. Close your DAW, then connect again.')}
  port=o;i.onmidimessage=e=>{const b=e.data;if(dev.id===0x16&&spare(b))return;if((b[0]&0xF0)===0xB0&&!decode(b))say('Unknown FaderPort control: '+[...b].map(x=>x.toString(16).padStart(2,'0')).join(' ')+'');input(b)};dev.id=is16(o)?0x16:2;dev.attach(o);if(!cab)hello=performance.now();$('connect').hidden=true;layout();hint()}
const midi=async()=>{try{return(await navigator.permissions.query({name:'midi',sysex:true})).state}catch{return'prompt'}};
const REEL='AyztHFt8SjM';   // the YouTube video's id. The player loads only when someone presses play
$('reel').hidden=!REEL;$('play').onclick=()=>{const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${REEL}?autoplay=1&rel=0`;f.title='FaderPort Arcade video';f.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.dataset.reel='1';$('play').hidden=true;$('reel').append(f)};
const hush=()=>{$('reel').querySelector('iframe')?.remove();$('play').hidden=false};
async function connect(){if(!navigator.requestMIDIAccess)return say('This browser cannot reach a FaderPort. Use Chrome, Brave or Edge on a computer, or play with the mouse.');
  try{access??=await navigator.requestMIDIAccess({sysex:true})}catch(e){const p=await midi();return say(p==='denied'?'MIDI is blocked for this page. Click the icon beside the web address, allow MIDI devices, then reload.':'The pop-up was closed. Reload this page to see it again, then click Allow.')}
  access.onstatechange=link;if(!away)chat?.postMessage('mine');await link()}
$('connect').onclick=()=>{sound.wake();document.body.classList.add('asking');connect()};$('back').onclick=()=>open(null);
const tune=()=>$('tune').textContent=sound.tune?'Music: on':'Music: off';tune();$('tune').onclick=()=>{sound.tune=!sound.tune;try{localStorage['arcade.music']=sound.tune?'on':'off'}catch{}tune()};
addEventListener('pointerdown',()=>{take();sound.wake();setTimeout(hint,200)});
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter')||e.ctrlKey||e.metaKey||e.altKey)return;sound.wake();const k=e.key;
  if(k.startsWith('Arrow')){for(let j=0;j<2;j++)input([0xB0,k==='ArrowLeft'||k==='ArrowRight'?0x3c:0x10,k==='ArrowRight'||k==='ArrowUp'?1:0x41])}else if((k===' '||k==='Enter')&&!e.repeat)input([0x90,PLAY,127]);else if(k>='1'&&k<='8'&&!e.repeat){input([0x90,SEL+ +k-1,127]);addEventListener('keyup',()=>input([0x90,SEL+ +k-1,0]),{once:true})}else if(k==='Escape')input([0x90,STOP,127]);else return;e.preventDefault()});
addEventListener('pagehide',()=>{for(const i of R8)dev.fader(i,0)});addEventListener('hashchange',()=>open(location.hash.slice(1)));
// loop: a worker's timer is steadier than the page's own. The game waits while its tab is hidden
let last=performance.now(),beat=0,frames=0;
function tick(){if(document.hidden){last=performance.now();return}const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;frames++;if(n-beat>800){beat=n;dev.tx(0xA0,0,0)}now.step(dt);sound.follow(cab?.id??null,cab&&now);if(!cab?.fast||frames%2)now.draw();if(cab)now.paint(pen);if(!cab){Reels.tick();if(!document.hidden)Guide.tick(dt)}}
function start(){// ORDER comes first; the rest follow as registered
  const ORDER=['tremor','pong','mixdoom','descent','bricks','chamber','hero','lander','missile','blocks','island'],at=g=>(ORDER.indexOf(g.id)+100)%100+(ORDER.includes(g.id)?0:1);
  Arcade.games.sort((a,b)=>at(a)-at(b));
  Arcade.games.forEach((g,i)=>{const L=LG[g.id],b=document.createElement('button');b.className='card';b.style.cssText=`--c:${L.c};--a:${L.bg[0]};--b:${L.bg[1]}`;b.setAttribute('aria-label',`${g.title}. ${g.tagline}`);
    b.innerHTML=`<span class="marquee">${logoSVG(g.id,g.title)}</span><span class="screen"><canvas width="640" height="344"></canvas></span><span class="tag"><b>${i+1}</b><span></span></span>`;b.querySelector('.tag span').textContent=g.tagline;b.onclick=()=>{Menu.last=i;open(g.id)};$('games').append(b);Reels.add(g,b.querySelector('canvas'))});
  open(location.hash.slice(1)||null);
  try{const w=new Worker(URL.createObjectURL(new Blob(['let t=setInterval(()=>postMessage(0),33);onmessage=e=>{clearInterval(t);t=setInterval(()=>postMessage(0),e.data)}'],{type:'text/javascript'})));w.onmessage=tick;pace=ms=>w.postMessage(ms);pace(cab?.fast?16:33);w.onerror=()=>setInterval(tick,33)}catch{setInterval(tick,33)}
  $('reload').onclick=()=>location.reload();
  // First-time visitors press Connect, which shows the guide beside the browser's question. After that it connects by itself
  if(!navigator.requestMIDIAccess){document.body.classList.add('nomidi');say('This browser cannot reach a FaderPort. Use Chrome, Brave or Edge on a computer to connect one. You can still play every game with the mouse.')}
  else midi().then(p=>p==='granted'&&connect())}
