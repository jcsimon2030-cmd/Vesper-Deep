# Cuts Riff's three wayfarer sheets (05 Nell, 06 Orren, 07 Rue: 8 frames each, 4 x 2) into the atlas the camp is drawn from.
#   python3 -I tools/npc_frames.py <dir with the three sheets> [preview_dir]
# in:  Vesper-Deep-Sheet-05-Nell.png, -06-Orren.png, -07-Rue.png
#      frames 1-4 an idle loop with the person's own work in frame 3, 5 looking up, 6-7 talking, 8 a nod
# out: art/npcs.webp, art/npcs.json  { sc: stored px per game px, n: { who: { f: [[x, y, w, h, ax, ay] x 8], c: f[0], w, h, face, p: pins of f[0], pf: [pins per frame] } } }
#      (x, y, w, h) the frame in the atlas, (ax, ay) where it stands (stored px); w, h the first frame's size in game px
#      face: which way the figure looks as painted (1 right, -1 left); pins: game px from the feet, as painted
# Each figure keeps the height the camp was tuned to; the feet are found per frame, so a frame that drifts in its cell still stands on the same spot.
import sys, os, json, numpy as np, cv2
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bird_cut import figures
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORE = 1.5                                 # the canvas draws at most 1.5x its 960 x 540, so finer than this is weight the screen never shows
#        who      sheet                               game px tall  facing as painted
SHEETS = [('nell', 'Vesper-Deep-Sheet-05-Nell.png', 97.0, 1),
          ('orren', 'Vesper-Deep-Sheet-06-Orren.png', 134.0, 1),
          ('rue', 'Vesper-Deep-Sheet-07-Rue.png', 97.0, -1)]


def blob(rgb, fm, test, near=None, top=None):
    """Centre of the largest patch of pixels passing test (inside the figure, optionally above a row)."""
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.int32)
    g = test(hsv) & fm
    if top is not None:
        g[top:] = False
    n, lab, st, ce = cv2.connectedComponentsWithStats(g.astype(np.uint8), 8)
    best = None
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 30:
            continue
        score = st[i, cv2.CC_STAT_AREA] - (0 if near is None else 4 * np.hypot(ce[i][0] - near[0], ce[i][1] - near[1]))
        if best is None or score > best[0]:
            best = (score, ce[i])
    return None if best is None else (float(best[1][0]), float(best[1][1]))


def feet(solid):
    ys, xs = np.nonzero(solid)
    y1 = ys.max(); band = ys >= y1 - 0.12 * (y1 - ys.min())
    return float(xs[band].mean()), float(y1)


def pins(who, rgb, fm, solid, ax, ay, k):
    ys, xs = np.nonzero(solid); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); H = y1 - y0; Wd = x1 - x0
    rel = lambda p: [round((p[0] - ax) * k, 1), round((p[1] - ay) * k, 1)]
    frac = lambda fx, fy: (x0 + fx * Wd, y0 + fy * H)
    if who == 'nell':
        # the lit window in her chest: the brightest warm patch in the upper body
        lamp = blob(rgb, fm, lambda h: (h[..., 0] >= 12) & (h[..., 0] <= 34) & (h[..., 1] > 110) & (h[..., 2] > 215), near=frac(0.45, 0.42), top=int(y0 + 0.7 * H)) or frac(0.45, 0.42)
        return {'lamp': rel(lamp), 'hand': rel(frac(0.78, 0.18))}
    if who == 'orren':
        # the slate is the dark middle of him; the chalk hand sits at its upper edge
        dark = blob(rgb, fm, lambda h: (h[..., 2] < 80), near=frac(0.5, 0.45))
        return {'slate': rel(dark or frac(0.5, 0.45)), 'chalk': rel(frac(0.55, 0.30))}
    # Rue: the amber she holds up is the most saturated warm patch on her
    amber = blob(rgb, fm, lambda h: (h[..., 0] >= 8) & (h[..., 0] <= 30) & (h[..., 1] > 150) & (h[..., 2] > 200), near=frac(0.05, 0.25)) or frac(0.05, 0.25)
    return {'amber': rel(amber), 'lamp': rel(frac(0.52, 0.30)), 'drip': rel(frac(0.93, 0.40)), 'drip2': rel(frac(0.97, 0.30))}


