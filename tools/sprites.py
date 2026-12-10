# Sprite pipeline: cut the painted sheets, register frames, synthesise in-betweens with optical flow, pack atlases.
import cv2, numpy as np, sys, os, json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mask import laser, titlemask
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IMG=ROOT+'/../img/'; OUT=ROOT+'/art/'
CELL_H=260; PAD=10; HIP=170
def frames_of(path,n):
    im=np.array(Image.open(path).convert('RGBA')); H,W=im.shape[:2]; fw=W/n; out=[]
    for i in range(n):
        f=im[:,int(i*fw):int((i+1)*fw)]; a=f[...,3]>24
        ys,xs=np.where(a); out.append(f[ys.min():ys.max()+1,xs.min():xs.max()+1].copy())
    return out
def feet_x(f):
    a=f[...,3]>24; h=a.shape[0]; ys,xs=np.where(a[int(h*0.75):]); return xs.mean()
def torso_shift(ref,f):
    # horizontal shift that best overlaps the upper-body band of f with ref
    bh=int(min(ref.shape[0],f.shape[0])*0.55); A=(ref[:bh,:,3]>24).astype(np.float32); B=(f[:bh,:,3]>24).astype(np.float32)
    best=(-1,0)
    for dx in range(-140,141,2):
        w=max(A.shape[1],B.shape[1])+300; a=np.zeros((bh,w),np.float32); b=np.zeros((bh,w),np.float32)
        a[:,150:150+A.shape[1]]=A; x0=150+dx
        if x0<0 or x0+B.shape[1]>w: continue
        b[:,x0:x0+B.shape[1]]=B; ov=(a*b).sum()
        if ov>best[0]: best=(ov,dx)
    return best[1]
def place(frames,anchors,scale,W,ax):
    out=[]
    for f,(fx,fy) in zip(frames,anchors):
        s=cv2.resize(f,None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA)
        c=np.zeros((CELL_H+PAD,W,4),np.uint8); x=int(round(ax-fx*scale)); y=int(round(CELL_H-fy*scale))
        x0=max(0,x); y0=max(0,y); x1=min(W,x+s.shape[1]); y1=min(CELL_H+PAD,y+s.shape[0])
        c[y0:y1,x0:x1]=s[y0-y:y1-y,x0-x:x1-x]; out.append(c)
    return out
def premul(c): a=c[...,3:4].astype(np.float32)/255; return np.concatenate([c[...,:3].astype(np.float32)*a,a*255],2)
def unpremul(p):
    a=np.clip(p[...,3:4],0,255); rgb=np.where(a>1,p[...,:3]/np.maximum(a/255,1e-3),0); return np.concatenate([np.clip(rgb,0,255),a],2).astype(np.uint8)
