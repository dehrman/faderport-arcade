"""Puts it all together: game full screen, FaderPort in the corner, sound, titles."""
import cv2,json,numpy as np,subprocess,wave,sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
import imageio_ffmpeg
O='out/';J=json.load(open(O+'data.json'));C={c['id']:c for c in J['clips']};N=len(J['frames']);W,Hh=1920,1080;SR=48000
# the cut: which recorded frames go in, in order (start, length). About 34 seconds; clips that start later than their recording get their title added here
CUT=[('intro',48,132),('tremor',180,288),('invade',850,288),('mixdoom',1448,288),('missile',1868,288),('sketch',2388,288),('descent',2676,288),('outro',3348,206)]
SEQ=[(c,a+i,i) for c,a,k in CUT for i in range(k)];M_=len(SEQ)
PW,PH,MG,RD=656,369,28,20
T0=C['tremor']['first'];TE=C['outro']['first']
ease=lambda p:(lambda q:q*q*(3-2*q))(min(1,max(0,p)))
def box(n):
    if n<T0:k=1
    elif n<T0+42:k=1-ease((n-T0)/42)
    elif n<TE:k=0
    else:k=ease((n-TE)/40)
    x1=W-MG*(1-k);y1=Hh-MG*(1-k);w=PW+(W-PW)*k;h=PH+(Hh-PH)*k;return x1-w,y1-h,w,h,RD*(1-k),k
def mask(w,h,r,ss=1):
    m=np.zeros((h,w),np.uint8);r=max(0,int(round(r)))
    if r<1:m[:]=255;return m
    im=Image.new('L',(w*4,h*4),0);ImageDraw.Draw(im).rounded_rectangle((0,0,w*4-1,h*4-1),r*4,fill=255);return np.asarray(im.resize((w,h),Image.LANCZOS))
cache={}
def dress(w,h,r):
    key=(w,h,int(round(r)))
    if key not in cache:
        m=mask(w,h,r).astype(np.float32)/255;p=60;s=np.zeros((h+2*p,w+2*p),np.float32);s[p:p+h,p:p+w]=m;s=cv2.GaussianBlur(s,(0,0),20)*.62;e=m-cv2.erode(m,np.ones((3,3)),iterations=2);cache[key]=(m[...,None],s[...,None],e[...,None],p)
    return cache[key]
