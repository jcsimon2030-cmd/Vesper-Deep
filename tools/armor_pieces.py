# Breaks one standing frame of each painted enemy into the plates that come off it, by comparing it with the drawing of the same person, in the same pose, without the armor.
#   python3 -I tools/armor_pieces.py [preview_dir] [name ...]      (with names, only those are rebuilt; the others in art/shed.json are kept)
# in:  art/fr_<name>.webp + art/frames.json (the armored frame of PAIR), art/free_<name>.webp + art/free.json (its twin with the armor off: free_frames.py LAYOUT says which was posed from which)
# out: art/shed_<name>.webp, art/shed.json   { name: { pair: [armored frame, armor-off frame],  p: [[x, y, w, h, cx, cy], ...]  plates, centre measured from the frame's anchor;  rest: [x, y, w, h, ox, oy]  what is left of the armored drawing } }
import sys, json, os, numpy as np, cv2
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALL = ('tender', 'courier', 'warden'); ONLY = [a for a in sys.argv[1:] if a in ALL]; pv = ([a for a in sys.argv[1:] if a not in ALL] or [None])[0]
FRA = json.load(open(root + '/art/frames.json')); FRE = json.load(open(root + '/art/free.json'))
# thr: how different a pixel must be from the person underneath to count as armor; n: plates; min: smallest plate, px;
# keep: boxes [x0, y0, x1, y1] in the armored frame's own pixels that are never armor (faces, cloth the person keeps); add: boxes that always are
# The enemy is on their feet when the armor comes off: the Tender thrown back by the last blow, the Courier with his hand out, the Warden bent over his knees.
PAIR = {'tender': (10, 8), 'courier': (0, 4), 'warden': (10, 2)}
CFG = {'tender': {'thr': 58, 'n': 9, 'min': 260, 'keep': []},
       'courier': {'thr': 58, 'n': 9, 'min': 200, 'keep': [[100, 14, 158, 66]]},
       'warden': {'thr': 46, 'n': 13, 'min': 420, 'keep': [[104, 4, 164, 66]]}}
