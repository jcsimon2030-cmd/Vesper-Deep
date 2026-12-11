# Joins the frames tools/morrowfilm.js writes into one sheet per strip: python3 tools/morrowfilm_join.py <dir> [columns]
import sys, glob, os, re
from PIL import Image
d = sys.argv[1]; cols = int(sys.argv[2]) if len(sys.argv) > 2 else 8
tags = sorted(set(re.sub(r'_\d\d\.png$', '', os.path.basename(f)) for f in glob.glob(d + '/*_[0-9][0-9].png')))
for t in tags:
    fs = sorted(glob.glob('%s/%s_[0-9][0-9].png' % (d, t))); ims = [Image.open(f).convert('RGB') for f in fs]; w, h = ims[0].size
    k = min(1.0, 2600.0 / (w * cols)); w2, h2 = int(w * k), int(h * k); rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (w2 * cols, h2 * rows), (0, 0, 0))
    for i, im in enumerate(ims): S.paste(im.resize((w2, h2), Image.LANCZOS), ((i % cols) * w2, (i // cols) * h2))
    S.save('%s/sheet_%s.png' % (d, t)); print(t, len(ims), S.size)
