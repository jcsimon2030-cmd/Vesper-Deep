"""Pack the 4x2 source parts without modifying their pixels or alpha."""
import json
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
NAMES = ('torso', 'vane', 'helm', 'halo', 'upper', 'fore', 'claw', 'roots')

def pack(source):
    im = Image.open(source)
    if im.mode != 'RGBA' or im.size != (1536, 1024):
        raise SystemExit('Expected a 1536×1024 source PNG with RGBA alpha')
    cells = []
    for i, name in enumerate(NAMES):
        x, y = (i % 4) * 384, (i // 4) * 512
        cell = im.crop((x, y, x + 384, y + 512))
        a = cell.getchannel('A')
        box = a.point(lambda v: 255 if v >= 32 else 0).getbbox()
        if not box or box[0] < 2 or box[1] < 2 or box[2] > 382 or box[3] > 510:
            raise SystemExit(f'{name}: alpha touches a cell edge or cell is empty: {box}')
        cells.append((name, cell.crop((box[0]-2, box[1]-2, box[2]+2, box[3]+2))))
    row0 = sum(part.width+4 for _, part in cells[:4])
    row1 = sum(part.width+4 for _, part in cells[4:])
    h0 = max(part.height+4 for _, part in cells[:4])
    h1 = max(part.height+4 for _, part in cells[4:])
    out = Image.new('RGBA', (max(row0,row1), h0+h1))
    meta = {}
    for row in range(2):
        x, y = 2, 2 if not row else h0+2
        for name, part in cells[row*4:row*4+4]:
            out.paste(part, (x,y))
            meta[name] = [x,y,part.width,part.height]
            x += part.width+4
    out.save(ROOT/'art/sovereign.webp', 'WEBP', quality=92, method=6)
    (ROOT/'art/sovereign.json').write_text(json.dumps(meta,separators=(',', ':'))+'\n')
    print(out.size, meta)

if __name__ == '__main__':
    pack(sys.argv[1])
