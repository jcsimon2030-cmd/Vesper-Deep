# Joins the three continuous captures side by side into one GIF: python3 -I tools/foegif_join.py <out.gif> [strip.png]
import sys, os, glob
from PIL import Image
d = os.path.dirname(os.path.abspath(__file__)) + '/'
seq = {w: [Image.open(f).convert('RGB') for f in sorted(glob.glob(d + 'g_%s_*.png' % w))] for w in ('tender', 'courier', 'warden')}
n = max(len(v) for v in seq.values()); w, h = seq['tender'][0].size; frames = []
for i in range(n):
    fr = Image.new('RGB', (w * 3 + 8, h), (8, 9, 14))
    for j, k in enumerate(('tender', 'courier', 'warden')): fr.paste(seq[k][min(i, len(seq[k]) - 1)], (j * (w + 4), 0))
    frames.append(fr)
pal = frames[len(frames) // 2].quantize(colors=128, method=Image.MEDIANCUT)
q = [f.quantize(colors=128, palette=pal, dither=Image.NONE) for f in frames]
q[0].save(sys.argv[1], save_all=True, append_images=q[1:], duration=33, loop=0, optimize=True)
print(len(frames), 'frames', os.path.getsize(sys.argv[1]), 'bytes', frames[0].size)
if len(sys.argv) > 2:
    who, a, b = sys.argv[3], int(sys.argv[4]), int(sys.argv[5]); sel = seq[who][a:b]; cols = 10; rows = (len(sel) + cols - 1) // cols
    o = Image.new('RGB', (w * cols, h * rows), (0, 0, 0))
    for i, im in enumerate(sel): o.paste(im, ((i % cols) * w, (i // cols) * h))
    o.save(sys.argv[2]); print('strip', o.size, len(sel))
