# Cuts the three painted sheets in gen/ (run cycle, key poses, action poses: 4x2 cells each, transparent) into game atlases
# art/grun.webp, art/gpose.webp, art/gact.webp and writes their entries into art/meta.json. Run after tools/sprites.py.
# Every cell is placed by an anchor = where the hero's box centre meets the floor, and carries the eyes, the cape pin and how the hammer is held.
import numpy as np, cv2, json, math, os, sys
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); GEN=ROOT+'/gen/'; ART=ROOT+'/art/'; OUT=os.environ.get('GC_OUT',ART)
CW,CH=672,760
F=(96/260*4.4*1.3125)**-1          # sheet px -> atlas px: the sheets were painted over guides drawn at 4.4 game px, then came back 1.3125x larger
GX=355.75; GY=672.1                # guide-registered floor point of the run cells
SH=46                              # all guide-registered cells sit 8 game px further back than the old art did, so the trunk rides over the box centre
PAD=90                             # room round every cell for the enlarged head
HEAD=float(os.environ.get('GC_HEAD',1.3))                        # the sheets came back with a small head on a long neck; the hero's painting has a mask ~0.23 of his height sitting on the collar
SQ=(1.1,0.94)                      # ...and a stockier build than the sheets gave him: every cell is set a little wider and shorter
# a = anchor; ham: ('sh',...) shouldered (see below), ('top',(x,y),ang) head laid over the hands, None = swung free
CELLS={
 'run':[dict(a=(GX,GY),ham=('sh',)) for k in range(8)],
 'pose':[
  dict(a=(198.2+SH,GY),ham=('sh',(302,346))),                          # 0 stand
  dict(a=(291.4+SH,GY),ham=('top',(184.8,215.7),0.146),cape=(302,368), # 1 wind-up
       head=dict(t=(-3,8),keep=[[(317,216),(404,216),(408,340),(386,318),(352,316),(345,326),(338,301),(332,281),(317,259)]])),
  dict(a=(271.7+SH,GY),ham=('top',(139,192.5),0.015),                  # 2 overhead
       head=dict(t=(0,8),seeds=[(250,340),(230,390),(370,270)],
                 keep=[[(268,174),(348,174),(348,228),(343,236),(344,278),(336,284),(292,286),(278,280),(275,268),(275,236),(270,228)],[(366,170),(452,170),(452,292),(394,290),(386,268),(384,240),(368,222)]],
                 mid=[[(283,282),(336,282),(336,430),(283,430)],[(393,284),(442,284),(442,335),(398,335)]])),
  dict(a=(317.6+SH,GY),ham=('top',(606,500),2.94)),                    # 3 slam
  dict(a=(299,575),ham=('sh',(350,251))),                              # 4 rise
  dict(a=(294,582),ham=('sh',(338,256))),                              # 5 apex
  dict(a=(264,676),ham=('sh',(342,291))),                              # 6 fall
  dict(a=(335,692),ham=('sh',(243,335),0.705),cape=(288,398)),         # 7 land
 ],
 'act':[
  dict(a=(295,662),ham=('sh',(372,326))),                              # 0 punch wind-up
  dict(a=(265,662),ham=('sh',(357,342)),fist=(592,376)),               # 1 punch
  dict(a=(340,582),ham=('sh',(412,340))),                              # 2 dash
  dict(a=(274,662),ham=('sh',(272,322),0.551)),                        # 3 guard
  dict(a=(258,640),ham=('sh',(236,256))),                              # 4 hurt
  dict(a=(201,640),ham=('sh',(308,302),1.1)),                          # 5 wall slide: the head stands up clear of the wall at his back
  dict(a=(300,640),ham=('sh',(203,312))),                              # 6 skid
  dict(a=(290,640),ham=None,grip=(450,350),erase=((326,266),(424,314),12)),  # 7 two-handed swing
 ]}
def comps(m,minarea):
    n,lab,st,cen=cv2.connectedComponentsWithStats(m.astype(np.uint8),8)
    return sorted([(int(st[i,4]),float(cen[i][0]),float(cen[i][1]),i) for i in range(1,n) if st[i,4]>=minarea],reverse=True),lab