def main(src, pv=None):
    out = {'sc': STORE, 'n': {}}; tiles = []
    for who, fn, tall, face in SHEETS:
        im = np.array(Image.open(os.path.join(src, fn)).convert('RGBA'))
        a = np.clip((im[..., 3].astype(np.float32) - 24) / (232 - 24), 0, 1)
        cells, cw, ch = figures(a, 4, 2)
        s0 = cells[0] & (a > 0.35); ys0 = np.nonzero(s0)[0]
        gk = tall / float(ys0.max() - ys0.min())          # game px per sheet px
        sk = min(1.0, gk * STORE)                          # stored px per sheet px
        fr, pf = [], []
        for j, cm in enumerate(cells):
            fm = cm & (a > 0.05); solid = cm & (a > 0.35)
            ys, xs = np.nonzero(fm)
            x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
            ax, ay = feet(solid)
            rgba = im.copy(); rgba[..., 3] = np.where(fm, im[..., 3], 0)
            tile = Image.fromarray(rgba[y0:y1, x0:x1])
            tw, th = max(1, round((x1 - x0) * sk)), max(1, round((y1 - y0) * sk))
            tiles.append((who, j, tile.resize((tw, th), Image.LANCZOS), (ax - x0) * sk, (ay - y0) * sk))
            pf.append(pins(who, im[..., :3], fm, solid, ax, ay, gk))
        out['n'][who] = {'face': face, 'pf': pf, 'p': pf[0], 'w': None, 'h': round(tall, 1), '_gk': gk}
    # pack: one row per person
    W = max(sum(t[2].width + 4 for t in tiles if t[0] == w) for w, _, _, _ in SHEETS)
    rows = {w: max(t[2].height for t in tiles if t[0] == w) for w, _, _, _ in SHEETS}
    atlas = Image.new('RGBA', (W, sum(rows.values()) + 4 * len(rows)))
    y = 0
    for who, _, _, _ in SHEETS:
        x = 0; f = []
        for t in [t for t in tiles if t[0] == who]:
            atlas.paste(t[2], (x, y)); f.append([x, y, t[2].width, t[2].height, round(t[3], 1), round(t[4], 1)]); x += t[2].width + 4
        d = out['n'][who]; d['f'] = f; d['c'] = f[0]; d['w'] = round(f[0][2] / STORE, 1); del d['_gk']
        y += rows[who] + 4
    atlas.save(os.path.join(ROOT, 'art/npcs.webp'), 'WEBP', quality=90, method=6)
    json.dump(out, open(os.path.join(ROOT, 'art/npcs.json'), 'w'), separators=(',', ':'))
    print('atlas', atlas.size, {w: (d['w'], d['h'], d['face']) for w, d in out['n'].items()})
    if pv:
        os.makedirs(pv, exist_ok=True)
        # every frame stood on one ground line at game size x3, pins marked: the feet must not wander, the pins must sit on the lamp, amber and slate
        S = 3; prev = Image.new('RGB', (8 * 130 * S, 3 * 150 * S), (40, 44, 60)); dr = ImageDraw.Draw(prev)
        for r, (who, _, _, _) in enumerate(SHEETS):
            d = out['n'][who]
            for j, c in enumerate(d['f']):
                cell = atlas.crop((c[0], c[1], c[0] + c[2], c[1] + c[3])); k = S / STORE
                cell = cell.resize((max(1, round(c[2] * k)), max(1, round(c[3] * k))), Image.LANCZOS)
                gx, gy = j * 130 * S + 65 * S, r * 150 * S + 140 * S
                prev.paste(cell, (int(gx - c[4] * k), int(gy - c[5] * k)), cell)
                dr.line([(j * 130 * S, gy), ((j + 1) * 130 * S - 4, gy)], fill=(255, 80, 80))
                for nm, p in d['pf'][j].items():
                    px, py = gx + p[0] * S, gy + p[1] * S
                    dr.ellipse([px - 5, py - 5, px + 5, py + 5], outline=(0, 255, 120), width=2); dr.text((px + 6, py - 6), nm, fill=(0, 255, 120))
        prev.save(os.path.join(pv, 'npc_frames.png'))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
