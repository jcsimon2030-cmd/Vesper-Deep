# Cuts Riff's four bird sheets into one atlas the game draws the birds from.
#   python3 -I tools/bird_cut.py <dir with the four sheets> [preview_dir]
# in:  Vesper-Deep-Sheet-11-Cyborg-Patrol-Bird.png, -12-Cyborg-Ambusher-Bird.png, -13-Cyborg-Elite-Bird.png, -14-Liberated-Woodland-Bird.png
# out: art/birds.webp, art/birds.json  { name: { k: game px per stored px, f: [[x, y, w, h, ax, ay], ...] } }
#      (x, y, w, h) is the frame's rectangle in the atlas; (ax, ay) is its anchor inside that rectangle, in stored px.
# Anchors keep a bird steady from frame to frame however its wings move:
#   body  the middle of the solid body: the figure worn down until the thin feathers are gone
#   core  the elite's chest crystal, which its pulse comes out of
#   feet  the freed bird's: the body's middle across, the sheet's ground line down (its hop and lift are painted in)
# The sheets were painted on blank grids, so a figure is found as a whole and given to the cell its middle lies in;
# the elite's wide wing tips cross the cell lines in frames 7 and 8 and are kept whole that way.
import sys, os, json, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEETS = [
    # name, file, cols, rows, game px per sheet px, anchor
    ('patrol', 'Vesper-Deep-Sheet-11-Cyborg-Patrol-Bird.png', 4, 2, 0.26, 'body'),
    ('ambusher', 'Vesper-Deep-Sheet-12-Cyborg-Ambusher-Bird.png', 4, 2, 0.22, 'body'),
    ('elite', 'Vesper-Deep-Sheet-13-Cyborg-Elite-Bird.png', 4, 3, 0.36, 'core'),
    ('woodland', 'Vesper-Deep-Sheet-14-Liberated-Woodland-Bird.png', 4, 2, 0.15, 'feet'),
]
STORE = 2.5          # stored px per game px: crisp on a phone's screen, which is two to three times the game's 960 x 540


