#!/usr/bin/env python3
"""Pose guide for repainting the Warden so that he faces his shield.

His painted frames hold the shield on one side while his face, feet and
cannon point the other way, so in the game he walks at the player
backwards. This cuts the shield out of each frame, turns the rest of him
round about his feet, and lays the shield back in front of him. The
result is a rough collage to be painted over, not finished art.

  python3 tools/warden_guide.py <outdir> [standin.png]

writes warden_guide.png (the collage, 4 x 3), warden_design.png (his
frames as they are now, for the design) and warden_guide.json. With a
second path it also writes the collage on a transparent background with
his back shaded in, which tools/warden_import.py can cut like a painted
sheet: a stand-in to try him in the game before the painting exists.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, COLS, ROWS = 2304, 1536, 4, 3
GREY = (128, 128, 128, 255)

# The shield's outline in each frame, in that frame's own pixels.
SHIELD = {
    0: [(-6, 60), (58, 54), (98, 58), (98, 118), (88, 126), (92, 150), (92, 200), (88, 252), (-6, 252)],
    1: [(-6, 60), (70, 56), (100, 60), (100, 120), (90, 130), (84, 150), (82, 200), (80, 252), (-6, 252)],
    2: [(-6, 62), (46, 62), (84, 66), (86, 120), (80, 140), (86, 150), (84, 246), (-6, 246)],
    3: [(-6, 56), (58, 56), (92, 60), (92, 114), (86, 122), (88, 250), (-6, 250)],
    4: [(-6, 54), (70, 54), (102, 58), (102, 108), (92, 120), (92, 150), (88, 200), (82, 248), (-6, 248)],
    5: [(50, 70), (72, 50), (120, 46), (134, 58), (128, 100), (112, 130), (108, 150), (96, 190), (84, 238), (54, 240), (-6, 226), (-6, 196), (8, 158), (34, 100)],
    7: [(-4, 112), (12, 86), (46, 70), (66, 78), (74, 124), (72, 148), (90, 150), (104, 200), (120, 248), (52, 248), (30, 216), (10, 172)],
    8: [(-6, 60), (44, 60), (80, 66), (84, 125), (80, 146), (86, 150), (86, 250), (-6, 250)],
    9: [(-6, 60), (14, 32), (48, 22), (70, 36), (84, 92), (98, 100), (120, 150), (142, 192), (130, 212), (84, 222), (52, 192), (30, 165), (6, 112)],
    10: [(52, 72), (74, 44), (120, 38), (140, 52), (134, 110), (112, 134), (104, 170), (86, 230), (56, 236), (4, 218), (0, 196), (20, 146), (44, 90)],
}
# Where the shield goes once he has turned: moved by (x, y) from where it was
# painted, and optionally flipped so that it leans the other way.
# Frames 6 (shield hoisted overhead) and 11 (collapsed) are turned whole.
SHIFT = {0: (-34, 0, 0), 1: (-34, -18, 0), 2: (-34, -12, 0), 3: (-34, -18, 0), 4: (-34, -12, 0), 5: (-75, -6, 0),
         7: (24, 0, 0), 8: (5, 0, 0), 9: (-30, 0, 0), 10: (-50, 0, 1)}
# The guide's cells in the order the game plays them: the four march steps
# read contact, passing, contact, passing (the old sheet stored them 2, 3, 4, 1).
ORDER = [0, 2, 3, 4, 1, 5, 6, 7, 8, 9, 10, 11]
PATCH = (74, 64, 84, 255)   # flat fill where the shield used to hide his back
# For the frames that are turned whole: where his guard is drawn, from his feet.
# (In frame 6 the shield is up behind him, and the guard still stands in front.)
WHOLE = {6: (-110, -105), 11: (0, -30)}


def hull_mask(alpha):
    """The convex outline of everything that is left of him, as a mask."""
    w, h = alpha.size
    px = alpha.load()
    pts = sorted((x, y) for y in range(0, h, 2) for x in range(0, w, 2) if px[x, y] > 40)
    if len(pts) < 3:
        return Image.new('L', alpha.size, 0)

    def half(points):
        out = []
        for p in points:
            while len(out) >= 2 and (out[-1][0] - out[-2][0]) * (p[1] - out[-2][1]) - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0]) <= 0:
                out.pop()
            out.append(p)
        return out
    poly = half(pts)[:-1] + half(pts[::-1])[:-1]
    m = Image.new('L', alpha.size, 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    return m


def load():
    wd = json.load(open(os.path.join(ROOT, 'art', 'frames.json')))['warden']
    if wd.get('sh'):
        sys.exit('art/fr_warden.webp is already a turned sheet. This guide is cut from the first sheet (see the git history of art/).')
    fr = wd['f']
    sheet = Image.open(os.path.join(ROOT, 'art', 'fr_warden.webp')).convert('RGBA')
    out = []
    for r in fr:
        x, y, w, h = [int(v) for v in r[:4]]
        out.append((sheet.crop((x, y, x + w, y + h)), r[4], r[5]))
    return out


def shaded(patch_a):
    """His back for the stand-in: dark banded plate instead of a flat patch."""
    import cv2
    m = (np.array(patch_a) > 127).astype(np.uint8)
    d = cv2.distanceTransform(m, cv2.DIST_L2, 3)
    h, w = m.shape
    yy = np.arange(h)[:, None] * np.ones((1, w))
    lit = 0.72 + 0.4 * np.clip(d / 16.0, 0, 1)
    band = yy % 34
    lit = np.where(band < 2, lit * 0.55, np.where(band < 4, lit * 1.18, lit))
    lit = np.where(d < 2.2, 0.42, lit)
    rgb = np.clip(np.array([66, 58, 78])[None, None, :] * lit[..., None], 0, 255).astype(np.uint8)
    return Image.fromarray(np.dstack([rgb, m * 255]).astype(np.uint8), 'RGBA')


def turned(im, ax, ay, i, shade=False):
    """One frame with him facing his shield, on a canvas with the foot anchor at (CX, CY).
    Also the middle of the shield, measured from the anchor."""
    CW, CH, CX, CY = 760, 440, 380, 400
    can = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    w, h = im.size
    if i not in SHIELD:
        fl = im.transpose(Image.FLIP_LEFT_RIGHT)
        can.alpha_composite(fl, (int(round(CX - (w - ax))), int(round(CY - ay))))
        return can, CX, CY, WHOLE[i]
    mask = Image.new('L', im.size, 0)
    ImageDraw.Draw(mask).polygon(SHIELD[i], fill=255)
    a = im.getchannel('A')
    zero = Image.new('L', im.size, 0)
    body_a = Image.composite(zero, a, mask)
    shield = im.copy()
    shield.putalpha(Image.composite(a, zero, mask))
    # his back, which the shield used to cover: a patch inside his outline
    solid = a.point(lambda v: 255 if v > 40 else 0)
    patch_a = ImageChops.multiply(ImageChops.multiply(hull_mask(body_a), mask), solid)
    body = Image.new('RGBA', im.size, (0, 0, 0, 0))
    if shade:
        body.alpha_composite(shaded(patch_a))
    else:
        flat = Image.new('RGBA', im.size, PATCH)
        flat.putalpha(patch_a)
        body.alpha_composite(flat)
    rest = im.copy()
    rest.putalpha(body_a)
    body.alpha_composite(rest)
    fl = body.transpose(Image.FLIP_LEFT_RIGHT)
    can.alpha_composite(fl, (int(round(CX - (w - ax))), int(round(CY - ay))))
    dx, dy, flip = SHIFT[i]
    sx, sy = CX - ax + dx, CY - ay + dy
    bb = shield.getbbox()
    if flip:
        piece = shield.crop(bb).transpose(Image.FLIP_LEFT_RIGHT)
        can.alpha_composite(piece, (int(round(sx + bb[0])), int(round(sy + bb[1]))))
    else:
        can.alpha_composite(shield, (int(round(sx)), int(round(sy))))
    mid = (round((bb[0] + bb[2]) / 2 - ax + dx), round((bb[1] + bb[3]) / 2 - ay + dy))
    return can, CX, CY, mid


def lay(cells, path, clear=False):
    """Put the 12 figures on the 4 x 3 sheet at one scale, feet on one line per row."""
    cw, ch = W // COLS, H // ROWS
    cells = [c[:3] for c in cells]
    left = max(cx - c.getbbox()[0] for c, cx, cy in cells)
    right = max(c.getbbox()[2] - cx for c, cx, cy in cells)
    up = max(cy - c.getbbox()[1] for c, cx, cy in cells)
    down = max(c.getbbox()[3] - cy for c, cx, cy in cells)
    k = min((cw - 56) / (left + right), (ch - 70) / (up + down))
    page = Image.new('RGBA', (W, H), (0, 0, 0, 0) if clear else GREY)
    meta = []
    for i, (c, cx, cy) in enumerate(cells):
        bb = c.getbbox()
        fig = c.crop(bb)
        fig = fig.resize((max(1, int(round(fig.width * k))), max(1, int(round(fig.height * k)))), Image.LANCZOS)
        ox = (i % COLS) * cw + (cw - (left + right) * k) / 2 + left * k
        oy = (i // COLS) * ch + (ch - (up + down) * k) / 2 + up * k
        px, py = int(round(ox - (cx - bb[0]) * k)), int(round(oy - (cy - bb[1]) * k))
        page.alpha_composite(fig, (px, py))
        meta.append({'i': i, 'ax': round(ox, 1), 'ay': round(oy, 1), 'x': px, 'y': py, 'w': fig.width, 'h': fig.height})
    (page if clear else page.convert('RGB')).save(path)
    return k, meta


def main(out, standin=None):
    os.makedirs(out, exist_ok=True)
    frames = load()
    plain = []
    for im, ax, ay in frames:
        can = Image.new('RGBA', (760, 440), (0, 0, 0, 0))
        can.alpha_composite(im, (int(round(380 - ax)), int(round(400 - ay))))
        plain.append((can, 380, 400))
    kd, md = lay(plain, os.path.join(out, 'warden_design.png'))
    cells = [turned(frames[i][0], frames[i][1], frames[i][2], i) for i in ORDER]
    kg, mg = lay(cells, os.path.join(out, 'warden_guide.png'))
    for m, src, c in zip(mg, ORDER, cells):
        m['src'] = src
        m['shield'] = list(c[3])
    json.dump({'W': W, 'H': H, 'cols': COLS, 'rows': ROWS, 'k': round(kg, 4), 'cells': mg,
               'walk': [1, 2, 3, 4], 'design': {'k': round(kd, 4), 'cells': md}},
              open(os.path.join(out, 'warden_guide.json'), 'w'), indent=1)
    print('guide scale %.3f, design scale %.3f' % (kg, kd))
    if standin:
        lay([turned(frames[i][0], frames[i][1], frames[i][2], i, True) for i in ORDER], standin, True)
        print('stand-in sheet', standin)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.', sys.argv[2] if len(sys.argv) > 2 else None)
