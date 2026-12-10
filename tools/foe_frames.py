# Cuts the generated 4x3 enemy sheets into registered frames.
#   python3 -I tools/foe_frames.py <sheets_dir> [preview_dir]
# in:  <sheets>/out_<name>.png, guide_<name>.png, guide.json     out: art/fr_<name>.webp, art/frames.json,
#      <sheets>/anchors.json (each frame's anchor in sheet pixels and the stored scale: tools/free_frames.py registers the armor-off drawings to these)
import sys, json, os, numpy as np, cv2
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sd = sys.argv[1]; pv = sys.argv[2] if len(sys.argv) > 2 else None
A = json.load(open(sd + '/guide.json')); CW = 672; ROWY = [0, 507, 1013, 1520]
STORE = {'tender': 250, 'courier': 200, 'warden': 244}      # stored height of the standing figure, px
DX = {'tender': [0,0,0,0,0,0,0,26,46,14,-12,0], 'courier': [0,0,0,0,0,6,-10,0,0,0,0,0], 'warden': [0,0,0,0,0,5,10,-24,-10,0,8,0]}
PAINT_H = {'tender': 300, 'courier': 250, 'warden': 300}
def fftcorr(a, b):
    fa = np.fft.rfft2(a); fb = np.fft.rfft2(b); c = np.fft.irfft2(fa * np.conj(fb), s=a.shape); return c