def detect(c):
    a=c[...,3]>100; hsv=cv2.cvtColor(c[...,:3],cv2.COLOR_RGB2HSV).astype(np.int32); H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]; out={}
    wb,_=comps(a&(V>200)&(S<50),150); mx,my=wb[0][1],wb[0][2]
    amber=a&(H>=8)&(H<=33)&(S>110)&(V>160); yy,xx=np.nonzero(amber); d=np.hypot(xx-mx,yy-my); out['eyes']=(float(xx[d<55].mean()),float(yy[d<55].mean()))
    far=amber.copy(); gx_,gy_=np.meshgrid(np.arange(c.shape[1])-mx,np.arange(c.shape[0])-my); far[np.hypot(gx_,gy_)<62]=False; gb,_=comps(far,30)
    vb,vl=comps(a&(H>=128)&(H<=140)&(S>110)&(V>55)&(V<200),60); near=[q for q in vb if math.hypot(q[1]-mx,q[2]-my)<150]
    if near:
        ys,xs=np.nonzero(np.isin(vl,[q[3] for q in near])); sel=xs<=np.percentile(xs,22); out['cape']=(float(xs[sel].mean())+4,float(ys[sel].mean()))
    if gb:
        g=max(gb[:2],key=lambda q:q[1]) if len(gb)>1 and gb[1][0]>gb[0][0]*0.35 else gb[0]; gx,gy=g[1],g[2]
        ys,xs=np.nonzero(a&(H>=121)&(H<=132)&(S<=118)&(V>=26)&(V<=78)); best=(-1,0)
        for deg in np.arange(100,260,0.5):
            th=math.radians(deg); dx,dy=math.cos(th),math.sin(th); t=(xs-gx)*dx+(ys-gy)*dy; p=np.abs(-(xs-gx)*dy+(ys-gy)*dx); sc=int(((t>6)&(t<300)&(p<5.5)).sum())
            if sc>best[0]: best=(sc,th)
        out['staff']=((gx,gy),best[1])
    return out
def premul_resize(c,fx,fy):
    a=c[...,3:4].astype(np.float32)/255; p=np.concatenate([c[...,:3].astype(np.float32)*a,a*255],2)
    w,h=int(round(c.shape[1]*fx)),int(round(c.shape[0]*fy)); q=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA)
    al=q[...,3:4]; rgb=np.where(al>0.5,q[...,:3]/np.maximum(al,1e-3)*255,0); o=np.concatenate([np.clip(rgb,0,255),np.clip(al,0,255)],2).astype(np.uint8); o[o[...,3]<10]=0; return o
def erase_staff(c,p0,p1,hw):
    # paint out the shoulder staff where this pose lets go of it: the game swings the hammer itself here
    m=np.zeros(c.shape[:2],np.uint8); d=np.array(p1,float)-np.array(p0,float); n=np.array([-d[1],d[0]])/np.hypot(*d)*hw
    cv2.fillPoly(m,[np.array([p0+n,p1+n,p1-n,p0-n],np.int32)],255)
    hsv=cv2.cvtColor(c[...,:3],cv2.COLOR_RGB2HSV).astype(np.int32); keep=((hsv[...,0]<=8)|(hsv[...,0]>=170))&(hsv[...,1]>140)&(hsv[...,2]>90)   # never the red fists
    keep|=(hsv[...,2]>200)&(hsv[...,1]<50); m[cv2.dilate(keep.astype(np.uint8),np.ones((5,5),np.uint8))>0]=0
    rgb=cv2.inpaint(c[...,:3].copy(),m,7,cv2.INPAINT_TELEA); o=c.copy(); o[...,:3]=rgb; return o
EL=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def dil(m,n): return cv2.dilate(m.astype(np.uint8),EL(n))>0
def polymask(shape,polys):
    m=np.zeros(shape,np.uint8)
    for poly in polys: cv2.fillPoly(m,[np.array(poly,np.int32)],1)
    return m>0