def flow(a,b):
    ga=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY); gb=cv2.cvtColor(np.clip(b[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2GRAY)
    ga=cv2.addWeighted(ga,0.6,a[...,3].astype(np.uint8),0.4,0); gb=cv2.addWeighted(gb,0.6,b[...,3].astype(np.uint8),0.4,0)
    return cv2.calcOpticalFlowFarneback(ga,gb,None,0.5,6,41,8,7,1.5,0)
def warp(img,fl,t):
    h,w=fl.shape[:2]; gx,gy=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    return cv2.remap(img,gx-fl[...,0]*t,gy-fl[...,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
def tween(A,B,t):
    a=premul(A); b=premul(B); fab=flow(a,b); fba=flow(b,a)
    wa=warp(a,fab,t); wb=warp(b,fba,1-t); m=wa*(1-t)+wb*t
    # keep the edge crisp: sharpen alpha
    al=m[...,3]; al2=np.clip((al-70)*1.9,0,255); k=np.where(al>1,al2/np.maximum(al,1),0)[...,None]; m=m*k
    return unpremul(m)
def navy(f):
    # the body suit: maroon-purple -> slate navy, keeping the painted shading
    hsv=cv2.cvtColor(f[...,:3],cv2.COLOR_RGB2HSV).astype(np.int32); H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]
    m=(H>=139)&(H<=172)&(V<165)&(V>38)&(S>45)&(f[...,3]>40)
    L=V.astype(np.float32)/255; g=f.copy()
    for k,(lo,hi) in enumerate([(14,74),(20,92),(44,150)]): g[...,k]=np.where(m,np.clip(lo+(hi-lo)*np.clip((L-0.15)/0.45,0,1),0,255),f[...,k])
    return g
def legless(c,hip):
    hsv=cv2.cvtColor(c[...,:3],cv2.COLOR_RGB2HSV).astype(np.int32); H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]; a=c[...,3]>30
    cape=a&(H>=112)&(H<=138)&(S>90)&(V>70)&(c[...,0].astype(np.int32)>c[...,1].astype(np.int32)+8)
    red=a&((H<=8)|(H>=172))&(S>130)&(V>110)
    keep=cv2.dilate((cape|red).astype(np.uint8),np.ones((7,7),np.uint8))>0
    yy=np.arange(c.shape[0])[:,None]*np.ones((1,c.shape[1])); cut=(yy>hip)&~keep
    # do not keep the stray islands the cut leaves behind
    g=c.copy(); g[cut]=0
    n,lab,st,_=cv2.connectedComponentsWithStats((g[...,3]>30).astype(np.uint8),8)
    big=1+np.argmax(st[1:,4]); g[lab!=big]=0
    return g
def capemask(c):
    hsv=cv2.cvtColor(c[...,:3],cv2.COLOR_RGB2HSV).astype(np.int32); H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]; a=c[...,3]>30
    return a&(H>=112)&(H<=140)&(S>80)&(V>44)&(c[...,0].astype(np.int32)>c[...,1].astype(np.int32)+6), a, V
def decape(c,eye):
    # lift the painted cape off the figure (a simulated one replaces it); returns the cell and the collar anchor
    cape,a,V=capemask(c)
    n0,lab0,st0,_=cv2.connectedComponentsWithStats(cape.astype(np.uint8),8)
    if n0>1:
        big=st0[1:,4].max(); keep=np.zeros_like(cape)
        for i in range(1,n0):
            if st0[i,4]>=max(260,0.06*big): keep|=lab0==i
        cape=keep
    if cape.sum()<200: return c,(eye[0]-12,eye[1]+30) if eye else None
    ys,xs=np.where(cape); P=(eye[0]-10,eye[1]+30) if eye else (xs.mean(),ys.min())
    d=np.hypot(xs-P[0],ys-P[1]); nearm=d<34
    anc=(float(xs[nearm].mean()),float(ys[nearm].mean())) if nearm.sum()>20 else (float(xs[d.argmin()]),float(ys[d.argmin()]))
    zone=cv2.dilate(cape.astype(np.uint8),np.ones((15,15),np.uint8))>0
    hsv2=cv2.cvtColor(c[...,:3],cv2.COLOR_RGB2HSV).astype(np.int32); S2=hsv2[...,1]; r_,g_,b_=[c[...,k].astype(np.int32) for k in range(3)]
    navyish=(g_>r_+3)&(b_>g_+12)
    viol=(hsv2[...,0]>=108)&(hsv2[...,0]<=150)&(r_>g_)
    ink=a&zone&(((V<64)&~navyish)|((S2<80)&(V<125))|(viol&(V<90)))
    other=a&~cape&~ink
    nearo=cv2.dilate(other.astype(np.uint8),np.ones((5,5),np.uint8))>0
    yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; collar=np.hypot(xx-anc[0],yy-anc[1])<15
    rem=(cape|(ink&~nearo))&~collar
    g=c.copy(); g[rem]=0
    al=(g[...,3]>30).astype(np.uint8); k5=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))
    op=cv2.dilate(cv2.morphologyEx(al,cv2.MORPH_OPEN,k5),np.ones((5,5),np.uint8))>0
    g[zone&~op&~collar]=0
    n,lab,st,_=cv2.connectedComponentsWithStats((g[...,3]>30).astype(np.uint8),8)
    for i in range(1,n):
        m_=lab==i
        if st[i,4]<90 or (st[i,4]<600 and zone[m_].mean()>0.5): g[m_]=0
    return g,anc
