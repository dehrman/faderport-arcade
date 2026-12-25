'use strict';
{ /* MIXDOOM. A chunky-pixel first-person shooter in a haunted recording studio.
     Map letters: walls # brick, F foam, T tape shelves, A amp stacks, M meters, % secret (walk into it) | ~ hot floor | D door, R B Y locked doors, r b y keys
     s shrieker, k cable snake, g reeler, c woofer, O boss | z x v w the same four, but they appear when a key is taken | 4-7 weapons, a ammo, + health, * tea, $ gold record, e hot valve crate, i lamp, p pillar | @ start, X exit */
const C=3,PI=Math.PI;
const LV=[
{name:'Reception',tex:'#',lamp:'#ffb060',fog:['#140a0c',.055],amb:'#4a3a44',gnd:'#2a1c20',tall:[[8,2,16,6,5]],map:[
'########################',
'#FFFFFF###T####T########',
'#F....F#.........#TTTTT#',
'#F.i..F#..p...p..#.....#',
'#F@....D....ik...D..i.r#',
'#F....F#..p...p..#..s..#',
'#F....F#a........#TT%TT#',
'#FFFFFF###A..A######..+#',
'#########A....A####..$*#',
'####M#M##A.s..A#########',
'#X.i...R..i.4.A#########',
'#......#A.x...A#########',
'########AAAAAAA#########']},
{name:'The Live Room',tex:'F',lamp:'#ffd890',fog:['#100c18',.045],amb:'#443c56',gnd:'#241c2c',tall:[[2,8,22,13,6.4]],map:[
'##########################',
'#FFFFFFFF#TTTTTTTT########',
'#F......F#.......T#MMMMM##',
'#F.@.i...D..g..a.T#.....M#',
'#F......F#.......T#.5.b.M#',
'#FFFFFFFF#TT..TTTT#z.i.zM#',
'#########....#####M.....M#',
'#AAAAAAA##..##MMMMMMMDMM##',
'#A..e..s.......p.......pA#',
'#A.p.....k...k..........A#',
'#A..............i...g...A#',
'#A..i...................A#',
'#A.p.......p...p...c....A#',
'#A+...*....x...x........A#',
'#AAAAABAAAAAAA%AAAAAAAAAA#',
'#####...#####...##########',
'###X..i..###$a+.##########',
'##########################']},
{name:'The Tape Vault',tex:'T',lamp:'#7fe0c0',fog:['#06100f',.06],amb:'#456866',gnd:'#2a3835',tall:[[15,11,24,16,5.6]],map:[
'############################',
'#TTTTTTTTTTTT#TTTTTTTTTTTTT#',
'#T.........iT#T.i.........T#',
'#T.@.i.TTTT.D...TT.TT.TT..T#',
'#T.....T..T.T#T.Tg....gT.iT#',
'#TTTTTTT.kT.T#T.T..6i..T.eT#',
'#########.T.T#T.T......T..T#',
'#T.....TT.T.T#T.TTT..TTT..T#',
'#T.r.i....T.T#T..k..k...a.T#',
'#T.....TTi..T#T+....i.....T#',
'#T.z.z.TTTTTT#TTTTTTRTTTTTT#',
'#TTTTTTT#####AA..........AA#',
'#############A.i.c....e...A#',
'#MMMMMMMM####A..~~~.~~~...A#',
'#M......M####A..~~.y.~~.g.A#',
'#M.X..i..Y......~~~~~~~...A#',
'#M......M####A..a..w...+..A#',
'#MMMMMMMM####AAAAAAAA%AAAAA#',
'##################*$a.######',
'############################']},
{name:'The Red Room',tex:'#',lamp:'#ff5a40',fog:['#1a0404',.045],amb:'#5a2c30',gnd:'#3c1412',tall:[[13,2,25,8,7],[13,10,22,13,4.6]],map:[
'############################',
'#AAAAAAA####MMMMMMMMMMMMMMM#',
'#A.....A####M~~~~~.....~~~M#',
'#A.@.a..D......~~...c...~~M#',
'#A.i...A####M..~~..b.i..~~M#',
'#AAA.AAA####M..~~~.....~~~M#',
'####.#######M...~~~~.~~~~.M#',
'####D#######M..i....k...i.M#',
'#F......F###M.z....v....z.M#',
'#F.g..e.F###MMMMMMMMMMMMMMM#',
'#F...i..F###A..........A####',
'#F.s..s.D...B..g....g..A####',
'#F......F###A..p..a.p..A####',
'#F..+...F###A....i.....A####',
'#FFF%FFFF###AAAAAA.AAAAA####',
'###.7*.#####MMMMM...MMMM####',
'###....#####M..c.....c.M####',
'############M....i.....M####',
'############M+...X...*.M####',
'############MMMMMMMMMMMM####']},
{name:'The Master Bus',tex:'M',lamp:'#c070ff',fog:['#0c0418',.03],amb:'#6a5288',gnd:'#432a58',tall:[[2,2,23,11,9]],map:[
'##########################',
'#MMMMMMMMMMMMMMMMMMMMMMMM#',
'#M......................M#',
'#M..a................a..M#',
'#M.....~~........~~.....M#',
'#M..p..~~...O....~~..p..M#',
'#M.......i......i.......M#',
'#M...i..............i...M#',
'#M..+.......p.......+...M#',
'#M.....p...........p....M#',
'#M..i........i.......i..M#',
'#M.....a....7.....a.....M#',
'#MMMMMMMMMMM.MMMMMMMMMMMM#',
'##########FF.FF###########',
'##########F.a.F###########',
'##########F6@+F###########',
'##########FFFFF###########']}];
const WALLS='#FTAM%',KEYC={r:'#ff4a3a',b:'#4aa8ff',y:'#ffd23a'},KEYN={r:'red',b:'blue',y:'yellow'};
const GUN=[
  {n:'PICK',max:30,rate:.26,c:'#5ff0ff',rgb:[20,110,127],auto:true},
  {n:'SNARE',max:24,rate:.8,c:'#ffd23a',rgb:[127,100,0],give:8},
  {n:'SHRED',max:150,rate:.085,c:'#ff5cc8',rgb:[127,10,80],auto:true,give:60},
  {n:'BOOM',max:12,rate:.85,c:'#ff8a3a',rgb:[127,50,0],give:5},
  {n:'DROP',max:3,rate:1.6,c:'#a070ff',rgb:[70,20,127],give:2}];
const FOE={
  s:{n:'Shrieker',hp:3,r:.5,v:3.1,pts:100,far:5.5,wind:.6,rest:1.3,dmg:8,y:1.45,c:'#e8e0c8',c2:'#ff4a6a'},
  k:{n:'Snake',hp:2,r:.45,v:4,pts:80,far:3.4,wind:.4,rest:1,dmg:7,y:.4,c:'#ff9a3a',c2:'#ffd23a'},
  g:{n:'Reeler',hp:4,r:.5,v:2,pts:150,far:14,wind:.7,rest:1.7,dmg:9,y:1.5,c:'#6a3a7a',c2:'#4affd0'},
  c:{n:'Woofer',hp:14,r:.85,v:1.7,pts:400,far:11,wind:.95,rest:1.7,dmg:17,y:1.3,c:'#4a3a34',c2:'#ff5a2a'},
  O:{n:'Master Bus',hp:260,r:2.1,v:1.3,pts:5000,far:40,wind:.9,rest:1.5,dmg:14,y:2.6,c:'#3a3f52',c2:'#ff3a5a'}};
const AMB={z:'s',x:'k',v:'g',w:'c'};
// ---------- textures ----------
const px=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const seeded=s=>()=>{s=s*16807%2147483647;return s/2147483647};
const speck=(g,w,h,n,a,r)=>{for(let i=0;i<n;i++)px(g,int(r()*w),int(r()*h),1+int(r()*2),1+int(r()*2),`rgba(${r()<.5?'0,0,0':'255,235,220'},${a*r()})`)};
const TX={
  '#':()=>G3.tex('mix.brick',128,128,(g,w,h)=>{const r=seeded(7);px(g,0,0,w,h,'#2c2224');for(let y=0;y<8;y++)for(let x=-1;x<4;x++){const v=r();g.fillStyle=`rgb(${112+v*52|0},${54+v*24|0},${48+v*20|0})`;const X=x*32+(y%2)*16;g.fillRect(X+1,y*16+1,30,14);px(g,X+1,y*16+1,30,2,'rgba(255,200,170,.16)');px(g,X+1,y*16+12,30,3,'rgba(0,0,0,.28)')}speck(g,w,h,500,.25,r)},{crisp:true}),
  F:()=>G3.tex('mix.foam',128,128,(g,w,h)=>{px(g,0,0,w,h,'#3c3350');for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=x*16,Y=y*16,t=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(X+a,Y+b):g.moveTo(X+a,Y+b));g.fill()};if((int(x/4)+int(y/4))%2){for(let i=0;i<4;i++){px(g,X+i*4,Y,2,16,'#5b4d78');px(g,X+i*4+2,Y,2,16,'#2a2338')}}else{t([[0,0],[16,0],[8,8]],'#7a68a0');t([[0,0],[0,16],[8,8]],'#594a76');t([[16,0],[16,16],[8,8]],'#372e4c');t([[0,16],[16,16],[8,8]],'#231c32')}}for(const k of[0,64]){px(g,k,0,2,h,'#15101e');px(g,0,k,w,2,'#15101e')}},{crisp:true}),
  T:()=>G3.tex('mix.tape',128,128,(g,w,h)=>{const r=seeded(21);px(g,0,0,w,h,'#2a1c14');for(let y=0;y<4;y++){px(g,0,y*32,w,4,'#8a5c34');px(g,0,y*32+4,w,2,'#1a100a');let x=2;while(x<124){const W=5+int(r()*8),c=['#b8483a','#d8a040','#3f8a84','#d8d0b8','#5a4a8a','#7a8a4a'][int(r()*6)],H=20+int(r()*6);px(g,x,y*32+32-H,min(W,126-x),H,c);px(g,x,y*32+32-H,1,H,'rgba(255,255,255,.35)');px(g,x+1,y*32+36-H,min(W,126-x)-2,5,'#f0ead8');x+=W+1}}const reel=(x,y)=>{circ(g,x,y,14,'#c8ccd4');circ(g,x,y,14,'#50545c',2);for(let k=0;k<3;k++)circ(g,x+7*cos(k*2.1),y+7*sin(k*2.1),4,'#2a1c14');circ(g,x,y,2.5,'#333')};px(g,34,38,60,26,'#1a100a');reel(50,50);reel(80,50)},{crisp:true}),
  A:()=>G3.tex('mix.amp',128,128,(g,w,h)=>{const r=seeded(5);px(g,0,0,w,h,'#17161a');for(const Y of[0,64]){px(g,3,Y+3,122,58,'#2c2a30');px(g,6,Y+6,116,10,'#c8a050');for(let k=0;k<8;k++){circ(g,16+k*12,Y+11,3,'#1c1814')}px(g,112,Y+8,6,6,'#ff4a30');px(g,6,Y+19,116,39,'#3b342c');for(let y=0;y<13;y++)for(let x=0;x<39;x++)if((x+y)%2)px(g,6+x*3,Y+19+y*3,2,2,'#5a5042');for(const X of[36,92]){circ(g,X,Y+38,17,'rgba(0,0,0,.45)');circ(g,X,Y+38,7,'rgba(0,0,0,.4)')}}speck(g,w,h,200,.2,r)},{crisp:true}),
  M:()=>G3.tex('mix.meter',128,128,(g,w,h)=>{const r=seeded(9);px(g,0,0,w,h,'#262a34');for(const X of[0,64]){px(g,X+2,2,60,124,'#343a48');px(g,X+2,2,60,2,'#5a6276');for(let k=0;k<4;k++)px(g,[X+5,X+57][k%2],[5,121][k>>1],2,2,'#98a0b4');px(g,X+8,12,48,30,'#e8dcae');g.strokeStyle='#5a4a2a';g.lineWidth=2;g.beginPath();g.arc(X+32,46,24,-2.4,-.75);g.stroke();px(g,X+44,20,8,3,'#d03a2a');for(let y=0;y<3;y++)for(let x=0;x<4;x++){circ(g,X+13+x*13,56+y*13,4.5,'#12141a');px(g,X+12+x*13,52+y*13,2,4,'#e8ecf4')}px(g,X+8,92,48,28,'#0c0e14')}speck(g,w,h,160,.18,r)},{crisp:true}),
  floor:()=>G3.tex('mix.floor',128,128,(g,w,h)=>{const r=seeded(3);for(let y=0;y<8;y++){let x=-int(r()*40);while(x<128){const v=r(),L=44+int(r()*30);px(g,x,y*16,L,16,`rgb(${84+v*28|0},${58+v*20|0},${44+v*14|0})`);px(g,x,y*16,1,16,'#1c120e');px(g,x+4,y*16+5+v*5,L-8,1,'rgba(0,0,0,.22)');x+=L}px(g,0,y*16,128,1,'#1c120e')}speck(g,w,h,300,.2,r)},{crisp:true}),
  carpet:()=>G3.tex('mix.carpet',128,128,(g,w,h)=>{const r=seeded(4);px(g,0,0,w,h,'#4a2234');for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x*32+16,Y=y*32+16;g.fillStyle=(x+y)%2?'#7a2c3c':'#3a2a52';g.beginPath();g.moveTo(X,Y-13);g.lineTo(X+13,Y);g.lineTo(X,Y+13);g.lineTo(X-13,Y);g.fill();px(g,X-2,Y-2,4,4,'#c89a50')}speck(g,w,h,900,.25,r)},{crisp:true}),
  ceil:()=>G3.tex('mix.ceil',64,64,(g,w,h)=>{const r=seeded(8);px(g,0,0,w,h,'#4a464e');px(g,0,0,w,2,'#1c1a20');px(g,0,0,2,h,'#1c1a20');for(let k=0;k<50;k++)px(g,4+int(r()*58),4+int(r()*58),2,2,'#35323a')},{crisp:true}),
  lava:()=>G3.tex('mix.lava',64,64,(g,w,h)=>{const r=seeded(6);px(g,0,0,w,h,'#ff5a14');for(let k=0;k<26;k++){const x=r()*64,y=r()*64,q=3+r()*7;for(const a of[-64,0,64])for(const b of[-64,0,64])circ(g,x+a,y+b,q,r()<.6?'#8a1608':'#c02a0a')}for(let k=0;k<16;k++)px(g,int(r()*64),int(r()*64),3,2,'#ffe070')},{crisp:true}),
  door:c=>()=>G3.tex('mix.door'+c,64,64,(g,w,h)=>{px(g,0,0,w,h,'#5a6070');px(g,3,3,58,58,'#787f92');px(g,6,6,52,22,'#3a3f4c');px(g,14,10,36,14,c?KEYC[c]:'#ffb84a');px(g,18,13,28,8,'rgba(255,255,255,.4)');for(let y=0;y<4;y++)px(g,6,34+y*7,52,3,'#4a5060');if(c){px(g,3,30,58,3,KEYC[c]);px(g,3,58,58,3,KEYC[c])}px(g,31,0,2,64,'#2a2e38')},{crisp:true})};
