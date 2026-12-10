import sys,glob
from PIL import Image
name=sys.argv[1]; cols=int(sys.argv[2]) if len(sys.argv)>2 else 8; sc=float(sys.argv[3]) if len(sys.argv)>3 else 0.5
fs=sorted(glob.glob('tools/f_%s_*.png'%name)); 
ims=[Image.open(f) for f in fs]; w,h=ims[0].size; w2,h2=int(w*sc),int(h*sc)
rows=(len(ims)+cols-1)//cols; s=Image.new('RGB',(cols*w2,rows*h2))
for k,im in enumerate(ims): s.paste(im.resize((w2,h2),Image.LANCZOS),((k%cols)*w2,(k//cols)*h2))
s.save('tools/s_%s.png'%name); print(len(ims),s.size)
