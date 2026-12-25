import bpy,bmesh,sys,os,numpy as np
from math import *
from mathutils import Matrix,Vector
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import hand as H,act
argv=sys.argv[sys.argv.index('--')+1:];MODE=argv[0]
S=.01;PX=.3658;X=lambda x:(x-486.5)*PX;Y=lambda y:(436-y)*PX
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;OUT=HERE+'/out/'
def link(o):sc.collection.objects.link(o);return o
def mesh(name,v,f,mat,uv=False,smooth=True):
    m=bpy.data.meshes.new(name);m.from_pydata((np.asarray(v)*S).tolist(),[],[list(map(int,q)) for q in f]);m.validate();o=link(bpy.data.objects.new(name,m));m.materials.append(mat)
    if uv:planar(m)
    if smooth:m.shade_smooth()
    return o
def planar(m):
    l=m.uv_layers.new(name='UV');ix=np.empty(len(m.loops),int);m.loops.foreach_get('vertex_index',ix);c=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',c);c=c.reshape(-1,3)[ix]/S
    px=c[:,0]/PX+486.5;py=436-c[:,1]/PX;l.data.foreach_set('uv',np.stack([(px-30)/913,1-(py-34)/804],1).ravel())
# ---- materials
def mat(name,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():
        a=a.replace('_',' ');b.inputs[a].default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 else v
    return m,m.node_tree,b
def tex(nt,img,x=-600,cs=None):n=nt.nodes.new('ShaderNodeTexImage');n.image=img;n.extension='EXTEND';n.location=(x,0);return n
PANEL=bpy.data.images.load(OUT+'panel.png');LIT=bpy.data.images.load(OUT+'lit/0100.jpg')
def bump(nt,b,scale,strength,dist=.02,detail=3):
    n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail;t=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(t.outputs['Object'],n.inputs['Vector']);u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=strength;u.inputs['Distance'].default_value=dist;nt.links.new(n.outputs[0],u.inputs['Height']);nt.links.new(u.outputs[0],b.inputs['Normal']);return n
M_top,nt,b=mat('top',Roughness=.46,Specular_IOR_Level=.45);nt.links.new(tex(nt,PANEL).outputs[0],b.inputs['Base Color']);bump(nt,b,260,.12,.002)
g=tex(nt,LIT,-600);nt.links.new(g.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.9
M_btn,nt,b=mat('btn',Roughness=.35,Subsurface_Weight=0.);nt.links.new(tex(nt,PANEL).outputs[0],b.inputs['Base Color']);g=tex(nt,LIT);nt.links.new(g.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.7
M_scr,nt,b=mat('screen',Base_Color=(.004,.004,.006),Roughness=.08);g=tex(nt,LIT);nt.links.new(g.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=1.35
M_cap,_,b=mat('cap',Base_Color=(.62,.63,.65),Metallic=1.,Roughness=.34,Anisotropic=.5)
M_dark,_,_=mat('dark',Base_Color=(.008,.008,.009),Roughness=.5)
M_rub,_,_=mat('rubber',Base_Color=(.012,.012,.014),Roughness=.55)
M_blue,_,b=mat('blue',Base_Color=(.20,.44,.70),Metallic=.55,Roughness=.38,Anisotropic=.6)
M_scw,_,_=mat('screw',Base_Color=(.05,.05,.055),Metallic=.8,Roughness=.4)
M_desk,nt,b=mat('desk',Roughness=.42);n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=8;n.inputs['Distortion'].default_value=1.2
c=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.35,5,1);nt.links.new(c.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],n.inputs['Vector']);r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.030,.014,.008,1);r.color_ramp.elements[1].color=(.13,.062,.032,1);r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.72;nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
# ---- the case
x0,x1,yb=X(29.5),X(943.5),Y(34);yf=lambda x:Y(812+28*(1-(x/x1)**2));R=9
def surf(x,y):
    lo,hi=yf(x),yb;d=min(x-x0,x1-x,y-lo,hi-y);z=0
    if y<Y(706):t=(Y(706)-y);z-=.10*t+.0022*t*t
    e=2.6
    if d<e:z-=e-sqrt(max(0,e*e-(e-d)**2))
    return z
def ring(x):          # rounded corners: shorten the columns near the sides
    d=min(x-x0,x1-x);return R-sqrt(max(0,R*R-(R-d)**2)) if d<R else 0
ex=[0,.15,.5,1,1.8,3,5,7,9.5];xs=sorted({round(x0+e,3) for e in ex}|{round(x1-e,3) for e in ex}|set(np.linspace(x0+12,x1-12,70).round(3)));V=[];Fc=[]
ty=np.array(sorted({0,.0008,.002,.004,.007,.011,.02}|{1-q for q in(0,.0008,.002,.004,.007,.011,.02)}|set(np.linspace(.03,.97,64))));ny=len(ty)
for x in xs:
    c=ring(x);a,b_=yf(x)+c,yb-c
    for t in ty:y=a+(b_-a)*t;V.append((x,y,surf(x,y)))
nx=len(xs);Fc=[(i*ny+j,(i+1)*ny+j,(i+1)*ny+j+1,i*ny+j+1) for i in range(nx-1) for j in range(ny-1)]
edge=[i*ny for i in range(nx)]+[(nx-1)*ny+j for j in range(1,ny)]+[i*ny+ny-1 for i in range(nx-2,-1,-1)]+[j for j in range(ny-2,0,-1)]
k=len(V);cx,cy=0,-6
for lvl,(z,s) in enumerate(((-16,1.0),(-30,.995),(-34,.97))):V+=[(cx+(V[e][0]-cx)*s,cy+(V[e][1]-cy)*s,z) for e in edge]
n=len(edge);prev=edge
for l in range(3):cur=[k+l*n+i for i in range(n)];Fc+=[(prev[i],cur[i],cur[(i+1)%n],prev[(i+1)%n]) for i in range(n)];prev=cur
mesh('case',V,Fc,M_top,uv=True)
# ---- generic pieces
def pillow(cx,cy,w,h,z0,z1,r=1.1,seg=4,rnd=1.4):
    """rounded button; returns verts, faces"""
    v=[];f=[];lv=[(z0,0)]+[(z1-rnd+rnd*sin(a*pi/8),rnd*(1-cos(a*pi/8))) for a in range(0,5)]
    for z,ins in lv:
        for q,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for s in range(seg+1):a=(q+s/seg)*pi/2;rr=max(.05,r-ins*.6);v.append((cx+sx*(w/2-ins-rr)+rr*cos(a),cy+sy*(h/2-ins-rr)+rr*sin(a),z))
    n=4*(seg+1)
    for l in range(len(lv)-1):f+=[(l*n+i,l*n+(i+1)%n,(l+1)*n+(i+1)%n,(l+1)*n+i) for i in range(n)]
    f.append([(len(lv)-1)*n+i for i in range(n)]);return v,f
def lathe(prof,cx,cy,seg=64,knurl=0):
    v=[];f=[]
    for r,z,kn in prof:v+=[(cx+(r+kn*knurl*(1 if i%2 else 0))*cos(2*pi*i/seg),cy+(r+kn*knurl*(1 if i%2 else 0))*sin(2*pi*i/seg),z) for i in range(seg)]
    for l in range(len(prof)-1):f+=[(l*seg+i,l*seg+(i+1)%seg,(l+1)*seg+(i+1)%seg,(l+1)*seg+i) for i in range(seg)]
    f.append([(len(prof)-1)*seg+i for i in range(seg)]);return v,f
def join(name,parts,m,uv=False):
    v=[];f=[]
    for a,b in parts:k=len(v);v+=a;f+=[[i+k for i in q] for q in b]
    return mesh(name,v,f,m,uv)
B=[];W_=35*PX
SXp=lambda i:181+55.45*i
for i in range(8):B+=[(SXp(i),214,35,22),(SXp(i)-13.3,262,16,17),(SXp(i)+13.7,262,16,17)]
B+=[(97,y,35,22) for y in(213,262,302,342,382,423)]+[(96,471,36,36),(652,472,36,36)]+[(652,y,36,22) for y in(94,134,175,215,264,304.2,344.4,384.6,424.8)]
B+=[(726+65*(k%3),215 if k<3 else 264,45,22) for k in range(6)]+[(708+55.6*(k%4),384 if k<4 else 425,35,23) for k in range(8)]
parts=[pillow(X(x),Y(y),w*PX,h*PX,-.5,2.6) for x,y,w,h in B]
for s,x in((-1,726),(1,856)):
    w,h=36*PX/2,25*PX/2;p=[(-w,-h),(w*.1,-h),(w,0),(w*.1,h),(-w,h)];p=[(X(x)+a*s,Y(323)+b) for a,b in p];p=p if s>0 else p[::-1];cx=sum(a for a,_ in p)/5;c_=Y(323)
    v=[(a,b,-.5) for a,b in p]+[(a,b,1.7) for a,b in p]+[(cx+(a-cx)*.88,c_+(b-c_)*.86,2.5) for a,b in p];f=[(l*5+i,l*5+(i+1)%5,l*5+5+(i+1)%5,l*5+5+i) for l in(0,1) for i in range(5)]+[tuple(range(10,15))];parts.append((v,f))
for x,y,d in((736,505,36),(791,505,36),(847,505,36),(708,552,36),(875,552,36),(791,577,58)):
    r=d*PX/2;parts.append(lathe([(r,-.5,0),(r,1.7,0),(r-.3,2.3,0),(r-.9,2.75,0),(r-2.2,2.9,0)],X(x),Y(y),48))
join('buttons',parts,M_btn,True)
join('screens',[([(X(SXp(i)-21),Y(140.5),.12),(X(SXp(i)+21),Y(140.5),.12),(X(SXp(i)+21),Y(85.5),.12),(X(SXp(i)-21),Y(85.5),.12)],[(0,1,2,3)]) for i in range(8)],M_scr,True)
sw=[(X(x),Y(y)) for x,y in((47,53),(47,305),(47,565),(924,53),(924,305),(924,565))]+[(X(SXp(i)),Y(y)) for i in range(8) for y in(349,679)]
join('screws',[lathe([(2.1,-.2,0),(2.1,.25,0),(1.7,.5,0),(.9,.5,0),(.8,.05,0)],a,b,20) for a,b in sw],M_scw)
# fader caps: ribbed metal, dished, with a dark gap in the middle
def cap(half):
    v=[];f=[];L=12.4;w0,w1=5.5,4.9;ys=np.linspace(.55,L,46)
    for y in ys:
        rib=.32*(sin(y*2*pi/1.55)>.1)*(y<9.6) ;top=10.6+4.4*(y/L)**2.2-(.0 if y<L-1 else (y-L+1)*1.3)-rib
        w=w1+.6*(y/L)**2;s=half*y;pr=[(-w0-.5,3.2),(-w0-.2,6),(-w,top-1.1),(-w+.5,top-.35),(-w+1.3,top),(w-1.3,top),(w-.5,top-.35),(w,top-1.1),(w0+.2,6),(w0+.5,3.2)];v+=[(a,s,z) for a,z in pr]
    n=10;m=len(ys);f=[(l*n+i,l*n+i+1,(l+1)*n+i+1,(l+1)*n+i) for l in range(m-1) for i in range(n-1)]+[tuple(range(n)),tuple((m-1)*n+i for i in range(n))]
    return v,f
CAPS=[]
for i in range(8):
    o=join('cap%d'%i,[cap(1),cap(-1)],M_cap);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();o.data.shade_smooth();md=o.modifiers.new('e','EDGE_SPLIT');md.split_angle=.6
    q=mesh('gap%d'%i,*pillow(0,0,9.4,24.2,3.0,9.2,1,2,.6),M_dark);q.parent=o;st=mesh('stem%d'%i,*pillow(0,0,2,7,-3,5,.5,2,.3),M_dark);st.parent=o;CAPS.append(o)
KNB=[]
for (x,y,r,h),n in(((X(98),Y(112),6.2,13.5),40),((X(795),Y(323),10.6,14.5),64)):
    o=join('knob',[lathe([(r+1.0,.1,0),(r+1.0,1.6,0),(r+.2,2.2,0),(r,2.4,1),(r-.35,h-1.2,1),(r-.7,h-.2,0),(r-1.0,h,0)],0,0,n*2,.28)],M_rub);t=mesh('top',*lathe([(r-1.0,h,0),(r-1.3,h+.1,0),(r-2.2,h-.25,0),(r*.4,h-.85,0),(.4,h-1.0,0)],0,0,64),M_blue);t.parent=o
    mk=mesh('mark',*pillow(0,r-1.9,1.0,2.4,h-.4,h+.12,.3,2,.1),mat('mark',Base_Color=(.8,.85,.9),Roughness=.4)[0]);mk.parent=o;o.location=(x*S,y*S,0);KNB.append(o)
# desk, tilted: the panel slopes toward the player
bpy.ops.mesh.primitive_plane_add(size=60);d=bpy.context.object;d.data.materials.append(M_desk);d.rotation_euler[0]=-.075;d.location=(0,0,-.46)
# ---- power and USB cables, from the back right, across the desk and out of the picture
M_usb,_,_=mat('usb',Base_Color=(.23,.24,.26),Roughness=.5);M_pow,_,_=mat('pow',Base_Color=(.016,.016,.018),Roughness=.32)
dz=lambda y:-46-.075*y
def cable(name,pts,r,m):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r*S;c.bevel_resolution=5;c.resolution_u=24;p=c.splines.new('BEZIER');p.bezier_points.add(len(pts)-1)
    for b,q in zip(p.bezier_points,pts):b.co=Vector(q)*S;b.handle_left_type=b.handle_right_type='AUTO'
    c.materials.append(m);return link(bpy.data.objects.new(name,c))
def plug(x,w,h,l,m,z=-19):v,f=pillow(0,0,w,h,0,l,2,4,1.2);return mesh('plug',[(x+a,yb-2+c,z+b) for a,b,c in v],[q[::-1] for q in f],m)
plug(98,12,11,24,M_pow);plug(98,7,7,34,M_pow);plug(128,13,12,26,M_usb);plug(128,7.5,7.5,36,M_usb)
cable('power',[(98,yb+28,-19),(102,yb+42,-24),(122,yb+52,dz(yb+52)+4),(170,yb+38,dz(yb+38)+3),(208,yb-20,dz(yb-20)+3),(236,yb-92,dz(yb-92)+3),(300,yb-128,dz(yb-128)+3),(420,yb-120,dz(yb-120)+3)],2.7,M_pow)
cable('usb',[(128,yb+30,-19),(133,yb+39,-26),(152,yb+36,dz(yb+36)+4),(186,yb+8,dz(yb+8)+3),(214,yb-38,dz(yb-38)+3),(262,yb-66,dz(yb-66)+3),(340,yb-62,dz(yb-62)+3),(430,yb-30,dz(yb-30)+3)],2.3,M_usb)
# ---- hands
M_skin,nt,b=mat('skin',Roughness=.44,Subsurface_Weight=.22,Subsurface_Scale=.05,Specular_IOR_Level=.42);b.inputs['Subsurface Radius'].default_value=(1,.35,.18)
def attr(n):a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name=n;return a
def mix(f,a,b_):m=nt.nodes.new('ShaderNodeMix');m.data_type='RGBA';nt.links.new(f,m.inputs[0]);(nt.links.new(a,m.inputs[6]) if not isinstance(a,tuple) else setattr(m.inputs[6],'default_value',(*a,1)));m.inputs[7].default_value=(*b_,1);return m.outputs[2]
nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=5;nz.inputs['Detail'].default_value=5;ra=nt.nodes.new('ShaderNodeAttribute');ra.attribute_name='rest';nt.links.new(ra.outputs['Vector'],nz.inputs['Vector'])
c1=mix(nz.outputs[0],(.56,.31,.21),(.68,.42,.31));mm=nt.nodes.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[1].default_value=.55;nt.links.new(attr('red').outputs['Fac'],mm.inputs[0]);c2=mix(mm.outputs[0],c1,(.62,.24,.18));c3=mix(attr('nail').outputs['Fac'],c2,(.74,.47,.42));nt.links.new(c3,b.inputs['Base Color'])
ro=nt.nodes.new('ShaderNodeMapRange');ro.inputs['To Min'].default_value=.46;ro.inputs['To Max'].default_value=.2;nt.links.new(attr('nail').outputs['Fac'],ro.inputs[0]);nt.links.new(ro.outputs[0],b.inputs['Roughness'])
v1=nt.nodes.new('ShaderNodeTexVoronoi');v1.inputs['Scale'].default_value=95;nt.links.new(ra.outputs['Vector'],v1.inputs['Vector']);n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=22;nt.links.new(ra.outputs['Vector'],n2.inputs['Vector']);ad=nt.nodes.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=.35;nt.links.new(v1.outputs[0],ad.inputs[0]);nt.links.new(n2.outputs[0],ad.inputs[2]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.006;nt.links.new(ad.outputs[0],bu.inputs['Height']);iv=nt.nodes.new('ShaderNodeMath');iv.operation='SUBTRACT';iv.inputs[0].default_value=.55;nt.links.new(attr('nail').outputs['Fac'],iv.inputs[1]);nt.links.new(iv.outputs[0],bu.inputs['Strength']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
M_slv,nt,b=mat('sleeve',Base_Color=(.035,.042,.075),Roughness=.9,Sheen_Weight=.35);bump(nt,b,90,.5,.02)
hv,quads,tris=H.build();W,nl,red=H.skin(hv);print('hand verts',len(hv),flush=True)
def sleeve():
    v=[];n=72;prof=[(-52,0),(-50,1.6),(-54,3),(-64,3.4),(-70,2.4),(-74,3.6)]+[(-74-8*k,4.2+k*.55) for k in range(1,30)]
    for y,g in prof:
        for i in range(n):
            a=2*pi*i/n;w=1.1*sin(y*.21+2.2*sin(a+1))*(y<-78)+.8*sin(y*.13+3*a)*(y<-78)+(.35*(i%2) if -72<y<-52 else 0);v.append(((33+g+w)*cos(a),y,(23.5+g+w)*sin(a)-1))
    f=[(l*n+i,l*n+(i+1)%n,(l+1)*n+(i+1)%n,(l+1)*n+i) for l in range(len(prof)-1) for i in range(n)];return np.array(v),f
HD={}
sv,sf=sleeve()
for nm,s in(('L',-1),('R',1)):
    flip=s<0;fl=[q[::-1] if not flip else q for q in quads.tolist()]+[q[::-1] if not flip else q for q in tris.tolist()]
    o=mesh('hand'+nm,hv*[s,1,1],fl,M_skin);m=o.data
    for k,a in(('nail',nl),('red',red)):m.attributes.new(k,'FLOAT','POINT').data.foreach_set('value',a)
    m.attributes.new('rest','FLOAT_VECTOR','POINT').data.foreach_set('vector',(hv*S*[s,1,1]).astype(np.float32).ravel())
    bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(m);bm.free();m.shade_smooth()
    c=mesh('sleeve'+nm,sv*[s,1,1],sf if not flip else [q[::-1] for q in sf],M_slv);bm=bmesh.new();bm.from_mesh(c.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(c.data);bm.free();c.data.shade_smooth();HD[nm]=(o,c,s)
def put(nm,P):
    o,c,s=HD[nm];R=act.rot(P['e']);v=H.pose(hv,W,R,P['w'],P['ang'],P['elbow'])*S;v[:,0]*=s;o.data.vertices.foreach_set('co',v.ravel());o.data.update()
    y=H.nrm(P['w']-P['elbow']);A=H.frame(y,R[:,2]);q=(sv@A.T+P['w'])*S;q[:,0]*=s;c.data.vertices.foreach_set('co',q.astype(np.float32).ravel());c.data.update()
# ---- camera and light
cam=bpy.data.cameras.new('c');co=link(bpy.data.objects.new('c',cam));sc.camera=co;cam.lens=51.5;cam.sensor_width=36
def aim(p,t):co.location=Vector(p)*S;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
aim((8,-450,600),(0,-24,0));cam.dof.use_dof=True;cam.dof.focus_distance=7.2;cam.dof.aperture_fstop=1.6
def area(p,t,e,size,col,sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=size;l.color=col
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=link(bpy.data.objects.new('a',l));o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-4.5,2.5,6.5),(0,0,0),260,3.0,(1,.95,.88));area((5.5,4.5,3.2),(0,0,0),170,2.4,(.45,.6,1),1);area((0,7,3.5),(0,0,0),120,6,(.85,.9,1),.8);area((0,6.5,8),(0,0,0),150,5,(.8,.9,1),2.2);area((-6,-3,3),(0,-1,0),60,2.5,(1,.45,.75))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.18,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
sc.render.engine='BLENDER_EEVEE';e=sc.eevee;e.taa_render_samples=int(os.environ.get('SPP','24'));e.use_raytracing=True;e.use_shadows=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.7
sc.render.resolution_x,sc.render.resolution_y=1280,720;sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=95
import pickle;J,PL=pickle.load(open(OUT+'plan.pkl','rb'));FR=J['frames'];os.makedirs(OUT+'pip',exist_ok=True)
def frame(n):
    f=FR[n];LIT.filepath=OUT+'lit/%04d.jpg'%n;LIT.reload()
    for i,c in enumerate(CAPS):c.location=(X(SXp(i))*S,Y(641-257*f['F'][i])*S,0)
    for k,o in enumerate(KNB):o.rotation_euler[2]=-radians(f['k'][k])
    for nm in 'LR':put(nm,PL[nm][n])
if MODE=='still':
    for a in argv[1:]:
        n=int(a);frame(n)
        for nm in 'LR':print(n,nm,FR[n][nm],PL[nm][n]['w'].round(),flush=True)
        sc.render.filepath=OUT+'still_%04d.jpg'%n;bpy.ops.render.render(write_still=True)
elif MODE=='run':
    import time;a,b,st=map(int,argv[1:4]);t=time.time()
    for n in range(a,min(b,len(FR)),st):
        p=OUT+'pip/%04d.jpg'%n
        if os.path.exists(p):continue
        frame(n);big=n<226 or n>=J['clips'][-1]['first'];sc.render.resolution_x,sc.render.resolution_y=(1920,1080) if big else (1280,720);sc.render.filepath=p;bpy.ops.render.render(write_still=True)
        if n%60<st:print('F',n,round(time.time()-t),flush=True)
