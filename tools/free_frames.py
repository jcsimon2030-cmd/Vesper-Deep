# Cuts the armor-off sheets (the person inside each painted enemy) into frames registered to the armored ones.
#   python3 -I tools/free_frames.py <sheets_dir> <free_dir> [preview_dir]
# in:  <sheets>/anchors.json (written by foe_frames.py), <free>/free_<name>.png (4x3 sheet posed cell for cell from armored frames)
# out: art/free_<name>.webp, art/free.json   (same stored scale as art/fr_<name>.webp, so one frame can stand in for the other)
import sys, json, os, numpy as np, cv2
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sd, fd = sys.argv[1], sys.argv[2]; pv = sys.argv[3] if len(sys.argv) > 3 else None
AN = json.load(open(sd + '/anchors.json')); FRA = json.load(open(root + '/art/frames.json'))
CW = 672; ROWY = [0, 507, 1013, 1520]; SW, SH = 2688, 1520
# which armored frame each cell was posed from ('w': none, a walk pose with no armored drawing behind it) and the standing frame the walk is lined up on
LAYOUT = {'tender': [11, 9, 5, 4, 0, 1, 2, 3, 10, 6, 11, 9], 'courier': [11, 10, 9, 7, 0, 2, 1, 0, 'w', 'w', 'w', 'w'], 'warden': [11, 9, 10, 0, 5, 6, 0, 0, 1, 2, 3, 4]}
STAND = {'tender': 3, 'courier': 7, 'warden': 7}
WALK = {'tender': [4, 5, 6, 7], 'courier': [8, 9, 10, 11], 'warden': [8, 9, 10, 11]}
out = {}
for name in ('tender', 'courier', 'warden'):
    an = AN[name]; kst = an['k']; lay = LAYOUT[name]
    src = np.array(Image.open(fd + '/free_%s.png' % name).convert('RGBA')).astype(np.float32)
    al = src[..., 3:4] / 255.0; pm = np.dstack([src[..., :3] * al, al]); pm = cv2.resize(pm, (SW, SH), interpolation=cv2.INTER_AREA)
    a = np.clip((pm[..., 3] - 0.06) / 0.9, 0, 1); rgb = np.where(pm[..., 3:4] > 1e-4, pm[..., :3] / np.maximum(pm[..., 3:4], 1e-4), 0)
    im = np.dstack([np.clip(rgb, 0, 255), a * 255]); m = a > 0.35
    dm = cv2.dilate(m.astype(np.uint8), np.ones((13, 13), np.uint8)); k, lab, stats, cent = cv2.connectedComponentsWithStats(dm, connectivity=8)
    cellmask = [np.zeros(m.shape, bool) for _ in range(12)]; area = [0] * 12
    for i in range(1, k):
        x0, y0, w, h, _ = stats[i]; comp = (lab[y0:y0 + h, x0:x0 + w] == i) & m[y0:y0 + h, x0:x0 + w]; n = int(comp.sum())
        if n < 30: continue
        ys, xs = np.nonzero(comp); cy = ys.mean() + y0; cx = xs.mean() + x0
        c = min(3, int(cx // CW)); r = [j for j in range(3) if ROWY[j] <= cy < ROWY[j + 1]][0]
        cellmask[r * 4 + c][y0:y0 + h, x0:x0 + w] |= (lab[y0:y0 + h, x0:x0 + w] == i); area[r * 4 + c] += n
    def upper(i):       # centre of the upper body: what must not swim from frame to frame
        fm = cellmask[i] & m; ys, xs = np.nonzero(fm); top = ys.min(); bot = ys.max(); sel = ys < top + (bot - top) * 0.5; return float(xs[sel].mean())
    frames = []; log = []
    for i in range(12):
        c, r = i % 4, i // 4; fm = cellmask[i]; g = lay[i]
        ys, xs = np.nonzero(fm & m); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4
        rows = np.nonzero(((fm & (a > 0.5)).sum(1)) >= 4)[0]; ay = rows.max() + 1
        if g == 'w': ax = None
        else: ax = c * CW + (an['a'][g][0] - (g % 4) * CW)
        frames.append([i, x0, x1, y0, y1, ax, ay])
    # walk poses with no armored drawing behind them: the upper body sits where it does in the standing frame
    st = STAND[name]; rel = upper(st) - frames[st][5]
    for f in frames:
        if f[5] is None: f[5] = upper(f[0]) - rel
    # a walk reads as jitter if the trunk slides against the feet from pose to pose: pull every walk pose onto the mean
    wk = WALK[name]; offs = [upper(i) - frames[i][5] for i in wk]; mean = float(np.mean(offs))
    for i, o in zip(wk, offs): frames[i][5] += (o - mean)
    cut = []
    for i, x0, x1, y0, y1, ax, ay in frames:
        fm = cellmask[i]; X0, Y0 = max(0, x0), max(0, y0); crop = im[Y0:y1, X0:x1].copy(); crop[..., 3] *= fm[Y0:y1, X0:x1]
        al = crop[..., 3:4] / 255.0; pmc = np.dstack([crop[..., :3] * al, al]); w2 = max(1, int(round(crop.shape[1] * kst))); h2 = max(1, int(round(crop.shape[0] * kst)))
        pmc = cv2.resize(pmc, (w2, h2), interpolation=cv2.INTER_AREA); al2 = pmc[..., 3:4]
        rgb2 = np.where(al2 > 1e-4, pmc[..., :3] / np.maximum(al2, 1e-4), 0); fr = np.dstack([np.clip(rgb2, 0, 255), np.clip(al2 * 255, 0, 255)]).astype(np.uint8)
        cut.append((fr, (ax - X0) * kst, (ay - Y0) * kst))
        log.append('  %2d from %-2s  anchor %7.1f %6.1f  bottom-floor %+3d  size %dx%d  area %d' % (i, lay[i], ax - (i % 4) * CW, ay - ROWY[i // 4], ay - ROWY[i // 4] - 468, w2, h2, area[i]))
    print(name, 'store k %.3f' % kst); print('\n'.join(log))
    W = 1024; x = y = rowh = 0; pos = []
    for fr, fx, fy in cut:
        h, w = fr.shape[:2]
        if x + w + 2 > W: x = 0; y += rowh + 2; rowh = 0
        pos.append((x, y)); x += w + 2; rowh = max(rowh, h)
    atlas = np.zeros((y + rowh, W, 4), np.uint8); meta = []
    for (fr, fx, fy), (px, py) in zip(cut, pos):
        h, w = fr.shape[:2]; atlas[py:py + h, px:px + w] = fr; meta.append([px, py, w, h, round(fx, 1), round(fy, 1)])
    Image.fromarray(atlas).save(root + '/art/free_%s.webp' % name, quality=92, method=6)
    out[name] = {'hh': FRA[name]['hh'], 'f': meta}
    print('  atlas', atlas.shape[1], 'x', atlas.shape[0], os.path.getsize(root + '/art/free_%s.webp' % name), 'bytes')
    if pv:
        # each frame on its anchor over a ghost of the armored frame it was posed from: what the swap will look like
        arm = np.array(Image.open(root + '/art/fr_%s.webp' % name).convert('RGBA')); cw, ch = 380, 330; sh = np.full((ch * 3, cw * 4, 3), (58, 62, 72), np.uint8)
        def put(fr, fx, fy, bx, by, k):
            h, w = fr.shape[:2]; X = int(round(bx - fx)); Y = int(round(by - fy)); xs0 = max(0, X); ys0 = max(0, Y); xs1 = min(sh.shape[1], X + w); ys1 = min(sh.shape[0], Y + h)
            sub = fr[ys0 - Y:ys1 - Y, xs0 - X:xs1 - X]; al = sub[..., 3:4] / 255.0 * k; sh[ys0:ys1, xs0:xs1] = (sub[..., :3] * al + sh[ys0:ys1, xs0:xs1] * (1 - al)).astype(np.uint8)
        for i, (fr, fx, fy) in enumerate(cut):
            c, r = i % 4, i // 4; bx = c * cw + (170 if name != 'warden' else 200); by = r * ch + 300
            sh[by:by + 1, c * cw + 10:(c + 1) * cw - 10] = (150, 150, 160)
            if lay[i] != 'w': f = FRA[name]['f'][lay[i]]; put(arm[f[1]:f[1] + f[3], f[0]:f[0] + f[2]], f[4], f[5], bx, by, 0.4)
            put(fr, fx, fy, bx, by, 1); sh[by - 6:by + 6, bx:bx + 1] = (255, 80, 80)
        Image.fromarray(sh).save(pv + '/freereg_%s.png' % name)
json.dump(out, open(root + '/art/free.json', 'w'), separators=(',', ':'))
