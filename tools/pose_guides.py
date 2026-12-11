# Pose guides for repainting the hero's standing set: his current frames laid out on a 4x2 grid on flat grey, 3:2,
# one sheet for the poses and one for the actions. A painter (a person or an image model) redraws him over each cell.
#   python3 tools/pose_guides.py <outdir>     writes poses_guide.png/json, actions_guide.png/json, grid_4x2.png, grid_4x3.png
import json, sys
from PIL import Image, ImageDraw
art = 'art/'; out = sys.argv[1]; META = json.load(open(art + 'meta.json'))
W, H = 2304, 1536
def sheet(name, atlas, cols=4, rows=2):
    m = META[atlas]; im = Image.open(art + atlas + '.webp').convert('RGBA'); cw, ch = W // cols, H // rows
    k = min((cw - 24) / m['w'], (ch - 60) / m['h']); S = Image.new('RGBA', (W, H), (128, 128, 128, 255)); table = []
    for i in range(m['n']):
        c = im.crop((i * m['w'], 0, (i + 1) * m['w'], m['h'])); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
        x = (i % cols) * cw + cw // 2 - round(m['ax'] * k); y = (i // cols) * ch + ch - 36 - round(m['ay'] * k)
        S.alpha_composite(c, (x, y)); table.append(dict(s=atlas, i=i, x=x, y=y, k=k, w=m['w'], h=m['h'], ax=m['ax'], ay=m['ay']))
    S.convert('RGB').save(out + '/' + name + '_guide.png'); json.dump(dict(W=W, H=H, cols=cols, rows=rows, cells=table), open(out + '/' + name + '_guide.json', 'w'))
    print(name, 'scale', round(k, 3))
sheet('poses', 'gpose'); sheet('actions', 'gact')
for cols, rows in ((4, 2), (4, 3)):                       # bare layouts, for sheets that have no pose guide
    S = Image.new('RGB', (W, H), (128, 128, 128)); d = ImageDraw.Draw(S)
    for c in range(1, cols): d.line([(c * W // cols, 0), (c * W // cols, H)], fill=(112, 112, 112), width=3)
    for r in range(1, rows): d.line([(0, r * H // rows), (W, r * H // rows)], fill=(112, 112, 112), width=3)
    S.save(out + '/grid_%dx%d.png' % (cols, rows))