out = json.load(open(root + '/art/shed.json')) if ONLY else {}; rng = np.random.RandomState(7)
for name in (ONLY or ALL):
    cfg = CFG[name]; f = FRA[name]['f'][PAIR[name][0]]; g = FRE[name]['f'][PAIR[name][1]]
    A = np.array(Image.open(root + '/art/fr_%s.webp' % name).convert('RGBA'))[f[1]:f[1] + f[3], f[0]:f[0] + f[2]].astype(np.float32)
    Pf = np.array(Image.open(root + '/art/free_%s.webp' % name).convert('RGBA'))[g[1]:g[1] + g[3], g[0]:g[0] + g[2]].astype(np.float32)
    # a sheet that carries its shield points ('sh') was painted facing left, and the armor-off drawings all face right: the twin is turned to match
    gax = g[4]
    if FRA[name].get('sh'): Pf = Pf[:, ::-1].copy(); gax = g[2] - g[4]
    H, W = A.shape[:2]; P = np.zeros_like(A); ox = int(round(f[4] - gax)); oy = int(round(f[5] - g[5]))
    x0, y0 = max(0, ox), max(0, oy); x1, y1 = min(W, ox + Pf.shape[1]), min(H, oy + Pf.shape[0]); P[y0:y1, x0:x1] = Pf[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    aA = A[..., 3] > 110; aP = P[..., 3] > 110
    bl = lambda im: cv2.GaussianBlur(im[..., :3] * (im[..., 3:4] / 255.0), (0, 0), 3.2) / np.maximum(cv2.GaussianBlur(im[..., 3] / 255.0, (0, 0), 3.2), 0.05)[..., None]
    d = np.abs(bl(A) - bl(P)).sum(2)
    arm = aA & (~aP | (d > cfg['thr']))
    yy, xx = np.mgrid[0:H, 0:W]
    for b in cfg.get('add', []): arm |= aA & (xx >= b[0]) & (xx <= b[2]) & (yy >= b[1]) & (yy <= b[3])
    for b in cfg.get('keep', []): arm &= ~((xx >= b[0]) & (xx <= b[2]) & (yy >= b[1]) & (yy <= b[3]))
    arm = cv2.morphologyEx(arm.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    arm = cv2.morphologyEx(arm, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) & aA.astype(np.uint8)
    k, lab, stats, cent = cv2.connectedComponentsWithStats(arm, connectivity=8)
    for i in range(1, k):
        if stats[i][4] < cfg['min'] * 0.5: arm[lab == i] = 0
    ys, xs = np.nonzero(arm); col = cv2.GaussianBlur(A[..., :3], (0, 0), 2)[ys, xs]
    feat = np.float32(np.column_stack([xs, ys, col * 0.22])); crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 60, 0.2)
    cv2.setRNGSeed(11); _, lb, _ = cv2.kmeans(feat, cfg['n'], None, crit, 8, cv2.KMEANS_PP_CENTERS)
    seg = np.zeros((H, W), np.int32); seg[ys, xs] = lb.ravel() + 1
    # a plate is one connected lump: split scattered clusters, give crumbs to a neighbour
    plates = []; nxt = 1; lab2 = np.zeros((H, W), np.int32)
    for c in range(1, cfg['n'] + 1):
        kk, ll, st, _ = cv2.connectedComponentsWithStats((seg == c).astype(np.uint8), connectivity=8)
        for j in range(1, kk):
            if st[j][4] >= cfg['min']: lab2[ll == j] = nxt; nxt += 1
    crumbs = (arm > 0) & (lab2 == 0)
    if crumbs.any() and nxt > 1:
        dist = np.full((nxt, H, W), 1e9, np.float32)
        for c in range(1, nxt): dist[c] = cv2.distanceTransform((lab2 != c).astype(np.uint8), cv2.DIST_L2, 3)
        near = dist[1:].argmin(0) + 1; close = dist[1:].min(0) < 9; lab2[crumbs & close] = near[crumbs & close]
    armf = lab2 > 0
    rest = A.copy(); soft = cv2.GaussianBlur(armf.astype(np.float32), (0, 0), 0.8); rest[..., 3] *= np.clip(1 - soft * 1.6, 0, 1)
    sprites = []
    for c in range(1, nxt):
        mk = cv2.dilate((lab2 == c).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & aA      # plates overlap by a pixel so no seam shows while they are still on
        ys, xs = np.nonzero(mk); bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        sp = A[by0:by1, bx0:bx1].copy(); sp[..., 3] *= mk[by0:by1, bx0:bx1]
        sprites.append((sp.astype(np.uint8), (bx0 + bx1) / 2 - f[4], (by0 + by1) / 2 - f[5], int((lab2 == c).sum())))
    ys, xs = np.nonzero(rest[..., 3] > 8)
    rb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else (0, 0, 1, 1)
    rs = rest[rb[1]:rb[3], rb[0]:rb[2]].astype(np.uint8)
    # shelf-pack: the rest first, then the plates
    AW = 512; x = y = rowh = 0; pos = []
    for sp in [rs] + [s[0] for s in sprites]:
        h, w = sp.shape[:2]
        if x + w + 2 > AW: x = 0; y += rowh + 2; rowh = 0
        pos.append((x, y)); x += w + 2; rowh = max(rowh, h)
    atlas = np.zeros((y + rowh, AW, 4), np.uint8)
    for sp, (px, py) in zip([rs] + [s[0] for s in sprites], pos): atlas[py:py + sp.shape[0], px:px + sp.shape[1]] = sp
    Image.fromarray(atlas).save(root + '/art/shed_%s.webp' % name, quality=90, method=6)
    out[name] = {'pair': list(PAIR[name]), 'rest': [pos[0][0], pos[0][1], rs.shape[1], rs.shape[0], round(float(rb[0] - f[4]), 1), round(float(rb[1] - f[5]), 1)],
                 'p': [[px, py, s[0].shape[1], s[0].shape[0], round(float(s[1]), 1), round(float(s[2]), 1)] for s, (px, py) in zip(sprites, pos[1:])]}
    print(name, 'armor %d px of %d (%.0f%%), %d plates, areas %s, atlas %dx%d %d bytes' % (armf.sum(), aA.sum(), 100.0 * armf.sum() / aA.sum(), len(sprites), [s[3] for s in sprites], AW, atlas.shape[0], os.path.getsize(root + '/art/shed_%s.webp' % name)))
    if pv:
        Z = 3; pal = rng.randint(60, 255, (nxt + 1, 3))
        def up(im): return cv2.resize(im, (W * Z, H * Z), interpolation=cv2.INTER_NEAREST)
        def onbg(im): a = im[..., 3:4] / 255.0; return (im[..., :3] * a + np.array([58, 62, 72]) * (1 - a)).astype(np.uint8)
        ov = onbg(A).copy(); m3 = lab2 > 0; ov[m3] = (ov[m3] * 0.45 + pal[lab2[m3]] * 0.55).astype(np.uint8)
        for c in range(1, nxt): ys, xs = np.nonzero(lab2 == c); cv2.putText(ov, str(c - 1), (int(xs.mean()) - 4, int(ys.mean()) + 4), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (255, 255, 255), 1)
        under = onbg(P); restv = onbg(rest)
        sheet = np.vstack([np.hstack([up(onbg(A)), up(under)]), np.hstack([up(ov), up(restv)])]); Image.fromarray(sheet).save(pv + '/shed_%s.png' % name)
json.dump(out, open(root + '/art/shed.json', 'w'), separators=(',', ':'))
