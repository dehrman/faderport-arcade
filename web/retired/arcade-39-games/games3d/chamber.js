'use strict';
/* Fader Chamber: a test lab seen as a cutaway model. The eight cells line up with the eight strips, and each fader raises its own piece of the room.
   Heights are in notches (half metres). A chamber: in/out = ledge heights, c = eight cells:
     number        a fixed block of that height            '~'  a goo pit (a crate dropped in makes a stepping stone)
     {k:'col',lo,hi,at, spring,home,twin,mir,btn,cup,by}    a fader column. home: the motor takes it back there. twin: moves opposite to that strip. mir: carries a mirror
     {k:'gate',h}  a glass shutter the fader lifts          {k:'fix',h,btn,t,cup}  fixed, with a floor button (t: seconds it stays on) or a ball cup
   crate / ball: strip where one starts. laser:{from:'L'|cell, y, hot, off, rx:{y|cell,sig}}. need: signals that open the exit. sol: the solution the test player performs. */
{
const N=.5,W=1.6,X0=-6.4,CX=i=>X0+W*(i+.5),GOO=-1*N,G=18,WALK=3.3,HS=1.25,Z=.35,ZB=-.75;
const HUE=['#ff4f5e','#ff8f2e','#ffd02e','#5fdc58','#24d6b8','#3aa8ff','#8a78ff','#ff64c8'],RGB=HUE.map(h=>[1,3,5].map(k=>Math.round((parseInt(h.substr(k,2),16)/255)**1.6*127)));
const C=(o={})=>({k:'col',lo:0,hi:8,at:0,...o}),Q=(o={})=>C({lo:-2,at:-2,...o});       // Q: a column that starts under the goo
const CH=[
 {name:'Orientation',in:0,out:4,c:[0,0,C(),C(),C(),4,4,4],hint:'Faders 3, 4 and 5 raise the floor. Build stairs, then press Play to walk to the exit.',help:'Set them to 1, 2 and 3. Your subject can climb one notch at a time.',
  say:'Welcome. The stairs were cut from the budget. Please provide your own.',sol:[['f',3,1],['f',4,2],['f',5,3],['exit']]},
 {name:'Mind the Goo',in:3,out:3,c:[3,Q(),Q(),Q(),3,Q(),Q(),3],hint:'Raise a bridge out of the goo. The big knob walks, and Play heads for the exit.',help:'Bring every column up to 3, level with the ledges.',
  say:'The goo is perfectly safe. To the goo.',sol:[['f',2,3],['f',3,3],['f',4,3],['run'],['f',6,3],['f',7,3],['exit']]},
 {name:'Going Up',in:0,out:8,c:[0,0,0,C(),8,8,8,8],hint:'Select walks to a strip. Stand on 4, then lift yourself with its fader.',help:'Press Select 4, wait, push fader 4 all the way up, then press Play.',
  say:'We also had a lift. It is you now.',sol:[['go',4],['f',4,8],['exit']]},
 {name:'A Heavy Crate',in:2,out:2,c:[2,2,C({at:5}),2,C({at:6,btn:'a'}),2,2,2],crate:2,need:['a'],hint:'Walk into the crate to push it. It has to sit on the button on strip 5.',help:'Set 3 to 2 so the crate can pass. Lower 5 to 0, and the crate becomes your floor.',
  say:'This crate has feelings. We checked. They are mostly about you.',sol:[['f',3,2],['f',5,0],['exit']]},
 {name:'Stepping Stone',in:0,out:0,c:[0,0,C({at:6}),0,'~',0,{k:'gate',h:0},0],crate:3,hint:'Bring the crate down and push it into the goo. Fader 7 lifts the glass.',help:'Lower 3 to 0, raise 7, then press Play and keep walking.',
  say:'A crate gave its life for this bridge. No pressure.',sol:[['f',3,0],['f',7,4],['exit']]},
 {name:'It Wants It Back',in:3,out:3,c:[3,Q({home:-2}),3,3,Q({home:-2}),3,3,3],hint:'These faders sink when you let go. Hold one up while you cross.',help:'Keep a finger on fader 2 at 3 while you walk over it. Then do the same with 5.',
  say:'Those columns belong to the facility. You may borrow one if you keep hold of it.',sol:[['hold',2],['f',2,3],['go',3],['free',2],['go',4],['hold',5],['f',5,3],['exit'],['free',5]]},
 {name:'Slam',in:0,out:8,c:[0,0,C({hi:4,spring:1}),8,8,8,8,8],hint:'Strip 3 is a launcher. Stand on it, press Play, then SLAM the fader up.',help:'Pull fader 3 right down first. A slow push only lifts you. A fast one throws you.',
  say:'The spring is rated for one careful adult. You will do.',sol:[['go',3],['run'],['wait',.7],['f',3,4],['exit']]},
 {name:'Warm Light',in:0,out:4,c:[0,0,C(),C(),C(),4,4,4],laser:{from:'L',y:5.4,hot:1},hint:'The orange beam burns. Stay under it, or put a wall between you and it.',help:'Walk past 3 while it is low. Raise 3 above the beam behind you, then lift 4 and 5 to 4.',
  say:'The beam is only dangerous if it touches you. Or if you touch it.',sol:[['go',4],['f',3,7],['f',5,4],['f',4,4],['exit']]},
 {name:'Reflection',in:2,out:2,c:[2,2,C({mir:'\\'}),2,C({at:8}),C({at:8}),2,2],laser:{from:2,rx:{y:6,sig:'L'}},need:['L'],hint:'Aim the blue beam at the lamp on the right wall. The column carries the mirror.',help:'Cross first with 3 at 2. Then lift 3 to 5, and drop 5 and 6 to 2.',
  say:'Take a moment to look in the mirror. We always learn so much.',sol:[['f',3,2],['go',4],['f',3,5],['f',5,2],['f',6,2],['exit']]},
 {name:'Seesaw',in:0,out:8,c:[0,0,C({twin:3}),C({twin:2,at:8}),8,8,8,8],hint:'Faders 3 and 4 are tied together. When one goes up, the other goes down.',help:'Stand on 3 and raise it to 4. Step across to 4, then pull 3 down.',
  say:'These two share one motor and a great deal of resentment.',sol:[['go',3],['f',3,4],['go',4],['f',3,0],['exit']]},
 {name:'Fragile',in:8,out:0,c:[8,C({at:8}),C({at:8}),C({at:8}),C({at:8}),C({at:8}),{k:'fix',h:0,cup:'b'},0],ball:1,need:['b'],hint:'Roll the glass ball into the cup on 7. It breaks if it drops more than 3 notches.',help:'Start at the right: 6 to 1, 5 to 2, 4 to 4, 3 to 5, and 2 to 7 last.',
  say:'The ball is worth more than this room. The room is worth more than you.',sol:[['f',6,1],['f',5,2],['f',4,4],['f',3,5],['f',2,7],['run'],['sig','b'],['exit']]},
 {name:'Prompt Exit',in:0,out:3,c:[0,{k:'fix',h:0,btn:'a',t:5},C({at:8}),C(),C({at:8}),3,C({at:7}),3],need:['a'],hint:'The button on 2 opens the exit for 5 seconds. Build the whole path first.',help:'Set 3 to 1, 4 to 2, 5 to 3 and 7 to 3. Then press Play and do not stop.',
  say:'The door will be open briefly. It has other places to be.',sol:[['f',3,1],['f',4,2],['f',5,3],['f',7,3],['exit']]},
 {name:'Long Jump',in:0,out:3,c:[0,C({hi:4,spring:1}),'~','~',Q(),3,3,3],hint:'Raise somewhere to land, stand on 2, press Play, and slam it.',help:'Set 5 to 3. Pull 2 right down, stand on it, press Play, then slam it up.',
  say:'We measured the gap twice. Both numbers were upsetting.',sol:[['f',5,3],['go',2],['run'],['wait',.7],['f',2,4],['exit']]},
 {name:'Second Opinion',in:2,out:2,c:[2,C({mir:'\\'}),2,C({at:8}),C({mir:'/',at:6}),2,2,2],laser:{from:1,rx:{cell:4,sig:'L'}},need:['L'],hint:'Two mirrors now. Send the beam across, and then up into the lamp above 5.',help:'Both mirrors need the same height, with nothing in between. Level with the floor works.',
  say:'Both mirrors agree about you. We found that comforting.',sol:[['f',2,2],['f',5,2],['f',4,2],['exit']]},
 {name:'House Rules',in:0,out:6,c:[0,0,{k:'fix',h:0,cup:'b'},C({at:8}),C({at:8}),C({at:8}),C({at:8}),6],ball:8,laser:{from:'L',y:5.4,hot:1,off:'b'},hint:'The ball in the cup on 3 turns the beam off. Then climb out.',help:'Set 4 to 1, 5 to 2, 6 to 4, 7 to 5. Once the beam is off, use 6 as a lift.',
  say:'Everything you have learned is about to be used against you.',sol:[['f',4,1],['f',5,2],['f',6,4],['f',7,5],['sig','b'],['go',5],['f',6,3],['go',6],['f',6,4],['exit']]},
 {name:'Exit Interview',in:2,out:8,c:[2,C({mir:'\\',at:2}),Q({home:-2}),Q(),2,2,C({lo:2,hi:6,at:2,spring:1,by:'L'}),8],laser:{from:1,rx:{y:9,sig:'L'}},hint:'The launcher on 7 has no power. Wake it with the beam, once you are across.',help:'4 to 2. Hold 3 at 2 and cross to 5. Raise 2 to 8. Stand on 7, press Play, slam.',
  say:'This is the last one. We will miss the data.',sol:[['f',4,2],['hold',3],['f',3,2],['go',5],['free',3],['f',2,8],['sig','L'],['go',7],['run'],['wait',.7],['f',7,6],['exit']]}];
const DEAD={goo:['The goo thanks you for your visit.','That was the goo. We did mention the goo.','Another subject has been printed.'],burn:['Lightly toasted. A new subject is on its way.','The beam was orange for a reason.','Please stop feeding the laser.']};
const WIN=['Adequate.','We expected worse. We have the paperwork.','You may feel proud for one corridor.','Noted. Not in ink, but noted.','A correct answer, reached somehow.','The exit is pleased to be rid of you.','Good. Suspiciously good.'];
const nt=c=>c==='~'?-2:typeof c==='number'?c:c.k==='col'?c.at:c.h;
// ---------- wordmark and pictures ----------
LG.chamber={f:'D3',t:['FADER','CHAMBER'],fill:['#ffffff','#dff2ff'],lh:88,fat:3.5,gap:7,ol:['#1b3550',5],under:[0,1,2,3,4,5,6,7].map(i=>RE(-236+i*60,[34,18,48,6,40,-4,26,52][i]-52,50,170,HUE[i],5)).join(''),bg:['#e8eef4','#8fa3b8'],c:'#3aa8ff'};
CTL.chamber=['F3-5b?','KBb S4b?','P','F3u?','L FF'];
Reel.warm.chamber=4;
// ---------- meshes ----------
const tile=()=>G3.tex('chamber.tile',256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(90,105,120,${Math.random()*.05})`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.strokeStyle='#8b98a6';g.lineWidth=4;g.strokeRect(0,0,w,h);g.fillStyle='#b3bec9';for(const[x,y]of[[18,18],[238,18],[18,238],[238,238]]){g.beginPath();g.arc(x,y,5,0,7);g.fill()}});
const num=i=>G3.tex('chamber.n'+i,128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='800 116px "Segoe UI",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(i+1,64,70)});
const M={
 room:()=>G3.once('chamber.room',()=>{const b=new Geo();b.uv=1.6;b.col('#a9b4c0');b.quad([X0-6,-3,-1.75],[-X0+6,-3,-1.75],[-X0+6,6,-1.75],[X0-6,6,-1.75],[0,0,(12.8+12)/1.6,9/1.6]);
   b.col('#5b6876').box(0,6.15,-1.7,24.8,.3,.5);b.col('#1a2530').quad([X0-6,6.3,-1.9],[-X0+6,6.3,-1.9],[-X0+6,11,-1.9],[X0-6,11,-1.9]);return b.mesh({tex:tile()})}),
 win:()=>G3.once('chamber.win',()=>{const b=new Geo();b.col('#3c86b0',.35).box(0,0,0,3.4,1.25,.1);b.col('#0c141b').box(0,-.3,.06,.5,.65,.05).ball(0,.18,.06,.2,10);b.col('#2c3946').box(0,.7,.05,3.7,.14,.3).box(0,-.7,.05,3.7,.14,.3).box(-1.78,0,.05,.14,1.5,.3).box(1.78,0,.05,.14,1.5,.3);return b.mesh()}),
 lamp:()=>G3.once('chamber.lamp',()=>new Geo().col('#d6f0ff',1.1).box(0,0,0,2.2,.09,.09).mesh()),
 floor:()=>G3.once('chamber.floor',()=>{const b=new Geo();b.uv=1.6;b.col('#7d8996').quad([X0,0,1.5],[-X0,0,1.5],[-X0,0,-1.75],[X0,0,-1.75],[0,0,8,2]);return b.mesh({tex:tile()})}),
 lip:()=>G3.once('chamber.lip',()=>{const b=new Geo();b.col('#33404d').box(0,-1.62,1.75,25,2.6,.5);b.col('#22c0ff',.5).box(0,-.36,1.98,25,.04,.06);return b.mesh()}),
 goo:()=>G3.once('chamber.goo',()=>new Geo().col('#ffffff').quad([X0,0,1.5],[-X0,0,1.5],[-X0,0,-1.75],[X0,0,-1.75]).mesh()),
 col:()=>G3.once('chamber.col',()=>{const b=new Geo();b.uv=1.6;b.col('#d5dce4').box(0,-4.06,-.45,W-.07,7.88,2.35,'y');b.col('#eef2f6').box(0,-.06,-.45,W-.07,.12,2.35);return b.mesh({tex:tile()})}),
 trim:()=>G3.once('chamber.trim',()=>{const b=new Geo();b.col('#ffffff',.35).box(0,-.09,.735,W-.05,.16,.04).box(W/2-.03,-.09,-.45,.03,.16,2.36).box(-W/2+.03,-.09,-.45,.03,.16,2.36);b.box(0,-3.4,.735,.1,6,.03);return b.mesh()}),
 fix:()=>G3.once('chamber.fix',()=>{const b=new Geo();b.uv=1.6;b.col('#8f9ba8').box(0,-4,-.45,W+.001,8,2.4,'y');return b.mesh({tex:tile()})}),
 ledge:()=>G3.once('chamber.ledge',()=>{const b=new Geo();b.uv=1.6;b.col('#97a3b0').box(3,-4,-.45,6,8,2.4,'y');return b.mesh({tex:tile()})}),
 door:()=>G3.once('chamber.door',()=>{const b=new Geo();b.col('#445260').box(0,1.95,-.3,.4,.3,2.1).box(0,.9,.65,.4,1.8,.2).box(0,.9,-1.25,.4,1.8,.2);return b.mesh()}),
 pane:()=>G3.once('chamber.pane',()=>new Geo().col('#ffffff').box(0,.9,-.3,.14,1.8,1.7).mesh()),
 ring:()=>G3.once('chamber.ring',()=>new Geo().col('#ffffff',.7).box(0,1.84,-.3,.44,.07,1.75).box(0,.9,.56,.44,1.8,.07).mesh()),
 crate:()=>G3.once('chamber.crate',()=>{const b=new Geo();b.col('#c6ced8').box(0,.5,0,1.46,.96,1.46);b.col('#5a6876');for(const x of[-.66,.66])for(const z of[-.66,.66])b.box(x,.5,z,.2,1,.2);for(const y of[.07,.93])for(const s of[-1,1]){b.box(0,y,s*.69,1.3,.13,.13);b.box(s*.69,y,0,.13,.13,1.3)}b.col('#ff8a2a',.9).at([0,.5,.735],0,Math.PI/2).cyl(0,0,0,.24,.24,.04,20);b.at();return b.mesh()}),
 btn:()=>G3.once('chamber.btn',()=>new Geo().col('#3f4c59').cyl(0,0,0,.62,.56,.07,24).mesh()),cap:()=>G3.once('chamber.cap',()=>new Geo().col('#ffffff').cyl(0,.05,0,.44,.4,.1,24).mesh()),
 cup:()=>G3.once('chamber.cup',()=>new Geo().col('#ffffff',.6).lathe([[.34,0],[.52,.02],[.6,.22],[.52,.24],[.4,.08],[0,.05]],24).mesh({both:true})),
 ball:()=>G3.once('chamber.ball',()=>new Geo().col('#8fe4ff',.25).ball(0,0,0,.36,20).mesh()),core:()=>G3.once('chamber.core',()=>{const b=new Geo();b.col('#ffffff',.9).box(0,0,0,.34,.06,.06).box(0,0,0,.06,.34,.06).box(0,0,0,.06,.06,.34);return b.mesh()}),
 mir:()=>G3.once('chamber.mir',()=>{const b=new Geo();b.col('#3b4856').box(0,-.06,0,1.05,.08,.62);b.col('#dff6ff',.35).box(0,.01,0,.95,.06,.54);return b.mesh()}),post:()=>G3.once('chamber.post',()=>new Geo().col('#4a5866').box(0,.2,-.36,.14,.5,.1).mesh()),
 emit:()=>G3.once('chamber.emit',()=>{const b=new Geo();b.col('#2d3844').box(0,0,0,.5,.5,.5);b.col('#ffffff',1).box(0,-.27,0,.2,.06,.2);return b.mesh()}),
 rx:()=>G3.once('chamber.rx',()=>{const b=new Geo();b.col('#2d3844').cyl(0,0,0,.42,.36,.2,20);b.col('#ffffff').ball(0,.18,0,.22,16);return b.mesh()}),
 ray:()=>G3.once('chamber.ray',()=>new Geo().col('#ffffff',1.2).box(0,0,-.5,1,1,1).mesh()),bit:()=>G3.once('chamber.bit',()=>new Geo().col('#ffffff',.5).box(0,0,0,1,1,1).mesh()),
 glass:()=>G3.once('chamber.glass',()=>new Geo().col('#bfeaff').box(0,1.25,-.45,.16,2.5,2.3).mesh()),gtrim:()=>G3.once('chamber.gtrim',()=>new Geo().col('#ffffff',.5).box(0,.05,-.45,.24,.1,2.34).box(0,2.5,-.45,.24,.1,2.34).box(0,1.27,.72,.22,2.5,.08).mesh()),
 // the subject: a small lab hopper with a lantern head
 body:()=>G3.once('chamber.body',()=>{const b=new Geo();b.col('#ff8a2a').lathe([[0,.2],[.2,.2],[.28,.32],[.27,.5],[.19,.64],[0,.66]],18);b.col('#ffffff').lathe([[.275,.36],[.29,.4],[.285,.45],[.27,.47]],18);b.col('#46535f').box(0,.46,.25,.28,.26,.13);b.col('#5fe0ff',1).box(0,.5,.32,.12,.12,.02);return b.mesh()}),
 head:()=>G3.once('chamber.head',()=>{const b=new Geo();b.col('#f4f7fa').lathe([[0,-.2],[.2,-.18],[.3,-.04],[.3,.1],[.2,.25],[0,.3]],20);b.col('#16202a').at([0,.03,-.16],0,0,0,[1,.72,1]).ball(0,0,0,.235,16);b.at();b.col('#7cecff',1.6).box(-.085,.04,-.39,.055,.1,.03).box(.085,.04,-.39,.055,.1,.03);b.col('#5a6876').cyl(0,.28,0,.02,.02,.16,6);b.col('#ff8a2a',1).ball(0,.47,0,.055,10);return b.mesh()}),
 leg:()=>G3.once('chamber.leg',()=>{const b=new Geo();b.col('#46535f').cyl(0,-.2,0,.05,.06,.2,8);b.col('#2b3641').box(0,-.22,-.03,.13,.08,.22);return b.mesh()})};
game({id:'chamber',title:'Fader Chamber',short:'CHAMBER',display:'page',fast:true,par:1900,secs:260,tagline:'A test lab where every fader raises a piece of the room. Build your own way out.',
  how:[['Move the room','Each lit fader raises the column of the same colour, right where the fader sits. The screens show the height in notches.'],['Walk','Turn the big knob to walk left and right, or press Select to walk to that strip. Your subject climbs one notch at a time.'],
    ['Head for the exit','Press Play and your subject keeps going right whenever the way is clear. It will not walk into goo.'],['Watch for tricks','Some columns throw you when you slam the fader, some sink when you let go, and some are tied together.'],['Stuck?','Loop restarts the chamber. Fast Forward gives a hint, and pressing it again skips the chamber. Rewind starts from chamber 1. Your progress is saved.']],
  ai(g,a,n){if(g.won||g.dead)return;const s=g.sol||(g.sol={k:0,t:0}),st=CH[g.level-1].sol[s.k];if(!st)return;const next=()=>{s.k++;s.t=g.t+.3;s.go=0};if(g.t<s.t)return;const[o,v,h]=st,i=v-1;
    if(o==='f'){const c=g.c[i],ga=c.k==='gate',f=ga?h/5:clamp((h-c.lo)/(c.hi-c.lo));if(abs(g.F[i]-f)>.004||!ga&&g.tg[i]!==h)a.fader(i,f);else if(ga||abs(g.y[i]-h*N)<.02||c.spring)next()}
    else if(o==='go'){if(!s.go){a.sel(i);s.go=1}if(abs(g.p.x-CX(i))<.15&&g.p.g)next()}
    else if(o==='hold'){a.hold(i);next()}else if(o==='free'){a.free(i);next()}else if(o==='run'){a.play();next()}else if(o==='wait'){s.go=s.go||g.t+v;if(g.t>s.go)next()}
    else if(o==='sig'){if(g.S[v])next()}else if(o==='exit'&&!s.go){a.play();s.go=1}}
},class extends Cab{
  init(){this.nolives=true;this.lives=3;this.acc=0;this.total=0;let n=1;this.bits=[];
    if(this.playing&&this.persist)try{const s=JSON.parse(localStorage['arcade.chamber.at']||'null');if(s&&s.n>1&&s.n<=CH.length){n=s.n;this.score=s.score||0;this.back=true}}catch{}
    this.load(n)}
  load(n,again){const h=this.ch=CH[n-1];this.level=n;this.c=h.c.map(c=>typeof c==='object'?c:{k:c==='~'?'pit':'fix',h:nt(c)});this.tg=this.c.map(nt);this.y=this.c.map((c,i)=>c.k==='gate'?c.h*N:this.tg[i]*N);this.v=Array(8).fill(0);this.gate=Array(8).fill(0);
    this.c.forEach((c,i)=>{this.M[i]=c.k==='col'?clamp((c.at-c.lo)/(c.hi-c.lo)):0});
    this.set=this.c.map(c=>c.k!=='col'&&c.k!=='gate');this.S={};this.T={};this.box=h.crate?{x:CX(h.crate-1),y:this.y[h.crate-1],v:0,home:h.crate-1}:null;this.ball=h.ball?this.mkball():null;
    this.p={x:X0-1.7,y:h.in*N,vy:0,g:true,tx:X0-.7,face:1,yaw:Math.PI/2,ph:0,air:0};this.rays=[];this.won=0;this.dead=0;this.dooropen=0;this.sol=null;
    if(!again){this.ct=0;this.tries=0;this.hinted=0;this.line=this.back?'Welcome back. We kept your place. Rewind starts over.':h.say;this.back=false;this.lt=this.t}}
  mkball(){const i=this.ch.ball-1;return{x:CX(i),y:this.y[i]+.36+(this.playing?1.2:0),vx:0,vy:0,g:false,from:null,rot:0}}
  talk(s){this.line=s;this.lt=this.t}
  top(i){return i<0?this.ch.in*N:i>7?this.ch.out*N:this.y[i]}
  cell(x){return Math.floor((x-X0)/W)}
  get open(){return!(this.ch.need||[]).some(s=>!this.S[s])}
  // ---------- controls ----------
  usable(i){const c=this.c[i];return(c.k==='col'||c.k==='gate')}
  onFader(i,v,b){const c=this.c[i];if(!this.usable(i)||this.dead||this.won)return;this.M[i]=null;
    if(c.twin!==undefined){const j=c.twin;if(!this.touch[j]||this.last===i||this.last===undefined){this.M[j]=1-v;this.tw=[i,v]}this.last=i}}
  onKnob(k,d){const p=this.p;if(sgn(p.tx-p.x)!==sgn(d))p.tx=p.x;p.tx=clamp(p.tx+d*.42,max(X0-1.7,p.x-2.6),min(-X0+2,p.x+2.6))}
  onSel(i){this.p.tx=CX(i);this.flash(i,[60,60,60],.15);this.tone(72,.06,1,50)}
  onPlay(){this.p.tx=-X0+2;this.tone(76,.06,1,50)}
  onBtn(n){if(this.won)return;if(n===LOOP){this.tries++;this.load(this.level,true);this.tone(55,.2,1)}
    else if(n===0x5c){if(!this.hinted){this.hinted=1;this.tone(80,.2);this.talk('A hint has been issued and added to your file.')}else if(this.hinted===1&&this.t-this.lt>1){this.won=-1;this.wt=0;this.talk('Skipped. We will tell the others you were ill.');this.tone(60,.3,3)}}
    else if(n===0x5b){this.score=0;this.load(1);this.save()}}
  save(){if(this.persist)try{localStorage['arcade.chamber.at']=JSON.stringify({n:this.level,score:int(this.score)})}catch{}}
  // ---------- rules ----------
  tick(dt){this.acc=min(this.acc+dt,.1);const h=1/120;while(this.acc>=h){this.acc-=h;this.sub(h);if(!this.playing)return}
    for(const b of this.bits){b.p=V.mad(b.p,b.v,dt);b.v[1]-=12*dt;b.l-=dt}this.bits=this.bits.filter(b=>b.l>0).slice(-120);
    if(this.won){this.wt+=dt;if(this.wt>(this.won<0?.7:1.5)){if(this.level>=CH.length){if(this.persist)try{delete localStorage['arcade.chamber.at']}catch{}this.end('Testing complete');return}this.load(this.level+1);this.save()}return}
    if(this.dead){this.dead-=dt;if(this.dead<=0){this.dead=0;this.load(this.level,true)}return}
    this.ct+=dt;
    this.c.forEach((c,i)=>{if(c.home!==undefined&&!this.touch[i]&&this.t-this.pb[i]>.25){const f=(c.home-c.lo)/(c.hi-c.lo);this.M[i]=this.F[i]+clamp(f-this.F[i],-.24*dt,.24*dt)}});
    this.optics()}
  puff(p,c,n=14,v=3){for(let i=0;i<n;i++)this.bits.push({p:[...p],v:[this.R(-v,v),this.R(0,v*1.6),this.R(-v,v)*.6],l:this.R(.4,1),c,s:this.R(.05,.13)})}
  die(why){if(this.dead||this.won)return;this.dead=1.3;this.tries++;this.why=why;this.talk(this.pick(DEAD[why]));this.bad();this.shake=.35;const p=this.p;this.puff([p.x,p.y+.5,Z],why==='goo'?'#7be04a':'#ff8a2a',26,3.4);this.flashAll(why==='goo'?[20,110,10]:[127,45,0],.5)}
  sub(h){const p=this.p,c=this.c,y=this.y,b=this.box;
    // columns follow their faders, one notch at a time
    for(const i of R8){const k=c[i];this.v[i]=0;if(!this.set[i]&&(this.M[i]===null||abs(this.F[i]-this.M[i])<.01))this.set[i]=true;if(k.k==='col'){let f=this.F[i];if(this.tw&&k.twin===this.tw[0]&&this.held(this.tw[0]))f=1-this.F[this.tw[0]];
        const raw=k.lo+(k.hi-k.lo)*f,on=this.set[i]&&(!k.by||this.S[k.by]);if(on&&abs(raw-this.tg[i])>.6||on&&(f<.012||f>.988)&&abs(raw-this.tg[i])>.05){const o=this.tg[i];this.tg[i]=clamp(Math.round(raw),k.lo,k.hi);if(o!==this.tg[i]&&this.held(i))this.tone(50+this.tg[i]*2,.05,3,45)}
        const d=this.tg[i]*N-y[i],sp=k.spring&&d>0?13:3.6;let m=clamp(d,-sp*h,sp*h);y[i]+=m;this.v[i]=m/h;
        if(k.spring&&m>0&&sp===13){const x=this.kick??={};x[i]=(x[i]||0)+m}else if(this.kick)this.kick[i]=0}
      else if(k.k==='gate'){const t=this.F[i]*5*N,occ=abs(p.x-CX(i))<.35||b&&abs(b.x-CX(i))<.85;let g=this.gate[i]+clamp(t-this.gate[i],-4*h,4*h);if(occ)g=max(g,min(this.gate[i],3*N));this.gate[i]=g}}
    // crate
    if(b){const cs=[this.cell(b.x-.72),this.cell(b.x+.72)],gd=max(...cs.map(i=>this.top(i)));if(b.y-gd<.07&&b.v<=0||b.y<=gd){const v=max(...cs.map(i=>this.v[i]||0));if(b.y>gd+.05||b.v<-3)this.tone(36,.12,0,90);b.y=gd;b.v=v>5?v:0;b.g=true}else{b.v-=G*h;b.y+=b.v*h;b.g=false}
      if(b.v>5&&b.g){b.g=false;b.y+=b.v*h}
      if(!b.push&&b.g){const i=clamp(this.cell(b.x),0,7),d=CX(i)-b.x;b.x+=clamp(d,-1.2*h,1.2*h)}b.push=false}
    if(this.ball)this.roll(h);
    this.signals(h);
    if(this.dead||this.won<0)return;
    // the subject
    const tall=()=>b&&b.y+1>p.y+N+.02,R=.24,feet=x=>{let m=-9;for(const i of new Set([this.cell(x-R),this.cell(x+R)])){const t=this.top(i);if(t<=p.y+N+.02)m=max(m,t)}if(b&&abs(b.x-x)<.73+R&&b.y+1<=p.y+N+.02)m=max(m,b.y+1);return m};
    const dir=abs(p.tx-p.x)>.03?sgn(p.tx-p.x):0;p.walk=0;p.wait='';
    if(dir){let nx=p.x+dir*min(WALK*h,abs(p.tx-p.x)),i=this.cell(nx+dir*R),ok=true;
      if(this.top(i)>p.y+N+.02)ok=false;
      else if(p.g&&i>=0&&i<8&&this.top(i)<GOO-.01&&!(b&&this.cell(b.x)===i&&b.y+1>=GOO)&&this.cell(p.x+dir*R)!==i){ok=false;p.wait='goo'}
      for(const q of R8)if(c[q].k==='gate'&&abs(nx-CX(q))<.34&&abs(nx-CX(q))<abs(p.x-CX(q))&&this.gate[q]<HS+.1){ok=false;p.wait='gate'}
      if(nx>-X0+.35-R&&nx<-X0+.7&&dir>0&&!this.open){ok=false;p.wait='door'}
      if(ok&&b&&tall()&&abs(b.x-nx)<.73+R&&sgn(b.x-p.x)===dir&&p.y<b.y+1&&p.y+HS>b.y){let bx=b.x+dir*WALK*.7*h;const j=this.cell(bx+dir*.72);
        const free=p.g&&b.g&&abs(b.y-p.y)<.2&&j>=0&&j<8&&this.top(j)<=b.y+.03&&!(c[j].k==='gate'&&this.gate[j]<1.05);if(free){b.x=bx;b.push=true;nx=b.x-dir*(.73+R);if(int(this.t*6)!==this.sc){this.sc=int(this.t*6);this.tone(28,.08,0,30)}}else ok=false}
      if(ok){p.x=nx;p.walk=1;p.face=dir;p.ph+=h*WALK*3.1}
      else p.face=dir}
    // a rising wall nudges you off its edge instead of trapping you
    for(const s of[-1,1]){const i=this.cell(p.x+s*R);if(this.top(i)>p.y+N+.02)p.x-=s*2*h}
    const gd=feet(p.x),cs=[this.cell(p.x-R),this.cell(p.x+R)];let gv=0;for(const i of cs)if(i>=0&&i<8&&abs(this.top(i)-gd)<.02)gv=max(gv,this.v[i]);if(gv<5&&b&&b.y+1===gd)gv=max(gv,0);
    if(p.g){if(gd>=p.y-.07){p.y=gd;if(gv>5)p.launch=max(p.launch||0,gv);else if(p.launch){p.vy=p.launch;p.launch=0;p.g=false;p.fly=1;this.tone(64,.4,4,90);this.tone(76,.3,4,80,.08);this.puff([p.x,p.y,Z],'#ffd02e',12,2);this.flashAll([127,100,0],.25)}}else{p.g=false;p.vy=0;p.launch=0}}
    else{p.vy-=G*h;p.y+=p.vy*h;if(p.y+HS>7.4){p.y=7.4-HS;p.vy=min(0,p.vy)}if(p.vy<=0&&p.y<=gd){p.y=gd;if(p.vy<-5){this.tone(34,.12,0,90);this.puff([p.x,p.y+.05,Z],'#dfe8f0',8,1.4)}p.sq=min(.35,-p.vy*.03);p.vy=0;p.g=true;p.fly=0}}
    p.sq=max(0,(p.sq||0)-h*1.6);
    if(p.y<GOO-.12)return this.die('goo');
    if(p.x>-X0+1.35&&!this.won)this.win()}
  win(){this.won=1;this.wt=0;const par=30+this.level*4,sc=max(40,100-25*this.tries-30*this.hinted)+int(max(0,par-this.ct)*2);this.score+=sc;if(this.level>=CH.length){this.score+=500;this.talk('Testing complete. There was cake. It was a very small cake.')}else this.talk(this.pick(WIN)+` +${sc}`);
    [72,76,79,84].forEach((n,k)=>this.tone(n,.25,1,100,k*.08));this.flashAll([20,100,127],.6);this.puff([-X0+.6,this.ch.out*N+1,Z],'#3aa8ff',24,3)}
  signals(h){const o={...this.S},S=this.S={},p=this.p,b=this.box;for(const k in this.T)if((this.T[k]-=h)>0)S[k]=true;
    this.c.forEach((c,i)=>{if(c.btn){const on=!this.dead&&p.g&&abs(p.x-CX(i))<.6&&abs(p.y-this.y[i])<.03||b&&abs(b.x-CX(i))<.3&&abs(b.y-this.y[i])<.03;if(on){S[c.btn]=true;if(c.t)this.T[c.btn]=c.t}}if(c.cup&&this.ball&&this.ball.cup===i)S[c.cup]=true});if(this.lit)S[this.lit]=true;
    for(const k in S)if(!o[k]&&k!=='L')this.good();for(const k in o)if(!S[k]&&k!=='L')this.tone(48,.2,3,70)}
  roll(h){const b=this.ball,r=.36;if(b.gone){if((b.gone-=h)<=0)this.ball=this.mkball();return}if(b.cup!==undefined){b.x+=(CX(b.cup)-b.x)*min(1,h*8);b.y=this.y[b.cup]+r;return}
    const i=clamp(this.cell(b.x),0,7),gd=this.y[i]+r,wall=j=>j<0||j>7||this.y[j]>b.y-r+.06;
    if(b.g){if(gd>=b.y-.07){b.y=gd;b.from=gd;const dl=wall(i-1)?0:this.y[i]-this.y[i-1],dr=wall(i+1)?0:this.y[i]-this.y[i+1];let a=0;if(dr>.2||dl>.2)a=dr>.2&&dl>.2?sgn(b.vx||dr-dl):dr>dl?1:-1;b.vx=a?clamp(b.vx+a*5*h,-2.4,2.4):b.vx*(1-h*1.6);if(!a){const d=CX(i)-b.x;if(abs(b.vx)<.5)b.vx+=d*3*h}}else{b.g=false;b.vy=0}}
    else{b.vy-=G*h;b.y+=b.vy*h;if(b.y<=gd){if(this.y[i]<GOO||b.from!==null&&b.from-gd>3*N+.12){this.puff([b.x,b.y,ZB],'#8fe4ff',26,3);b.gone=1.6;this.bad();this.talk('It dropped more than three notches. We have another. Somehow.');return}b.y=gd;b.g=true;b.vy=0;this.tone(88-(b.from??gd)*2,.12,1,70);if(this.c[i].cup)b.cup=i}}
    let nx=b.x+b.vx*h;for(const s of[-1,1])if(b.vx*s>0&&wall(this.cell(nx+s*r))&&this.cell(nx+s*r)!==i){nx=b.x;b.vx*=-.3}b.rot-=(nx-b.x)/r;b.x=nx}
  // follow the beam from cell to cell, bouncing off mirrors
  optics(){const L=this.ch.laser;this.rays=[];if(!L)return;if(L.off&&this.S[L.off])return;const y=this.y,b=this.box,p=this.p;let q=L.from==='L'?[X0-.1,L.y*N]:[CX(L.from),6],d=L.from==='L'?[1,0]:[0,-1],i=L.from==='L'?-1:L.from,lit=null;
    for(let n=0;n<8;n++){let e,nd=null;if(d[0]){let j=i;for(;;){j+=d[0];if(j<0||j>7){e=[d[0]>0?-X0+(this.ch.out*N>q[1]?0:1.9):X0,q[1]];if(L.rx&&L.rx.y!==undefined&&d[0]>0&&abs(L.rx.y*N-q[1])<.3)lit=L.rx.sig,e[0]=-X0+1.75;break}
          if(y[j]>q[1]){e=[CX(j)-d[0]*W/2,q[1]];break}if(b&&this.cell(b.x)===j&&q[1]>b.y&&q[1]<b.y+1){e=[b.x-d[0]*.73,q[1]];break}
          const m=this.c[j].mir;if(m&&q[1]<y[j]+.85&&q[1]>y[j]+.12){e=[CX(j),q[1]];nd=m==='/'?[0,d[0]]:[0,-d[0]];i=j;break}}}
      else{let t=d[1]>0?6:y[i];const m=this.c[i].mir;if(d[1]<0&&m){t=y[i]+N;nd=m==='/'?[-1,0]:[1,0]}e=[q[0],t];if(d[1]>0&&L.rx&&L.rx.cell===i)lit=L.rx.sig}
      this.rays.push([q,e]);if(!nd)break;q=e;d=nd}
    if(lit&&!this.lit){[79,86].forEach((n,k)=>this.tone(n,.3,1,90,k*.09));this.flashAll([0,90,127],.4)}this.lit=lit;
    if(L.hot&&!this.dead&&!this.won)for(const[a,e]of this.rays)if(a[1]>p.y+.06&&a[1]<p.y+HS&&p.x+.2>min(a[0],e[0])&&p.x-.2<max(a[0],e[0])){this.die('burn');break}}
  // ---------- FaderPort ----------
  show(o){const at=this.cell(this.p.x);o.nav=0;this.c.forEach((c,i)=>{const on=this.usable(i),g=c.k==='gate',here=i===at;if(on){const k=this.held(i)?1:.5,off=c.by&&!this.S[c.by];o.sel[i]=RGB[i].map(x=>off?x*.08:x*k);o.big[i]=off?'off':g?(this.gate[i]>=HS+.1?'OPEN':'SHUT'):this.tg[i]<-1?'goo':String(this.tg[i]);o.bar[i]=this.F[i];
        o.top[i]=g?'GATE':c.home!==undefined?'HOLD ME':c.spring?'SLAM':c.twin!==undefined?'TIED':c.mir?'MIRROR':'raise'}
      else{o.big[i]=c.k==='pit'?'~~~':'';o.top[i]=c.cup?'CUP':c.btn?'BUTTON':''}
      if(here){o.low[i]='YOU';o.inv[i]=!!o.big[i];o.solo[i]=true}});
    if(this.t-this.lt<2&&this.ct<2&&!this.won)o.top=o.top.map((t,i)=>i===0?'Chamber':i===1?`${this.level} of ${CH.length}`:t);
    if(this.won>0)o.spell(this.level>=CH.length?'FINISHED':'PASSED');if(this.dead)o.spell('OOPS');o.play=int(this.t*2)%2===0;o.loop=true;o.hull=0}
  // ---------- picture ----------
  art(g){const ti=!this.playing,fin=this.state==='over',t=this.t,p=this.p,ch=this.ch,goo=ch.c.some(c=>c==='~'||c.lo<0)&&!ti,y=ti?R8.map(i=>fin?1.5+.9*sin(t*2.6-i*.8):.4+this.F[i]*6):this.y,sway=ti?.42*sin(t*.16):.10*sin(t*.23)+clamp(p.x/7,-1,1)*.13,D=18.6;
    const hot='#ff7a22',blue='#2fb8ff',L=ch.laser,sigc=this.open||ti;
    const lights=[{p:[-X0+.6,ch.out*N+1.6,1.2],c:sigc?blue:hot,r:4.5,k:1.1},{p:[X0-.6,ch.in*N+1.8,1.2],c:'#bfe6ff',r:4,k:.7}];if(goo)lights.push({p:[-3,.1,.6],c:'#7be04a',r:5,k:.5},{p:[3,.1,.6],c:'#7be04a',r:5,k:.5});if(L&&!ti)for(const[,e]of this.rays)lights.push({p:[e[0],e[1],.3],c:L.hot?hot:blue,r:2.6});
    G3.begin({eye:[D*sin(sway),5.9+.25*sin(t*.2),D*cos(sway)],look:[0,2.2,-.2],fov:.53,time:t,sun:{dir:[-.45,.9,.65],c:'#fff3e2',k:.78},amb:'#8ea4ba',gnd:'#4a545e',fog:['#1a2530',.004],shadow:[0,2.5,0,10],lights,bloom:.55,vignette:.6,tint:ti?undefined:this.won&&this.wt>(this.won<0?.2:1)?['#0f1c28',clamp((this.wt-(this.won<0?.2:1))*2)]:this.ct<.4&&!ti&&!this.tries?['#0f1c28',clamp(1-this.ct*2.6)]:undefined});
    G3.draw(M.room());for(const x of[-9,-4.5,0,4.5,9]){G3.draw(M.win(),{p:[x,7.35,-1.75]});G3.draw(M.lamp(),{p:[x+2.25,6.05,-1.4]})}G3.draw(M.lip());
    if(goo)G3.draw(M.goo(),{p:[0,GOO,0],c:'#3f9a1c',mat:'water',a:.94});else G3.draw(M.floor(),{p:[0,-.04,0]});
    G3.draw(M.ledge(),{p:[X0,ti?1:ch.in*N,0],s:[-1,1,1],R:M3.id,cast:true});G3.draw(M.ledge(),{p:[-X0,ti?3:ch.out*N,0]});
    for(const i of R8){const c=ti?{k:'col'}:this.c[i],x=CX(i),h=y[i],act=c.k==='col'||c.k==='gate',off=c.by&&!this.S[c.by],hc=off?'#59636e':HUE[i];
      if(c.k==='col'){G3.draw(M.col(),{p:[x,h,0]});G3.draw(M.trim(),{p:[x,h,0],c:hc,glow:this.held(i)&&!ti?.8:0,cast:false});
        if(c.spring)for(const s of[-1,0,1])G3.draw(M.bit(),{p:[x+s*.42,h+.02,.1],s:[.1,.05,1.1],c:off?'#59636e':'#ffd02e',glow:off?0:.4,cast:false});
        if(c.home!==undefined)for(const s of[-1,1])G3.draw(M.bit(),{p:[x+s*.6,h-.5,.76],s:[.12,.34,.04],c:'#ff3a3a',glow:.5+.5*sin(t*6),cast:false})}
      else if(c.k!=='pit')G3.draw(M.fix(),{p:[x,h,0]});
      if(act)G3.draw(G3.once('chamber.num'+i,()=>new Geo().quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]).mesh({tex:num(i),both:true})),c.k==='gate'?{p:[x,h+this.gate[i]+3,.2],s:.8,c:hc,mat:'flat',cast:false}:h>.95?{p:[x,h-.62,.77],s:.66,c:'#26323e',mat:'flat',cast:false}:{p:[x,max(h,GOO)+.03,-.1],pitch:-1.35,s:.8,c:h<GOO?'#d8ffc0':'#26323e',mat:'flat',cast:false});
      G3.draw(M.bit(),{p:[x,-.62,2],s:[W*.72,.13,.05],c:act?hc:'#48545f',glow:act?(this.held(i)&&!ti?1:.3):0,cast:false});
      if(c.twin>i)for(let k=0;k<2;k++){const X=CX(c.twin);G3.draw(M.bit(),{p:[(x+X)/2,-.88-k*.12,2],s:[abs(X-x),.05,.05],c:HUE[k?i:c.twin],glow:.6,cast:false})}
      if(c.k==='gate'){const u=h+this.gate[i];G3.draw(M.gtrim(),{p:[x,u,0],c:hc});G3.draw(M.glass(),{p:[x,u,0],a:.34,c:hc,cast:false})}
      if(ti)continue;
      if(c.btn){const on=this.S[c.btn];G3.draw(M.btn(),{p:[x,h,0]});G3.draw(M.cap(),{p:[x,h-(on?.05:0),0],c:on?blue:hot,glow:.6});if(c.t&&this.T[c.btn]>0)G3.draw(M.bit(),{p:[x,h+1.9,-1.6],s:[1.3*this.T[c.btn]/c.t,.16,.06],c:blue,glow:.8,cast:false})}
      if(c.cup)G3.draw(M.cup(),{p:[x,h,ZB+.2],c:this.S[c.cup]?blue:hot});
      if(c.mir){const a=c.mir==='/'?Math.PI/4:-Math.PI/4;G3.draw(M.post(),{p:[x,h,ZB]});G3.draw(M.mir(),{p:[x,h+N,ZB],R:M3.rz(a)})}}
    // exit and entrance
    const ox=-X0+.55,oy=(ti?6:ch.out)*N;this.dooropen+=((sigc?1:0)-this.dooropen)*.12;G3.draw(M.door(),{p:[ox,oy,0]});G3.draw(M.ring(),{p:[ox,oy,0],c:sigc?blue:hot});G3.draw(M.pane(),{p:[ox,oy+this.dooropen*1.75,0],s:[1,max(.04,1-this.dooropen*.96),1],a:.45,c:sigc?blue:hot,cast:false});
    if(!ti){G3.draw(M.door(),{p:[X0-1,ch.in*N,0]});G3.draw(M.ring(),{p:[X0-1,ch.in*N,0],c:'#cfe8ff'})}
    // beam
    if(L&&!ti){const z=L.hot?Z:ZB,co=L.hot?hot:blue,off=!this.rays.length;if(L.from==='L')G3.draw(M.emit(),{p:[X0-.3,L.y*N,z],roll:-Math.PI/2,c:off?'#667':'#fff'});else G3.draw(M.emit(),{p:[CX(L.from),6.1,z]});
      if(L.rx){const r=L.rx,on=this.lit;G3.draw(M.rx(),r.cell!==undefined?{p:[CX(r.cell),6.1,z],pitch:Math.PI,c:on?blue:hot,glow:on?1:.15}:{p:[-X0+1.95,r.y*N,z],roll:-Math.PI/2,c:on?blue:hot,glow:on?1:.15});}
      for(const[a,e]of this.rays){const l=hyp(e[0]-a[0],e[1]-a[1]);if(l>.01){const w=.055+.012*sin(t*30);G3.draw(M.ray(),{p:[a[0],a[1],z],R:M3.look([e[0]-a[0],e[1]-a[1],0],[0,0,1]),s:[w,w,l],c:co,cast:false});G3.beam([a[0],a[1],z],[e[0],e[1],z],.22,co,.8)}G3.dot([e[0],e[1],z+.05],.35+.05*sin(t*40),co,1)}}
    if(!ti){const b=this.box;if(b)G3.draw(M.crate(),{p:[b.x,b.y,-.1]});const q=this.ball;if(q&&!q.gone){G3.draw(M.ball(),{p:[q.x,q.y,ZB+.2],a:.55});G3.draw(M.core(),{p:[q.x,q.y,ZB+.2],R:M3.rz(q.rot+.4)})}}
    if(fin)for(let k=0;k<70;k++){const u=(t*.22+k*.137)%1,x=X0+((k*2.39)%12.8);G3.draw(M.bit(),{p:[x+.3*sin(t*2+k),6.4-u*6,.9+(k%5)*.25],s:[.14,.02,.1],yaw:t*3+k,pitch:t*4+k,c:HUE[k%8],cast:false})}
    if(ti)this.hopper(g,CX(fin?1:3),y[fin?1:3]+(fin?abs(sin(t*5))*.35:0),Math.PI+.5*sin(t*.7),0,t);else if(!this.dead&&this.won>=0){const w=p.walk?p.face*Math.PI/2:(this.t-this.lt>9&&p.g?Math.PI:p.face*Math.PI/2+p.face*.7);p.yaw+=wrapA(w-p.yaw)*.18;this.hopper(g,p.x,p.y,p.yaw,p.walk,t)}
    for(const b of this.bits)G3.draw(M.bit(),{p:b.p,s:b.s*min(1,b.l*3),yaw:b.l*9,pitch:b.l*7,c:b.c,cast:false});
    if(!ti&&!this.won&&!this.dead&&p.tx-p.x>.3&&p.wait==='door')G3.dot([ox,oy+2.4,Z],.25,hot);
    G3.end(g);if(!ti)this.hud(g)}
  hopper(g,x,y,yaw,walk,t){const p=this.p,sq=this.playing?p.sq||0:0,air=this.playing&&!p.g,R=M3.rot(yaw),s=[1+sq*.6,1-sq,1+sq*.6],at=v=>V.add([x,y,Z],M3.ap(R,[v[0]*s[0],v[1]*s[1],v[2]*s[2]])),sw=walk?sin(p.ph*2.4)*.7:0,bob=walk?abs(sin(p.ph*2.4))*.05:.015*sin(t*2.4),k=1.22;
    for(const q of[-1,1])G3.draw(M.leg(),{p:at([q*.12*k,.26*k,0]),yaw,pitch:air?.5*q-.2:sw*q,s:k});G3.draw(M.body(),{p:at([0,bob,0]),yaw,s:[k*s[0],k*s[1],k*s[2]]});G3.draw(M.head(),{p:at([0,(.76+bob*1.6)*k,0]),yaw:yaw+(walk?0:.25*sin(t*.9)),pitch:air?.25:0,s:k*.93})}
  hud(g){const t=this.t,h=this.ch;g.save();g.globalAlpha=1;rect(g,0,0,1600,112,'rgba(10,18,26,.62)');txt(g,`Chamber ${this.level} of ${CH.length}`,800,36,34,'#bfe4ff','center',600);txt(g,h.name,800,80,44,'#fff','center',700);
    const e=t-this.lt,say=e<7?this.line.slice(0,int(e*48)):'',y=776;rect(g,0,740,1600,120,'rgba(10,18,26,.82)');rect(g,0,740,1600,4,'#2fb8ff');
    if(say){rect(g,40,y-17,34,34,'#2fb8ff',17);circ(g,57,y,7+3*abs(sin(t*14)),'#0a121a');txt(g,say,92,y,34,'#ffffff','left',600)}
    const stuck=this.ct>45&&!this.hinted,hi=this.hinted?h.help:h.hint;txt(g,hi,e<7?92:40,e<7?826:y,34,this.hinted?'#ffd02e':'#9fdcff','left',600);
    if(e>=7)txt(g,stuck?'Stuck? Fast Forward gives a hint. Loop starts this chamber again.':this.hinted?'Loop starts again. Fast Forward again skips this chamber.':'Loop starts this chamber again.',40,826,30,stuck?'#ffd02e':'#8fa0b0','left',500);g.restore()}
});
}
