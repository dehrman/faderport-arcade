"""A right hand (mm): wrist at 0, fingers toward +y, back of hand +z, thumb on -x. Built as a smooth volume, with its own bones and finger solver."""
import numpy as np
D=np.pi/180
def nrm(v):v=np.asarray(v,float);return v/np.linalg.norm(v)
def frame(y,z):
    y=nrm(y);x=nrm(np.cross(y,z));return np.stack([x,y,np.cross(x,y)],1)
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
# finger: base joint, direction, back direction, bone lengths, radii at joints and tip
def sp(a,d=-3):return[-np.sin(a*D),np.cos(a*D),np.sin(d*D)]
FG=[dict(b=[-21,22,-9],y=[-.60,.76,-.16],z=[-.62,-.2,.76],L=[45,35,27],r=[14,11.6,10.3,8.4]),
    dict(b=[-26,89,1],y=sp(5),z=[0,0,1],L=[45,26,22],r=[11,9.4,8.1,6.6]),
    dict(b=[-5,93,3],y=sp(1),z=[0,0,1],L=[50,30,23],r=[11.2,9.7,8.3,6.8]),
    dict(b=[15,88,1],y=sp(-3),z=[0,0,1],L=[46,28,23],r=[10.6,9.2,7.9,6.5]),
    dict(b=[32,78,-3],y=sp(-8),z=[0,0,1],L=[36,21,20],r=[9.4,7.9,6.9,5.7])]
for f in FG:
    f['b']=np.array(f['b'],float);f['R']=frame(f['y'],f['z']);f['J']=[f['b']+f['R'][:,1]*s for s in np.cumsum([0]+f['L'])]
