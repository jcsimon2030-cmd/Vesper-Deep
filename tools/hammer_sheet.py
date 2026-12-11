#!/usr/bin/env python3
# Cut the great hammer out of the hero design sheet and lay it out the way the game swings it:
# pommel gem at the top, head at the bottom, head centre at 52% of the width and 80% of the height,
# the head and its collar inside the bottom 40% (see drawBigHammer / drawHammerSprite in src/75_hero_sprites.js).
# usage: python3 -I tools/hammer_sheet.py <design sheet image> [out.webp]
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'hammer.webp')
BOX = (1110, 120, 1530, 905)      # the hammer on the 1536x1024 sheet
RIBS = (403, 455)                 # two ribs of the handle taken out (rows of the cut, on rib seams) so the head keeps its size
OUT_W, OUT_H, CX, CY = 256, 470, 0.52, 0.80

c = Image.open(src).convert('RGB').crop(BOX)
W, H = c.size
px = c.load()
paper = Image.new('L', (W, H), 0); pp = paper.load()
for y in range(H):
    for x in range(W):
        r, g, b = px[x, y]
        if min(r, g, b) > 150 and max(r, g, b) - min(r, g, b) < 34: pp[x, y] = 255
seed = Image.new('L', (W + 2, H + 2), 255); seed.paste(paper, (1, 1))
ImageDraw.floodfill(seed, (0, 0), 128)                      # only paper that reaches the border is background
alpha = ImageChops.invert(seed.crop((1, 1, W + 1, H + 1)).point(lambda v: 255 if v == 128 else 0))
alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
cut = c.convert('RGBA'); cut.putalpha(alpha)
cut = cut.crop(alpha.point(lambda v: 255 if v > 30 else 0).getbbox())
w, h = cut.size

# head: rows 0..240 of the cut, centred on its middle column; shorten the handle
short = Image.new('RGBA', (w, h - (RIBS[1] - RIBS[0])), (0, 0, 0, 0))
short.paste(cut.crop((0, 0, w, RIBS[0])), (0, 0))
short.paste(cut.crop((0, RIBS[1], w, h)), (0, RIBS[0]))
short = short.transpose(Image.FLIP_TOP_BOTTOM)              # pommel up, head down
sh = short.size[1]
head_cy = sh - 120                                          # middle of the head, from the top
s = OUT_H * CY / head_cy
img = short.resize((round(w * s), round(sh * s)), Image.LANCZOS)
sheet = Image.new('RGBA', (OUT_W, OUT_H), (0, 0, 0, 0))
sheet.alpha_composite(img, (round(OUT_W * CX - img.size[0] / 2), 0))
sheet.save(out, quality=92, method=6)
print('hammer', sheet.size, 'scale %.3f' % s, 'drawn', img.size, os.path.getsize(out), 'bytes')
