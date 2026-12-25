'use strict';
/* A small 3D engine (WebGL 2) for page games. One hidden GL canvas is shared by every game and tile; the result is copied onto the 2D pen.
   SPACE   metres, y up. Yaw 0 looks toward -z, +yaw turns right, +pitch looks up, +roll dips the right wing. An object's front is -z.
   COLOUR  '#rrggbb', or [r,g,b] 0..1 (values above 1 glow brighter).
   MESH    const b=new Geo(); b.col('#884422').box(0,1,0, 2,2,2); const m=b.mesh({tex}); build once, lazily, and keep it (G3.once(name,fn)).
   FRAME   in art(g):  G3.begin({eye,yaw,pitch,roll,...});  G3.draw(m,{p,yaw,...});  G3.dot/beam/sprite(...);  G3.end(g);  then draw the 2D HUD on g.
   begin options: eye [x,y,z] | yaw pitch roll (or R, a mat3) | look:[x,y,z] aims at a point | fov (vertical radians, 1.15) | near .05 far 300
     sun:{dir:[x,y,z] toward the sun, c:colour, k:strength} | amb:colour from above | gnd:colour from below | fog:[colour,density] (0.02 light, 0.15 thick)
     sky:{top,mid,low, clouds:0..1, stars:0..1} or omit for plain fog colour | shadow:[x,y,z,radius] turns on sun shadows around that point
     lights:[{p,c,r}] point lights, any number (the 12 that matter most are used) | head:{c,k,cone} a lamp at the eye | bloom:.6 | expo:1 | tint:[colour,amount] | pixel:3 chunky pixels | time
   draw options: p | yaw pitch roll or R | s number or [x,y,z] | c tint colour | glow 0..1+ self-lit | a alpha<1 = see-through | add:true additive | cast:false no shadow | mat:'water'|'flat'
   G3.project([x,y,z]) after begin gives [screenX,screenY,depth] in 1600x860 HUD units, or null when behind the eye. */
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mad:(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
// 3x3 matrices, row major: M3.rot(yaw,pitch,roll), M3.mul(A,B), M3.ap(A,v) = A*v, M3.T(A)
const M3={id:[1,0,0,0,1,0,0,0,1],mul(a,b){const o=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)o.push(a[r*3]*b[c]+a[r*3+1]*b[c+3]+a[r*3+2]*b[c+6]);return o},ap:(a,v)=>[a[0]*v[0]+a[1]*v[1]+a[2]*v[2],a[3]*v[0]+a[4]*v[1]+a[5]*v[2],a[6]*v[0]+a[7]*v[1]+a[8]*v[2]],T:a=>[a[0],a[3],a[6],a[1],a[4],a[7],a[2],a[5],a[8]],
  rx(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,-s,0,s,c]},ry(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,s,0,1,0,-s,0,c]},rz(a){const c=Math.cos(a),s=Math.sin(a);return[c,-s,0,s,c,0,0,0,1]},
  rot(y=0,p=0,r=0){let m=M3.ry(-y);if(p)m=M3.mul(m,M3.rx(p));if(r)m=M3.mul(m,M3.rz(-r));return m},
  look(d,up=[0,1,0]){const f=V.norm(d);let r=V.cross(f,up);if(V.len(r)<1e-4)r=[1,0,0];r=V.norm(r);const u=V.cross(r,f);return[r[0],u[0],-f[0],r[1],u[1],-f[1],r[2],u[2],-f[2]]},      // front (-z) along d
  tidy(m){const f=V.norm([-m[2],-m[5],-m[8]]);return M3.look(f,[m[1],m[4],m[7]])}};
