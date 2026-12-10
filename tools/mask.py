# Re-design the hero's mask on the painted frames so it stops reading as a pale two-eyed bug mask.
import cv2, numpy as np
from PIL import Image
def mask_parts(f):
    rgb=f[...,:3].astype(np.int32); a=f[...,3]>60
    cream=a&(rgb[...,0]>205)&(rgb[...,1]>190)&(rgb[...,2]>150)&((rgb[...,0]-rgb[...,2])<75)
    n,lab,st,_=cv2.connectedComponentsWithStats(cream.astype(np.uint8),8)
    if n<2: return None,None
    best=None
    for q in range(1,n):
        ar=st[q,cv2.CC_STAT_AREA]
        if ar<40: continue
        px=rgb[lab==q]; warm=(px[:,0]-px[:,2]).mean()
        if warm>16 and (best is None or ar>best[0]): best=(ar,q)
    if best is None: return None,None
    k=best[1]; m=(lab==k).astype(np.uint8)
    ker=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,ker)
    cnt,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); full=np.zeros_like(m); cv2.drawContours(full,cnt,-1,1,-1)
    eyes=(full==1)&(m==0)&a
    if eyes.sum()<12:
        # eyes run off the edge of a half-hidden mask: take the dark pixels inside its convex hull instead
        hull=np.zeros_like(m); cv2.fillConvexPoly(hull,cv2.convexHull(np.concatenate(cnt)),1)
        dark=(rgb.max(2)<62)&a; eyes=(hull==1)&dark&(m==0)
        eyes=cv2.morphologyEx(eyes.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))).astype(bool)
        full=((m==1)|eyes).astype(np.uint8)
    return full.astype(bool),eyes