out = {}; GL = {}; AN = {}
for name in ('tender', 'courier', 'warden'):
    an = A[name]; im = np.array(Image.open(sd + '/out_%s.png' % name).convert('RGBA')).astype(np.float32)
    a = np.clip((im[..., 3] - 24) / (232 - 24), 0, 1); im[..., 3] = a * 255
    m = a > 0.35
    dm = cv2.dilate(m.astype(np.uint8), np.ones((13, 13), np.uint8)); k, lab, stats, cent = cv2.connectedComponentsWithStats(dm, connectivity=8)
    cellmask = [np.zeros(m.shape, bool) for _ in range(12)]
    for i in range(1, k):
        x0, y0, w, h, _ = stats[i]; comp = (lab[y0:y0 + h, x0:x0 + w] == i) & m[y0:y0 + h, x0:x0 + w]
        if comp.sum() < 30: continue
        ys, xs = np.nonzero(comp); cy = ys.mean() + y0; cx = xs.mean() + x0
        c = min(3, int(cx // CW)); r = [j for j in range(3) if ROWY[j] <= cy < ROWY[j + 1]][0]
        cellmask[r * 4 + c][y0:y0 + h, x0:x0 + w] |= (lab[y0:y0 + h, x0:x0 + w] == i)      # dilated region: keeps soft edges
    g = np.array(Image.open(sd + '/guide_%s.png' % name).convert('RGB')).astype(int)
    gm = (np.abs(g - np.array([124, 128, 136])).sum(2) > 40)
    for r in range(3): gm[ROWY[r] + an['floor'] - 1:ROWY[r] + an['floor'] + 4, :] = False
    PW, PH = 1024, 768; ox, oy = 176, 130       # padded working window around each cell
    def win(mask, c, r):
        w = np.zeros((PH, PW), np.float32); x0 = c * CW - ox; y0 = ROWY[r] - oy
        sx0 = max(0, x0); sy0 = max(0, y0); sx1 = min(mask.shape[1], x0 + PW); sy1 = min(mask.shape[0], y0 + PH)
        w[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = mask[sy0:sy1, sx0:sx1]; return w
    # 1) the sheet's scale against the guide, from every frame; 2) each frame's shift at that scale
    def reg(i, s):
        c, r = i % 4, i // 4; G = win(gm, c, r); O = win(cellmask[i] & m, c, r)
        axw, flw = an['ax'] + ox, an['floor'] + oy
        M = np.float32([[s, 0, axw * (1 - s)], [0, s, flw * (1 - s)]]); Gs = cv2.warpAffine(G, M, (PW, PH), flags=cv2.INTER_LINEAR)
        Gb = cv2.GaussianBlur(Gs, (0, 0), 3); Ob = cv2.GaussianBlur(O, (0, 0), 3)
        cc = fftcorr(Ob, Gb); j = np.unravel_index(np.argmax(cc), cc.shape); dy = j[0] if j[0] < PH / 2 else j[0] - PH; dx = j[1] if j[1] < PW / 2 else j[1] - PW
        sc = cc[j] / np.sqrt((Gb * Gb).sum() * (Ob * Ob).sum()); return dx, dy, sc
    # the sheet's scale against the guide: the height of the frame that repeats the painting's own pose
    REF = {'tender': 4, 'courier': 0, 'warden': 0}[name]; c0, r0 = REF % 4, REF // 4
    gy = np.nonzero(gm[ROWY[r0]:ROWY[r0 + 1], c0 * CW:(c0 + 1) * CW].any(1))[0]; oy_ = np.nonzero((cellmask[REF] & m).any(1))[0]
    s = float((oy_.max() - oy_.min() + 1) / (gy.max() - gy.min() + 1)); best = [s] * 12; frames = []; log = []; glows = []; cores = []
    kst = STORE[name] / (an['hh'] * s)
    for i in range(12):
        c, r = i % 4, i // 4; dx, dy, sc = reg(i, s); fm = cellmask[i]
        ys, xs = np.nonzero(fm & m); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4
        rows = np.nonzero(((fm & (a > 0.5)).sum(1)) >= 4)[0]; bottom = rows.max() + 1
        ax = c * CW + an['ax'] + dx; ay = bottom
        crop = im[max(0, y0):y1, max(0, x0):x1].copy(); crop[..., 3] *= fm[max(0, y0):y1, max(0, x0):x1]
        # un-premultiplied edge colours bleed outwards so scaling does not pull in dark fringes
        rgb = crop[..., :3]; al = crop[..., 3:4] / 255.0
        pm = np.dstack([rgb * al, al]); w2 = max(1, int(round(crop.shape[1] * kst))); h2 = max(1, int(round(crop.shape[0] * kst)))
        pm = cv2.resize(pm, (w2, h2), interpolation=cv2.INTER_AREA); al2 = pm[..., 3:4]
        rgb2 = np.where(al2 > 1e-4, pm[..., :3] / np.maximum(al2, 1e-4), 0); fr = np.dstack([np.clip(rgb2, 0, 255), np.clip(al2 * 255, 0, 255)]).astype(np.uint8)
        fxs, fys = (ax - max(0, x0)) * kst, (ay - max(0, y0)) * kst
        hsv = cv2.cvtColor(fr[..., :3], cv2.COLOR_RGB2HSV); cy_ = ((hsv[..., 0] > 78) & (hsv[..., 0] < 100) & (hsv[..., 1] > 70) & (hsv[..., 2] > 165) & (fr[..., 3] > 200)).astype(np.uint8)
        cy_ = cv2.morphologyEx(cy_, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); kk, ll, st2, ce2 = cv2.connectedComponentsWithStats(cy_, connectivity=8)
        comps = sorted([(int(st2[j][4]), round(float(ce2[j][0] - fxs), 1), round(float(ce2[j][1] - fys), 1)) for j in range(1, kk) if st2[j][4] >= 10], reverse=True)[:4]
        glows.append(comps)
        # the solid of the body (thin things eroded away: blade, flags, scarf ends): what a blow can land on
        er = {'tender': 17, 'courier': 15, 'warden': 21}[name]; ke = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (er, er)); bm = cv2.erode((fr[..., 3] > 128).astype(np.uint8), ke)
        kb, lb, sb, cb = cv2.connectedComponentsWithStats(bm, connectivity=8)
        if kb > 1:
            keep = [j for j in range(1, kb) if sb[j][4] >= 0.12 * sb[1:, 4].max()]; big = cv2.dilate(np.isin(lb, keep).astype(np.uint8), ke); ys_, xs_ = np.nonzero(big)
            cores.append([round(float(xs_.min() - fxs), 1), round(float(ys_.min() - fys), 1), round(float(xs_.max() + 1 - fxs), 1), round(float(ys_.max() + 1 - fys), 1)])
        else: cores.append([round(-fxs, 1), round(-fys, 1), round(fr.shape[1] - fxs, 1), round(fr.shape[0] - fys, 1)])
        frames.append((fr, fxs, fys)); AN.setdefault(name, {'k': kst, 'a': []})['a'].append([float(ax), float(ay)])
        log.append('  %2d shift %+4d %+4d score %.3f  best s %.2f  bottom-floor %+3d  size %dx%d' % (i, dx, dy, sc, best[i], bottom - ROWY[r] - an['floor'], w2, h2))
    print(name, 'scale vs guide %.3f' % s, 'store k %.3f' % kst); print('\n'.join(log))
    # shelf-pack the atlas
    W = 1024; x = y = rowh = 0; pos = []
    for fr, fx, fy in frames:
        h, w = fr.shape[:2]
        if x + w + 2 > W: x = 0; y += rowh + 2; rowh = 0
        pos.append((x, y)); x += w + 2; rowh = max(rowh, h)
    atlas = np.zeros((y + rowh, W, 4), np.uint8); meta = []
    for (fr, fx, fy), (px, py) in zip(frames, pos):
        h, w = fr.shape[:2]; atlas[py:py + h, px:px + w] = fr; gl = glows[len(meta)]; meta.append([px, py, w, h, round(fx, 1), round(fy, 1)] + ([gl[0][1], gl[0][2]] if gl else [None, None]) + cores[len(meta)])
    Image.fromarray(atlas).save(root + '/art/fr_%s.webp' % name, quality=92, method=6)
    out[name] = {'hh': STORE[name], 'f': meta}
    print('  body solids (x0,y0,x1,y1 from anchor) and frame extents:'); [print('   ', i, c, 'cx %.0f' % ((c[0] + c[2]) / 2), '| frame x %.0f..%.0f' % (-frames[i][1], frames[i][0].shape[1] - frames[i][1])) for i, c in enumerate(cores)]
    GL[name] = glows
    print('  atlas', atlas.shape[1], 'x', atlas.shape[0], os.path.getsize(root + '/art/fr_%s.webp' % name), 'bytes')
    if pv:
        # registration check: every frame drawn on its anchor, over a ground line and the standing frame's ghost
        cw, ch = 360, 330; sh = np.full((ch * 3, cw * 4, 3), (58, 62, 72), np.uint8)
        for i, ((fr, fx, fy), _) in enumerate(zip(frames, pos)):
            c, r = i % 4, i // 4; bx = c * cw + (150 if name != 'warden' else 190); by = r * ch + 300
            sh[by:by + 1, c * cw + 10:(c + 1) * cw - 10] = (150, 150, 160); sh[by - 6:by + 6, bx:bx + 1] = (255, 80, 80)
            h, w = fr.shape[:2]; X = int(round(bx - fx)); Y = int(round(by - fy))
            xs0 = max(0, X); ys0 = max(0, Y); xs1 = min(sh.shape[1], X + w); ys1 = min(sh.shape[0], Y + h)
            sub = fr[ys0 - Y:ys1 - Y, xs0 - X:xs1 - X]; al = sub[..., 3:4] / 255.0
            sh[ys0:ys1, xs0:xs1] = (sub[..., :3] * al + sh[ys0:ys1, xs0:xs1] * (1 - al)).astype(np.uint8)
        Image.fromarray(sh).save(pv + '/reg_%s.png' % name)
json.dump(GL, open(sd + '/glows.json', 'w'))
json.dump(AN, open(sd + '/anchors.json', 'w'))
json.dump(out, open(root + '/art/frames.json', 'w'), separators=(',', ':'))
