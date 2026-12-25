'use strict';{
// Units: x runs 0..8 (one per fader), height is in the same units
const TOP=2.7,GRAV=9,RAD=.17;
class Tremor{
  constructor(x,opt={}){this.x=x;this.d=x.dev;this.s=x.sound;this.rnd=opt.rnd||Math.random;this.persist=!opt.test;this.t=0;this.h=Array(8).fill(.3);this.vis=[...this.h];this.touch=Array(8).fill(false);this.lastpb=Array(8).fill(-9);
    this.best=this.persist?+(localStorage['arcade.tremor']||0):0;this.parts=[];this.trail=[];this.reset();this.state='title';this.st0=0}
  reset(){Object.assign(this,{mx:4,my:3,vx:.5,vy:0,score:0,gems:0,left:45,quakes:0,quake:null,nextq:this.t+8,air:0});this.old=this.ground();this.gem=this.place()}
  held(i){return this.touch[i]||this.t-this.lastpb[i]<.2}
  // terrain
  ground(){return R8.map(i=>.15+TOP*this.vis[i])}
  at(x,g=this.old){const p=x-.5,i=clamp(int(p),0,6),f=p-i,b=g[i],c=g[i+1],a=i?g[i-1]:2*b-c,d=i<6?g[i+2]:2*c-b;      // smooth curve, straight past the ends
    if(f<0||f>1)return Math.max(.05,b+(c-b)*f);return Math.max(.05,b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))}
  slope(x){return(this.at(x+.03)-this.at(x-.03))/.06}
  place(){let x;do x=.5+int(this.rnd()*8);while(Math.abs(x-this.mx)<2);return{x,y:.6+this.rnd()*1.7}}
  on(e){
    if(e.type==='touch'){this.touch[e.i]=e.down;this.d.moved(e.i)}
    if(e.type==='fader'){this.h[e.i]=this.vis[e.i]=e.v;this.lastpb[e.i]=this.t;this.d.moved(e.i,e.v)}
    if(e.type==='press'){
      if(e.n===MUTECLR)this.s.on=!this.s.on;
      if(e.n===STOP){if(this.state==='title')this.x.exit();else{this.state='title';this.st0=this.t}}
      if(e.n===PLAY&&this.state!=='play'&&(this.state==='title'||this.t-this.st0>1.5)){this.state='play';this.st0=this.t;this.h=this.h.map((h,i)=>this.held(i)?h:.3);this.reset();this.s.fx('start')}}}
  step(dt){this.t+=dt;const live=this.state==='play';
    if(this.state==='title')for(const i of R8)if(!this.held(i))this.h[i]=this.t-this.st0>60?.2:.4+.25*sin(this.t*.9+i*.8);
    for(const i of R8)if(!this.held(i))this.vis[i]+=(this.h[i]-this.vis[i])*Math.min(1,dt*14);
    for(let k=0;k<4;k++)this.roll(dt/4,k);
    this.trail.push([this.mx,this.my]);if(this.trail.length>16)this.trail.shift();
    for(const p of this.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=6*dt;p.life-=dt}this.parts=this.parts.filter(p=>p.life>0);
    if(this.state==='title'&&Math.hypot(this.mx-this.gem.x,this.my-this.gem.y)<.42)this.gem=this.place();
    if(!live)return;
    this.left-=dt;if(Math.hypot(this.mx-this.gem.x,this.my-this.gem.y)<.42)this.collect();
    if(!this.quake&&this.t>this.nextq){const n=Math.min(6,2+int(this.quakes/2)),l=R8.map(i=>[this.rnd(),i]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1]);this.quake={lanes:l,at:this.t+1.4};this.s.fx('warn')}
    if(this.quake&&this.t>this.quake.at){for(const i of this.quake.lanes)if(!this.held(i))this.h[i]=this.rnd()<.5?this.rnd()*.2:.8+this.rnd()*.2;this.quake=null;this.quakes++;this.nextq=this.t+Math.max(3.5,8-this.quakes*.5);this.shake=.5;this.s.fx('quake')}
    this.shake=Math.max(0,(this.shake||0)-dt);
    if(this.left<=0){this.left=0;this.state='over';this.st0=this.t;this.newbest=this.score>this.best;if(this.newbest){this.best=this.score;if(this.persist)try{localStorage['arcade.tremor']=this.best}catch{}}this.s.fx(this.newbest?'record':'over')}}
  roll(dt,k){const a=this.old,tgt=this.ground(),g=a.map((v,i)=>v+(tgt[i]-v)/(4-k)),before=this.at(this.mx,a),now=this.at(this.mx,g),up=clamp((now-before)/dt,-8,8);this.old=g;
    const s=this.slope(this.mx),on=this.my<=now+.02;if(on)this.vx+=(-GRAV*.75*s/(1+s*s)-this.vx*.45)*dt;this.vx=clamp(this.vx,-8,8);this.vy-=GRAV*dt;this.mx+=this.vx*dt;this.my+=this.vy*dt;
    if(this.mx<RAD||this.mx>8-RAD){this.mx=clamp(this.mx,RAD,8-RAD);if(abs(this.vx)>1.2)this.s.fx('wall',0,min(1,abs(this.vx)/5),(this.mx-4)*.17);this.vx*=-.6}
    const y=this.at(this.mx),v=clamp(up+this.vx*this.slope(this.mx),-9,7);if(this.my<=y){if(this.air>.2)this.s.fx('land',0,clamp(abs(this.vy)/7,.25,1.1),(this.mx-4)*.17);if(v>3.4&&this.t-(this.ft||-9)>.5){this.ft=this.t;this.s.fx('fling',0,clamp(v/7,.4,1),(this.mx-4)*.17)}this.my=y;if(this.vy<v)this.vy=v;this.air=0}else this.air+=dt;
    if(this.my>4.4){this.my=4.4;this.vy=Math.min(0,this.vy)}}
  collect(){const fly=this.my>this.at(this.mx)+.25,p=(fly?250:100)+int(this.left);this.score+=p;this.left=Math.min(60,this.left+Math.max(.8,5*.94**this.gems++));this.say={t:this.t,x:this.gem.x,y:this.gem.y,s:(fly?'Airborne +':'+')+p};
    for(let i=0;i<26;i++){const a=this.rnd()*6.28,v=1+this.rnd()*2.5;this.parts.push({x:this.gem.x,y:this.gem.y,vx:v*Math.cos(a),vy:v*sin(a)+1,life:.5+this.rnd()*.5})}
    this.s.fx(fly?'gemfly':'gem',this.gems,1,(this.gem.x-4)*.17);this.gem=this.place()}
  // FaderPort: guidance and feedback only
  draw(){const d=this.d,t=this.t,st=this.state,live=st==='play',ml=clamp(int(this.mx),0,7),gl=int(this.gem.x),q=this.quake,on=int(t*10)%2===0;
    const low=live?['TIME',String(Math.ceil(this.left)),'SCORE',String(this.score),'','','BEST',String(this.best)]:st==='over'?['SCORE',String(this.score),'BEST',String(this.best),'','PLAY =','again','STOP=out']:['','','','PLAY=go','','','','STOP=out'];
    const word=st==='title'?' TREMOR ':st==='over'?'TIME  UP':'        ';
    for(const i of R8){const sh=live&&q?.lanes.includes(i);let big=word[i].trim(),inv=false;
      if(live){if(sh){big='Hold';inv=on}else if(i===gl){big='<>';inv=true}else if(i===ml)big='O'}
      d.text(i,0,live&&i===gl?'gem':'');d.text(i,1,big,inv);d.text(i,2,low[i]);d.bar(i,this.vis[i]*127,2);
      let c=[0,int(14+50*this.vis[i]/7)*7/7,int(30*(1-this.vis[i]))];c=c.map(x=>Math.round(x/7)*7);if(live&&i===gl)c=[0,120,127];if(live&&i===ml)c=[120,120,120];if(sh)c=on?[127,0,0]:[30,0,0];
      d.rgb(SEL+i,c);d.led(MUTE+i,!!sh&&on);d.led(SOLO+i,live&&i===ml);if(!this.held(i))d.fader(i,this.vis[i])}
    const n=live?Math.ceil(this.left/45*8):0;NAV.forEach((b,k)=>d.led(b,k<n));HULL.forEach((b,k)=>d.rgb(b,live&&this.left<8&&on?[127,0,0]:[0,0,0]));MIX.forEach(b=>d.rgb(b,[0,0,0]));
    d.led(PLAY,!live&&int(t*2)%2===0);d.led(STOP,!live);d.led(REC,false);d.led(LOOP,false);d.led(MUTECLR,!this.s.on)}
  // Page: the main picture. 1600 x 860
  paint(g){const X=x=>x*200,Y=y=>800-y*165,t=this.t,q=this.quake,W=1600,H=860;g.save();
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#17324a');sky.addColorStop(.65,'#d2785a');sky.addColorStop(1,'#f3c27a');g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.fillStyle='#ffe3a8';g.beginPath();g.arc(1180,430,95,0,7);g.fill();
    for(const[a,c,p]of[[330,'#8d5560',.6],[230,'#5b3d52',1.1]]){g.fillStyle=c;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=20)g.lineTo(x,H-a-70*sin(x*.004*p+p*9)-35*sin(x*.011+p*4));g.lineTo(W,H);g.fill()}
    if(this.shake>0)g.translate((this.rnd()-.5)*36*this.shake,(this.rnd()-.5)*36*this.shake);
    g.beginPath();g.moveTo(-40,H+40);for(let x=-40;x<=W+40;x+=8)g.lineTo(x,Y(this.at(x/200)));g.lineTo(W+40,H+40);g.closePath();g.fillStyle='#1d2130';g.fill();g.lineWidth=9;g.strokeStyle='#54d6a4';g.stroke();
    g.textAlign='center';g.textBaseline='middle';
    for(const i of R8){const x=X(i+.5),y=Y(this.at(i+.5)),sh=q?.lanes.includes(i);if(sh&&int(t*10)%2===0){g.fillStyle='rgba(255,70,60,.38)';g.fillRect(X(i),0,200,H)}
      g.fillStyle=this.held(i)?'#ffb840':sh?'#ff5a4c':'#54d6a4';g.beginPath();g.roundRect(x-26,y+16,52,20,8);g.fill();g.fillStyle='#8f97ab';g.font='600 26px "Segoe UI",sans-serif';if(y+66<H)g.fillText(i+1,x,y+60)
      if(sh&&this.state==='play'){g.fillStyle='#fff';g.font='700 38px "Segoe UI",sans-serif';g.fillText('HOLD',x,y-60)}}
    if(this.state!=='over'){const y=Y(this.gem.y)+7*sin(t*3),x=X(this.gem.x),w=26*Math.cos(t*2);g.fillStyle='#7df3ff';g.beginPath();g.moveTo(x,y-34);g.lineTo(x+w,y);g.lineTo(x,y+34);g.lineTo(x-w,y);g.fill();g.strokeStyle='#e8fdff';g.lineWidth=4;g.beginPath();g.moveTo(x,y-34);g.lineTo(x+26,y);g.lineTo(x,y+34);g.lineTo(x-26,y);g.closePath();g.stroke()}
    this.trail.forEach(([x,y],k)=>{g.fillStyle=`rgba(255,255,255,${k/70})`;g.beginPath();g.arc(X(x),Y(y)-30,30*k/16,0,7);g.fill()});
    {const x=X(this.mx),y=Y(this.my)-32;g.fillStyle='#fff6e3';g.beginPath();g.arc(x,y,32,0,7);g.fill();g.strokeStyle='#e8604c';g.lineWidth=9;g.beginPath();const a=this.mx*200/32;g.moveTo(x-28*Math.cos(a),y-28*sin(a));g.lineTo(x+28*Math.cos(a),y+28*sin(a));g.stroke()}
    for(const p of this.parts){g.fillStyle=`rgba(160,247,255,${clamp(p.life*2)})`;g.fillRect(X(p.x)-5,Y(p.y)-5,10,10)}
    if(this.say&&t-this.say.t<1){g.fillStyle='#fff';g.font='700 40px "Segoe UI",sans-serif';g.fillText(this.say.s,clamp(X(this.say.x),150,1450),Y(this.say.y)-50-60*(t-this.say.t))}
    g.restore();g.textBaseline='alphabetic';g.fillStyle='#fff';
    if(this.state==='play'){g.textAlign='left';g.font='700 60px "Segoe UI",sans-serif';g.fillText(this.score,40,80);g.textAlign='right';g.fillStyle=this.left<8?'#ff8a7a':'#fff';g.fillText(Math.ceil(this.left)+' s',1560,80)}
    else{g.textAlign='center';g.font='800 150px "Segoe UI",sans-serif';g.fillText(this.state==='over'?this.score:'TREMOR',800,235);g.font='600 40px "Segoe UI",sans-serif';g.fillText(this.state==='over'?(this.newbest?'New best! ':'Best '+this.best+'. ')+'Press Play to go again':'Press Play to start',800,305)}}
}
Arcade.register({id:'tremor',title:'TREMOR',tagline:'The faders are the ground. Roll a marble to the gems while earthquakes shove your hills around.',
  how:[['Tilt the land','Raise and lower faders to roll the marble into each gem. Every gem adds time, but less and less.'],['Launch it','Snap a fader up under the marble to throw it. Airborne gems are worth more.'],['Hold on','When lanes flash red, a tremor is coming. Grab those faders or the motors will move them.']],
  create:x=>new Tremor(x),
  test:()=>{const res=[];for(let s=1;s<=8;s++){let k=s*7919;const rnd=()=>(k=(k*48271)%2147483647)/2147483647,g=new Tremor({dev:new Device(null),sound:{...HUSH},exit(){}},{test:true,rnd});g.on({type:'press',n:PLAY});if(g.state!=='play')throw Error('start');let n=0;
      while(g.state==='play'&&g.t<600){if(n++%4===0)for(const i of R8){const low=clamp((g.gem.y-.3)/TOP),v=low+(1-low)*Math.abs(i+.5-g.gem.x)/Math.max(g.gem.x-.5,7.5-g.gem.x);g.h[i]+=clamp(v-g.h[i],-.12,.12)}   // simple player: build a valley around the gem
        g.step(1/30);g.draw();if(![g.mx,g.my,g.vx,g.vy].every(Number.isFinite)||g.mx<0||g.mx>8)throw Error('physics')}
      if(g.state!=='over')throw Error('never ends');if(g.score<300)throw Error('marble got stuck, seed '+s);res.push([g.score,int(g.t),g.quakes,g.state])}return res}});
}