def restyle(f,variant):
    full,eyes=mask_parts(f)
    if full is None: return f
    out=f.copy(); rgb=out[...,:3].astype(np.float32); L=rgb.mean(2,keepdims=True)/255
    ys,xs=np.where(full); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); h=y1-y0+1
    plate=full&~eyes if False else full
    if variant=='obsidian':   base=np.array([34,30,52]); hi=np.array([92,84,130])
    elif variant=='gold':     base=np.array([150,104,40]); hi=np.array([246,208,120])
    else:                     base=np.array([196,188,178]); hi=np.array([250,244,232])
    shade=np.clip((L-0.72)/0.26,0,1); col=base+(hi-base)*shade
    # fill the whole face plate (eyes included) with shaded plate colour
    fill=np.where(full[...,None], base+(hi-base)*np.clip(cv2.blur(shade,(9,9))[...,None] if shade.ndim==2 else cv2.blur(shade[...,0],(9,9))[...,None],0.55,1), rgb)
    rgb=fill
    # new feature: one slanted visor slit through where the eyes were, lit from inside
    if eyes.any():
        ey,ex=np.where(eyes); cy=ey.mean(); pts=np.stack([ex,ey],1).astype(np.float32)
        vx,vy,px,py=cv2.fitLine(pts,cv2.DIST_L2,0,0.01,0.01).flatten(); 
        if vx<0: vx,vy=-vx,-vy
        proj=(ex-px)*vx+(ey-py)*vy; t0,t1=proj.min()-h*0.03,proj.max()+h*0.03; th=max(2,int(h*0.085))
        layer=np.zeros(full.shape,np.uint8)
        p0=(int(px+vx*t0),int(py+vy*t0)); p1=(int(px+vx*t1),int(py+vy*t1))
        cv2.line(layer,p0,p1,255,th,cv2.LINE_AA)
        layer=(layer.astype(np.float32)/255)*full
        glow={'obsidian':(255,70,90),'gold':(40,14,20),'bone':(150,20,40)}[variant]
        core={'obsidian':(255,210,215),'gold':(12,6,12),'bone':(60,6,16)}[variant]
        inner=np.zeros(full.shape,np.uint8); cv2.line(inner,p0,p1,255,max(1,th//3),cv2.LINE_AA); inner=(inner.astype(np.float32)/255)*full
        for c in range(3):
            rgb[...,c]=rgb[...,c]*(1-layer)+glow[c]*layer; rgb[...,c]=rgb[...,c]*(1-inner)+core[c]*inner
        # a brow ridge: darker band above the slit gives it a helm, not a face
        nx,ny=-vy,vx
        if ny>0: nx,ny=-nx,-ny
        br=np.zeros(full.shape,np.uint8); o=h*0.16
        cv2.line(br,(int(p0[0]+nx*o),int(p0[1]+ny*o)),(int(p1[0]+nx*o),int(p1[1]+ny*o)),255,max(1,th//2),cv2.LINE_AA)
        br=(br.astype(np.float32)/255)*full*0.45
        for c in range(3): rgb[...,c]=rgb[...,c]*(1-br)
    out[...,:3]=np.clip(rgb,0,255).astype(np.uint8); return out
def laser(f):
    """Obsidian plate, the original eye shapes kept but burning from inside. Returns (frame, eye centroid or None)."""
    full,eyes=mask_parts(f)
    if full is None: return f,None
    out=f.copy(); rgb=out[...,:3].astype(np.float32); L=rgb.mean(2)/255
    shade=np.clip(cv2.blur(np.clip((L-0.72)/0.26,0,1),(9,9)),0.5,1)[...,None]
    base=np.array([168,172,190],np.float32); hi=np.array([252,252,255],np.float32)
    rgb=np.where(full[...,None],base+(hi-base)*shade,rgb)
    cen=None
    if eyes.any():
        h=np.where(full)[0]; h=h.max()-h.min()+1
        e8=eyes.astype(np.uint8); d=cv2.distanceTransform(e8,cv2.DIST_L2,3); d=d/max(d.max(),1e-3)
        edge=np.array([255,140,10],np.float32); core=np.array([255,252,205],np.float32)
        k=np.clip(d*1.7,0,1)[...,None]**0.8; eye_rgb=edge+(core-edge)*k
        soft=cv2.GaussianBlur(e8.astype(np.float32),(0,0),max(1.0,h*0.012))[...,None]
        rgb=rgb*(1-soft)+eye_rgb*soft
        # light spilling onto the plate around the eyes
        r=max(2.0,h*0.09); spill=cv2.GaussianBlur(e8.astype(np.float32),(0,0),r)*1.6
        spill=(np.clip(spill,0,1)*full*(1-e8))[...,None]
        rgb=rgb*(1-spill*0.55)+np.array([255,190,60],np.float32)*spill*0.55
        ey,ex=np.where(eyes); cen=(float(ex.mean()),float(ey.mean()))
    out[...,:3]=np.clip(rgb,0,255).astype(np.uint8); return out,cen
if __name__=='__main__':
    import sys,os
    IMG=os.path.dirname(os.path.abspath(__file__))+'/../../img/'
    rows=[]
    for src,n,pick in [('a6.webp',3,0),('a5.webp',4,1),('a3.webp',5,3),('a2.webp',5,0)]:
        im=np.array(Image.open(IMG+src).convert('RGBA')); W=im.shape[1]//n; f=im[:,pick*W:(pick+1)*W]
        cells=[f]+[restyle(f,v) for v in ('obsidian','gold','bone')]
        cells=[cv2.resize(c,(int(c.shape[1]*420/c.shape[0]),420),interpolation=cv2.INTER_AREA) for c in cells]
        row=np.concatenate(cells,1); rows.append(row)
    w=min(r.shape[1] for r in rows); sheet=np.concatenate([r[:,:w] for r in rows[:2]],0)
    bg=Image.new('RGB',(sheet.shape[1],sheet.shape[0]),(44,48,62)); s=Image.fromarray(sheet); bg.paste(s,(0,0),s); bg.save(os.path.dirname(os.path.abspath(__file__))+'/mask_options.png')
    sheet=np.concatenate([r[:,:min(rows[2].shape[1],rows[3].shape[1])] for r in rows[2:]],0)
    bg=Image.new('RGB',(sheet.shape[1],sheet.shape[0]),(44,48,62)); s=Image.fromarray(sheet); bg.paste(s,(0,0),s); bg.thumbnail((1900,1900)); bg.save(os.path.dirname(os.path.abspath(__file__))+'/mask_options2.png')

# ---------- the title-art mask: a rounded, faceted white plate with two burning almond eyes, painted over the old one ----------
from PIL import ImageDraw, ImageFilter
def _almond(cx,cy,L,Hh,ang,n=14):
    import math
    pts=[]
    for i in range(n+1):
        u=i/n; x=-L/2+L*u; y=-Hh/2*math.sin(math.pi*u)**0.8; pts.append((x,y))
    for i in range(n+1):
        u=1-i/n; x=-L/2+L*u; y=Hh/2*math.sin(math.pi*u)**0.9*0.8; pts.append((x,y))
    c,s=math.cos(ang),math.sin(ang)
    return [(cx+x*c-y*s,cy+x*s+y*c) for x,y in pts]
def mask_patch(S,flip,tilt):
    import math
    Q=4; N=int(S*1.5*Q); im=Image.new('RGBA',(N,N),(0,0,0,0)); d=ImageDraw.Draw(im); o=N/2; k=S*Q
    P=lambda pts:[(o+x*k,o+y*k) for x,y in pts]
    out=[]
    for i in range(16):
        a=i/16*2*math.pi; sx=0.445*(1-0.17*max(0,math.sin(a)))*(1+0.05*math.cos(a)); out.append((sx*math.cos(a)-0.01,0.5*math.sin(a)))
    clip=Image.new('L',(N,N),0); ImageDraw.Draw(clip).polygon(P(out),fill=255)
    face=Image.new('RGBA',(N,N),(0,0,0,0)); fd=ImageDraw.Draw(face)
    fd.polygon(P(out),fill=(232,234,242,255))
    for pts,col in [([(-0.46,-0.12),(-0.2,-0.5),(-0.13,0.08),(-0.32,0.4)],(198,203,220)),
                    ([(-0.2,-0.5),(0.34,-0.46),(0.12,-0.14),(-0.13,0.08)],(250,251,255)),
                    ([(0.34,-0.46),(0.47,-0.05),(0.12,-0.14)],(236,238,246)),
                    ([(-0.32,0.4),(-0.13,0.08),(0.12,0.22),(0.04,0.52),(-0.14,0.5)],(214,218,231)),
                    ([(0.12,0.22),(0.47,-0.05),(0.32,0.38),(0.04,0.52)],(196,201,218)),
                    ([(-0.13,0.08),(0.12,-0.14),(0.47,-0.05),(0.12,0.22)],(242,243,250))]:
        fd.polygon(P(pts),fill=col+(255,))
    for a,b in [((-0.2,-0.5),(-0.13,0.08)),((-0.13,0.08),(0.12,0.22)),((0.12,-0.14),(0.34,-0.46)),((0.12,0.22),(0.04,0.52)),((-0.13,0.08),(-0.32,0.4))]:
        fd.line(P([a,b]),fill=(176,182,204,255),width=max(1,int(k*0.012)))
    # eyes: orange rim, gold body, white-hot core
    for (cx,cy,L,Hh,ang) in [(0.02,0.02,0.42,0.23,0.36),(0.345,0.06,0.2,0.17,-0.42)]:
        fd.polygon(P(_almond(cx,cy,L*1.12,Hh*1.3,ang)),fill=(120,52,0,255))
        fd.polygon(P(_almond(cx,cy,L,Hh,ang)),fill=(255,138,0,255))
        fd.polygon(P(_almond(cx,cy,L*0.82,Hh*0.72,ang)),fill=(255,200,40,255))
        fd.polygon(P(_almond(cx+0.01,cy,L*0.55,Hh*0.42,ang)),fill=(255,248,200,255))
    im.paste(face,(0,0),clip)
    d=ImageDraw.Draw(im); d.line(P(out+[out[0],out[1]]),fill=(10,10,20,255),width=max(2,int(k*0.045)),joint='curve')
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    im=im.rotate(-math.degrees(tilt),resample=Image.BICUBIC)
    im=im.resize((N//Q,N//Q),Image.LANCZOS)
    return np.array(im)
def titlemask(f):
    """Replace the painted mask with the title-art one. Returns (frame, near-eye centre or None)."""
    import math
    full,eyes=mask_parts(f)
    if full is None: return f,None
    ys,xs=np.where(full); cx,cy=xs.mean(),ys.mean(); area=full.sum(); S=math.sqrt(area)*1.36
    flip=False; tilt=0.0
    if eyes is not None and eyes.any():
        ey,ex=np.where(eyes); fx,fy=ex.mean()-cx,ey.mean()-cy
        flip=fx<0; ang=math.atan2(fy,abs(fx)); tilt=max(-0.6,min(0.6,ang-0.2))*0.8
        if abs(fx)<S*0.03: tilt=0.0
    # paint hair over the old plate so no horn tips are left sticking out
    out=f.copy(); hole=cv2.dilate(full.astype(np.uint8),np.ones((7,7),np.uint8))
    rgb0=out[...,:3].astype(np.int32); ring=(cv2.dilate(full.astype(np.uint8),np.ones((41,41),np.uint8))>0)&(out[...,3]>200)&(rgb0[...,0]>150)&(rgb0[...,1]<70)&(rgb0[...,2]<80)
    hair=np.median(rgb0[ring],0) if ring.sum()>30 else np.array([214,30,40])
    paint=(hole>0)&(out[...,3]>40)&(rgb0.min(2)>95)
    out[...,:3]=np.where(paint[...,None],hair.astype(np.uint8),out[...,:3])
    p=mask_patch(S,flip,-tilt if flip else tilt); n=p.shape[0]; x0=int(round(cx-n/2)); y0=int(round(cy-n/2))
    H,W=out.shape[:2]; xa,ya=max(0,x0),max(0,y0); xb,yb=min(W,x0+n),min(H,y0+n)
    if xb<=xa or yb<=ya: return out,None
    pp=p[ya-y0:yb-y0,xa-x0:xb-x0].astype(np.float32); al=pp[...,3:4]/255
    reg=out[ya:yb,xa:xb].astype(np.float32); reg[...,:3]=reg[...,:3]*(1-al)+pp[...,:3]*al; reg[...,3:4]=np.maximum(reg[...,3:4],pp[...,3:4]); out[ya:yb,xa:xb]=reg.astype(np.uint8)
    d=-1 if flip else 1; c,s=math.cos(tilt*d),math.sin(tilt*d); ex0,ey0=0.03*S*d,0.03*S
    return out,(float(cx+ex0*c-ey0*s),float(cy+ex0*s+ey0*c))