// a wall face with darker feet, so rooms feel lit from above
const face=(b,p,uv,lo,hi)=>{const n=V.norm(V.cross(V.sub(p[1],p[0]),V.sub(p[3],p[0]))),[u,v,U,W]=uv,t=[[u,W],[U,W],[U,v],[u,v]];for(const i of[0,1,2,0,2,3])b.vert(p[i],n,t[i][0],t[i][1],i<2?lo:hi)};
const g3=v=>[v,v,v];
// ---------- level geometry, built once ----------
const levelOf=n=>G3.once('mix.lv'+n,()=>{const L=LV[n],m=L.map,H=m.length,W=max(...m.map(r=>r.length)),at=(x,y)=>m[y]?.[x]??'#',wall=(x,y)=>WALLS.includes(at(x,y)),B={},geo=k=>B[k]??=new Geo();
  const hi=(x,y)=>{for(const[a,b,c,d,h]of L.tall||[])if(x>=a&&x<=c&&y>=b&&y<=d)return h;return 3.3},lamps=[],leds=[],pillars=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(wall(x,y))continue;const X=x*C,Z=y*C,h=C/2,T=hi(x,y),hot=c==='~',Y0=hot?-.3:0;
    const fl=geo(hot?'lava':n===0||n===3?(T>4?'floor':'carpet'):n===1?'floor':n===4?'carpet':'floor');fl.g=hot?.75:0;const sh=hot?1:.9;face(fl,[[X-h,Y0,Z+h],[X+h,Y0,Z+h],[X+h,Y0,Z-h],[X-h,Y0,Z-h]],[0,0,1,1],g3(sh),g3(sh));
    face(geo('ceil'),[[X-h,T,Z-h],[X+h,T,Z-h],[X+h,T,Z+h],[X-h,T,Z+h]],[0,0,2,2],g3(.6),g3(.6));
    for(const[dx,dz,a,b]of[[0,-1,[-h,-h],[h,-h]],[0,1,[h,h],[-h,h]],[1,0,[h,-h],[h,h]],[-1,0,[-h,h],[-h,-h]]]){const q=at(x+dx,y+dz),A=[X+a[0],Z+a[1]],E=[X+b[0],Z+b[1]],put=(k,y0,y1,l,u)=>face(geo(k),[[A[0],y0,A[1]],[E[0],y0,E[1]],[E[0],y1,E[1]],[A[0],y1,A[1]]],[0,1-(y1-min(0,y0))/3.3,1,1-(y0-min(0,y0))/3.3],l,u);
      if(WALLS.includes(q)){if(q==='%')continue;for(let k=0;k<T-.05;k+=3.3)put(k?(q==='#'?'#':L.tex):q,k?k:Y0,min(T,k+3.3),g3(k?.8:.5),g3(k?.62:1));if(q==='M')leds.push([X+dx*(h-.03),Z+dz*(h-.03),dx,dz,x*7+y*3+dx])}
      else{const t=hi(x+dx,y+dz);if(t<T-.01)put(L.tex,t,T,g3(.8),g3(.6));if(hot&&q!=='~')put('#',-.3,0,[1,.4,.2],[.5,.2,.15])}}
    if(c==='i'){const b=geo('plain');b.at().col('#2a2a30').box(X,T-.25,Z,.06,.5,.06).cyl(X,T-.72,Z,.42,.14,.24,10);b.col(L.lamp,1.1).ball(X,T-.74,Z,.16,8);lamps.push({p:[X,T-.95,Z],c:L.lamp,r:T>4?11:8.5,k:T>4?1.9:1.4,q:(x*7+y)%5})}
    if(c==='p'){const b=geo('plain');b.at().col('#6a6472').cyl(X,0,Z,.62,.62,.3,10);b.col('#4c4856').cyl(X,.3,Z,.48,.48,T-.6,10,false);b.col('#6a6472').cyl(X,T-.3,Z,.62,.62,.3,10);b.col(L.lamp,.8).cyl(X,1.9,Z,.5,.5,.07,10,false);pillars.push([X,Z])}
    if(c==='X'){const b=geo('plain');b.at().col('#22301f').cyl(X,0,Z,1.25,1.1,.12,16);b.col('#50ff90',1).cyl(X,.12,Z,.95,.95,.02,16);b.col('#2a3a2a').box(X-1.2,1.3,Z,.18,2.6,.18).box(X+1.2,1.3,Z,.18,2.6,.18).box(X,2.65,Z,2.6,.2,.2);lamps.push({p:[X,1.4,Z],c:'#50ff90',r:7,k:1})}
    if(hot&&(x+y*2)%3===0)lamps.push({p:[X,.7,Z],c:'#ff4a14',r:6.5,k:1,q:9})}
  const tex={lava:TX.lava,ceil:TX.ceil,floor:TX.floor,carpet:TX.carpet,plain:null,'#':TX['#'],F:TX.F,T:TX.T,A:TX.A,M:TX.M};
  return{L,W,H,at,hi,lamps,leds,pillars,mesh:Object.entries(B).map(([k,b])=>b.mesh({tex:tex[k]?.()}))}});