const col3=c=>{if(typeof c!=='string')return c||[1,1,1];return col3.c[c]??=[1,3,5].map(i=>parseInt(c.length<7?c[(i+1)/2]+c[(i+1)/2]:c.substr(i,2),16)/255)};col3.c={};
// ---------- mesh builder: every shape joins the same mesh, in the current colour and place ----------
class Geo{
  constructor(){this.v=[];this.c=[1,1,1];this.g=0;this.P=[0,0,0];this.R=null;this.S=[1,1,1];this.uv=1}
  col(c,glow=0){this.c=col3(c);this.g=glow;return this}
  at(p=[0,0,0],yaw=0,pitch=0,roll=0,s=1){this.P=p;this.R=yaw||pitch||roll?M3.rot(yaw,pitch,roll):null;this.S=typeof s==='number'?[s,s,s]:s;return this}   // place for the shapes that follow
  T(p){p=[p[0]*this.S[0],p[1]*this.S[1],p[2]*this.S[2]];if(this.R)p=M3.ap(this.R,p);return V.add(p,this.P)}
  N(n){n=[n[0]/this.S[0],n[1]/this.S[1],n[2]/this.S[2]];if(this.R)n=M3.ap(this.R,n);return V.norm(n)}
  vert(p,n,u,v,c=this.c){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],this.g,u,v)}
  tri(a,b,c,ta=[0,0],tb=[1,0],tc=[0,1],ns){a=this.T(a);b=this.T(b);c=this.T(c);const n=ns?null:V.norm(V.cross(V.sub(b,a),V.sub(c,a)));[[a,ta],[b,tb],[c,tc]].forEach(([p,t],i)=>this.vert(p,ns?this.N(ns[i]):n,t[0],t[1]));return this}   // counter-clockwise from outside
  quad(a,b,c,d,t=[0,0,1,1]){const[u,v,U,W]=t;this.tri(a,b,c,[u,W],[U,W],[U,v]);return this.tri(a,c,d,[u,W],[U,v],[u,v])}                                                                         // a b c d: bottom left, bottom right, top right, top left. t: [u0,v0,u1,v1]
  // centre x,y,z and full size w,h,d. uv repeats every `this.uv` metres. skip: string of faces to leave out, from "xXyYzZ" (small = negative side)
  box(x,y,z,w,h,d,skip=''){const X=x+w/2,Y=y+h/2,Z=z+d/2,q=this.uv;x-=w/2;y-=h/2;z-=d/2;const u=(a,b,c,e,W,H,k)=>{if(!skip.includes(k))this.quad(a,b,c,e,[0,0,W/q,H/q])};
    u([x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z],w,h,'Z');u([X,y,z],[x,y,z],[x,Y,z],[X,Y,z],w,h,'z');u([X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z],d,h,'X');u([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],d,h,'x');u([x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z],w,d,'Y');u([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],w,d,'y');return this}
  // spin a profile [[radius,y],...] (bottom to top) round the y axis. smooth: soft shading
  lathe(pr,n=12,x=0,y=0,z=0,smooth=true){const N=pr.map((_,i)=>{const a=pr[Math.max(0,i-1)],b=pr[Math.min(pr.length-1,i+1)];return V.norm([b[1]-a[1],a[0]-b[0],0])});
    for(let k=0;k<n;k++){const A=k/n*TAU,B=(k+1)/n*TAU,q=(r,h,a)=>[x+r*Math.sin(a),y+h,z+r*Math.cos(a)],nn=(m,a)=>[m[0]*Math.sin(a),m[1],m[0]*Math.cos(a)];
      for(let i=0;i<pr.length-1;i++){const[r,h]=pr[i],[s,j]=pr[i+1],a=q(r,h,A),b=q(r,h,B),c=q(s,j,B),d=q(s,j,A),t=[k/n*4,(k+1)/n*4,i/(pr.length-1),(i+1)/(pr.length-1)];
        const f=smooth?[nn(N[i],A),nn(N[i],B),nn(N[i+1],B),nn(N[i+1],A)]:null;if(r>1e-5)this.tri(a,b,c,[t[0],t[2]],[t[1],t[2]],[t[1],t[3]],f&&[f[0],f[1],f[2]]);if(s>1e-5)this.tri(a,c,d,[t[0],t[2]],[t[1],t[3]],[t[0],t[3]],f&&[f[0],f[2],f[3]])}}return this}
  cyl(x,y,z,r0,r1,h,n=12,caps=true,smooth=true){this.lathe([[r0,0],[r1,h]],n,x,y,z,smooth);if(caps){if(r0)this.lathe([[0,0],[r0,0]],n,x,y,z,false);if(r1)this.lathe([[r1,h],[0,h]],n,x,y,z,false)}return this}              // stands on y
  ball(x,y,z,r,n=12,smooth=true){const m=Math.max(3,n>>1);return this.lathe(Array.from({length:m+1},(_,i)=>{const a=-Math.PI/2+i/m*Math.PI;return[i%m?r*Math.cos(a):0,r*Math.sin(a)]}),n,x,y,z,smooth)}
  rock(x,y,z,r,rnd=Math.random,n=7,rough=.35){const m=5,P=[];for(let i=0;i<=m;i++){P.push([]);for(let k=0;k<n;k++){const a=-Math.PI/2+i/m*Math.PI,q=r*(1-rough*rnd()),b=(k+(i%2)*.5)/n*TAU;P[i].push(i%m?[x+q*Math.cos(a)*Math.sin(b),y+q*Math.sin(a),z+q*Math.cos(a)*Math.cos(b)]:k?P[i][0]:[x,y+q*Math.sin(a),z])}}
    for(let i=0;i<m;i++)for(let k=0;k<n;k++){const l=(k+1)%n,a=P[i][k],b=P[i][l],c=P[i+1][l],d=P[i+1][k];if(i)this.tri(a,b,c);if(i<m-1)this.tri(a,c,d);if(!i)this.tri(a,c,d)}return this}
  tube(pts,r,n=8,closed=false){const L=pts.length,rad=typeof r==='function'?r:()=>r,rings=pts.map((p,i)=>{const a=pts[closed?(i+L-1)%L:Math.max(0,i-1)],b=pts[closed?(i+1)%L:Math.min(L-1,i+1)],R=M3.look(V.sub(b,a),Math.abs(V.norm(V.sub(b,a))[1])>.95?[1,0,0]:[0,1,0]);return Array.from({length:n},(_,k)=>{const d=M3.ap(R,[Math.cos(k/n*TAU),Math.sin(k/n*TAU),0]);return[V.mad(p,d,rad(i/(L-1))),d]})});
    for(let i=0;i<(closed?L:L-1);i++)for(let k=0;k<n;k++){const l=(k+1)%n,A=rings[i],B=rings[(i+1)%L],a=A[k],b=A[l],c=B[l],d=B[k];this.tri(a[0],b[0],c[0],[k/n,i],[l/n,i],[l/n,i+1],[a[1],b[1],c[1]]);this.tri(a[0],c[0],d[0],[k/n,i],[l/n,i+1],[k/n,i+1],[a[1],c[1],d[1]])}return this}
  // height field: f(i,k) gives [x,y,z] or [x,y,z,colour] for i 0..nx, k 0..nz, with x growing in i and z growing in k. Smooth when smooth is true
  field(nx,nz,f,smooth=true){const G=[];for(let i=0;i<=nx;i++){G.push([]);for(let k=0;k<=nz;k++)G[i].push(f(i,k))}const nm=(i,k)=>V.norm(V.cross(V.sub(G[i][Math.min(nz,k+1)],G[i][Math.max(0,k-1)]),V.sub(G[Math.min(nx,i+1)][k],G[Math.max(0,i-1)][k])));
    const keep=this.c,q=this.uv,put=(p,n)=>{this.vert(this.T(p),this.N(n),p[0]/q,p[2]/q,p[3]?col3(p[3]):keep)};
    for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const t=(a,b,c)=>{const[p,r,s]=[a,b,c].map(([x,y])=>G[x][y]),n=V.norm(V.cross(V.sub(r,p),V.sub(s,p)));put(p,smooth?nm(...a):n);put(r,smooth?nm(...b):n);put(s,smooth?nm(...c):n)};t([i,k],[i,k+1],[i+1,k+1]);t([i,k],[i+1,k+1],[i+1,k])}return this}
  mesh(o={}){return{data:new Float32Array(this.v),n:this.v.length/12,tex:o.tex||null,both:!!o.both}}                                    // both: show both sides (leaves, cloth)
}
const G3=(()=>{
  let gl=null,cv=null,dead=false,PR={},blank=null,quadV=null,sh=null,F=null,Q=[],D=[],camera=null,opt=null;const sized={},cache={},SW=2048;
  const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aT;
uniform mat4 uVP;uniform mat3 uR;uniform vec3 uPos,uS;uniform mat4 uSh;out vec3 vP,vN;out vec4 vC,vL;out vec2 vT;
void main(){vP=uR*(aP*uS)+uPos;vN=uR*(aN/uS);vC=aC;vT=aT;vL=uSh*vec4(vP+normalize(vN)*.03,1.);gl_Position=uVP*vec4(vP,1.);}`;
  const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
uniform vec3 kTop,kMid,kLow,uSun,uSunC;uniform float uTime;uniform vec2 kX;
vec3 skyc(vec3 d,float full){float h=d.y;vec3 c=h>0.?mix(kMid,kTop,pow(min(h,1.),.55)):mix(kMid,kLow,min(1.,-h*5.));float s=max(0.,dot(d,uSun));c+=uSunC*(pow(s,900.)*8.*full+pow(s,24.)*.16);
 if(h>.02&&kX.x>0.){vec2 q=d.xz/(h+.12)*1.1+uTime*.012;float f=smoothstep(1.-kX.x*.75,1.15,fb(q)+.35);c=mix(c,kMid*1.1+uSunC*.12+.06,f*smoothstep(.02,.2,h));}
 if(kX.y>0.&&full>.5){vec2 q=vec2(atan(d.x,d.z)*60.,d.y*90.);vec2 i=floor(q);float r=h2(i);vec2 o=fract(q)-.5;c+=kX.y*step(.965,r)*smoothstep(.22,.0,length(o))*(.5+.5*sin(uTime*2.+r*90.));}return c;}`;
  const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vN;in vec4 vC,vL;in vec2 vT;out vec4 o;
uniform sampler2D uTex;uniform sampler2DShadow uSM;uniform vec3 uEye,uFwd,uAmb,uGnd,uFog;uniform vec4 uTint;uniform vec3 uM;uniform float uFogK,uShOn,uSkyOn;uniform vec4 uLP[12];uniform vec3 uLC[12];uniform int uNL;uniform vec3 uHead;uniform float uCone;
${NOISE}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
void main(){vec4 t=texture(uTex,vT);if(t.a<.35)discard;vec3 base=lin(vC.rgb)*lin(t.rgb)*lin(uTint.rgb);float glow=vC.a+uM.x;float al=uTint.a*t.a;vec3 n=normalize(vN);vec3 e=uEye-vP;float d=length(e);e/=d;if(!gl_FrontFacing)n=-n;
 if(uM.y>1.5){o=vec4(base*(1.+glow),al);if(uM.z>.5){o.rgb*=exp(-pow(d*uFogK,1.5));}else{float f=1.-exp(-pow(d*uFogK,1.5));o.rgb=mix(o.rgb,uFog,f);}return;}
 float sh=1.;if(uShOn>.5){vec3 l=vL.xyz/vL.w*.5+.5;if(l.x>0.&&l.x<1.&&l.y>0.&&l.y<1.&&l.z<1.){sh=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)sh+=texture(uSM,vec3(l.xy+vec2(x,y)/${SW}.,l.z-.0012));sh/=9.;vec2 q=abs(l.xy-.5)*2.;sh=mix(sh,1.,smoothstep(.85,1.,max(q.x,q.y)));}}
 if(uM.y>.5){vec2 q=vP.xz;float T=uTime;vec2 g=vec2(0.);for(int i=0;i<4;i++){float a=float(i)*1.9+.4,f=.45*pow(1.9,float(i));vec2 k=vec2(cos(a),sin(a));g+=k*cos(dot(q,k)*f+T*(1.1+float(i)*.35)+n2(q*.3)*3.)*.075;}g+=(vec2(n2(q*2.+T*.6),n2(q*2.-T*.5+9.))-.5)*.16;g*=1./(1.+d*.02);n=normalize(vec3(-g.x,1.,-g.y));
  float fr=.04+.96*pow(1.-max(0.,dot(n,e)),5.);vec3 r=reflect(-e,n);r.y=abs(r.y);vec3 rf=uSkyOn>.5?skyc(r,0.):uFog*1.5;vec3 c=mix(base*(uAmb*.8+uSunC*max(0.,uSun.y)*.5*sh+.02),rf,fr);c+=uSunC*pow(max(0.,dot(r,uSun)),260.)*2.5*sh;for(int i=0;i<uNL;i++){vec3 L=uLP[i].xyz-vP;float D=length(L);float a=max(0.,1.-D*D/(uLP[i].w*uLP[i].w));c+=uLC[i]*a*a*(pow(max(0.,dot(r,L/D)),40.)+base*.5);}
  float f=1.-exp(-pow(d*uFogK,1.5));vec3 fc=uSkyOn>.5?skyc(normalize(vec3(-e.x,max(-e.y,.0),-e.z)),0.):uFog;o=vec4(mix(c,fc,f),mix(al,1.,fr));return;}
 vec3 c=base*mix(uGnd,uAmb,n.y*.5+.5);c+=base*uSunC*max(0.,dot(n,uSun))*sh;
 for(int i=0;i<uNL;i++){vec3 L=uLP[i].xyz-vP;float D=length(L);float a=max(0.,1.-D*D/(uLP[i].w*uLP[i].w));if(a>0.){L/=D;vec3 H=normalize(L+e);c+=uLC[i]*a*a*(base*(max(0.,dot(n,L))*.85+.15)+.10*pow(max(0.,dot(n,H)),28.));}}
 if(uHead.r+uHead.g+uHead.b>0.){float k=smoothstep(uCone,mix(uCone,1.,.55),dot(-e,uFwd))+.10;c+=uHead*base*k*max(.08,dot(n,e))*14./(9.+d*d*.35);}
 c+=base*glow*2.2;float f=1.-exp(-pow(d*uFogK,1.5));vec3 fc=uSkyOn>.5?skyc(normalize(vec3(-e.x,max(-e.y,.0),-e.z)),0.):uFog;o=vec4(mix(c,fc,f*(1.-min(.6,glow*.5))),al);}`;
  const QV=`#version 300 es
layout(location=0)in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,.99999,1.);}`;
  const SKY=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform mat3 uR;uniform vec2 uK;${NOISE}void main(){vec3 d=normalize(uR*vec3((v*2.-1.)*uK,-1.));o=vec4(skyc(d,1.),1.);}`;
  const BL=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uT;uniform vec2 uD;uniform float uB;void main(){vec3 c=vec3(0.);float w[5]=float[](.227,.194,.121,.054,.016);for(int i=-4;i<5;i++){vec3 q=texture(uT,v+uD*float(i)).rgb;if(uB>0.){float l=max(q.r,max(q.g,q.b));q=min(q*smoothstep(uB,uB*2.2,l),vec3(9.));}c+=q*w[abs(i)];}o=vec4(c,1.);}`;
  const FN=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uT,uB,uB2;uniform vec4 uX;uniform vec4 uTint;void main(){vec3 c=texture(uT,v).rgb+(texture(uB,v).rgb*.6+texture(uB2,v).rgb*.8)*uX.x;c*=uX.y;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));c=mix(c,uTint.rgb,uTint.a);vec2 q=v-.5;c*=1.-dot(q,q)*uX.z;o=vec4(c,1.);}`;
  const DS=`#version 300 es
precision highp float;uniform sampler2D uTex;in vec2 vT;void main(){if(texture(uTex,vT).a<.5)discard;}`;
  const PV=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;layout(location=2)in vec2 aT;uniform mat4 uVP;out vec4 vC;out vec2 vT;void main(){vC=aC;vT=aT;gl_Position=uVP*vec4(aP,1.);}`;
  const PF=`#version 300 es
