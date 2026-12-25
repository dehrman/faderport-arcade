"""Turns the recorded goals into hand poses for every frame."""
import json,numpy as np,hand as H
PX=.3658;X=lambda x:(x-486.5)*PX;Y=lambda y:(436-y)*PX
CAPZ=15.5;KN=[(X(98),Y(112),6.4,8.5),(X(795),Y(323),10.8,10)]
def goal(g,F,s):
    """s=+1 right hand, -1 left. Works in a mirrored world for the left, so everything below is a right hand."""
    k=g['k'];ang=[r.copy() for r in H.REST];tg={};yaw,pitch,roll=.14,.09,.0
    if k=='fad':
        for f,i,v in g['m']:tg[f]=np.array([s*X(181+55.45*i),Y(641-257*F[i]),CAPZ])
        T=np.array(list(tg.values()));m=T.mean(0)
        if len(tg)>=3:
            sl=np.polyfit(T[:,0],T[:,1],1)[0];yaw=.25+.34*np.arctan(sl);c=np.mean([H.FG[f]['b'][0] for f in tg]);d=164
        else:c=np.mean([H.FG[f]['b'][0] for f in tg]);d=162;yaw=.3
        w=np.array([m[0]-c+np.sin(yaw)*d+(4 if len(tg)>2 else 0),m[1]-d*np.cos(yaw)+0,51.]);roll=.03
        for f in range(1,5):
            if f not in tg:ang[f][:]=[0,.62+.1*(f==4),.95]
        ang[0][:]=[-.42,.30,.35]
    elif k=='knob':
        x,y,r,z=KN[g['w']];x*=s;a=-np.clip(g['g'],-75,75)*np.pi/180*s;re=g['re'];z=z-1.4*g['z'];yaw=.30+a*.32;pitch=.02;q=r+re*7
        for f,b in((0,222),(1,92),(2,40)):t=b*np.pi/180+a;tg[f]=np.array([x+q*np.cos(t),y+q*np.sin(t),z+re*3+(1.5 if f==2 else 0)])
        w=np.array([x+50,y-116,62-1.5*g['z']]);roll=-.12;ang[3][:]=[0,.75,1.0];ang[4][:]=[0,.8,1.05]
    elif k=='btn':
        f=g['f'];z=2.6+7*(1-g['z'])-1.0*g['z'];tg[f]=np.array([s*X(g['x']),Y(g['y'])-3,z]);yaw=.3;d=160;w=np.array([tg[f][0]-H.FG[f]['b'][0]*.95+np.sin(yaw)*d,tg[f][1]-d*np.cos(yaw),48-2*g['z']])
        for j in range(1,5):
            if j!=f:ang[j][:]=[0,.75+.06*j,1.0]
        ang[0][:]=[-.35,.35,.45]
    elif k=='rest':
        yaw=.28;w=np.array([118 if s>0 else 124.,-262,36]);pitch=-.02
        for j in range(1,5):ang[j][:]=[0,.30+.03*j,.42+.03*j]
    else:
        yaw=.3;w=np.array([170.,-520,60])
    return dict(w=w,e=np.array([yaw,pitch,roll]),tg=tg,ang=ang)
def rot(e):return H.rz(e[0])@H.rx(e[1])@H.ry(e[2])
def smooth(a,s):
    r=int(3*s);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();p=np.pad(a,((r,r),(0,0)),'edge');return np.stack([np.convolve(p[:,j],k,'valid') for j in range(a.shape[1])],1)
def fit(g,w,e,it=9):
    """slide and turn the whole hand until its fingers can reach"""
    w,e=w.copy(),e.copy();best=None
    for _ in range(it):
        R=rot(e);r=[];x=[]
        for f,t in g['tg'].items():a,c=H.solve(f,t,R,w,n=9);q=H.pad(f,a,R,w);r.append(t-q);x.append(q-w)
        r=np.array(r);x=np.array(x);c=np.abs(r).max()
        if best is None or c<best[0]:best=(c,w.copy(),e.copy())
        if c<1:break
        w+=r.sum(0)*[.8,.8,.35]/max(1,len(r)**.5);
        if len(r)>1:e[0]+=np.clip(.7*np.sum(x[:,0]*r[:,1]-x[:,1]*r[:,0])/np.sum(x[:,:2]**2),-.12,.12)
    return best[1],best[2]