// ---------- models: front is -z, feet at 0 ----------
const mk=(k,f)=>()=>G3.once('mix.'+k,()=>{const b=new Geo();f(b);return b.mesh()});
const FWD=-PI/2;
const MD={
  cube:mk('cube',b=>b.box(0,0,0,1,1,1)),
  skull:mk('skull',b=>{b.at([0,0,0],0,0,0,[1,1.05,1.1]).col('#efe6cc').ball(0,.06,0,.42,12).at();b.col('#d8ccae').box(0,-.2,-.28,.5,.22,.3);b.col('#120a10').ball(-.17,.05,-.36,.13,8).ball(.17,.05,-.36,.13,8).box(0,-.13,-.44,.08,.1,.06);b.col('#ff3050',1.6).ball(-.17,.05,-.44,.06,6).ball(.17,.05,-.44,.06,6);
    b.col('#1c1c24').tube(Array.from({length:9},(_,i)=>{const a=PI*i/8;return[.5*cos(a),.08+.52*sin(a),.04]}),.05,6);for(const s of[-1,1]){b.at([s*.44,.02,.04],0,0,s*PI/2).col('#c8283c').cyl(0,0,0,.2,.17,.14,10);b.col('#ffb0b8',.7).cyl(0,.14,0,.07,.07,.02,8);b.at()}for(let k=0;k<5;k++)b.col('#fffbe8').box(-.16+k*.08,-.33,-.42,.06,.09,.05)}),
  jaw:mk('jaw',b=>{b.col('#d8ccae').box(0,-.05,-.18,.44,.1,.38);for(let k=0;k<5;k++)b.col('#fffbe8').box(-.16+k*.08,.03,-.34,.06,.09,.05)}),
  plug:mk('plug',b=>{b.at([0,0,0],0,FWD).col('#1c1a20').cyl(0,-.35,0,.16,.2,.42,10).col('#e0862a').cyl(0,.05,0,.21,.21,.08,10).col('#ffd76a').lathe([[.13,.13],[.13,.42],[.09,.45],[.13,.5],[.13,.58],[.03,.72]],10).at();b.col('#ff2a2a',1.6).ball(-.13,.13,-.02,.05,6).ball(.13,.13,-.02,.05,6)}),
  seg:mk('seg',b=>{b.col('#26222c').ball(0,0,0,.17,8);b.at([0,0,0],0,FWD).col('#ff8a2a',.25).cyl(0,-.03,0,.178,.178,.06,8,false)}),
  robe:mk('robe',b=>{b.col('#3c2350').lathe([[.52,.12],[.44,.6],[.3,1.2],[.36,1.5],[.2,1.62]],9,0,0,0,false);b.col('#2a1838');for(let k=0;k<7;k++){const a=k/7*TAU;b.at([.46*sin(a),.08,.46*cos(a)],-a,0,0).box(0,0,0,.16,.3,.04)}b.at().col('#4c2c66').lathe([[.3,1.45],[.4,1.72],[.34,2.02],[0,2.22]],9);b.col('#08050c').box(0,1.76,-.3,.5,.4,.2);b.col('#c8a050').box(0,1.2,-.33,.18,.18,.04)}),
  arm:mk('arm',b=>{b.col('#4c2c66').box(0,-.02,-.22,.16,.16,.5);b.col('#d8ccae').box(0,-.02,-.55,.1,.12,.2);for(const x of[-.05,0,.05])b.box(x,-.02,-.7,.025,.03,.16)}),
  reel:mk('reel',b=>{b.at([0,0,0],0,FWD).col('#39e8c0',.9).cyl(0,0,0,.19,.19,.05,14).col('#0c1a18').cyl(.09,.051,0,.05,.05,.01,6).cyl(-.045,.051,.08,.05,.05,.01,6).cyl(-.045,.051,-.08,.05,.05,.01,6)}),
  disc:mk('disc',b=>{b.col('#39e8c0',1).cyl(0,-.03,0,.3,.3,.06,14).col('#0c1a18').cyl(.14,.031,0,.07,.07,.01,6).cyl(-.07,.031,.12,.07,.07,.01,6).cyl(-.07,.031,-.12,.07,.07,.01,6)}),
  cab:mk('cab',b=>{b.col('#2e2a30').box(0,1.45,0,1.6,1.8,1.05);b.col('#c8a050').box(0,2.32,-.5,1.5,.05,.08).box(0,.6,-.5,1.5,.05,.08);b.col('#5a5042').box(0,1.45,-.52,1.42,1.62,.06);b.col('#d8dce4');for(const x of[-.78,.78])for(const y of[.6,2.3])b.box(x,y,-.48,.14,.14,.14);b.col('#121016').cyl(-.36,1.9,0,.01,.01,.01,4);
    for(const s of[-1,1]){b.col('#1c1a20').tube([[s*.6,2.3,0],[s*.85,2.62,-.1],[s*.75,2.95,-.35]],t=>.13*(1-t*.7),6);b.col('#ffd76a',.3).ball(s*.75,2.97,-.37,.07,6)}}),
  cone:mk('cone',b=>{b.at([0,0,0],0,FWD).col('#8a8e98').lathe([[1,0],[1,.1],[.88,.1]],16).col('#26222a').lathe([[.88,.1],[.3,-.18]],16).col('#ff4a20',1.1).lathe([[.3,-.18],[.22,-.02],[0,.04]],12)}),
  leg:mk('leg',b=>{b.col('#3a343e').box(0,-.3,0,.36,.6,.4);b.col('#1c1a20').box(0,-.55,-.1,.46,.16,.62)}),
  fist:mk('fist',b=>{b.col('#3a343e').box(0,-.35,0,.26,.7,.3);b.col('#8a8e98').box(0,-.82,-.05,.46,.36,.5);b.col('#ff8a2a',.6).box(0,-.82,-.31,.3,.1,.04)}),
  boss:mk('boss',b=>{b.col('#23202c').box(0,1.1,.3,3.4,2.2,1.8);b.col('#3b342c').box(-.85,1.1,-.62,1.4,1.7,.08).box(.85,1.1,-.62,1.4,1.7,.08);b.at([0,3.3,-.1],0,-.18).col('#3a4056').box(0,0,0,4.4,2.3,1);b.col('#6a4a2a').box(-2.3,0,0,.22,2.5,1.2).box(2.3,0,0,.22,2.5,1.2);b.col('#262a38').box(0,-.55,-.5,3.7,.95,.08);for(let i=0;i<14;i++)b.col(['#ff5a4a','#ffd23a','#4affa0','#4aa8ff'][i%4],.5).box(-1.9+i*.292,1.0,-.52,.14,.1,.08);b.at();
    for(const s of[-1,1])b.col('#1c1a20').tube([[s*1.6,4.3,0],[s*2.3,5,-.2],[s*2,5.7,-.6]],t=>.28*(1-t*.75),7).col('#ffd76a',.6).ball(s*2,5.72,-.62,.12,6)}),
  eye:mk('eye',b=>{b.col('#14161e').box(0,0,.03,1.3,.86,.06);b.col('#ffe8a0',.8).box(0,0,-.02,1.14,.7,.06);b.col('#ff3020',.8).box(.4,.2,-.06,.24,.09,.02)}),
  needle:mk('needle',b=>b.col('#201008').box(0,.27,0,.07,.55,.03)),
  tooth:mk('tooth',b=>{b.col('#e8ecf4',.12).box(0,0,0,.3,.36,.24);b.col('#ff3a5a',.8).box(0,0,-.13,.3,.05,.02)}),
  bigarm:mk('bigarm',b=>{b.col('#1c1a20').tube([[0,0,0],[.5,-.8,-.5],[.3,-1.6,-1.1]],.22,7);b.col('#5a6072').box(.3,-1.8,-1.3,.9,.7,.9);b.col('#ff5a2a',.7).box(.3,-1.8,-1.77,.6,.14,.04)}),
  crate:mk('crate',b=>{b.col('#8a3020').cyl(0,0,0,.42,.42,1.1,10);b.col('#ffd23a',.5).cyl(0,.3,0,.43,.43,.12,10,false).cyl(0,.75,0,.43,.43,.12,10,false);b.col('#ff9a4a',1.2).cyl(0,1.1,0,.16,.1,.28,8)}),
  tea:mk('tea',b=>{b.col('#f4f0e4',.15).cyl(0,0,0,.2,.26,.42,12);b.col('#7a4420').cyl(0,.425,0,.23,.23,.01,12);b.col('#e8443a',.2).cyl(0,.14,0,.235,.25,.1,12,false);b.col('#f4f0e4').tube([[.24,.34,0],[.42,.32,0],[.42,.14,0],[.21,.1,0]],.04,6)}),
  med:mk('med',b=>{b.col('#f0f2f6',.2).box(0,.22,0,.62,.44,.44);b.col('#38e070',.8).box(0,.22,-.23,.12,.32,.02).box(0,.22,-.23,.34,.11,.02).box(0,.445,0,.12,.02,.32).box(0,.445,0,.34,.02,.11)}),
  ammo:mk('ammo',b=>{b.col('#5a6a3a',.1).box(0,.18,0,.62,.36,.42);b.col('#ffd23a',.5).box(0,.2,-.22,.64,.08,.02).box(0,.2,.22,.64,.08,.02);for(let k=0;k<4;k++)b.col('#ffc85a',.3).cyl(-.2+k*.13,.34,0,.05,.02,.18,6)}),
  gold:mk('gold',b=>{b.at([0,.4,0],0,FWD).col('#ffd23a',.45).cyl(0,-.02,0,.36,.36,.04,18).col('#c8284a',.3).cyl(0,-.025,0,.13,.13,.05,12)}),
  key:mk('key',b=>{b.col('#ffffff',.6).tube(Array.from({length:10},(_,i)=>[.15*cos(i*TAU/10),.6+.15*sin(i*TAU/10),0]),.05,6,true).box(0,.22,0,.09,.5,.09).box(.1,.05,0,.18,.08,.08).box(.1,.18,0,.14,.07,.08)}),
  // weapons in the hand: grip at 0, pointing to -z
  gun0:mk('gun0',b=>{b.col('#6a4a2c').box(0,-.2,.1,.13,.34,.16);b.col('#40444e').box(0,0,-.05,.2,.17,.42);b.col('#c8d4e4').box(-.075,.02,-.5,.045,.07,.6).box(.075,.02,-.5,.045,.07,.6);b.col('#5ff0ff',.5).box(0,.02,-.24,.1,.06,.06).ball(0,.1,.1,.035,8)}),
  gun1:mk('gun1',b=>{b.col('#7a4a24').box(0,-.2,.16,.14,.34,.18);b.at([0,0,.05],0,FWD).col('#d8b040').cyl(0,0,0,.2,.2,.05,12).col('#c02a34').cyl(0,.05,0,.19,.19,.42,12).col('#e8ecf4').cyl(0,.47,0,.2,.2,.06,12).col('#100c10').cyl(0,.531,0,.15,.15,.005,12);b.at();for(let k=0;k<6;k++){const a=k*TAU/6;b.col('#d0d6e0').box(.2*cos(a),.2*sin(a),-.2,.03,.03,.44)}}),
  gun2:mk('gun2',b=>{b.col('#d83a94').box(-.16,-.05,.1,.2,.16,.42).box(.16,-.03,.06,.2,.16,.34).box(0,-.04,.08,.24,.18,.4);b.col('#f4f0e4').box(0,.055,.02,.16,.02,.26);b.col('#5a3420').box(0,.03,-.45,.12,.08,.9);for(let k=0;k<6;k++)b.col('#d8d0b8').box(0,.075,-.14-k*.13,.12,.01,.02);b.col('#1c1a20').box(0,.03,-.96,.18,.07,.2);b.col('#ffd76a',.4);for(const x of[-.045,-.015,.015,.045])b.box(x,.082,-.4,.008,.008,1)}),
  gun3:mk('gun3',b=>{b.at([0,.02,.2],0,FWD).col('#e0862a').cyl(0,0,0,.3,.32,.55,14).col('#e8ecf4').cyl(0,.55,0,.34,.34,.08,14).col('#1a1216').cyl(0,.631,0,.27,.27,.004,14).col('#ff8a3a',1).cyl(0,.636,0,.1,.1,.004,10);b.at().col('#40444e').box(0,-.3,.12,.14,.2,.2)}),
  gun4:mk('gun4',b=>{b.col('#2a2438').box(0,-.12,.05,.22,.24,.5);b.col('#8a90a4').box(-.2,.04,-.3,.05,.1,.6).box(.2,.04,-.3,.05,.1,.6);b.at([0,.06,-.35],0,FWD).col('#100c18').cyl(0,-.03,0,.26,.26,.03,18).col('#a070ff',.9).cyl(0,.001,0,.1,.1,.02,12)})};