def overlay():
    im=Image.new('RGBA',(W,Hh),(0,0,0,0));lg=Image.open(O+'logo.png').convert('RGBA');lg=lg.crop(lg.getbbox());k=min(1180/lg.width,430/lg.height);lg=lg.resize((int(lg.width*k),int(lg.height*k)),Image.LANCZOS);im.alpha_composite(lg,((W-lg.width)//2,400-lg.height//2+20))
    f=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',66);d=ImageDraw.Draw(im);s='faderportarcade.com';d.text((W/2,400+lg.height//2+110),s,font=f,fill=(255,255,255,255),anchor='mm')
    a=np.asarray(im).astype(np.float32);return a[...,2::-1],a[...,3:]/255
OV=overlay()
LOGO={}
def title(out,c,i):
    t=i/60;T=2.1
    if t<.1:out=out+(255-out)*.75*(1-t/.1)
    if t>T:return out
    if c not in LOGO:
        im=Image.open(O+'logo_%s.png'%c).convert('RGBA');bb=im.getchannel('A').point(lambda v:255*(v>20)).getbbox();im=im.crop(bb);k=min(560/im.width,190/im.height);p=60;b=Image.new('RGBA',(int(im.width*k*1.7)+2*p,int(im.height*k*1.7)+2*p));b.alpha_composite(im.resize((int(im.width*k*1.7),int(im.height*k*1.7)),Image.LANCZOS),(p,p));a=np.asarray(b).astype(np.float32)/255;LOGO[c]=(a[...,2::-1]*a[...,3:],a[...,3],cv2.GaussianBlur(a[...,3],(0,0),20)*.75,im.width*k,im.height*k)
    rgb,al,sh,w,h=LOGO[c];q=min(1,t/.16);z=(1.7-.7*ease(q) if q<1 else 1+.05*np.sin(min(1,(t-.16)/.2)*np.pi))/1.7;f=min(1,max(0,(T-t)/.25));v=min(1,q*1.5,f)
    A=np.float32([[z,0,60+w/2-z*al.shape[1]/2],[0,z,1010-h/2+(1-f)*60-z*al.shape[0]/2]]);g=lambda m:cv2.warpAffine(m,A,(W,Hh),flags=cv2.INTER_AREA if z<.7 else cv2.INTER_LINEAR)
    out=out*(1-g(sh)*v)[...,None];return out*(1-g(al)*v)[...,None]+g(rgb)*255*v
def make(mm):
    c,n,i=SEQ[mm];last=CUT[-2][1]+CUT[-2][2]-1
    bg=cv2.imread(O+'game/%04d.jpg'%(last if n>=TE else n)).astype(np.float32);x,y,w,h,r,k=box(n);d=cv2.imread(O+'pip/%04d.jpg'%n)
    if c not in('intro','outro') and n-i>C[c]['first']:bg=title(bg,c,i)
    if k>=1:out=cv2.resize(d,(W,Hh),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    else:
        w,h=int(round(w/2))*2,int(round(h/2))*2;x=int(round(x+0));y=int(round(y));x=min(x,W-w);y=min(y,Hh-h);m,s,e,p=dress(w,h,r);out=bg
        X0,Y0=x-p,y-p+10;xa,ya=max(0,X0),max(0,Y0);xb,yb=min(W,X0+w+2*p),min(Hh,Y0+h+2*p);out[ya:yb,xa:xb]*=1-s[ya-Y0:yb-Y0,xa-X0:xb-X0]
        q=cv2.resize(d,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32);q=q*(1-e*.5)+255*e*.5*.75;t=out[y:y+h,x:x+w];t[:]=t*(1-m)+q*m
    if n>=TE:
        a=ease((n-TE-46)/22);out=out*(1-.62*a)
        if a>0:
            c,al=OV;out=out*(1-al*a)+c*al*a
        out=out*ease((M_-1-mm)/20)
    if mm<12:out=out*ease((mm+1)/12)
    return np.clip(out+.5,0,255).astype(np.uint8)
def sound():
    M=np.zeros((SR*(M_//60+3),2),np.float32);at=0
    for c,first,k in CUT:
        w=wave.open(O+'audio/%s.wav'%c);a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768
        s0=int((first-C[c]['first'])/60*SR);L=int(k/60*SR);tail=int(.22*SR);b=a[s0:s0+L+tail].copy();g=min(6,.13/max(np.sqrt((b[:L]**2).mean()),1e-4));b*=g
        f=np.ones(len(b),np.float32)
        if s0:f[:480]=np.linspace(0,1,480)                 # clean start in the middle of the music, and a short overlap into the next game
        if len(b)>L:f[L:]=np.linspace(1,0,len(b)-L)**2
        s=int(at/60*SR);M[s:s+len(b)]+=b*f[:,None];at+=k;print(c,'gain %.2f'%g)
    M=M[:int(SR*M_/60)];q=int(.35*SR);M[-q:]*=np.linspace(1,0,q)[:,None];M=np.tanh(M*1.15);M*=.89/np.abs(M).max()
    w=wave.open(O+'mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((M*32767).astype(np.int16).tobytes());w.close()
if __name__=='__main__':
    if len(sys.argv)>2:
        for n in map(int,sys.argv[2:]):cv2.imwrite(O+'comp_%04d.jpg'%n,make(n))
        sys.exit()
    sound();ff=imageio_ffmpeg.get_ffmpeg_exe()
    p=subprocess.Popen([ff,'-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','60','-i','-','-i',O+'mix.wav','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','medium','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','320k','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
    cv2.setNumThreads(1)
    with ThreadPoolExecutor(8) as ex:
        for a in range(0,M_,64):
            for f in ex.map(make,range(a,min(M_,a+64))):p.stdin.write(f.tobytes())
    p.stdin.close();sys.exit(p.wait())
