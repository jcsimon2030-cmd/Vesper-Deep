import cv2, numpy as np, os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
im=cv2.imread(R+'/../img/foes_v2.png'); H,W=im.shape[:2]
# (name, rect x0,y0,x1,y1, extra sure-foreground boxes, extra sure-background boxes)
defs=[('tender',(118,10,528,792),[(230,180,330,700),(350,60,470,200),(190,40,330,170),(440,215,490,245),(430,480,500,600)],[(430,560,528,792),(118,18,200,120),(470,230,528,420)]),
      ('courier',(478,130,1045,792),[(730,300,880,560),(800,200,900,290),(560,720,700,785),(820,700,940,785),(585,345,700,425),(700,330,760,400),(640,440,740,520),(880,400,1000,450),(760,560,860,690),(600,560,700,700)],[(478,130,600,330),(960,130,1045,380),(478,560,540,792),(940,500,1045,700)]),
      ('warden',(1010,140,1740,792),[(1300,250,1560,700),(1060,420,1200,740),(1250,700,1380,780),(1470,720,1640,780)],[(1010,140,1130,240),(1640,140,1740,330),(1010,140,1060,300)])]
for name,(x0,y0,x1,y1),fg,bg in defs:
    mask=np.full((H,W),cv2.GC_BGD,np.uint8); mask[y0:y1,x0:x1]=cv2.GC_PR_FGD
    b=18; mask[y0:y0+b,x0:x1]=cv2.GC_BGD; mask[y0:y1,x0:x0+b]=cv2.GC_BGD; mask[y0:y1,x1-b:x1]=cv2.GC_BGD
    # ground line under the feet is background
    mask[782:,x0:x1]=cv2.GC_BGD
    B_,G_,R_=[im[...,k].astype(np.int32) for k in range(3)]
    sky=(B_>R_+38)&(B_>150)&(G_>125)&(B_>=G_-6)
    sky=cv2.morphologyEx(sky.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype(bool)
    mask[sky&(mask==cv2.GC_PR_FGD)]=cv2.GC_BGD
    for (a,b_,c,d) in bg: mask[b_:d,a:c]=np.where(mask[b_:d,a:c]==cv2.GC_PR_FGD,cv2.GC_PR_BGD,mask[b_:d,a:c])
    for (a,b_,c,d) in fg: mask[b_:d,a:c]=cv2.GC_FGD
    bgm=np.zeros((1,65),np.float64); fgm=np.zeros((1,65),np.float64)
    cv2.grabCut(im,mask,None,bgm,fgm,8,cv2.GC_INIT_WITH_MASK)
    m=((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD)).astype(np.uint8)
    m[sky]=0; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
    n,lab,st,_=cv2.connectedComponentsWithStats(m,8); k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); m=(lab==k).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    inv=(1-m).astype(np.uint8); n2,lab2,st2,_=cv2.connectedComponentsWithStats(inv,4)
    for q in range(1,n2):
        if st2[q,cv2.CC_STAT_AREA]<700: m[lab2==q]=1
    al=cv2.GaussianBlur(m.astype(np.float32)*255,(0,0),1.2); al=np.clip((al-90)*2.2,0,255).astype(np.uint8)
    ys,xs=np.where(m>0); c=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
    rgba=np.dstack([cv2.cvtColor(im,cv2.COLOR_BGR2RGB),al])[c[1]:c[3],c[0]:c[2]]
    Image.fromarray(rgba).save(R+'/art/raw_'+name+'.png'); print(name,rgba.shape)
    hh={'tender':300,'courier':250,'warden':300}[name]; pim=Image.fromarray(rgba); pim=pim.resize((int(pim.width*hh/pim.height),hh),Image.LANCZOS); pim.save(R+'/art/'+name+'.webp',quality=90,method=6)
ims=[Image.open(R+'/art/raw_%s.png'%n) for n in ('tender','courier','warden')]
bg=Image.new('RGB',(sum(i.width for i in ims)+40,max(i.height for i in ims)),(250,60,200)); x=0
for i in ims: bg.paste(i,(x,bg.height-i.height),i); x+=i.width+20
bg.thumbnail((1700,1700)); bg.save(R+'/art/p_cut.png')