let live=null;addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')live?.on({type:'release',n:PLAY})});   // the space bar sends no release of its own
const ang=(a,b)=>atan2(b[0]-a[0],-(b[2]-a[2]));
class Mixdoom extends Cab{
  init(){this.spd=4;this.own=[true,false,false,false,false];this.am=[30,0,0,0,0];this.gun=0;this.hp=100;this.teas=1;this.hint=0;this.moved=0;this.turned=0;this.cool=0;this.hold=-1;this.trig=false;this.load(1);if(!this.playing){this.eye=0}}
  // ---------- level ----------
  load(n){this.level=n;const L=this.L=levelOf((n-1)%5);this.loop=int((n-1)/5);this.foes=[];this.items=[];this.crates=[];this.bolts=[];this.p3=[];this.gibs=[];this.stains=[];this.beams=[];this.amb=[];this.doors=new Map();this.keys={};this.inter=0;this.boss=null;this.wave=null;this.kick=0;this.muz=0;this.red=0;this.gold=0;this.vy=0;this.dash=0;this.dashT=0;this.flip=0;this.safe=1.5;this.bob=0;this.ft=0;this.nogo=0;this.kn=0;this.bigT=2.8;this.big=L.L.name;this.sub=this.loop?`Take ${this.loop+1}`:`Level ${n}`;this.note=null;this.seen=new Uint8Array(L.W*L.H);this.secret=new Set();this.total=0;this.killed=0;
    for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++){const c=L.at(x,y),p=[x*C,0,y*C];
      if(c==='@'){this.p=[...p];this.p0=p}else if(c==='X')this.exit=[x,y];else if(FOE[c])this.spawn(c,p);else if(AMB[c])this.amb.push([AMB[c],p]);
      else if('DRBY'.includes(c))this.doors.set(y*L.W+x,{x,y,o:0,key:c==='D'?null:c.toLowerCase(),ax:WALLS.includes(L.at(x-1,y)),t:0});
      else if(c==='e')this.crates.push({p,hp:2});else if('4567a+*$!rby'.includes(c))this.items.push({c,p,q:this.rnd()*6})}
    if(this.boss)this.exit=null;
    this.yaw=this.yawT=0;let best=0;for(let k=0;k<8;k++){const a=k*PI/4;let d=0;while(d<12&&!this.solid(this.p[0]+sin(a)*d,this.p[2]-cos(a)*d))d+=.5;if(k%2===0&&d>best+.6||d>best+2){best=d;this.yaw=this.yawT=a}}
    this.flow=this.bfs([this.cell(this.p)]);this.route()}
  spawn(k,p,awake=false){const f=FOE[k],hp=f.hp*(1+.4*this.loop),e={k,f,p:[...p],hp,max:hp,yaw:this.R(0,TAU),st:awake?'go':'idle',t:this.R(0,1),a:this.R(0,9),hurt:0,cd:this.R(.3,1.2),side:this.rnd()<.5?-1:1,trail:[]};this.foes.push(e);this.total++;if(k==='O')this.boss=e;return e}
  cell(p){return[Math.round(p[0]/C),Math.round(p[2]/C)]}
  door(x,y){return this.doors.get(y*this.L.W+x)}
  blocked(x,y,keyed=true){const c=this.L.at(x,y);if(c==='%')return!this.secret.has(y*this.L.W+x);if(WALLS.includes(c))return true;const d=this.door(x,y);return!!(d&&d.key&&keyed&&d.o<.5&&!this.keys[d.key])}
  solid(wx,wz){const x=Math.round(wx/C),y=Math.round(wz/C);if(this.blocked(x,y,false))return true;const d=this.door(x,y);if(d&&d.o<.65){const q=d.ax?wz-y*C:wx-x*C;return abs(q)<.3}return false}
  bfs(from,lava=9){const{W,H}=this.L,D=new Int16Array(W*H).fill(999);let q=from.map(([x,y])=>{D[y*W+x]=0;return[x,y]});
    for(let h=0;h<q.length;h++){const[x,y]=q[h],d=D[y*W+x];for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;const i=Y*W+X;if(D[i]!==999||this.blocked(X,Y)||this.L.at(X,Y)==='~')continue;D[i]=d+1;q.push([X,Y])}}return D}
  // where to go next: nearest key while the exit is shut off, then the exit
  route(goal){const W=this.L.W,at=c=>this.flow[c[1]*W+c[0]];let g=goal,lab='',col='#50ff90';
    if(!g){if(this.boss)g=this.cell(this.boss.p),lab='Silence the Master Bus',col='#ff5a7a';else if(this.exit&&at(this.exit)<999)g=this.exit,lab='Reach the green exit';else{let bd=998;for(const i of this.items)if(KEYC[i.c]){const c=this.cell(i.p);if(at(c)<bd){bd=at(c);g=c;lab=`Find the ${KEYN[i.c]} key`;col=KEYC[i.c]}}}
      this.lab=lab;this.labc=col}
    if(!g)return this.way=null;const D=this.bfs([g]);let[x,y]=this.cell(this.p),last=[x*C,0,y*C];const steps=[];for(let k=0;k<5;k++){if(D[y*W+x]===0)break;let n=null,b=D[y*W+x];for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=D[(y+c)*W+x+a];if(v<b){b=v;n=[x+a,y+c]}}if(!n)break;[x,y]=n;steps.push([x*C,0,y*C])}
    let w=steps[0]||last;for(let k=1;k<steps.length;k++)if(this.wide(this.p,steps[k]))w=steps[k];else break;return this.way=w}
  see(a,b){const dx=b[0]-a[0],dz=b[2]-a[2],n=Math.ceil(hyp(dx,dz)/.35);for(let k=1;k<n;k++){const x=a[0]+dx*k/n,z=a[2]+dz*k/n;if(this.solid(x,z))return false;for(const[u,v]of this.L.pillars)if((u-x)**2+(v-z)**2<.2)return false}return true}
  wide(a,b){const dx=b[0]-a[0],dz=b[2]-a[2],l=hyp(dx,dz)||1,ox=-dz/l*.5,oz=dx/l*.5,open=(p,q)=>{const n=Math.ceil(l/.4);for(let k=1;k<n;k++){const x=p[0]+dx*k/n,z=p[2]+dz*k/n,X=Math.round(x/C),Y=Math.round(z/C);if(this.blocked(X,Y)||this.L.at(X,Y)==='~')return false;for(const[u,v]of this.L.pillars)if(hyp(u-x,v-z)<.7)return false}return true};return open([a[0]+ox,0,a[2]+oz],b)&&open([a[0]-ox,0,a[2]-oz],b)}
  go(p,dx,dz,r){const free=(x,z)=>!this.solid(x-r,z-r)&&!this.solid(x+r,z-r)&&!this.solid(x-r,z+r)&&!this.solid(x+r,z+r);let hit=false;const n=Math.ceil(max(abs(dx),abs(dz))/.3)||1;for(let k=0;k<n;k++){if(free(p[0]+dx/n,p[2]))p[0]+=dx/n;else if(abs(dx)>1e-4)hit=true;if(free(p[0],p[2]+dz/n))p[2]+=dz/n;else if(abs(dz)>1e-4)hit=true}
    for(const[u,v]of this.L.pillars){const d=hyp(p[0]-u,p[2]-v),m=r+.55;if(d<m&&d>.001){p[0]=u+(p[0]-u)/d*m;p[2]=v+(p[2]-v)/d*m}}return hit}
  // ---------- hands ----------
  on(e){if(e.type==='press'&&e.n===PLAY&&this.persist)live=this;if(e.type==='release'&&e.n===PLAY)this.trig=false;super.on(e)}
  onPlay(){this.trig=true;this.trigT=this.t}
  onSel(i){if(i===0){if(this.dashT<=0){this.dash=1;this.dashT=1;this.tone(50,.15,2,60)}}else if(i===1){if(this.flip<=0){this.yawT+=PI;this.flip=.35;this.tone(64,.08,3,40)}}else if(i===7)this.drink();else{const g=i-2;this.hold=g;if(!this.own[g]){this.tell(`You haven't found the ${GUN[g].n} yet`);return}if(g!==this.gun){this.gun=g;this.cool=min(this.cool,.12);this.kick=-.5;this.tone(60+g*3,.06,3,60)}this.want=true}}
  offSel(i){if(this.hold===i-2)this.hold=-1}
  onKnob(k,d){const now=this.t;this.kn=min(8,this.kn*Math.exp(-(now-(this.kt||0))*7)+1);this.kt=now;this.yawT+=d*.07*(1+.12*this.kn);this.yawT=clamp(this.yawT,this.yaw-1.5,this.yaw+1.5);this.turned+=abs(d)}
  drink(){if(this.teas<=0||this.hp>=100)return this.tell(this.teas?'Health is already full':'No tea left');this.teas--;this.hp=min(100,this.hp+40);this.good(-4);this.tell('Tea! Health +40');this.gold=.3}
  tell(s,c='#fff'){this.note={s,c,t:2.2}}
  // ---------- shooting ----------
  target(wide=1){let b=null,bs=9;for(const e of this.foes){const d=V.dist(e.p,this.p);if(d>32)continue;const a=abs(wrapA(ang(this.p,e.p)-this.yaw)),lim=atan2(e.f.r,d)+.13*wide;if(a<lim&&a+d*.004<bs&&this.see(this.p,e.p)){bs=a+d*.004;b=e}}for(const e of this.crates){const d=V.dist(e.p,this.p),a=abs(wrapA(ang(this.p,e.p)-this.yaw));if(d<24&&a<atan2(.45,d)+.05&&a+d*.004+.1<bs&&this.see(this.p,e.p)){bs=a+.1;b=e}}return b}
  fire(){const g=GUN[this.gun];if(this.cool>0||this.inter>0)return;if(this.am[this.gun]<1){this.cool=.3;this.tone(90,.04,3,50);if(this.gun){this.tell(`${g.n} is empty`);this.gun=this.own[1]&&this.am[1]>=1?1:this.own[2]&&this.am[2]>=1?2:0;this.hold=-1}return}
    this.am[this.gun]--;this.cool=g.rate;this.kick=1;this.muz=.07;this.shotT=this.t;this.fired=(this.fired||0)+1;const f=[sin(this.yaw),0,-cos(this.yaw)],from=[this.p[0]+f[0]*.7+cos(this.yaw)*.18,1.16,this.p[2]+f[2]*.7+sin(this.yaw)*.18];this.flash(this.gun+2,g.rgb,.12);
    if(this.gun===0){this.tone(81,.09,3,70);this.tone(69,.06,2,60)}else if(this.gun===1){this.tone(45,.2,2,127);this.tone(38,.16,0,120);this.shake=.12}else if(this.gun===2){this.tone(this.pick([64,67,69,71,76]),.08,3,75);this.tone(50,.04,2,50)}else if(this.gun===3){this.tone(29,.4,0,127);this.shake=.18}else{this.tone(24,1.2,0,127);this.tone(31,1.4,3,100);this.shake=.5}
    if(this.gun<3){const n=this.gun===1?7:1;for(let k=0;k<n;k++){const t=this.gun===1?this.target(1.5):this.target(1);let a=t?ang(this.p,t.p):this.yaw,d=t?V.dist(t.p,this.p):0,ok=!!t;if(this.gun===1&&t){a+=(k-3)*.035+this.R(-.02,.02);ok=abs(wrapA(a-ang(this.p,t.p)))<atan2(t.f?t.f.r:.45,d)+.03}else if(!t)a+=n>1?(k-3)*.05:this.R(-.012,.012);
          let l=ok?d:0;if(!ok)while(l<34&&!this.solid(this.p[0]+sin(a)*l,this.p[2]-cos(a)*l))l+=.3;const y=t&&ok?(t.f?t.f.y:.7):1.3+this.R(-.1,.1),to=[this.p[0]+sin(a)*l,y,this.p[2]-cos(a)*l];this.beams.push({a:from,b:to,c:g.c,l:.07,w:this.gun===1?.025:.04});if(ok)this.harm(t,this.gun===2?.85:1,to,a);else this.puff(to,g.c,3)}
      const t=this.target(1);if(t)this.yawT+=clamp(wrapA(ang(this.p,t.p)-this.yaw),-.05,.05)*.8}
    else if(this.gun===3){const t=this.target(1.2),a=t?ang(this.p,t.p):this.yaw;this.bolts.push({p:from,v:[sin(a)*19,t?((t.f?t.f.y:.7)-1.16)/max(1,V.dist(t.p,this.p))*19:0,-cos(a)*19],me:true,k:'boom',l:3,r:.25,c:'#ff8a3a'})}
    else{this.drop=1;for(const e of[...this.foes])if(this.see(this.p,e.p)&&V.dist(e.p,this.p)<26)this.harm(e,e.k==='O'?26:45,[e.p[0],e.f.y,e.p[2]],0)}
    for(const e of this.foes)if(e.st==='idle'&&this.flow[this.cell(e.p)[1]*this.L.W+this.cell(e.p)[0]]<6)this.wake(e)}
  harm(e,d,at,a){if(e.hp<=0)return;e.hp-=d;if(!e.f){this.puff(at,'#ffb040',4);if(e.hp<=0)this.bang(e.p,3.6,9,e);return}
    e.hurt=.14;this.puff(at,e.f.c2,4);if(e.st==='idle')this.wake(e);if(e.k!=='O'&&e.k!=='c'&&e.st==='wind'&&this.rnd()<.5){e.st='go';e.cd=.5}if(e.k!=='O')this.go(e.p,sin(a)*.12*min(3,d),-cos(a)*.12*min(3,d),min(.6,e.f.r));if(e.hp<=0)this.kill(e);else if(this.t-(this.ht||0)>.05){this.ht=this.t;this.tone(e.k==='c'||e.k==='O'?44:57,.05,2,70)}}
  kill(e){this.foes=this.foes.filter(x=>x!==e);this.killed++;const pts=int(e.f.pts*(1+.25*this.loop));this.score+=pts;const q=G3.cam&&this.scr(e.p,e.f.y+.6);if(q)this.say('+'+pts,q[0],q[1],e.f.c2);this.stains.push({p:e.p,c:e.f.c2,r:e.f.r});
    const n=e.k==='O'?60:e.k==='c'?16:9;for(let k=0;k<n;k++){const a=this.R(0,TAU),s=this.R(1.5,6);this.gibs.push({p:[e.p[0]+this.R(-.3,.3)*e.f.r,e.f.y+this.R(-.4,.4),e.p[2]+this.R(-.3,.3)*e.f.r],v:[cos(a)*s,this.R(2,7),sin(a)*s],s:this.R(.08,.26)*(e.k==='O'?2:1),c:k%3?e.f.c:e.f.c2,l:this.R(1.2,2.4),a:this.R(0,6),g:k%3?0:.7})}if(this.gibs.length>70)this.gibs.splice(0,this.gibs.length-70);
    this.puff([e.p[0],e.f.y,e.p[2]],e.f.c2,16,5);this.tone(e.k==='s'?86:52,.3,3,80);this.tone(e.k==='s'?74:40,.35,3,80,.08);this.tone(36,.2,0,110);
    if(e===this.boss){this.boss=null;this.shake=1;this.flashAll([127,127,127],1);for(const x of[...this.foes])this.kill(x);this.score+=this.hp*20;this.inter=6;this.big='The studio is quiet';this.sub=this.loop?'Again! But it wants another take':'You silenced the Master Bus! It wants another take...';this.bigT=6;[60,64,67,72,76,79].forEach((n,k)=>this.tone(n,.5,1,110,k*.14))}
    else if(this.rnd()<.3)this.items.push({c:this.hp<45?'+':'a',p:[...e.p],q:0,small:true})}
  bang(p,r,d,src){this.crates=this.crates.filter(x=>x!==src);this.puff([p[0],1,p[2]],'#ffb040',26,7);this.puff([p[0],1,p[2]],'#ff5020',14,4);this.beams.push({ring:true,p:[p[0],.5,p[2]],l:.35,r,c:'#ffb040'});this.lamp={p:[p[0],1.4,p[2]],c:'#ffa040',r:11,l:.35};this.shake=max(this.shake,.3);this.tone(28,.5,0,127);this.tone(40,.5,2,120);
    for(const e of[...this.foes,...this.crates]){const q=V.dist(e.p,p)-(e.f?e.f.r:.4);if(q<r)this.harm(e,d*(1-.5*max(0,q)/r),[e.p[0],e.f?.y||.7,e.p[2]],ang(p,e.p))}const m=V.dist(p,this.p);if(m<r*.7)this.hurt(8,p)}
  wake(e){if(e.st!=='idle')return;e.st='go';e.cd=this.R(.4,1.2);this.tone({s:79,k:62,g:55,c:33,O:26}[e.k],.35,3,75);if(e.k==='O'){this.tone(25,1.5,3,120);this.tone(32,1.5,3,110,.1);this.shake=.7;this.tell('THE MASTER BUS. Hide behind pillars!','#ff5a7a')}}
  puff(p,c,n,v=2.4){for(let k=0;k<n;k++)this.p3.push({p:[...p],v:[this.R(-v,v),this.R(-v*.4,v),this.R(-v,v)],c,l:this.R(.2,.6),s:this.R(.05,.13)});if(this.p3.length>180)this.p3.splice(0,this.p3.length-180)}
  hurt(d,from){if(this.safe>0||this.inter>0||!this.playing)return;d*=[.7,.8,.9,1,.95][(this.level-1)%5]*(1+.2*this.loop);this.hp-=d;this.red=min(1,this.red+.35+d*.015);this.shake=max(this.shake,.12+d*.008);this.tone(37,.18,3,105);this.tone(48,.1,2,90);this.flash(7,[127,0,0],.3);this.hurtA=from?wrapA(ang(this.p,from)-this.yaw):null;this.hurtT=.8;
    if(this.hp<=0){this.hp=0;if(this.lose('The studio got you'))return;this.hp=100;this.p=[...this.p0];this.safe=2.5;this.bolts=[];this.dash=0;this.hold=-1;this.trig=false;this.am=this.am.map((a,i)=>i&&this.own[i]?max(a,int(GUN[i].max*.3)):a);this.teas=max(1,this.teas);for(const e of this.foes)if(e.k!=='O'&&V.dist(e.p,this.p)<9)e.st='idle';this.tell(`${this.lives} ${this.lives===1?'life':'lives'} left. Back to the door`,'#ff9a8a')}}
  // ---------- rules ----------
  tick(dt){const L=this.L;this.M[0]=this.M[1]=.5;for(let i=0;i<5;i++)this.M[i+2]=this.own[i]?this.am[i]/GUN[i].max:0;this.M[7]=this.hp/100;
    for(const k of['cool','muz','safe','bigT','hurtT','dashT','flip'])this[k]=max(0,(this[k]||0)-dt);this.kick+=(0-this.kick)*min(1,dt*9);this.red=max(0,this.red-dt*1.6);this.gold=max(0,this.gold-dt);this.drop=max(0,(this.drop||0)-dt*1.3);if(this.note&&(this.note.t-=dt)<=0)this.note=null;if(this.lamp&&(this.lamp.l-=dt)<=0)this.lamp=null;
    // looking and walking
    const w=wrapA(0)+this.yawT-this.yaw,cap=(this.flip>0?13:6.5)*dt;this.yaw+=clamp(w*min(1,dt*15),-cap,cap);
    const ax=v=>{v=(v-.5)*2;const a=abs(v);return a<.1?0:sgn(v)*((a-.1)/.9)**1.25},fw=ax(this.F[0]),sd=ax(this.F[1]);this.dash=max(0,this.dash-dt*3.2);const k=min(1,dt*11);this.vf=(this.vf||0)+(fw*6.8+this.dash*11*(fw<-.1?-1:1)-(this.vf||0))*k;this.vs=(this.vs||0)+(sd*5.2-(this.vs||0))*k;
    if(this.inter>0){this.inter-=dt;this.vf=this.vs=0;if(this.inter<=0){const o=this.own,a=this.am;this.load(this.level+1);this.hp=max(this.hp,70);this.own=o;this.am=a}}
    const s=sin(this.yaw),c=cos(this.yaw);const before=[...this.p];this.go(this.p,(s*this.vf+c*this.vs)*dt,(-c*this.vf+s*this.vs)*dt,.45);for(const e of this.crates){const d=V.dist(e.p,this.p);if(d<.9&&d>.01){this.p[0]=e.p[0]+(this.p[0]-e.p[0])/d*.9;this.p[2]=e.p[2]+(this.p[2]-e.p[2])/d*.9}}
    const mv=V.dist(before,this.p);this.moved+=mv;const b0=this.bob;this.bob+=mv*1.9;if(int(this.bob/PI)!==int(b0/PI)&&mv>.02)this.tone(30+int(this.bob/PI)%2,.05,2,16);
    // secrets, doors
    const[cx,cy]=this.cell(this.p);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const i=(cy+b)*L.W+cx+a;if(L.at(cx+a,cy+b)==='%'&&!this.secret.has(i)&&hyp((cx+a)*C-this.p[0],(cy+b)*C-this.p[2])<2.35&&(fw||this.dash>0)){this.secret.add(i);this.score+=300;this.tell('Secret room! +300','#ffd23a');[67,71,74,79].forEach((n,k)=>this.tone(n,.2,1,90,k*.07))}}
    for(const d of this.doors.values()){const P=[d.x*C,0,d.y*C],n=V.dist(P,this.p)<3.1;let o=n&&(!d.key||this.keys[d.key])||d.o>.05&&V.dist(P,this.p)<2.4&&d.t>0;if(!d.key||d.t)for(const e of this.foes)if(e.st!=='idle'&&e.k!=='O'&&V.dist(P,e.p)<2.2)o=true;if(n&&d.key&&!this.keys[d.key]&&this.nogo<=0){this.nogo=2.5;this.tell(`Locked. Find the ${KEYN[d.key]} key`,KEYC[d.key]);this.tone(40,.2,3,80)}if(o&&d.o<.05){this.tone(43,.25,3,55);this.tone(50,.25,3,45,.06);d.t=1}d.o=clamp(d.o+(o?dt*3.4:-dt*1.8))}this.nogo-=dt;
    // floor, exit
    if(L.at(cx,cy)==='~'){this.burn=(this.burn||0)-dt;if(this.burn<=0){this.burn=.5;this.hurt(6,null);this.tell('Hot! Get off the red floor','#ff8a5a')}}
    if(this.exit&&!this.inter&&hyp(this.exit[0]*C-this.p[0],this.exit[1]*C-this.p[2])<1.3){const all=this.killed>=this.total;const bonus=500*this.level+(all?500:0);this.score+=bonus;this.inter=2.6;this.bigT=2.6;this.big='Level clear';this.sub=`+${bonus}${all?', every demon silenced':''}`;[60,67,72,76].forEach((n,k)=>this.tone(n,.35,1,105,k*.1));this.flashAll([20,127,60],.7);if(!this.playing)return}
    // pick things up
    this.items=this.items.filter(i=>{if(V.dist(i.p,this.p)>1.15)return true;const c=i.c;if(c==='+'){if(this.hp>=100)return true;this.hp=min(100,this.hp+(i.small?15:30));this.tell('Health up')}else if(c==='*'){if(this.teas>=3)return true;this.teas++;this.tell('Tea. Press Select 8 to drink it')}
      else if(c==='a'||c==='!'){let any=false;[0,6,40,2,this.L.L.name==='The Master Bus'?1:0].forEach((n,g)=>{if(this.own[g]&&n&&this.am[g]<GUN[g].max){this.am[g]=min(GUN[g].max,this.am[g]+(i.small?Math.ceil(n/2):n));any=true}});if(!any)return true;this.tell('Ammo')}
      else if(c==='$'){this.score+=1000;this.tell('Gold record! +1000','#ffd23a')}else if(KEYC[c]){this.keys[c]=true;this.score+=200;this.tell(`${KEYN[c][0].toUpperCase()+KEYN[c].slice(1)} key! Follow the arrow`,KEYC[c]);if(this.amb.length){for(const[k,p]of this.amb){this.spawn(k,p,true);this.puff([p[0],1.2,p[2]],'#c040ff',12,3)}this.amb=[];this.tone(27,.9,3,120);this.shake=.3}}
      else{const g=+c-3;const had=this.own[g];this.own[g]=true;this.am[g]=min(GUN[g].max,this.am[g]+GUN[g].give);if(!had){this.gun=g;this.kick=-1}this.score+=100;this.tell(`${GUN[g].n}! Hold Select ${g+3} to fire`,GUN[g].c)}
      this.gold=.25;this.tone(76,.1);this.tone(83,.2,1,100,.06);return false});
    // trigger
    if(this.t-(this.shotT||0)>.5)this.am[0]=min(30,this.am[0]+dt*9);else this.am[0]=min(30,this.am[0]+dt*1.2);
    if(this.want){this.want=false;this.queue=.25}if(this.queue>0){this.queue-=dt;if(this.cool<=0){this.fire();this.queue=0}}if(this.trig&&!GUN[this.gun].auto&&this.t>this.trigT&&this.cool<=0||this.trig&&GUN[this.gun].auto)this.fire();else if(this.hold===this.gun)this.fire();
    this.ft-=dt;if(this.ft<=0){this.ft=.22;this.flow=this.bfs([[cx,cy]]);this.route();for(let k=-4;k<5;k++){const a=this.yaw+k*.2;for(let d=0;d<24;d+=1.2){const x=Math.round((this.p[0]+sin(a)*d)/C),y=Math.round((this.p[2]-cos(a)*d)/C);if(x<0||y<0||x>=L.W||y>=L.H)break;this.seen[y*L.W+x]=1;if(this.solid(x*C,y*C))break}}}
    for(const e of[...this.foes]){this.think(e,dt);if(!this.playing)return}
    // things in flight
    for(const b of this.bolts){b.l-=dt;for(let k=0;k<3;k++){b.p=V.mad(b.p,b.v,dt/3);if(this.solid(b.p[0],b.p[2])||b.p[1]<.1||this.L.pillars.some(([u,v])=>hyp(u-b.p[0],v-b.p[2])<.5+b.r*.5)){b.l=0;break}if(b.me){if([...this.foes,...this.crates].some(e=>V.dist(e.p,[b.p[0],0,b.p[2]])<(e.f?e.f.r:.4)+.3)){b.l=0;break}}else if(hyp(b.p[0]-this.p[0],b.p[2]-this.p[2])<.45+b.r){b.l=0;this.hurt(b.d,V.mad(b.p,b.v,-1));break}}
      if(b.l<=0){if(b.k==='boom')this.bang([b.p[0],0,b.p[2]],3.6,11);else this.puff(b.p,b.c,6)}if(!this.playing)return}this.bolts=this.bolts.filter(b=>b.l>0);
    if(this.wave){const w=this.wave,o=w.r;w.r+=dt*9;const d=V.dist(w.p,this.p);if(d>=o&&d<w.r&&this.see(w.p,this.p))this.hurt(16,w.p);if(w.r>26)this.wave=null}
    this.fx(dt);if(this.playing)this.music(dt)}
  think(e,dt){const f=e.f,p=e.p,d=V.dist(p,this.p);e.a+=dt;e.hurt=max(0,e.hurt-dt);e.t+=dt;const sees=d<26&&this.see(p,this.p),to=ang(p,this.p);
    if(e.st==='idle'){if(e.k==='O'?this.p[2]<11.4*C:sees&&d<(this.level===1?11:16)&&this.safe<=0)this.wake(e);return}
    e.cd-=dt;const slow=e.hurt>0&&e.k!=='O'?.3:1,hard=1+.12*this.loop;let turn=wrapA(to-e.yaw);e.yaw+=clamp(turn,-5*dt,5*dt);
    if(e.st==='go'){let dx=0,dz=0;if(sees){dx=sin(to);dz=-cos(to);const keep=e.k==='g'?6:e.k==='c'?3.5:e.k==='O'?7:0;if(d<keep){dx*=-.6;dz*=-.6}if(e.k==='g'||e.k==='O'||e.k==='s'){dx+=cos(to)*e.side*.8;dz+=sin(to)*e.side*.8;if(this.rnd()<dt*.5)e.side*=-1}}
      else{const[x,y]=this.cell(p),W=this.L.W;let b=this.flow[y*W+x],n=null;if(b>16)return;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=this.flow[(y+c)*W+x+a];if(v<b){b=v;n=[x+a,y+c]}}if(n){const a=ang(p,[n[0]*C,0,n[1]*C]);dx=sin(a);dz=-cos(a);e.yaw=a}}
      const l=hyp(dx,dz)||1,v=f.v*slow*hard;if(d>f.r+.75)this.go(p,dx/l*v*dt,dz/l*v*dt,min(.62,f.r));
      for(const o of this.foes)if(o!==e){const q=hyp(o.p[0]-p[0],o.p[2]-p[2]),m=min(1.4,o.f.r+f.r);if(q<m&&q>.01)this.go(p,(p[0]-o.p[0])/q*dt*2,(p[2]-o.p[2])/q*dt*2,min(.62,f.r))}
      if(e.cd<=0&&sees&&d<f.far&&this.inter<=0){e.st='wind';e.t=0;if(e.k==='O'){const n=this.foes.length;e.atk=e.last===1||this.rnd()<.45?0:n<4&&this.rnd()<.4?2:1;e.last=e.atk}this.tone({s:74,k:60,g:69,c:31,O:27}[e.k],f.wind,3,60)}}
    else if(e.st==='wind'){if(e.t>=f.wind/hard){e.st='act';e.t=0;e.go=to;e.did=false;
        if(e.k==='g')this.bolts.push({p:[p[0]+sin(to)*.6,1.35,p[2]-cos(to)*.6],v:[sin(to)*8.5*hard,0,-cos(to)*8.5*hard],d:f.dmg,l:4,r:.25,k:'disc',c:'#39e8c0'}),this.tone(72,.15,3,80);
        if(e.k==='c')this.bolts.push({p:[p[0]+sin(to),1.2,p[2]-cos(to)],v:[sin(to)*7*hard,0,-cos(to)*7*hard],d:f.dmg,l:4,r:.5,k:'wub',c:'#ff5a2a'}),this.tone(28,.4,0,120),this.tone(33,.3,3,90);
        if(e.k==='s')this.tone(91,.3,3,90),this.tone(88,.3,3,70,.05);if(e.k==='k')this.tone(66,.12,2,90);
        if(e.k==='O'){const rage=e.hp<e.max*.5;if(e.atk===0){const n=rage?7:5;for(let k=0;k<n;k++){const a=to+(k-(n-1)/2)*.2;this.bolts.push({p:[p[0]+sin(to)*1.6,1.35,p[2]-cos(to)*1.6],v:[sin(a)*8,0,-cos(a)*8],d:f.dmg*.8,l:5,r:.28,k:'disc',c:'#ff5a8a'})}this.tone(40,.4,3,120)}
          else if(e.atk===1){this.wave={p:[...p],r:1.5};this.shake=.4;this.tone(24,.7,0,127)}else{for(const s of[-1,1]){const q=[p[0]+cos(to)*3*s,0,p[2]+sin(to)*3*s];if(!this.solid(q[0],q[2])){this.spawn(rage&&s>0?'k':'s',q,true);this.puff([q[0],1.4,q[2]],'#c040ff',14,3)}}this.tone(80,.5,3,100)}}}}
    else if(e.st==='act'){const T={s:.5,k:.32}[e.k];if(T){const v=e.k==='s'?9:10;const hit=this.go(p,sin(e.go)*v*dt,-cos(e.go)*v*dt,.4);if(!e.did&&V.dist(p,this.p)<f.r+.65){e.did=true;this.hurt(f.dmg,p);e.t=T}if(e.t>=T||hit){e.st='go';e.cd=f.rest*this.R(.8,1.3)/hard}}
      else if(e.t>.35){e.st='go';e.cd=f.rest*this.R(.7,1.3)/hard*(e.k==='O'&&e.hp<e.max*.5?.6:1)}
      if(!T&&!e.did&&d<f.r+1){e.did=true;this.hurt(f.dmg*.6,p)}}
    if(e.k==='k'){const h=e.trail[0];if(!h||V.dist(h,p)>.16){e.trail.unshift([...p]);if(e.trail.length>16)e.trail.pop()}}}
  fx(dt){for(const p of this.p3){p.l-=dt;p.v[1]-=5*dt;p.p=V.mad(p.p,p.v,dt)}this.p3=this.p3.filter(p=>p.l>0);for(const g of this.gibs){g.l-=dt;if(g.p[1]>g.s/2||g.v[1]>0){g.v[1]-=14*dt;const q=V.mad(g.p,g.v,dt);if(this.solid(q[0],q[2])){g.v[0]*=-.4;g.v[2]*=-.4}else g.p=q;g.a+=dt*8;if(g.p[1]<g.s/2){g.p[1]=g.s/2;g.v=abs(g.v[1])>2?[g.v[0]*.5,-g.v[1]*.35,g.v[2]*.5]:[0,0,0]}}}this.gibs=this.gibs.filter(g=>g.l>0);for(const b of this.beams)b.l-=dt;this.beams=this.beams.filter(b=>b.l>0);if(this.stains.length>30)this.stains.shift()}
  music(dt){this.mt=(this.mt||0)-dt;if(this.mt>0)return;const hot=this.foes.some(e=>e.st!=='idle'),i=this.mi=((this.mi||0)+1)%32,bs=[33,0,33,36,0,33,39,38,33,0,33,41,40,0,34,31][i%16];this.mt=hot?.15:.3;if(bs)this.tone(bs-(i>15?2:0),.13,3,hot?42:20);if(hot&&i%4===0)this.tone(36,.1,0,60);if(hot&&i%8===4)this.tone(50,.08,2,40)}
  step(dt){super.step(dt);if(!this.playing)this.fx(dt)}
  // ---------- FaderPort ----------
  show(o){const t=this.t,st=(i,a,b,c)=>{o.top[i]=a;o.big[i]=b;if(c)o.low[i]=c};st(0,'WALK',this.vf>.5?'^':this.vf<-.5?'v':'- -');st(1,'SIDESTP',this.vs<-.5?'<':this.vs>.5?'>':'< >');
    o.sel[0]=this.dashT<=0?[0,60,20]:[0,8,2];o.sel[1]=[0,30,60];if(this.foes.length)o.low[2]='';
    for(let g=0;g<5;g++){const i=g+2,G=GUN[g],a=int(this.am[g]);st(i,this.own[g]?G.n:'',this.own[g]?String(a):'?',i===6?(this.gun===4?'ARMED':this.own[4]?'READY':'NOT YET'):g===this.gun?'ARMED':this.own[g]?'READY':'NOT YET');o.inv[i]=g===this.gun;const low=this.own[g]&&g&&a<=GUN[g].max*.15&&int(t*4)%2;o.sel[i]=!this.own[g]?[0,0,0]:low?[127,0,0]:G.rgb.map(x=>x*(g===this.gun?1:.18));if(this.own[g])o.bar[i]=this.am[g]/G.max}
    const h=this.hp/100;st(7,this.teas?'TEA x'+this.teas:'NO TEA',String(Math.ceil(this.hp)),'HEALTH');o.bar[7]=h;const pulse=h<.35?.4+.6*abs(sin(t*6)):1;o.sel[7]=[127*(1-h)*pulse,110*h*pulse,0];
    // S lights point the way, M lights warn of demons
    const lane=a=>int(clamp((a+1.2)/2.4,0,.999)*8);if(this.way&&V.dist(this.way,this.p)>.5&&int(t*5)%3)o.solo[lane(wrapA(ang(this.p,this.way)-this.yaw))]=true;for(const e of this.foes)if(e.st!=='idle'&&V.dist(e.p,this.p)<22)o.mute[lane(wrapA(ang(this.p,e.p)-this.yaw))]=true;
    if(this.boss&&this.boss.st!=='idle')o.hull=Math.ceil(this.boss.hp/this.boss.max*6);o.mix=(this.keys.r?1:0)+(this.keys.b?1:0)+(this.keys.y?1:0);o.play=int(t*2)%2===0;if(this.bigT>1&&this.level%5===0&&!this.inter)o.top[0]='BOSS'}
  // ---------- picture ----------
  scr(p,y){return G3.project([p[0],y,p[2]])}
  art(g){const L=this.L,t=this.t,pl=this.state!=='title';let eye,yaw,pitch=0,roll=0;
    if(pl){yaw=this.yaw;eye=[this.p[0],1.5+.055*sin(this.bob*1),this.p[2]];roll=(this.vs||0)*.006;pitch=this.kick*.012;if(this.state==='over'){const k=min(1,this.el*1.6);eye[1]=1.5-1.1*k;roll+=.5*k}}
    else{const a=t*.16;eye=[12*C+4.2*sin(a),1.9,4*C+4.2*cos(a)];yaw=-a+.35*sin(t*.23);pitch=.03}
    const lights=[];for(const l of L.lamps){if(V.dist(l.p,eye)>34)continue;const fl=l.q===3?.65+.35*(sin(t*17+l.p[0])>-.5):l.q===9?.8+.2*sin(t*3+l.p[0]):1;lights.push({...l,k:l.k*fl})}
    if(this.muz>0)lights.push({p:[eye[0]+sin(yaw),1.6,eye[2]-cos(yaw)],c:GUN[this.gun].c,r:9,k:1.6});if(pl)lights.push({p:V.add(eye,[-.3*sin(yaw)-.4*cos(yaw),.5,.3*cos(yaw)-.4*sin(yaw)]),c:'#fff0e0',r:2.6,k:.55});if(this.lamp)lights.push({...this.lamp,k:this.lamp.l*5});if(this.drop>0)lights.push({p:eye,c:'#a070ff',r:26,k:this.drop*3});for(const b of this.bolts)lights.push({p:b.p,c:b.c,r:4.5,k:1});
    const T=this.red>0?['#ff1808',this.red*.4]:this.gold>0?['#ffe080',this.gold*.5]:null,th=L.L;
    G3.begin({eye,yaw,pitch,roll,fov:1.13,fog:th.fog,amb:th.amb,gnd:th.gnd,lights,head:{c:'#ffe4c8',k:.55,cone:.6},pixel:3,time:t,bloom:.6,expo:1.45,tint:T,far:120});
    const F=G3.cam.f,vis=(p,r=2)=>{const x=p[0]-eye[0],z=p[2]-eye[2],d=hyp(x,z);return d<40&&(d<3+r||x*F[0]+z*F[2]>-r)},D=(m,o)=>G3.draw(m,o);
    for(const m of L.mesh)D(m,{});
    // meters bounce on the walls
    let n=0;for(const[x,z,dx,dz,q]of L.leds){if(n>26||!vis([x,0,z],0)||hyp(x-eye[0],z-eye[2])>20)continue;n++;for(let k=0;k<2;k++){const v=.12+.42*abs(sin(t*(2.1+q%3*.7+k)+q*1.7+k*2)),sx=(k?.75:-.75),w=1.1*v/.54;D(MD.cube(),{p:[x+(dz?sx:0),.45,z+(dx?sx:0)],s:dz?[w,.2,.03]:[.03,.2,w],c:v>.45?'#ff4a30':v>.32?'#ffd23a':'#40ff80',glow:.7})}}
    for(const d of this.doors.values())if(d.o<.97){const h=L.hi(d.x,d.y),P=[d.x*C,1.65+d.o*3.2,d.y*C];if(vis(P))D(G3.once('mix.dr'+(d.key||''),()=>{const b=new Geo();b.box(0,0,0,1,1,1);b.v.forEach((_,i)=>0);return b.mesh({tex:TX.door(d.key||'')()})}),{p:P,s:d.ax?[C,3.3,.32]:[.32,3.3,C],glow:.08})}
    for(let y=0;y<L.H;y++)for(let x=0;x<L.W;x++)if(L.at(x,y)==='%'&&!this.secret.has(y*L.W+x)&&vis([x*C,0,y*C])){const q=[L.at(x-1,y),L.at(x+1,y),L.at(x,y-1),L.at(x,y+1)].find(c=>'FTAM#'.includes(c))||'#';D(G3.once('mix.sec'+q,()=>new Geo().box(0,0,0,1,1,1).mesh({tex:TX[q]()})),{p:[x*C,1.65,y*C],s:[C,3.3,C],c:'#c8b0a0',glow:.05+.05*sin(t*2)})}
    for(const s of this.stains)if(vis(s.p))D(G3.once('mix.stain',()=>new Geo().cyl(0,0,0,1,1,.015,9).mesh()),{p:[s.p[0],.01,s.p[2]],s:[s.r*1.5,1,s.r*1.3],c:s.c,a:.5});
    for(const e of this.crates)if(vis(e.p))D(MD.crate(),{p:e.p});
    for(const i of this.items){if(!vis(i.p))continue;const b=.18+.1*sin(t*3+i.q),P=[i.p[0],b,i.p[2]],y=t*1.6+i.q,k=KEYC[i.c]?'key':{a:'ammo','+':'med','*':'tea',$:'gold','!':'ammo'}[i.c];if(k)D(MD[k](),{p:P,yaw:y,s:(KEYC[i.c]?1.5:1.15)*(i.small?.75:1),c:KEYC[i.c]||'#fff'});else D(MD['gun'+(+i.c-3)](),{p:[P[0],.75+b,P[2]],yaw:y,s:1.25});const c=KEYC[i.c]||{a:'#ffd23a','+':'#38e070','*':'#e8a060',$:'#ffd23a'}[i.c]||GUN[+i.c-3]?.c;G3.dot([P[0],.5,P[2]],KEYC[i.c]?1.2:.75,c,.16);if(KEYC[i.c])G3.beam([P[0],0,P[2]],[P[0],3,P[2]],.12,c,.5)}
    if(this.exit&&vis([this.exit[0]*C,0,this.exit[1]*C])){const q=[this.exit[0]*C,0,this.exit[1]*C];for(let k=0;k<10;k++){const a=k*.63+t,h=(t*.8+k*.1)%1;G3.dot([q[0]+.8*cos(a),h*2.4,q[2]+.8*sin(a)],.1,'#50ff90',1-h)}}
    for(const e of this.foes)if(vis(e.p,e.f.r+1))this.foe(e,t);
    for(const q of this.gibs)D(MD.cube(),{p:q.p,s:q.s*min(1,q.l*3),yaw:q.a,pitch:q.a*.7,c:q.c,glow:q.g});
    for(const b of this.bolts){if(b.k==='disc')D(MD.disc(),{p:b.p,yaw:t*14,roll:.3,s:1,c:b.c==='#39e8c0'?'#fff':'#ff90b0'});else if(b.k==='wub'){for(let k=0;k<3;k++)this.ring(b.p,.25+((t*2+k/3)%1)*.55,b.c,atan2(b.v[0],-b.v[2]),.9)}else G3.dot(b.p,.35,'#ffd080',1.5);G3.dot(b.p,b.k==='wub'?.9:.5,b.c,.8)}
    if(this.wave)for(let k=0;k<36;k++){const a=k*TAU/36,r=this.wave.r,p=[this.wave.p[0]+cos(a)*r,.3,this.wave.p[2]+sin(a)*r],q=[this.wave.p[0]+cos(a+TAU/36)*r,.3,this.wave.p[2]+sin(a+TAU/36)*r];if(!this.solid(p[0],p[2]))G3.beam(p,q,.3,'#ff4a7a',1.3)}
    for(const b of this.beams)if(b.ring){const k=1-b.l/.35;G3.dot([b.p[0],1,b.p[2]],b.r*(.4+.7*k),b.c,b.l*3.5)}else G3.beam(b.a,b.b,b.w,b.c,b.l*22);
    for(const p of this.p3)G3.dot(p.p,p.s,p.c,min(1,p.l*4)*1.4);
    if(L.L.name==='The Red Room'||L.L.name==='The Master Bus')for(let k=0;k<24;k++){const h=(t*.25+k*.137)%1,a=k*2.4;G3.dot([eye[0]+9*sin(a)+sin(t+k),h*4,eye[2]+9*cos(a)],.05,'#ff7a30',1-h)}
    if(this.drop>0)G3.dot(V.mad(eye,F,3),6*(1.2-this.drop),'#a070ff',this.drop*1.5);
    if(pl&&this.state!=='over'){const R=G3.cam.R,bx=.02*sin(this.bob),by=-.012*abs(cos(this.bob)),k=.36,kk=max(0,this.kick),off=[.34+bx,-.4+by+min(0,this.kick)*.3-(this.inter>0?.2:0),-.78+kk*.2],P=V.add(eye,M3.ap(R,V.mul(off,k)));D(MD['gun'+this.gun](),{p:P,R:M3.mul(R,M3.rot(-.09,.05+kk*.2,0)),s:k*[.8,.72,.74,.68,.85][this.gun]});if(this.muz>0){const q=V.add(eye,M3.ap(R,V.mul([.22,-.27,-1.75],k)));G3.dot(q,.16+.05*sin(t*90),GUN[this.gun].c,1.6);G3.dot(q,.07,'#ffffff',1.6)}}
    G3.end(g);if(this.playing)this.hud(g)}
  ring(p,r,c,yaw,a){const X=[cos(yaw),0,sin(yaw)],q=k=>{const b=k*TAU/12;return[p[0]+X[0]*cos(b)*r,p[1]+sin(b)*r,p[2]+X[2]*cos(b)*r]};for(let k=0;k<12;k++)G3.beam(q(k),q(k+1),.07,c,a)}
  foe(e,t){const f=e.f,h=e.hurt>0?.9:0,w=e.st==='wind'?min(1,e.t/f.wind):0,y=e.yaw,R=M3.rot(y),P=(x,Y,z)=>V.add([e.p[0],0,e.p[2]],M3.ap(R,[x,Y,z])),tint=w>.05&&int(t*12)%2?'#ffb0a0':'#fff',D=(m,o)=>G3.draw(m(),{yaw:y,c:tint,glow:h,...o});
    if(e.k==='s'){const b=1.45+.12*sin(e.a*2.6),sc=1.15+w*.25,open=e.st==='act'?.5:.06+w*.4+.03*sin(e.a*9),j=w?this.R0()*.05*w:0;D(MD.skull,{p:P(j,b,0),s:sc,pitch:e.st==='act'?-.1:w*.25});D(MD.jaw,{p:P(j,b-.3*sc,0),pitch:-open*1.2,s:sc});G3.dot(P(0,b-.25,-.5),.3+w*.6,'#ff3050',.35+w)}
    else if(e.k==='k'){const jump=e.st==='act'?.7*sin(min(1,e.t/.32)*PI):0,hy=.28+w*.5+jump;for(let i=0;i<8;i++){const q=e.trail[min(e.trail.length-1,i*2)]||e.p,k=e.trail.length?i:i;D(MD.seg,{p:[q[0]+(e.trail.length<3?-sin(y)*.22*i:0)+cos(y)*.12*sin(e.a*8-i),i<3?max(.18,hy*(1-i*.3)):.18,q[2]+(e.trail.length<3?cos(y)*.22*i:0)+sin(y)*.12*sin(e.a*8-i)],s:1.15-i*.07})}D(MD.plug,{p:P(.1*sin(e.a*8),hy,-.25),pitch:-w*.3,s:1.2});if(w)G3.dot(P(0,hy+.05,-.7),.25+w*.3,'#ffe040',w)}
    else if(e.k==='g'){const b=.06*sin(e.a*3),sw=e.st==='go'?.05*sin(e.a*5):0;D(MD.robe,{p:P(0,b,0),roll:sw,s:1.05});for(const s of[-1,1]){D(MD.reel,{p:P(s*.17,1.86+b,-.42),roll:e.a*(3+w*14)*s});D(MD.arm,{p:P(s*.36,1.42+b,-.05),pitch:s>0?-.3+w*1.7-(e.st==='act'?1:0):-.3+.15*sin(e.a*3)})}if(w)D(MD.disc,{p:P(.36,1.7+b+w*.35,-.35),yaw:t*12,s:.4+w*.6})}
    else if(e.k==='c'){const st=e.st==='go'?sin(e.a*5):0,sq=1-w*.12+(e.st==='act'?.08:0),pu=1+.06*sin(e.a*11)+w*.22;D(MD.cab,{p:P(0,-.12*w,0),s:[1,sq,1],roll:st*.05});for(const s of[-1,1]){D(MD.cone,{p:P(s*.38,2*sq-.12*w,-.56),s:.27,glow:h+w});D(MD.leg,{p:P(s*.42,.62,0),pitch:st*s*.5});D(MD.fist,{p:P(s*1.0,1.95*sq,0),pitch:w*2.2-st*s*.4})}D(MD.cone,{p:P(0,1.2*sq-.12*w,-.56),s:.52*pu,glow:h+w*.8});if(w)G3.dot(P(0,1.2,-.9),.5+w*.7,'#ff5a2a',w*.9)}
    else{const sl=e.st==='idle',bb=.12*sin(e.a*1.8)+w*.35,rage=e.hp<e.max*.5,c=e.hurt>0?'#ffc0b0':'#fff';D(MD.boss,{p:P(0,bb*.5,0),c,glow:h*.4});for(const s of[-1,1]){D(MD.eye,{p:P(s*1.05,3.75+bb*.5,-.86),pitch:-.18,c:rage?'#ff8070':c,glow:sl?-.3:h*.4+w*.4});D(MD.needle,{p:P(s*1.05,3.5+bb*.5,-.93),roll:(sl?-.8:.9*sin(e.a*(rage?9:4)+s)),pitch:-.18});D(MD.bigarm,{p:P(s*2.3,2.9+bb*.4,-.1),s:[s,1,1],pitch:e.atk===1&&w?w*1.6:.2*sin(e.a*1.5+s)})}
      for(let i=0;i<8;i++){const v=sl?.1:.5+.5*sin(e.a*(4+w*10)+i*.9);D(MD.tooth,{p:P(-1.5+i*.43,2.5+v*.5+bb*.5,-.78-.09*(1-v)),pitch:-.18,glow:h*.4+w*.5})}if(w)for(const s of[-1,1])G3.dot(P(s*1.05,3.75,-1.2),.8*w,['#ff5a8a','#ffb040','#c040ff'][e.atk||0],w)}
    if(e.st==='wind'&&e.k!=='O'&&e.t<.25)G3.dot([e.p[0],f.y+1.1,e.p[2]],.25,'#ff4030',1.5)}
  R0(){return Math.random()-.5}
  hud(g){const t=this.t,L=this.L,B=(s,x,y,z,c,al)=>{txt(g,s,x+3,y+3,z,'rgba(0,0,0,.75)',al);txt(g,s,x,y,z,c,al)};
    // aim
    const q=this.target(1),cc=q?'#ff6a50':'rgba(255,255,255,.8)',cr=q?20:15;if(!this.inter){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])rect(g,800+a*cr-(a?7:2),430+b*cr-(b?7:2),a?14:4,b?14:4,cc);if(q?.f){const p=this.scr(q.p,q.f.y+(q.k==='O'?3.4:q.k==='c'?1.8:.95));if(p&&q.k!=='O'){rect(g,p[0]-46,p[1]-6,92,12,'rgba(0,0,0,.6)',4);rect(g,p[0]-44,p[1]-4,88*clamp(q.hp/q.max),8,'#ff5a4a',3)}}}
    if(this.hurtT>0&&this.hurtA!=null){const a=this.hurtA-PI/2;g.strokeStyle=`rgba(255,40,20,${this.hurtT})`;g.lineWidth=16;g.beginPath();g.arc(800,430,190,a-.35,a+.35);g.stroke()}
    // goal arrow and words
    if(this.way&&!this.inter){const a=wrapA(ang(this.p,this.way)-this.yaw),x=800+clamp(a/.95,-1,1)*300,y=112,s=abs(a)>1.1;g.save();g.translate(x,y);g.rotate(s?sgn(a)*PI/2:clamp(a,-1.1,1.1)*.6);path(g,[[0,-24],[22,10],[8,6],[8,24],[-8,24],[-8,6],[-22,10]],'#120810',10,true);path(g,[[0,-24],[22,10],[8,6],[8,24],[-8,24],[-8,6],[-22,10]],this.labc,0,true);g.restore();B(this.lab,800,170,32,this.labc)}
    // map
    const mw=11,ms=20,ox=1444,oy=206;g.save();g.beginPath();g.arc(ox,oy,112,0,TAU);g.fillStyle='rgba(8,5,14,.62)';g.fill();g.clip();const mx=this.p[0]/C,my=this.p[2]/C;for(let y=int(my-6);y<my+7;y++)for(let x=int(mx-6);x<mx+7;x++){if(x<0||y<0||x>=L.W||y>=L.H||!this.seen[y*L.W+x]||(WALLS.includes(L.at(x,y))&&!this.secret.has(y*L.W+x)))continue;const c=L.at(x,y),d=this.door(x,y);rect(g,ox+(x-mx)*ms-ms/2,oy+(y-my)*ms-ms/2,ms+.5,ms+.5,d?(d.key?KEYC[d.key]:'#b88a50'):c==='~'?'#a02a10':c==='X'?'#50ff90':'#5a4f78')}
    for(const i of this.items){const[x,y]=this.cell(i.p);if(this.seen[y*L.W+x])circ(g,ox+(i.p[0]/C-mx)*ms,oy+(i.p[2]/C-my)*ms,KEYC[i.c]?7:4,KEYC[i.c]||'#ffe9a0')}for(const e of this.foes)if(e.st!=='idle')circ(g,ox+(e.p[0]/C-mx)*ms,oy+(e.p[2]/C-my)*ms,5,'#ff5040');path(g,spin([[0,-13],[9,10],[0,5],[-9,10]],this.yaw,ox,oy),'#fff',0,true);g.restore();circ(g,ox,oy,112,'rgba(255,255,255,.3)',4);
    // status bar, a mirror of the desk
    rect(g,0,764,1600,96,'rgba(10,6,14,.72)');const h=this.hp/100;B('Health',36,790,30,'#cfc6e4','left');B(String(Math.ceil(this.hp)),36,832,46,h>.6?'#6cf09a':h>.3?'#ffd23a':'#ff5a4a','left');rect(g,140,816,170,24,'#241a30',6);rect(g,142,818,166*h,20,h>.6?'#38d070':h>.3?'#ffc030':'#ff4030',5);
    for(let i=0;i<5;i++){const G=GUN[i],x=352+i*176,on=i===this.gun;if(on)rect(g,x-8,770,170,84,'rgba(255,255,255,.14)',10);if(!this.own[i]){B(`${i+3}  ?`,x+4,790,30,'#6a6080','left');continue}B(`${i+3} ${G.n}`,x+4,790,30,on?G.c:'#cfc6e4','left');rect(g,x+4,816,100,24,'#241a30',6);rect(g,x+6,818,96*clamp(this.am[i]/G.max),20,G.c,5);B(String(int(this.am[i])),x+112,829,30,'#fff','left')}
    let kx=1262;for(const k of'rby')if(this.keys[k]){rect(g,kx,782,26,52,KEYC[k],6);circ(g,kx+13,798,6,'#1a1020');kx+=36}B(`8  Tea x${this.teas}`,1564,810,32,this.teas?'#ffd0a0':'#6a6080','right');
    if(this.boss&&this.boss.st!=='idle'){rect(g,400,206,800,26,'rgba(0,0,0,.65)',8);rect(g,404,210,792*clamp(this.boss.hp/this.boss.max),18,'#ff3a5a',6)}
    if(this.note){g.globalAlpha=clamp(this.note.t*2);B(this.note.s,800,660,40,this.note.c);g.globalAlpha=1}
    if(this.bigT>0){g.globalAlpha=clamp(this.bigT*1.5);B(this.big,800,290,88,'#ffb840');B(this.sub,800,356,40,'#fff');g.globalAlpha=1}
    // first steps
    if(this.level===1&&!this.inter){const H=[[()=>this.moved>5,'Hold fader 1 up to walk'],[()=>this.turned>5,'Turn the big knob to look around'],[()=>(this.fired||0)>2,'Hold Select 3, or Play, to fire'],[()=>this.el>16&&this.killed>0||this.el>45,'Fader 2 sidesteps. Follow the arrow']];while(this.hint<4&&H[this.hint][0]())this.hint++;if(this.hint<4){const s=H[this.hint][1];g.font='700 44px "Segoe UI",sans-serif';const w=g.measureText(s).width+60;rect(g,800-w/2,560,w,68,'rgba(16,8,24,.8)',16);txt(g,s,800,596,44,'#ffe070')}}}
}
LG.mixdoom={f:'D1',t:['MIXDOOM'],fill:['#fff0a0','#ff8a2a','#a81410'],ol:['#1a0408',7],ex:['#4a0a14',0,2.2,7],gap:3,s:(i,n)=>1+.3*abs(i-(n-1)/2)/((n-1)/2),y:(i,n)=>9*abs(i-(n-1)/2)/((n-1)/2),
  g:{O:[70,`<path class="k" d="M35-76a35 39 0 1 0 .1 0Z"/>${CI(35,-37,25,'#1a0408')+CI(35,-37,19,'#3a2a34')+CI(35,-37,12,'#1a1016')+CI(35,-37,6.5,'#ff3a20')}`]},bg:['#5a1418','#150408'],c:'#ff5a2a'};