precision highp float;in vec4 vC;in vec2 vT;out vec4 o;void main(){float d=vT.y>5.?abs(vT.x):length(vT);float a=max(0.,1.-d);a=a*a*(1.+2.*a*a);o=vec4(pow(max(vC.rgb,0.),vec3(2.2))*a*vC.a,1.);}`;
  function prog(n,v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(n+': '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(n+': '+gl.getProgramInfoLog(p));
    const u={};for(let i=0,k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<k;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name)}return PR[n]={p,u}}
  function init(){if(gl||dead)return!!gl;try{cv=new OffscreenCanvas(1600,860);gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('no WebGL 2');
      cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;PR={};for(const k in sized)delete sized[k];for(const k in cache){cache[k].vao=null;cache[k].t=null}});
      hdr=!!gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');prog('main',VS,FS);prog('sky',QV,SKY);prog('blur',QV,BL);prog('fin',QV,FN);prog('depth',VS,DS);prog('dots',PV,PF);
      quadV=gl.createVertexArray();gl.bindVertexArray(quadV);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
      F={vao:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(F.vao);gl.bindBuffer(gl.ARRAY_BUFFER,F.b);[[0,3,0],[1,4,12],[2,2,28]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
      sh={f:gl.createFramebuffer(),t:gl.createTexture()};gl.bindTexture(gl.TEXTURE_2D,sh.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SW,SW);for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      gl.bindFramebuffer(gl.FRAMEBUFFER,sh.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sh.t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return true}
    catch(e){console.error('G3',e);gl=null;dead=String(e.message||e);return false}}
  let hdr=false;
  function target(w,h){return sized[w+'x'+h]??=(()=>{const fm=hdr?gl.RGBA16F:gl.RGBA8,T=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,fm,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
    const R=(f,a)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r)},ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);R(fm,gl.COLOR_ATTACHMENT0);R(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
    const q=k=>[Math.max(2,Math.ceil(w/k)),Math.max(2,Math.ceil(h/k))];return{w,h,ms,res:T(w,h),a:T(...q(4)),b:T(...q(4)),c:T(...q(12)),d:T(...q(12))}})()}
  function vao(m){if(m.vao)return m.vao;m.vao=gl.createVertexArray();gl.bindVertexArray(m.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,m.data,gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24],[3,2,40]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,48,o)});return m.vao}
  function tex(t){if(!t)return blank;if(!t.t||t.gen!==gl){t.gen=gl;t.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,t.cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,t.crisp?gl.NEAREST:gl.LINEAR);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,8)}
    else if(t.dirty){gl.bindTexture(gl.TEXTURE_2D,t.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,t.cv);gl.generateMipmap(gl.TEXTURE_2D)}t.dirty=false;return t.t}
  const m4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[r+4]*b[c*4+1]+a[r+8]*b[c*4+2]+a[r+12]*b[c*4+3];return o};          // column major
  const view=(R,e)=>{const t=M3.ap(M3.T(R),e);return new Float32Array([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,-t[0],-t[1],-t[2],1])};
  const L=(c,k=1)=>col3(c).map(x=>Math.pow(Math.max(0,x),2.2)*k),col=R=>new Float32Array([R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]]);
  const me={V,
    get ok(){return init()},
    once(k,f){return cache[k]??=f()},                                                     // G3.once('mygame.wall',()=>new Geo()....mesh())
    // a texture drawn with canvas code. crisp: hard square pixels. Call t.redraw(fn) to change it later
    tex(name,w,h,paint,o={}){return cache['t:'+name]??=(()=>{const c=new OffscreenCanvas(w,h),g=c.getContext('2d');paint(g,w,h);return{cv:c,g,crisp:!!o.crisp,t:null,redraw(f){f(g,w,h);this.dirty=true}}})()},
    begin(o){opt=o;Q=[];D=[];const e=o.eye||[0,1.6,0],R=o.R||(o.look?M3.look(V.sub(o.look,e)):M3.rot(o.yaw,o.pitch,o.roll)),f=o.fov||1.15,n=o.near||.05,r=o.far||300,k=1/Math.tan(f/2),as=1600/860;
      const P=new Float32Array([k/as,0,0,0,0,k,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]);camera={e,R,k,as,VP:m4(P,view(R,e)),f:M3.ap(R,[0,0,-1])}},
    get cam(){return camera},
    draw(m,o={}){Q.push([m,o])},
    dot(p,size,c='#fff',a=1){D.push([0,p,size,col3(c),a])},                               // a soft glowing round spark
    beam(a,b,w,c='#fff',k=1){D.push([1,a,b,w,col3(c),k])},                                // a glowing line
    sprite(t,p,w,h,o={}){const R=camera.R,q=o.upright?M3.rot(Math.atan2(camera.f[0],-camera.f[2])):R;me.draw(cache['s:quad']??=new Geo().quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]).mesh({both:true}),{...o,p,R:q,s:[w,h,1],tex:t,cast:false})},   // a picture that always faces you. upright keeps it standing
    project(p){const d=M3.ap(M3.T(camera.R),V.sub(p,camera.e)),z=-d[2];return z<.05?null:[800+d[0]/z*camera.k/camera.as*800,430-d[1]/z*camera.k*430,z]},
    end(g){const o=opt;if(!init()){rect(g,0,0,1600,860,'#120c22');txt(g,'This game needs 3D graphics (WebGL 2), which this browser has turned off.',800,430,36);return}
      let cw=Math.min(1600,g.canvas.width),W=cw,H=Math.round(W*860/1600);if(o.pixel&&cw>900){W=Math.round(1600/o.pixel);H=Math.round(860/o.pixel)}const T=target(W,H),time=o.time||0;
      const sd=V.norm(o.sun?.dir||[.4,.8,.3]),sc=o.sun?L(o.sun.c||'#fff',(o.sun.k??1)*1.45):[0,0,0],fog=L(o.fog?.[0]||'#000');let SM=null;
      if(o.shadow&&o.sun){const[x,y,z,r]=o.shadow,Rl=M3.look(V.mul(sd,-1),Math.abs(sd[1])>.98?[0,0,1]:[0,1,0]),tx=2*r/SW,ll=M3.ap(M3.T(Rl),[x,y,z]),c=M3.ap(Rl,[Math.round(ll[0]/tx)*tx,Math.round(ll[1]/tx)*tx,ll[2]]),e=V.mad(c,sd,r*3),nn=.1,ff=r*6;
        SM=m4(new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(ff-nn),0,0,0,-(ff+nn)/(ff-nn),1]),view(Rl,e));gl.bindFramebuffer(gl.FRAMEBUFFER,sh.f);gl.viewport(0,0,SW,SW);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
        const p=PR.depth;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,SM);if(p.u.uTex)gl.uniform1i(p.u.uTex,0);gl.activeTexture(gl.TEXTURE0);for(const[m,q]of Q)if(q.cast!==false&&!q.add&&!(q.a<1)&&q.mat!=='water'){gl.bindTexture(gl.TEXTURE_2D,tex(q.tex||m.tex));place(p,q);gl.bindVertexArray(vao(m));gl.drawArrays(gl.TRIANGLES,0,m.n)}gl.disable(gl.POLYGON_OFFSET_FILL)}
      gl.bindFramebuffer(gl.FRAMEBUFFER,T.ms);gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(fog[0],fog[1],fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const C=camera,skyU=p=>{const s=o.sky||{};gl.uniform3fv(p.u.kTop,L(s.top||'#000'));gl.uniform3fv(p.u.kMid,L(s.mid||'#000'));gl.uniform3fv(p.u.kLow,L(s.low||s.mid||'#000'));gl.uniform3fv(p.u.uSun,sd);gl.uniform3fv(p.u.uSunC,sc);gl.uniform1f(p.u.uTime,time);gl.uniform2f(p.u.kX,s.clouds||0,s.stars||0)};
      const p=PR.main,u=p.u;gl.useProgram(p.p);skyU(p);gl.uniformMatrix4fv(u.uVP,false,C.VP);gl.uniformMatrix4fv(u.uSh,false,SM||C.VP);gl.uniform1i(u.uTex,0);gl.uniform1i(u.uSM,1);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,sh.t);gl.activeTexture(gl.TEXTURE0);gl.uniform1f(u.uShOn,SM?1:0);gl.uniform1f(u.uSkyOn,o.sky?1:0);
      gl.uniform3fv(u.uEye,C.e);gl.uniform3fv(u.uFwd,C.f);gl.uniform3fv(u.uAmb,L(o.amb||'#889'));gl.uniform3fv(u.uGnd,L(o.gnd||o.amb||'#445'));gl.uniform3fv(u.uFog,fog);gl.uniform1f(u.uFogK,o.fog?.[1]||0);gl.uniform3fv(u.uHead,o.head?L(o.head.c||'#fff',o.head.k??1):[0,0,0]);gl.uniform1f(u.uCone,o.head?.cone??.75);
      const ls=(o.lights||[]).map(l=>[V.dist(l.p,C.e)-l.r+(V.dot(V.sub(l.p,C.e),C.f)<-l.r?40:0),l]).sort((a,b)=>a[0]-b[0]).slice(0,12).map(a=>a[1]);gl.uniform1i(u.uNL,ls.length);if(ls.length){gl.uniform4fv(u.uLP,ls.flatMap(l=>[...l.p,l.r]));gl.uniform3fv(u.uLC,ls.flatMap(l=>L(l.c,2.2*(l.k??1))))}
      const solid=[],clear=[];for(const q of Q)(q[1].add||q[1].a<1||q[1].mat==='water'?clear:solid).push(q);
      const one=([m,q])=>{gl.bindTexture(gl.TEXTURE_2D,tex(q.tex||m.tex));place(p,q);const c=col3(q.c||'#fff');gl.uniform4f(u.uTint,c[0],c[1],c[2],q.a??1);gl.uniform3f(u.uM,q.glow||0,q.mat==='water'?1:q.mat==='flat'||q.add?2:0,q.add?1:0);if(m.both)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);gl.bindVertexArray(vao(m));gl.drawArrays(gl.TRIANGLES,0,m.n)};
      solid.forEach(one);
      if(o.sky){const s=PR.sky;gl.useProgram(s.p);skyU(s);gl.uniformMatrix3fv(s.u.uR,false,col(C.R));gl.uniform2f(s.u.uK,C.as/C.k,1/C.k);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.bindVertexArray(quadV);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS)}
      gl.enable(gl.BLEND);gl.depthMask(false);gl.useProgram(p.p);clear.sort((a,b)=>V.dist(b[1].p||[0,0,0],C.e)-V.dist(a[1].p||[0,0,0],C.e)).forEach(q=>{if(q[1].add)gl.blendFunc(gl.SRC_ALPHA,gl.ONE);else gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);one(q)});
      if(D.length){const v=[],X=[C.R[0],C.R[3],C.R[6]],Y=[C.R[1],C.R[4],C.R[7]],put=(p,c,a,s,t)=>v.push(p[0],p[1],p[2],c[0],c[1],c[2],a,s,t);
        for(const d of D){let q,c,a,T4;if(d[0]===0){const[,p,s,cc,aa]=d;c=cc;a=aa;q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>V.mad(V.mad(p,X,x*s),Y,y*s));T4=[[-1,-1],[1,-1],[1,1],[-1,1]]}
          else{const[,A,B,w,cc,k]=d;c=cc;a=k;const side=V.mul(V.norm(V.cross(V.sub(B,A),V.sub(V.lerp(A,B,.5),C.e))),w);q=[V.sub(A,side),V.add(A,side),V.add(B,side),V.sub(B,side)];T4=[[-1,9],[1,9],[1,9],[-1,9]]}
          for(const i of[0,1,2,0,2,3])put(q[i],c,a,...T4[i])}
        const s=PR.dots;gl.useProgram(s.p);gl.uniformMatrix4fv(s.u.uVP,false,C.VP);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.CULL_FACE);gl.bindVertexArray(F.vao);gl.bindBuffer(gl.ARRAY_BUFFER,F.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,v.length/9)}
      gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.res.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      gl.bindVertexArray(quadV);const bl=PR.blur;gl.useProgram(bl.p);gl.uniform1i(bl.u.uT,0);const B=(src,dst,x,y,b)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform2f(bl.u.uD,x,y);gl.uniform1f(bl.u.uB,b);gl.drawArrays(gl.TRIANGLES,0,3)};
      B(T.res,T.a,1/T.a.w,0,hdr?1.05:.7);B(T.a,T.b,0,1/T.a.h,0);B(T.b,T.c,1/T.c.w,0,0);B(T.c,T.d,0,1/T.c.h,0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,860-H,W,H);const f=PR.fin;gl.useProgram(f.p);[[T.res.t,'uT'],[T.b.t,'uB'],[T.d.t,'uB2']].forEach(([t,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(f.u[n],i)});gl.activeTexture(gl.TEXTURE0);
      const tc=o.tint?col3(o.tint[0]):[0,0,0];gl.uniform4f(f.u.uX,o.bloom??.6,o.expo??1,o.vignette??.5,0);gl.uniform4f(f.u.uTint,tc[0],tc[1],tc[2],o.tint?clamp(o.tint[1]):0);gl.drawArrays(gl.TRIANGLES,0,3);for(let i=1;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,i===1?null:null)}gl.activeTexture(gl.TEXTURE0);
      const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=!(o.pixel&&cw>900);g.drawImage(cv,0,0,W,H,0,0,1600,860);g.imageSmoothingEnabled=sm;me.stats={draws:Q.length,dots:D.length}}};
  function place(p,q){const s=q.s??1;gl.uniformMatrix3fv(p.u.uR,false,col(q.R||(q.yaw||q.pitch||q.roll?M3.rot(q.yaw,q.pitch,q.roll):M3.id)));gl.uniform3fv(p.u.uPos,q.p||[0,0,0]);gl.uniform3fv(p.u.uS,typeof s==='number'?[s,s,s]:s)}
  return me})();
