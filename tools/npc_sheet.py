# Packs the three cut-out wayfarers into art/npcs.webp + art/npcs.json: python3 -I tools/npc_sheet.py <dir with nell.png orren.png rue.png>
import sys, json, os
from PIL import Image
src = sys.argv[1]; here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = 0.175         # painting pixels -> game pixels
SC = 2.5          # atlas pixels per game pixel
# where the feet meet the ground (x in the cut-out), and the lit things on each of them (cut-out coordinates)
FEET = { 'nell': 250, 'orren': 185, 'rue': 312 }
PTS = { 'nell': { 'lamp': (290, 204), 'hand': (385, 75) }, 'orren': { 'slate': (212, 262), 'chalk': (160, 248) }, 'rue': { 'amber': (96, 97), 'lamp': (366, 187), 'drip': (548, 250), 'drip2': (578, 200) } }
cells = {}; ims = []; x = 0; H = 0
for n in ('nell', 'orren', 'rue'):
    im = Image.open(os.path.join(src, n + '.png')).convert('RGBA'); w, h = im.size
    sm = im.resize((round(w * K * SC), round(h * K * SC)), Image.LANCZOS); ims.append((sm, x))
    cells[n] = { 'c': [x, 0, sm.width, sm.height, round(FEET[n] * K * SC), sm.height - 2], 'w': round(w * K), 'h': round(h * K),
                 'p': { k: [round((v[0] - FEET[n]) * K, 1), round((v[1] - h) * K, 1)] for k, v in PTS[n].items() } }
    x += sm.width + 2; H = max(H, sm.height)
sheet = Image.new('RGBA', (x - 2, H), (0, 0, 0, 0))
for sm, px in ims: sheet.paste(sm, (px, 0))
sheet.save(os.path.join(here, 'art', 'npcs.webp'), 'WEBP', quality=90, method=6)
json.dump({ 'sc': SC, 'n': cells }, open(os.path.join(here, 'art', 'npcs.json'), 'w'), separators=(',', ':'))
print(sheet.size, os.path.getsize(os.path.join(here, 'art', 'npcs.webp')), json.dumps(cells))