def one(job):
    fr,nm,s=job;N=len(fr);wr=np.zeros((2,N,6));G=[[None]*N,[None]*N]
    P=np.array([f[nm]['p'] for f in fr]);cut=[0]+[n for n in range(1,N) if P[n]<P[n-1]]+[N];memo={}
    for j,k in enumerate('ab'):
        for n,f in enumerate(fr):
            g=goal(f[nm][k],f['F'],s);g['k']=f[nm][k]['k'];G[j][n]=g;key=tuple(np.round(np.concatenate([*g['tg'].values(),g['w']]) if g['tg'] else g['w'],1))
            if key not in memo:memo[key]=fit(g,g['w'],g['e']) if g['tg'] else (g['w'],g['e'])
            w,e=memo[key];wr[j,n]=[*w,*e]
    for a,b in zip(cut,cut[1:]):
        for j in(0,1):
            if b-a>3:wr[j,a:b]=smooth(wr[j,a:b],{'tremor':5,'descent':6}.get(fr[0]['c'],3))
    res=[];miss={};last={}
    for n in range(N):
        pp=[]
        for j in(0,1):
            if (P[n]>=1 and j==0) or (P[n]<=0 and j==1):pp.append(None);continue
            if n and P[n]<P[n-1]:last.clear()
            g=G[j][n];w=wr[j,n,:3];R=rot(wr[j,n,3:]);ang=[a.copy() for a in g['ang']]
            for f,t in g['tg'].items():
                # start from the last frame, so a finger never flips to another way of reaching the same spot
                old=last.get((j,f)) if g['k']=='fad' else None;ang[f],e=H.solve(f,t,R,w,old)
                if old is not None and e>4:b,c=H.solve(f,t,R,w);ang[f],e=(b,c) if c<e-3 and abs(b-old).max()<.4 else (ang[f],e)
                last[j,f]=ang[f]
                if P[n]>=1 and e>2:M=miss.setdefault((g['k'],f),[0,0]);M[0]+=1;M[1]=max(M[1],round(e,1))
            pp.append((w,wr[j,n,3:],np.array(ang)))
        if pp[0] is None:q=pp[1]
        elif pp[1] is None:q=pp[0]
        else:q=tuple(a+(b-a)*P[n] for a,b in zip(*pp))
        d=0 if pp[0] is None or pp[1] is None else np.sin(np.pi*P[n])*min(26,8+.12*np.linalg.norm(pp[0][0]-pp[1][0]));w=q[0]+np.array([0,-d*.2,d])
        res.append(dict(w=w,e=q[1],ang=q[2],elbow=np.array([w[0]*.55+150,w[1]-245,w[2]*.35-8])))
    # ease over any place where a finger snaps to another way of reaching the same spot
    T=np.array([r['ang'].ravel() for r in res])
    for i in np.where(np.abs(np.diff(T,axis=0)).max(1)>.35)[0]:
        a,b=max(0,i-11),min(N,i+13);k=int(np.abs(T[i+1]-T[i]).argmax())//3*3;q=np.linspace(0,1,b-a);q=(q*q*(3-2*q))[:,None];T[a:b,k:k+3]=T[a,k:k+3]*(1-q)+T[b-1,k:k+3]*q
    for r,t in zip(res,T):r['ang']=t.reshape(5,3)
    A=np.array([[*r['w'],*r['ang'].ravel()] for r in res]);jump=float(np.abs(np.diff(A[:,:3],axis=0)).max())
    return fr[0]['c'],nm,res,miss,round(jump,1)
def plan(path):
    J=json.load(open(path));fr=J['frames'];ids=[c['id'] for c in J['clips']];jobs=[([f for f in fr if f['c']==c],nm,s) for c in ids for nm,s in(('L',-1),('R',1))]
    from multiprocessing import Pool
    with Pool(8) as p:R=p.map(one,jobs,1)
    out={'L':[],'R':[]}
    for c,nm,res,miss,jump in R:out[nm]+=res;print(c,nm,'jump',jump,'misses',miss)
    return J,out
if __name__=='__main__':
    import sys,pickle;J,o=plan(sys.argv[1]);pickle.dump((J,o),open('out/plan.pkl','wb'))