def over(dst,src): return src+dst*(1-src[...,3:4]/255)     # premultiplied float RGBA
def bighead(c,s=HEAD,seeds=(),keep=(),mid=(),t=None):
    """Lift the head (mask, eyes, mane and their ink) off the cell, enlarge it about the mask and set it down toward the collar, so the neck is gone.
    keep = polygons whose red is a fist, never hair; mid = polygons of limbs that pass between the mane and the mask; seeds = hair the mask does not touch.
    Returns the new cell and the 2x3 matrix that moved the head."""
    h,w=c.shape[:2]; A=c[...,3]; a=A>100; hsv=cv2.cvtColor(c[...,:3],cv2.COLOR_RGB2HSV).astype(np.int32); H,Sa,V=hsv[...,0],hsv[...,1],hsv[...,2]
    wb,wl=comps(a&(V>200)&(Sa<50),150); mx,my=wb[0][1],wb[0][2]; mask0=wl==wb[0][3]
    gx_,gy_=np.meshgrid(np.arange(w)-mx,np.arange(h)-my); rad=np.hypot(gx_,gy_)
    amber=a&(H>=8)&(H<=33)&(Sa>110)&(V>160)&(rad<62)
    # the whole mask: its white, its grey shading, the eyes cut into it
    lb,ll=comps(a&(Sa<78)&(V>105)&(rad<70),100); lid=np.bincount(ll[mask0]).argmax(); mf=cv2.morphologyEx(((ll==lid)|mask0|amber).astype(np.uint8),cv2.MORPH_CLOSE,EL(11))
    cn,_=cv2.findContours(mf,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); mf[:]=0; cv2.drawContours(mf,cn,-1,1,-1); mfull=mf>0
    if mfull.sum()>mask0.sum()*1.9: mfull=cv2.morphologyEx((mask0|amber).astype(np.uint8),cv2.MORPH_CLOSE,EL(15))>0
    cn,_=cv2.findContours(mfull.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); hm=np.zeros((h,w),np.uint8); cv2.fillPoly(hm,[cv2.convexHull(max(cn,key=cv2.contourArea))],1)
    if hm.sum()<mfull.sum()*1.16: mfull=hm>0            # an eye that reaches the rim leaves a nick in it: the mask is an egg, fill it
    redall=a&((H<=9)|(H>=168))&(Sa>120)&(V>60)&~mfull; kp=polymask((h,w),keep); red=redall&~kp
    seed=dil(mfull,19).astype(np.uint8)
    for p in seeds: cv2.circle(seed,tuple(map(int,p)),7,1,-1)
    seed=seed>0; rb,rl=comps(red,10); ids=[q[3] for q in rb if (seed&(rl==q[3])).any()]; hair=np.isin(rl,ids)
    for it in range(3):                                  # wisps an ink line has split off the mane
        grow=dil(hair,9); more=[q[3] for q in rb if q[3] not in ids and q[0]<2500 and (grow&(rl==q[3])).any()]
        if not more: break
        ids+=more; hair=np.isin(rl,ids)
    other=np.isin(rl,[q[3] for q in rb if q[3] not in ids and q[0]>=300])|(redall&kp)      # the fists
    ink=(A>30)&(V<78); mp=polymask((h,w),mid)
    hcore=cv2.morphologyEx(hair.astype(np.uint8),cv2.MORPH_CLOSE,EL(11))>0; hcore&=~other&~mfull&~mp
    hsel=hcore|(dil(hcore,11)&ink&~mp&~kp&~dil(mfull,5)); msel=mfull|(dil(mfull,9)&ink)
    if t is None:
        t=(0,6); violet=a&(H>=128)&(H<=140)&(Sa>110)&(V>55)&(V<200)&(rad<150)
        if violet.sum()>40: ys,xs=np.nonzero(violet); d=np.array([xs.mean()-mx,ys.mean()-my]); d/=np.hypot(*d); t=(d[0]*12,d[1]*12)     # down onto the collar
    f=c.astype(np.float32); base=np.concatenate([f[...,:3]*f[...,3:4]/255,f[...,3:4]],2)
    M=np.array([[s,0,mx*(1-s)+t[0]],[0,s,my*(1-s)+t[1]]],np.float32)
    lift=lambda sel: np.clip(cv2.warpAffine(base*sel[...,None],M,(w,h),flags=cv2.INTER_CUBIC,borderValue=0),0,255)
    back=lambda sel: base*cv2.GaussianBlur(sel.astype(np.float32),(0,0),0.7)[...,None]
    out=over(base,lift(hsel))                                              # the mane
    out=over(out,back(mp&(A>30)&~redall&~mfull))                           # limbs that pass in front of it
    out=over(out,lift(msel))                                               # the mask
    mw=cv2.medianBlur((cv2.warpAffine(mfull.astype(np.float32),M,(w,h),flags=cv2.INTER_LINEAR)>0.5).astype(np.uint8),7)
    cn,_=cv2.findContours(mw,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); st=np.zeros((h,w),np.uint8); cv2.drawContours(st,cn,-1,255,4,cv2.LINE_AA)
    st=st.astype(np.float32)[...,None]; out=over(out,np.concatenate([np.array((26,20,36),np.float32)*st/255,st],2))    # a clean ink line round it
    out=over(out,back(dil(other,9)&(A>30)&~mfull&~hcore&(other|ink)))      # the fists stay in front of everything
    al=out[...,3:4]; res=np.concatenate([np.where(al>1,out[...,:3]/np.maximum(al,1)*255,0),al],2)
    return np.clip(res,0,255).astype(np.uint8),M
def shifted(spec):
    # the cells are padded before anything else: move every hand-placed point with them
    P=lambda q:(q[0]+PAD,q[1]+PAD); o=dict(spec); o['a']=P(spec['a'])
    for key in ('cape','grip','fist'):
        if spec.get(key): o[key]=P(spec[key])
    ham=spec['ham']
    if ham and len(ham)>1: o['ham']=(ham[0],P(ham[1]))+tuple(ham[2:])
    if spec.get('erase'): e=spec['erase']; o['erase']=(P(e[0]),P(e[1]),e[2])
    hd=spec.get('head')
    if hd: o['head']=dict(t=hd.get('t'),seeds=[P(q) for q in hd.get('seeds',())],keep=[[P(q) for q in poly] for poly in hd.get('keep',())],mid=[[P(q) for q in poly] for poly in hd.get('mid',())])
    return o
