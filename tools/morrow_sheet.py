# Packs Morrow's cut-out poses (tools/morrow_cut.py) into art/morrow.webp and art/morrow.json: python3 tools/morrow_sheet.py <dir with perch.png fly.png beam.png>
# The flying pose is split into a body, two wings and the tail feathers, so the wings can beat about the shoulders and the tail can trail; the cells are stored at three times the size they are
# drawn in the game. In the json each cell is [x, y, w, h, ax, ay]: where it is in the sheet, and the point of it (sheet pixels from its corner) that is
# drawn at her position (perched: under her belly; flying: the middle of her chest). For a wing, that point is the shoulder it turns about, and
# 'off' is where that shoulder is from the middle of her chest. 'seed' is where the amber seed is, from the same point.
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
src = sys.argv[1]; root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SC = 3
def load(n): return Image.open(os.path.join(src, n + '.png')).convert('RGBA')
perch, fly, beam = load('perch'), load('fly'), load('beam')
def cutpoly(im, poly, keep):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); a = np.array(im); mk = np.array(m) > 0
    a[..., 3] = np.where(mk if keep else ~mk, a[..., 3], 0); return Image.fromarray(a)
# the near wing (left in the painting) and the far one, each cut a little past its shoulder so the body, drawn over them, hides the join
WL = [(0, 0), (196, 0), (201, 78), (262, 112), (262, 152), (240, 206), (150, 216), (0, 216)]
WR = [(352, 134), (395, 128), (410, 92), (487, 76), (487, 242), (348, 242), (350, 190), (352, 165)]
WLc = [(0, 0), (190, 0), (195, 84), (234, 106), (234, 150), (222, 200), (150, 212), (0, 212)]
WRc = [(366, 136), (398, 132), (412, 98), (487, 80), (487, 242), (360, 242), (362, 190), (366, 168)]
wl, wr = cutpoly(cutpoly(fly, WL, True), [(0, 203), (110, 216), (165, 213), (205, 208), (262, 208), (262, 345), (0, 345)], False), cutpoly(fly, WR, True)
# the three long tail feathers are their own piece too, cut a little past where they leave the body, so they can trail behind what she does
TL = [(0, 200), (110, 213), (165, 210), (205, 205), (228, 203), (246, 214), (250, 232), (262, 250), (262, 345), (0, 345)]
TLc = [(0, 203), (110, 216), (165, 213), (205, 208), (226, 208), (240, 220), (244, 250), (250, 256), (262, 262), (262, 345), (0, 345)]
tail = cutpoly(fly, TL, True)
body = cutpoly(cutpoly(cutpoly(fly, WLc, False), WRc, False), TLc, False)
PL, PR, CH, PT = (250, 135), (352, 152), (300, 150), (232, 212)        # the shoulders, the middle of her chest and the root of the tail, in the flying pose
cells = [('perch', perch, 0.192, (520, 524)), ('beam', beam, 0.42, (200, 240)), ('body', body, 0.42, CH), ('wl', wl, 0.42, PL), ('wr', wr, 0.42, PR), ('tail', tail, 0.42, PT)]
out = {}; ims = []; x = 0; H = 0
for name, im, k, anc in cells:
    bb = im.getbbox(); im = im.crop(bb); ax, ay = anc[0] - bb[0], anc[1] - bb[1]
    w, h = max(1, round(im.width * k)), max(1, round(im.height * k)); im = im.resize((w, h), Image.LANCZOS)
    out[name] = [x, 0, w, h, round(ax * k, 1), round(ay * k, 1)]; ims.append((im, x)); x += w + 2; H = max(H, h)
sheet = Image.new('RGBA', (x, H), (0, 0, 0, 0))
for im, px in ims: sheet.paste(im, (px, 0))
sheet.save(root + '/art/morrow.webp', 'WEBP', quality=92, method=6)
meta = { 'sc': SC, 'c': out, 'off': { 'wl': [round((PL[0] - CH[0]) * 0.42, 1), round((PL[1] - CH[1]) * 0.42, 1)], 'wr': [round((PR[0] - CH[0]) * 0.42, 1), round((PR[1] - CH[1]) * 0.42, 1)], 'tail': [round((PT[0] - CH[0]) * 0.42, 1), round((PT[1] - CH[1]) * 0.42, 1)] },
         'seed': { 'fly': [round((330 - CH[0]) * 0.42, 1), round((165 - CH[1]) * 0.42, 1)], 'beam': [round((232 - 200) * 0.42, 1), round((248 - 240) * 0.42, 1)], 'perch': [round((600 - 520) * 0.192, 1), round((385 - 524) * 0.192, 1)] } }
json.dump(meta, open(root + '/art/morrow.json', 'w'), separators=(',', ':'))
print(sheet.size, os.path.getsize(root + '/art/morrow.webp'), json.dumps(meta))