def figures(a, cols, rows):
    """Each cell's figure: the whole sheet's solid parts, each given to the cell its middle lies in."""
    H, W = a.shape; cw, ch = W // cols, H // rows
    m = a > 0.35
    dm = cv2.dilate(m.astype(np.uint8), np.ones((9, 9), np.uint8))
    n, lab, st, ce = cv2.connectedComponentsWithStats(dm, 8)
    cells = [np.zeros(m.shape, bool) for _ in range(cols * rows)]
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 40:
            continue
        x0, y0, w, h = st[i, 0], st[i, 1], st[i, 2], st[i, 3]
        comp = lab[y0:y0 + h, x0:x0 + w] == i
        ys, xs = np.nonzero(comp & m[y0:y0 + h, x0:x0 + w])
        if len(xs) == 0:
            continue
        c = min(cols - 1, int((xs.mean() + x0) // cw)); r = min(rows - 1, int((ys.mean() + y0) // ch))
        cells[r * cols + c][y0:y0 + h, x0:x0 + w] |= comp
    empty = [j + 1 for j, c in enumerate(cells) if not (c & m).any()]
    if empty:
        raise SystemExit('nothing painted in frame(s) %s' % empty)
    return cells, cw, ch


def body_mid(fm):
    """The middle of the solid body: worn down until only the thick of it is left."""
    for k in (41, 31, 21, 11):
        e = cv2.erode(fm.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
        if e.sum() > 150:
            n, lab, st, ce = cv2.connectedComponentsWithStats(e, 8)
            i = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
            return float(ce[i][0]), float(ce[i][1])
    ys, xs = np.nonzero(fm)
    return float(xs.mean()), float(ys.mean())


def crystal(rgb, fm, near):
    """The elite's chest crystal: the bright green-cyan gem nearest the body's middle."""
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    # lit, then dim: in the last two frames the shell is spent and the gem has gone dark
    ys = np.nonzero(fm)[0]; below_head = np.zeros(fm.shape, bool); below_head[int(ys.min() + 0.34 * (ys.max() - ys.min())):] = True
    for smin, vmin, reach, part in ((90, 140, 120, fm), (50, 60, 170, fm & below_head)):
        g = (hsv[..., 0] >= 40) & (hsv[..., 0] <= 100) & (hsv[..., 1] > smin) & (hsv[..., 2] > vmin) & part
        n, lab, st, ce = cv2.connectedComponentsWithStats(g.astype(np.uint8), 8)
        best = None
        for i in range(1, n):
            if st[i, cv2.CC_STAT_AREA] < 25:
                continue
            d = np.hypot(ce[i][0] - near[0], ce[i][1] - near[1])
            if d < reach and (best is None or st[i, cv2.CC_STAT_AREA] > best[0]):
                best = (st[i, cv2.CC_STAT_AREA], ce[i])
        if best:
            return float(best[1][0]), float(best[1][1])
    return near


def main(src, pv=None):
    out = {}; tiles = []
    for name, fn, cols, rows, gk, how in SHEETS:
        im = np.array(Image.open(os.path.join(src, fn)).convert('RGBA')).astype(np.float32)
        a = np.clip((im[..., 3] - 24) / (232 - 24), 0, 1)
        cells, cw, ch = figures(a, cols, rows)
        sk = gk * STORE
        ground = None
        if how == 'feet':
            # the sheet's ground line: where the standing frames' feet are, the lowest solid row of the first row's frames
            ground = [max(np.nonzero(cells[j] & (a > 0.35))[0]) - (j // cols) * ch for j in range(cols)]
            ground = float(np.median(ground))
        frames = []
        for j, cm in enumerate(cells):
            fm = cm & (a > 0.05)
            ys, xs = np.nonzero(fm)
            x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
            bx, by = body_mid(cm & (a > 0.35))
            if how == 'core':
                bx, by = crystal(im[..., :3].astype(np.uint8), cm & (a > 0.35), (bx, by))
            if how == 'feet':
                by = (j // cols) * ch + ground
            crop = im[y0:y1, x0:x1].copy(); crop[..., 3] = (a[y0:y1, x0:x1] * fm[y0:y1, x0:x1]) * 255
            al = crop[..., 3:4] / 255.0
            w2, h2 = max(1, int(round((x1 - x0) * sk))), max(1, int(round((y1 - y0) * sk)))
            pm = cv2.resize(np.dstack([crop[..., :3] * al, al]), (w2, h2), interpolation=cv2.INTER_AREA)
            al2 = pm[..., 3:4]
            fr = np.dstack([np.clip(np.where(al2 > 1e-4, pm[..., :3] / np.maximum(al2, 1e-4), 0), 0, 255), np.clip(al2 * 255, 0, 255)]).astype(np.uint8)
            tiles.append(fr)
            frames.append([None, None, w2, h2, round((bx - x0) * sk, 1), round((by - y0) * sk, 1)])
        out[name] = {'k': round(1 / STORE, 4), 'f': frames}
    # shelf-pack every frame into one atlas
    W = 2048; x = y = rowh = 0; k = 0; place = []
    for fr in tiles:
        h, w = fr.shape[:2]
        if x + w > W:
            x = 0; y += rowh + 2; rowh = 0
        place.append((x, y)); x += w + 2; rowh = max(rowh, h)
    atlas = np.zeros((y + rowh, W, 4), np.uint8)
    for (px, py), fr in zip(place, tiles):
        atlas[py:py + fr.shape[0], px:px + fr.shape[1]] = fr
    for name, fn, cols, rows, gk, how in SHEETS:
        for f in out[name]['f']:
            f[0], f[1] = place[k]; k += 1
    Image.fromarray(atlas).save(ROOT + '/art/birds.webp', quality=88, method=6)
    json.dump(out, open(ROOT + '/art/birds.json', 'w'), separators=(',', ':'))
    print('atlas %d x %d, %d bytes' % (atlas.shape[1], atlas.shape[0], os.path.getsize(ROOT + '/art/birds.webp')))
    for name in out:
        print(name, len(out[name]['f']), 'frames; frame 1 at game size %d x %d' % (out[name]['f'][0][2] / STORE, out[name]['f'][0][3] / STORE))
    if pv:
        # every frame on grey with its anchor marked, at game size x 2
        os.makedirs(pv, exist_ok=True)
        rows_img = []
        for name in out:
            fs = out[name]['f']; hh = max(f[3] for f in fs); strip = np.full((hh + 20, sum(f[2] + 10 for f in fs), 3), 205, np.uint8); xx = 0
            for f in fs:
                t = atlas[f[1]:f[1] + f[3], f[0]:f[0] + f[2]].astype(np.float32); al = t[..., 3:4] / 255
                reg = strip[10:10 + f[3], xx:xx + f[2]].astype(np.float32)
                strip[10:10 + f[3], xx:xx + f[2]] = (t[..., :3] * al + reg * (1 - al)).astype(np.uint8)
                cv2.drawMarker(strip, (int(xx + f[4]), int(10 + f[5])), (255, 0, 255), cv2.MARKER_CROSS, 14, 2)
                xx += f[2] + 10
            rows_img.append(strip)
        Wp = max(r.shape[1] for r in rows_img); sheet = np.full((sum(r.shape[0] for r in rows_img), Wp, 3), 255, np.uint8); yy = 0
        for r in rows_img:
            sheet[yy:yy + r.shape[0], :r.shape[1]] = r; yy += r.shape[0]
        Image.fromarray(sheet).save(pv + '/birds_anchors.png')


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__ or 'usage: bird_cut.py <sheets dir> [preview dir]')
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