meta=json.load(open(ART+'meta.json')); dbg=[]
for name,cells in CELLS.items():
    im=np.array(Image.open(GEN+name+'.png').convert('RGBA')); assert im.shape[1]==CW*4 and im.shape[0]==CH*2, im.shape
    done=[]
    for k,spec in enumerate(cells):
        c=np.pad(im[(k//4)*CH:(k//4+1)*CH,(k%4)*CW:(k%4+1)*CW],((PAD,PAD),(PAD,PAD),(0,0))); spec=shifted(spec)
        # keep only the figure that belongs to this cell (drop specks and anything that strays in from a neighbour)
        cb,lab=comps(c[...,3]>24,1); big=cb[0][3]; keep=np.isin(lab,[q[3] for q in cb if q[0]>400 and q[0]>cb[0][0]*0.02]); c[~keep]=0
        det=detect(c)
        if spec.get('erase'): c=erase_staff(c,*spec['erase'])
        c,HM=bighead(c,**(spec.get('head') or {})); ex,ey=det['eyes']
        ax,ay=spec['a']; r=dict(eyes=(float(HM[0,0]*ex+HM[0,2]),float(HM[1,1]*ey+HM[1,2])),cape=spec.get('cape',det.get('cape')))
        ham=spec['ham']
        if ham and ham[0]=='sh':
            # the staff: ('sh',) found whole in the painting; ('sh',N) from the gold collar to the given neck point; ('sh',N,ang) given outright
            if len(ham)==1:
                (gx,gy),th=det['staff']; ang=th-math.pi; cx,cy=r['cape']; dx,dy=math.cos(ang),math.sin(ang); t=(cx-gx)*dx+(cy-gy)*dy; n=(gx+dx*t,gy+dy*t)
            elif len(ham)==2: n=ham[1]; (gx,gy),th=det['staff']; ang=math.atan2(gy-n[1],gx-n[0])
            else: n,ang=ham[1],ham[2]
            r['ham']=[n[0],n[1],ang,0]
        elif ham: r['ham']=[ham[1][0],ham[1][1],ham[2],1]
        else: r['ham']=None
        for key in ('grip','fist'):
            if key in spec: r[key]=spec[key]
        ys,xs=np.nonzero(c[...,3]>10); r['bbox']=(xs.min()-ax,xs.max()-ax,ys.min()-ay,ys.max()-ay); done.append((c,spec,r))
    FX,FY=F*SQ[0],F*SQ[1]; L=max(-r['bbox'][0] for _,_,r in done)*FX; R=max(r['bbox'][1] for _,_,r in done)*FX; T=max(-r['bbox'][2] for _,_,r in done)*FY; B=max(r['bbox'][3] for _,_,r in done)*FY
    AX=int(math.ceil(L))+3; AY=int(math.ceil(T))+3; W=AX+int(math.ceil(R))+4; Hh=AY+int(math.ceil(max(B,0)))+4
    atlas=np.zeros((Hh,W*len(done),4),np.uint8); m=dict(n=len(done),w=W,h=Hh,ax=AX,ay=AY,eyes=[],cape=[],ham=[])
    for k,(c,spec,r) in enumerate(done):
        s=premul_resize(c,FX,FY); ox=AX-int(round(spec['a'][0]*FX)); oy=AY-int(round(spec['a'][1]*FY))
        x0,y0=max(0,ox),max(0,oy); x1,y1=min(W,ox+s.shape[1]),min(Hh,oy+s.shape[0])
        atlas[y0:y1,k*W+x0:k*W+x1]=s[y0-oy:y1-oy,x0-ox:x1-ox]
        P=lambda p:[round(p[0]*FX+ox,1),round(p[1]*FY+oy,1)]
        m['eyes'].append(P(r['eyes'])); m['cape'].append(P(r['cape'])); h=r['ham']; m['ham'].append(None if h is None else P(h)+[round(math.atan2(math.sin(h[2])*FY,math.cos(h[2])*FX),3),h[3]])
        for key in ('grip','fist'):
            if key in r: m.setdefault(key,{})[str(k)]=P(r[key])
    Image.fromarray(atlas).save(OUT+'g'+name+'.webp',quality=90,method=6); Image.fromarray(atlas).save(OUT+'g'+name+'.png'); meta['g'+name]=m
    print('g'+name,W,Hh,'anchor',AX,AY,os.path.getsize(OUT+'g'+name+'.webp'))
js=json.dumps(meta); open(OUT+'meta.json','w').write(js)