CTL.mixdoom=['F1b F2b','KBb','S3-7b? P','F3-7a','F8a S8g','S1,2g?'];
Reel.warm.mixdoom=9;
game({id:'mixdoom',title:'Mixdoom',short:'MIXDOOM',display:'page',fast:true,par:900,secs:75,tagline:'A haunted studio in 3D. The knob aims, a fader walks, and your ammo drains down the faders.',
  how:[['Move','Push fader 1 up to walk and down to back away. Fader 2 sidesteps. Let go and they return to the middle, so you stop.'],['Look','Turn the big knob. Spin it fast for a quick turn. Shots bend toward a demon near the middle.'],['Shoot','Select 3 to 7 are your weapons. Press to pick one and fire, and hold to keep firing. Play fires the one in your hand.'],['Watch your ammo','Faders 3 to 7 sink as you shoot. The PICK on fader 3 refills by itself.'],['Stay alive','Fader 8 is your health. Press Select 8 to drink tea and heal.'],['Get around','Select 1 dashes and Select 2 turns you right around. Flashing S buttons point to the next key or exit, and red M buttons show demons.']],
  ai(o,a,n){if(n%2)return;const S=o.am;let e=null,bd=99;for(const f of o.foes){const d=V.dist(f.p,o.p);if(f.st!=='idle'&&d<bd&&d<20&&o.see(o.p,f.p)){bd=d;e=f}}
    if(o.hp<50&&o.teas)a.sel(7);
    let want=null,W=o.L.W;const near=[];for(const i of o.items){const c=o.cell(i.p),d=o.flow[c[1]*W+c[0]],v=/[4-7]/.test(i.c)?14:i.c==='+'&&o.hp<65?12:i.c==='a'&&(o.own[1]&&S[1]<16||o.own[2]&&S[2]<90)?6:0;if(d<v)near.push([d,c,i.p])}near.sort((x,y)=>x[0]-y[0]);if(near[0])want=near[0][1];
    if(n%6===0){const l=o.lab,c=o.labc;o.aw=o.route(want);if(want){o.lab=l;o.labc=c}}const mine=near[0]&&near[0][0]===0?near[0][2]:null,w=mine||o.aw||o.way;
    const face=p=>{const q=wrapA(ang(o.p,p)-o.yawT);if(abs(q)>.05)a.knob(1,clamp(q/.09,-3,3)||sgn(q));return abs(wrapA(ang(o.p,p)-o.yaw))};
    let gun=0;if(e){gun=bd<7&&S[1]>=1?1:e.k==='O'&&S[4]>=1?4:(e.k==='c'||e.k==='O')&&bd>5&&S[3]>=1?3:S[2]>=1?2:0}
    if(e){const q=face(e.p);a.fader(0,bd<4?.12:bd>8?.8:.5);a.fader(1,.5+.42*sgn(sin(o.t*1.7)));if(q<.16+atan2(e.f.r,bd)){if(o.ah!==gun){if(o.ah>=0)a.up(o.ah+2);a.down(gun+2);o.ah=gun}else if(o.hold!==gun)a.down(gun+2)}}
    else{if(o.ah>=0){a.up(o.ah+2);o.ah=-1}if(w){const q=face(w);a.fader(0,q<.5?1:q<1?.62:.5);a.fader(1,.5);if(q>2.6&&o.flip<=0)a.sel(1)}if(o.t-(o.lp||0)>1.2){if(o.lq&&V.dist(o.lq,o.p)<.4)a.fader(1,o.rnd()<.5?0:1);o.lq=[...o.p];o.lp=o.t}}}
},Mixdoom);
}
