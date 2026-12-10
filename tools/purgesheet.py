# contact sheets of a filmed purge: python3 -I tools/purgesheet.py <dir> <who> <first> <last> <step> <out.png>
import sys
from PIL import Image, ImageDraw
d, who, a, b, st, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
idx = [l.split(' ', 2) for l in open(d + '/p_' + who + '_index.txt').read().split('\n') if l]
pick = list(range(a, min(b, len(idx) - 1) + 1, st)); cols = 4; W, H = 400, 270
rows = (len(pick) + cols - 1) // cols
S = Image.new('RGB', (cols * W, rows * H), (10, 12, 20)); D = ImageDraw.Draw(S)
for k, i in enumerate(pick):
    im = Image.open(d + '/p_%s_%03d.png' % (who, i)).convert('RGB').resize((W, H), Image.LANCZOS)
    x, y = (k % cols) * W, (k // cols) * H; S.paste(im, (x, y)); D.text((x + 6, y + 4), idx[i][0] + ' ' + idx[i][2], fill=(255, 255, 160))
S.save(out)