def dehammer(c):
    # lift the painted hammer head off the pose; return the cell and [head x, head y, shaft angle] so a far bigger one can be mounted there
    import math
    hsv=cv2.cvtColor(c[...,:3],cv2.COLOR_RGB2HSV).astype(np.int32); H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]; a=c[...,3]>40
    stone=a&(S<75)&(V>55)&(V<185)
    gold=a&(H>=9)&(H<=27)&(S>95)&(V>110)
    m=cv2.morphologyEx((stone|gold).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
    n,lab,st,cen=cv2.connectedComponentsWithStats(m,8)
    if n<2: return c,None
    k=1+np.argmax(st[1:,4])
    if st[k,4]<500: return c,None
    comp=(lab==k).astype(np.uint8); cnt,_=cv2.findContours(comp,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    hull=np.zeros_like(comp); cv2.fillConvexPoly(hull,cv2.convexHull(np.concatenate(cnt)),1); hull=cv2.dilate(hull,np.ones((7,7),np.uint8))>0
    ys,xs=np.where(comp>0); cx,cy=xs.mean(),ys.mean()
    pts=np.stack([xs-cx,ys-cy],1).astype(np.float32); w,v=np.linalg.eigh(np.cov(pts.T)); major=v[:,1]; sh=np.array([-major[1],major[0]])
    ay,ax_=np.where(a&~hull); bx,by=ax_.mean()-cx,ay.mean()-cy
    if sh[0]*bx+sh[1]*by<0: sh=-sh
    g=c.copy(); g[hull]=0
    n2,lab2,st2,_=cv2.connectedComponentsWithStats((g[...,3]>30).astype(np.uint8),8)
    if n2>2:
        big=1+np.argmax(st2[1:,4])
        for i in range(1,n2):
            if i!=big and st2[i,4]<1500: g[lab2==i]=0
    return g,[round(float(cx),1),round(float(cy),1),round(float(math.atan2(sh[1],sh[0])),3)]
def build(name,src,n,order,inb,register=None,ax_mode='feet',loop=False):
    fr=frames_of(IMG+src,n); ec=[]
    for q in range(n): fr[q],c=titlemask(fr[q]); fr[q]=navy(fr[q]); ec.append(c)
    maxh=max(f.shape[0] for f in fr); scale=CELL_H/maxh
    anchors=[(feet_x(f) if ax_mode=='feet' else f.shape[1]*ax_mode, f.shape[0]) for f in fr]
    if register:
        t0=( (fr[0][:fr[0].shape[0]//2,:,3]>24).nonzero()[1].mean() ); anchors[0]=(t0,fr[0].shape[0])
        for i in range(1,n): anchors[i]=(t0-torso_shift(fr[0],fr[i]),fr[i].shape[0])
    left=max(a[0]*scale for a in anchors); right=max((f.shape[1]-a[0])*scale for f,a in zip(fr,anchors))
    W=int(left+right+2*PAD+30); ax=int(left+PAD+15)
    cells=place(fr,anchors,scale,W,ax); seq=[]; keys=[]
    pairs=list(zip(order,order[1:]+([order[0]] if loop else [])))
    for k,i in enumerate(order):
        keys.append(len(seq)); seq.append(cells[i])
        if k<len(pairs) and (loop or k<len(order)-1):
            j=pairs[k][1]; m=inb[k] if isinstance(inb,list) else inb
            for q in range(m): seq.append(tween(cells[i],cells[j],(q+1)/(m+1)))
    atlas=np.concatenate(seq,1); Image.fromarray(atlas).save(OUT+name+'.webp',quality=90,method=6)
    Image.fromarray(atlas).save(OUT+name+'.png')
    eyes=[[round(ax-anchors[i][0]*scale+ec[i][0]*scale,1),round(CELL_H-anchors[i][1]*scale+ec[i][1]*scale,1)] if ec[i] else None for i in order]
    capes=[]
    for q in range(len(seq)):
        seq[q],an=decape(seq[q],eyes[q]); capes.append([round(an[0],1),round(an[1],1)] if an else None)
    hams=[None]*len(seq)
    if name in ('run','attack'):
        for q in range(len(seq)): seq[q],hams[q]=dehammer(seq[q])
    if name=='run':
        for q in range(4): seq.append(legless(seq[q],HIP)); eyes.append(eyes[q]); capes.append(capes[q]); hams.append(hams[q])
    atlas=np.concatenate(seq,1); Image.fromarray(atlas).save(OUT+name+'.webp',quality=90,method=6); Image.fromarray(atlas).save(OUT+name+'.png')
    return {'n':len(seq),'w':W,'h':CELL_H+PAD,'ax':ax,'ay':CELL_H,'keys':keys,'eyes':eyes,'cape':capes,'ham':hams}

def ramp(f,stops):
    rgb=f[...,:3].astype(np.float32); L=(rgb[...,0]*0.3+rgb[...,1]*0.59+rgb[...,2]*0.11)/255
    xs=[a for a,_ in stops]; out=np.stack([np.interp(L,xs,[c[k] for _,c in stops]) for k in range(3)],2)
    g=f.copy(); g[...,:3]=np.clip(out,0,255).astype(np.uint8); return g
def foes():
    fr=frames_of(IMG+'a4.webp',6); H=150; W=260; cells=[]
    teal=[(0,(3,10,16)),(0.35,(8,40,50)),(0.7,(22,104,112)),(0.9,(70,190,180)),(1,(190,255,240))]
    vio=[(0,(4,3,12)),(0.4,(20,13,44)),(0.7,(52,36,104)),(0.9,(120,92,200)),(1,(225,205,255))]
    for i,f in enumerate(fr):
        f=ramp(f,teal if i<3 else vio); sc=min((W-8)/f.shape[1],(H-6)/f.shape[0], 0.5 if i<3 else 0.6)
        s=cv2.resize(f,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA); c=np.zeros((H,W,4),np.uint8)
        x=(W-s.shape[1])//2; y=H-s.shape[0] if i<3 else (H-s.shape[0])//2
        c[y:y+s.shape[0],x:x+s.shape[1]]=s; cells.append(c)
    Image.fromarray(np.concatenate(cells,1)).save(OUT+'foes.webp',quality=90,method=6); Image.fromarray(np.concatenate(cells,1)).save(OUT+'foes.png')
    return {'n':6,'w':W,'h':H,'ax':W//2,'ay':H}
meta={}
meta['idle']=build('idle','a6.webp',3,[0,1,2],0,ax_mode=0.44)
meta['run']=build('run','a2.webp',5,[0,2,3,4],0,register=True)
meta['jump']=build('jump','a5.webp',4,[0,1,2,3],0)
meta['attack']=build('attack','a3.webp',5,[0,1,2,3,4],0,register='x')
meta['foes']=foes()
hm=Image.open(IMG+'a7.webp'); hm=hm.resize((120,235),Image.LANCZOS); hm.save(OUT+'hammer.webp',quality=90,method=6)
tt=Image.open(IMG+'hero_v2.png').convert('RGB').crop((520,0,1203,1024)); tt=tt.resize((480,720),Image.LANCZOS); tt.save(OUT+'title.webp',quality=84,method=6)
for k in meta: meta[k].pop('keys',None)
json.dump(meta,open(OUT+'meta.json','w')); print(json.dumps(meta))