def caps(P,a,b,ra,rb):
    a=np.asarray(a,np.float32);b=np.asarray(b,np.float32);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def ss(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def finger_d(P,i):
    f=FG[i];J=f['J'];r=f['r'];d=None
    for k in range(3):
        a,b=J[k],J[k+1]-(f['R'][:,1]*r[3] if k==2 else 0);c=caps(P,a,b,r[k],r[k+1]*(1.0 if k<2 else 1));d=c if d is None else smin(d,c,2.5)
    q=(P-J[0])@f['R'].astype(np.float32)                      # local: x across, y along, z back
    l1,l2=f['L'][0],f['L'][0]+f['L'][1];top=ss(q[...,2]/6)
    for s0,w,a in((l1,7 if i else 4,.55 if i else .16),(l2,4,.3 if i else .2)):                         # creases over the joints
        s=q[...,1]-s0;d=d-top*np.exp(-(s/w)**2)*(.5+a*np.cos(s*2.1))
    for s0 in(l1,l2):s=q[...,1]-s0;d=d+(1-top)*np.exp(-(s/1.3)**2)*.6
    # pads underneath
    d=d-(1-ss((q[...,2]+5)/5))*np.exp(-((q[...,1]-(l2+f['L'][2]*.55))/8)**2)*.9
    return d,q
def nail(q,i):
    f=FG[i];l=sum(f['L']);w=f['r'][3]*(1.02 if i else 1.08);L=f['L'][2];c=l-L*.27;h=L*.29
    e=(np.abs(q[...,0]/w)**2.6+np.abs((q[...,1]-c)/h)**3.2);return e,q[...,2]>f['r'][3]*.25
def palm_d(P):
    d=None
    for i,(w,r0,r1) in{1:((-15,6,-1),15,11.5),2:((-5,4,1),16,12),3:((5,4,0),15.5,11.5),4:((14,6,-3),14,10.5)}.items():
        c=caps(P,w,FG[i]['b'],r0,r1);d=c if d is None else smin(d,c,9)
    for a,b,ra,rb in(((-13,-150,-1),(-11,4,0),25,17),((13,-150,-1),(11,4,0),25,17),((-22,24,-13),(-40,48,-19),15,11),((22,16,-12),(33,60,-12),13,10)):d=smin(d,caps(P,a,b,ra,rb),12)
    for i in range(1,5):
        b=FG[i]['b'];d=smin(d,np.linalg.norm(P-(b+np.array([0,1,5.2])).astype(np.float32),axis=-1)-7.6,5)
        d=smin(d,caps(P,b+[0,-6,9.0],[(-9,-3,4,11)[i-1],22,12],2.2,1.4),5)   # tendons
    return d
def build(h=.85):
    import openvdb
    lo=np.array([-100,-128,-48.]);hi=np.array([58,206,36.]);n=((hi-lo)/h).astype(int);ax=[(lo[k]+h*np.arange(n[k])).astype(np.float32) for k in range(3)]
    out=np.empty(n,np.float32)
    for s in range(0,n[1],24):
        P=np.stack(np.meshgrid(ax[0],ax[1][s:s+24],ax[2],indexing='ij'),-1);pd=palm_d(P);fd=None
        for i in range(5):
            d,q=finger_d(P,i);e,up=nail(q,i);d=np.where(up,d-.55*(1-ss((e-.75)/.35))+.45*np.exp(-((e-1.25)/.22)**2),d);d=smin(pd,d,11 if i==0 else 8);fd=d if fd is None else np.minimum(fd,d)
        out[:,s:s+24]=fd
    out=np.clip(out,-4,4);g=openvdb.FloatGrid(4.);g.copyFromArray(out);g.transform=openvdb.createLinearTransform(h)
    v,t,q=g.convertToPolygons(0.,0.);v=v+lo;q=np.vstack([q]) if len(q) else q
    keep=v[:,1]>-126;return v.astype(np.float32),np.asarray(q),np.asarray(t)
def skin(v):
    """weights over bones: 0 forearm, 1 hand, then 3 per finger; and colour masks"""
    P=v.astype(np.float32);D_=[palm_d(P)]+[finger_d(P,i)[0] for i in range(5)];E=np.exp(-(np.stack(D_,1)-np.min(D_,0)[:,None])/3.2);E/=E.sum(1,keepdims=True)
    W=np.zeros((len(v),17),np.float32);W[:,1]=E[:,0];nl=np.zeros(len(v));red=np.zeros(len(v))
    for i,f in enumerate(FG):
        q=(P-f['b'])@f['R'];s=q[:,1];cum=np.cumsum([0]+f['L']);h=(20 if i==0 else 12,7.5,6)
        t=[ss((s-cum[k]+(h[k]*.6 if k==0 else 0))/(2*h[k])+.5) for k in range(3)]
        e=E[:,i+1];W[:,1]+=e*(1-t[0]);W[:,2+3*i]+=e*t[0]*(1-t[1]);W[:,3+3*i]+=e*t[0]*t[1]*(1-t[2]);W[:,4+3*i]+=e*t[0]*t[1]*t[2]
        n,up=nail(q,i);nl=np.maximum(nl,np.where(up,1-ss((n-.9)/.2),0)*(e>.5));red+=e*(np.exp(-((s-cum[1])/9)**2)*.7+np.exp(-((s-cum[2])/6)**2)*.45+ss((s-cum[3]+15)/15)*.8+(i>0)*np.exp(-((s-2)/11)**2)*.55*(q[:,2]>0))
    a=ss((v[:,1]+22)/40);W[:,0]=W[:,1]*(1-a);W[:,1]*=a;return W,nl.astype(np.float32),np.clip(red,0,1).astype(np.float32)
# ---- posing. joint angles per finger: [side, base curl, middle curl]; the end joint follows
REST=[np.array([0,.10,.18]),*[np.array([0,.55,.62])]*4];REST=[r.copy() for r in REST]
LO=[np.array([-.75,-.75,-.25]),*[np.array([-.45,-.55,.03])]*4];HI=[np.array([.75,.9,1.0]),*[np.array([.45,1.45,1.75])]*4]
def fk(i,a,R,p):
    f=FG[i];o=p+R@f['b'];A=R@f['R']@rz(a[0])@rx(-a[1]);m=[(A,o)];o=o+A[:,1]*f['L'][0];A=A@rx(-a[2]);m.append((A,o));o=o+A[:,1]*f['L'][1];A=A@rx(-(a[2]*.6+.04));m.append((A,o));return m
def pad(i,a,R,p):A,o=fk(i,a,R,p)[2];f=FG[i];return o+A@np.array([0,f['L'][2]-f['r'][3]*.9,-f['r'][3]*.95])
def solve(i,tgt,R,p,a0=None,n=22):
    best=None;f=FG[i];l=np.linalg.norm(tgt-(p+R@f['b']))
    for a in ([REST[i]] if a0 is None else [a0]):
        a=a.copy();x=pad(i,a,R,p);c=np.linalg.norm(tgt-x);mu=30.
        for _ in range(n):
            if c<.05:break
            J=np.stack([(pad(i,a+d,R,p)-x)/1e-4 for d in np.eye(3)*1e-4],1);e=tgt-x
            free=~(((a<=LO[i]+1e-6)&(J.T@e<0))|((a>=HI[i]-1e-6)&(J.T@e>0)));K=J*free          # joints at their stop take no part
            for _ in range(6):
                b=np.clip(a+np.clip(K.T@np.linalg.solve(K@K.T+np.eye(3)*mu,e),-.5,.5),LO[i],HI[i]);y=pad(i,b,R,p);k=np.linalg.norm(tgt-y)
                if k<c:a,x,c,mu=b,y,k,max(mu*.2,.01);break
                mu*=6
            else:break
        if best is None or c<best[1]:best=(a,float(c))
    return best
BIND=[]
for f in FG:BIND+=[(f['R'],j) for j in f['J'][:3]]
def mats(R,p,ang,elbow):
    y=nrm(p-elbow);A=frame(y,R[:,2]);M=[(A,p),(R,p)]
    for i in range(5):M+=[(m@b[0].T,o-m@b[0].T@b[1]) for (m,o),b in zip(fk(i,ang[i],R,p),BIND[3*i:3*i+3])]
    return M
def pose(v,W,R,p,ang,elbow):
    M=mats(R,p,ang,elbow);o=np.zeros_like(v)
    for b,(A,t) in enumerate(M):
        k=W[:,b]>.002;o[k]+=W[k,b:b+1]*(v[k]@A.T.astype(np.float32)+t.astype(np.float32))
    return o
