"""Puts it all together: game full screen, FaderPort in the corner, sound, titles."""
import cv2,json,numpy as np,subprocess,wave,sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw,ImageFont
import imageio_ffmpeg
O='out/';J=json.load(open(O+'data.json'));C={c['id']:c for c in J['clips']};N=len(J['frames']);W,Hh=1920,1080;SR=48000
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
def make(n):
    src=n if n<TE else TE-1
    bg=cv2.imread(O+'game/%04d.jpg'%src).astype(np.float32);x,y,w,h,r,k=box(n);d=cv2.imread(O+'pip/%04d.jpg'%n)
    if k>=1:out=cv2.resize(d,(W,Hh),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    else:
        w,h=int(round(w/2))*2,int(round(h/2))*2;x=int(round(x+0));y=int(round(y));x=min(x,W-w);y=min(y,Hh-h);m,s,e,p=dress(w,h,r);out=bg
        X0,Y0=x-p,y-p+10;xa,ya=max(0,X0),max(0,Y0);xb,yb=min(W,X0+w+2*p),min(Hh,Y0+h+2*p);out[ya:yb,xa:xb]*=1-s[ya-Y0:yb-Y0,xa-X0:xb-X0]
        q=cv2.resize(d,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32);q=q*(1-e*.5)+255*e*.5*.75;t=out[y:y+h,x:x+w];t[:]=t*(1-m)+q*m
    if n>=TE:
        a=ease((n-TE-46)/22);out=out*(1-.62*a)
        if a>0:
            c,al=OV;out=out*(1-al*a)+c*al*a
        z=ease((N-1-n)/20);out=out*z
    if n<14:out=out*ease((n+1)/14)
    return np.clip(out+.5,0,255).astype(np.uint8)
def sound():
    M=np.zeros((int(SR*(N/60+2)),2),np.float32)
    for c in J['clips']:
        w=wave.open(O+'audio/%s.wav'%c['id']);a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768;L=int(SR*c['secs']);rms=np.sqrt((a[:L]**2).mean());g=min(6,.13/max(rms,1e-4));a=a*g
        t=len(a)-L;f=np.ones(len(a));f[L-600:L+int(.3*SR)]=np.linspace(1,0,600+int(.3*SR));f[L+int(.3*SR):]=0
        if c['id']=='outro':f[:]=1
        s=int(c['first']/60*SR);b=(a*f[:,None])[:len(M)-s];M[s:s+len(b)]+=b;print(c['id'],'rms %.3f gain %.2f peak %.2f'%(rms,g,np.abs(a).max()))
    M=M[:int(SR*N/60)];M[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))[:,None];M=np.tanh(M*1.15)/np.tanh(1.15*1.0);M*=.89/np.abs(M).max()
    w=wave.open(O+'mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((M*32767).astype(np.int16).tobytes());w.close()
if __name__=='__main__':
    if len(sys.argv)>2:
        for n in map(int,sys.argv[2:]):cv2.imwrite(O+'comp_%04d.jpg'%n,make(n))
        sys.exit()
    sound();ff=imageio_ffmpeg.get_ffmpeg_exe()
    p=subprocess.Popen([ff,'-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','60','-i','-','-i',O+'mix.wav','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','medium','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','320k','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
    cv2.setNumThreads(1)
    with ThreadPoolExecutor(8) as ex:
        for a in range(0,N,64):
            for f in ex.map(make,range(a,min(N,a+64))):p.stdin.write(f.tobytes())
    p.stdin.close();sys.exit(p.wait())
