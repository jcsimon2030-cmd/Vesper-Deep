# Cuts Riff's Cantor sheet into the atlas the game draws him from.
#   python3 -I tools/cantor_cut.py <Vesper-Deep-Sheet-08-The-Cantor.png> [preview_dir]
# out: art/cantor.webp, art/cantor.json  { k: game px per stored px, f: [[x, y, w, h, ax, ay, bx0, by0, bx1, by1], ...] }
#   (x, y, w, h)  the frame's rectangle in the atlas
#   (ax, ay)      its anchor inside that rectangle: the middle of his body across, the ground under his feet down
#   (bx0 .. by1)  where he can be struck, from the anchor: the solid of him, without the loose ends of the robe or the forks' tips
# The sheet is twelve poses on a 4 x 3 grid, facing left:
#   1-2 stand and breathe, 3-4 walk, 5 wind-up, 6 commit, 7 strike, 8 recovery, 9 struck, 10 staggered, 11 coming apart, 12 collapsed
import sys, os, json, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bird_cut import figures, body_mid
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLS, ROWS = 4, 3
TALL = 178.0         # game px from his soles to the tips of the forks on his back, standing (Vesper is 96)


def main(path, pv=None):
    im = np.array(Image.open(path).convert('RGBA')).astype(np.float32)
    a = np.clip((im[..., 3] - 24) / (232 - 24), 0, 1)
    cells, cw, ch = figures(a, COLS, ROWS)
    ys0 = np.nonzero(cells[0] & (a > 0.35))[0]
    gk = TALL / float(ys0.max() - ys0.min())            # game px per sheet px
    sk = min(1.0, gk * 2.5)                             # stored px per sheet px: never more than the painting has
    tiles, frames = [], []
    for j, cm in enumerate(cells):
        fm = cm & (a > 0.05); solid = cm & (a > 0.35)
        ys, xs = np.nonzero(fm)
        x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
        bx, _ = body_mid(solid)
        sy = np.nonzero(solid)[0]; by = float(np.percentile(sy, 99.7))   # the ground: his lowest solid row
        # the solid of him: worn down past the robe's tatters, grown back
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))
        core = cv2.dilate(cv2.erode(solid.astype(np.uint8), k), k) > 0
        cy_, cx_ = np.nonzero(core)
        box = [cx_.min() - bx, cy_.min() - by, cx_.max() - bx, by - by]
        crop = im[y0:y1, x0:x1].copy(); crop[..., 3] = (a[y0:y1, x0:x1] * fm[y0:y1, x0:x1]) * 255
        al = crop[..., 3:4] / 255.0
        w2, h2 = max(1, int(round((x1 - x0) * sk))), max(1, int(round((y1 - y0) * sk)))
        pm = cv2.resize(np.dstack([crop[..., :3] * al, al]), (w2, h2), interpolation=cv2.INTER_AREA)
        al2 = pm[..., 3:4]
        fr = np.dstack([np.clip(np.where(al2 > 1e-4, pm[..., :3] / np.maximum(al2, 1e-4), 0), 0, 255), np.clip(al2 * 255, 0, 255)]).astype(np.uint8)
        tiles.append(fr)
        frames.append([None, None, w2, h2, round((bx - x0) * sk, 1), round((by - y0) * sk, 1)] + [round(v * sk, 1) for v in box])
    W = 2048; x = y = rowh = 0; place = []
    for fr in tiles:
        h, w = fr.shape[:2]
        if x + w > W:
            x = 0; y += rowh + 2; rowh = 0
        place.append((x, y)); x += w + 2; rowh = max(rowh, h)
    atlas = np.zeros((y + rowh, W, 4), np.uint8)
    for (px, py), fr, f in zip(place, tiles, frames):
        atlas[py:py + fr.shape[0], px:px + fr.shape[1]] = fr; f[0], f[1] = px, py
    out = {'k': round(gk / sk, 4), 'f': frames}
    Image.fromarray(atlas).save(ROOT + '/art/cantor.webp', quality=88, method=6)
    json.dump(out, open(ROOT + '/art/cantor.json', 'w'), separators=(',', ':'))
    print('atlas %d x %d, %d bytes; k %.4f; frame 1 at game size %d x %d' % (atlas.shape[1], atlas.shape[0], os.path.getsize(ROOT + '/art/cantor.webp'), out['k'], frames[0][2] * out['k'], frames[0][3] * out['k']))
    if pv:
        # every frame on grey at game size x 2, the anchor marked and the box he is struck in drawn
        os.makedirs(pv, exist_ok=True); g2 = out['k'] * 2
        fs = [(f, cv2.resize(atlas[f[1]:f[1] + f[3], f[0]:f[0] + f[2]], (int(f[2] * g2), int(f[3] * g2)), interpolation=cv2.INTER_AREA)) for f in frames]
        hh = max(t.shape[0] for f, t in fs); strip = np.full((hh + 30, sum(t.shape[1] + 16 for f, t in fs), 3), 205, np.uint8); xx = 0
        for f, t in fs:
            al = t[..., 3:4].astype(np.float32) / 255; oy = 10 + hh - t.shape[0]
            reg = strip[oy:oy + t.shape[0], xx:xx + t.shape[1]].astype(np.float32)
            strip[oy:oy + t.shape[0], xx:xx + t.shape[1]] = (t[..., :3] * al + reg * (1 - al)).astype(np.uint8)
            ax, ay = xx + f[4] * g2 / out['k'] * out['k'], oy + f[5] * g2
            ax = xx + f[4] * g2
            cv2.rectangle(strip, (int(ax + f[6] * g2), int(ay + f[7] * g2)), (int(ax + f[8] * g2), int(ay + f[9] * g2)), (0, 160, 255), 2)
            cv2.drawMarker(strip, (int(ax), int(ay)), (255, 0, 255), cv2.MARKER_CROSS, 18, 3)
            xx += t.shape[1] + 16
        Image.fromarray(strip).save(pv + '/cantor_anchors.png')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit('usage: cantor_cut.py <sheet> [preview dir]')
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
