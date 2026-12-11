#!/usr/bin/env python3
"""Cuts Vesper's painted sheets into the game's hero frames.

  python3 -I tools/hero_import.py run     <sheet.png> [preview_dir]     12 frames, 4 x 3, laid out like render_pack/run_guide.png
  python3 -I tools/hero_import.py poses   <sheet.png> [preview_dir]      8 frames, 4 x 2, laid out like render_pack/poses_guide.png
  python3 -I tools/hero_import.py actions <sheet.png> [preview_dir]      8 frames, 4 x 2, laid out like render_pack/actions_guide.png

("run" may be left out.) The sheets carry no hammer and no long cape: the
game draws both. Any size with the guide's shape will do, and a flat
background is keyed out if the sheet has no transparency.

in:  render_pack/<name>_guide.json and .png; for the run, tools/blockout.py
     for the mannequin each painted figure is lined up against
out: art/grun.webp, art/gpose.webp or art/gact.webp, and that entry of
     art/meta.json

Each figure is matched to its guide for size and place (the whole outline
first, then the legs alone), and a planted foot is set on the ground line.
Each atlas has two rows: the frames, and under them the parts of each
frame that close over the hammer's shaft (fist, forearm, mask). The game
lays the hammer between the two, from the 'prop' entry of each frame:
[head x, head y, angle from head to hands, head to grip, head to pommel,
where the part laid over the body starts, 1 if it rocks on his shoulder].
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import blockout as B                       # noqa: E402
from warden_import import load_sheet       # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OVER = {'near_fore': 9, 'near_fist': 9, 'mask': 13, 'eyes': 13}     # the layers that lie over the shaft, and how far each is let out (cell px, odd)
PAD = 110
TAIL = 24                                  # how far past his fist the pommel reaches, game px
SC = 96 / 260.0                            # game px to a cell px (HERO_SC)
BACK = 122                                 # from the shoulder to the middle of the hammer's head, cell px


def mannequin(q, cell, k):
    """The blockout figure for one pose at scale k: its outline, and the outline of what lies over the shaft."""
    ss = 2
    pen = B.Pen(round(cell['w'] * k), round(cell['h'] * k), cell['ax'], cell['ay'], k, ss)
    B.draw(pen, q)
    full = np.zeros((pen.h * ss, pen.w * ss), np.uint8)
    over = np.zeros(full.shape, np.uint8)
    for name, L in pen.layers:
        a = (np.array(L.getchannel('A')) > 90).astype(np.uint8)
        full |= a
        if name in OVER:
            n = max(3, int(round(OVER[name] * k * ss)) | 1)
            over |= cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)))
    e = max(3, int(round(1.5 * k * ss)) | 1)                            # the dark edge the blockout draws round every part
    full = cv2.dilate(full, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (e, e)))
    def small(z): return cv2.resize(z.astype(np.float32), (pen.w, pen.h), interpolation=cv2.INTER_AREA) > 0.5
    return small(full), small(over)


def best_shift(O, Gm, lim=None):
    """Where O sits against Gm: (dx, dy, how well they agree)."""
    Ob, Gb = cv2.GaussianBlur(O, (0, 0), 3), cv2.GaussianBlur(Gm, (0, 0), 3)
    cc = np.fft.irfft2(np.fft.rfft2(Ob) * np.conj(np.fft.rfft2(Gb)), s=Ob.shape)
    if lim:
        keep = np.zeros(cc.shape, bool)
        keep[:lim + 1, :lim + 1] = keep[:lim + 1, -lim:] = keep[-lim:, :lim + 1] = keep[-lim:, -lim:] = True
        cc = np.where(keep, cc, -1)
    jy, jx = np.unravel_index(np.argmax(cc), cc.shape)
    dy = jy if jy < cc.shape[0] / 2 else jy - cc.shape[0]
    dx = jx if jx < cc.shape[1] / 2 else jx - cc.shape[1]
    return int(dx), int(dy), float(cc[jy, jx] / np.sqrt((Gb * Gb).sum() * (Ob * Ob).sum() + 1e-9))


def shouldered(rest, grip, back):
    """The carried hammer for one frame: it lies on the shoulder at rest and is held at grip."""
    d = float(np.hypot(grip[0] - rest[0], grip[1] - rest[1])) or 1.0
    ux, uy = (grip[0] - rest[0]) / d, (grip[1] - rest[1]) / d
    reach = back + d
    return [round(grip[0] - ux * reach, 1), round(grip[1] - uy * reach, 1), round(float(np.arctan2(uy, ux)), 3), round(reach, 1), round(reach + TAIL / SC, 1), round(back + 2 / SC, 1), 1]


def clean(im):
    """A painted sheet can come with a faint haze round the figures and a body that is not quite solid: clear the one, close the other."""
    im[..., 3] = np.clip((im[..., 3] - 14.0) / (246.0 - 14.0), 0, 1) * 255.0
    return im


def split(m, cols, rows, n):
    """Which figure is which: every painted patch goes to the grid square its middle falls in."""
    H, W = m.shape
    cw, ch = W // cols, H // rows
    dm = cv2.dilate(m.astype(np.uint8), np.ones((13, 13), np.uint8))
    kc, lab, stats, _ = cv2.connectedComponentsWithStats(dm, connectivity=8)
    cell = [np.zeros(m.shape, bool) for _ in range(n)]
    for i in range(1, kc):
        x0, y0, w, h, _ = stats[i]
        comp = (lab[y0:y0 + h, x0:x0 + w] == i) & m[y0:y0 + h, x0:x0 + w]
        if comp.sum() < 30:
            continue
        ys, xs = np.nonzero(comp)
        j = min(rows - 1, int((ys.mean() + y0) // ch)) * cols + min(cols - 1, int((xs.mean() + x0) // cw))
        if j < n:
            cell[j][y0:y0 + h, x0:x0 + w] |= (lab[y0:y0 + h, x0:x0 + w] == i)
    empty = [j for j in range(n) if not (cell[j] & m).any()]
    if empty:
        raise SystemExit('nothing painted in cell(s) %s: is this a %d x %d sheet?' % (empty, cols, rows))
    return cell


def cut(im, fm, kst):
    """One figure out of the sheet at cell size: (picture, the sheet corner it was cut from)."""
    H, W = fm.shape
    ys, xs = np.nonzero(fm)
    bx0, bx1, by0, by1 = max(0, xs.min() - 3), min(W, xs.max() + 4), max(0, ys.min() - 3), min(H, ys.max() + 4)
    crop = im[by0:by1, bx0:bx1].copy()
    crop[..., 3] *= fm[by0:by1, bx0:bx1]
    al = crop[..., 3:4] / 255.0
    w2, h2 = max(1, int(round(crop.shape[1] * kst))), max(1, int(round(crop.shape[0] * kst)))
    pm = cv2.resize(np.dstack([crop[..., :3] * al, al]), (w2, h2), interpolation=cv2.INTER_AREA)
    al2 = pm[..., 3:4]
    fr = np.dstack([np.clip(np.where(al2 > 1e-4, pm[..., :3] / np.maximum(al2, 1e-4), 0), 0, 255), np.clip(al2 * 255, 0, 255)]).astype(np.uint8)
    return fr, bx0, by0


def amber_eye(cellimg, eye, rx=30, ry=22):
    """His eyes: the visor, an amber shape set in the white mask, nearest where the guide has them.
    The gold wrist bands are amber too, but they sit in red and dark paint, so amber is counted only where the
    mask's white surrounds it. When the painted head is far from the guide's, the old near-the-guide search fell
    back on the guide's point, which can be his collar: the eye glow then burned there."""
    hsv = cv2.cvtColor(cellimg[..., :3], cv2.COLOR_RGB2HSV)
    solid = cellimg[..., 3] > 200
    amber = (hsv[..., 0] > 8) & (hsv[..., 0] < 32) & (hsv[..., 1] > 130) & (hsv[..., 2] > 200) & solid
    pale = ((hsv[..., 1] < 50) & (hsv[..., 2] > 180) & solid).astype(np.float32)
    white_round = cv2.blur(pale, (21, 21))
    visor = (amber & (white_round > 0.3)).astype(np.uint8)
    n, lab, stats, cent = cv2.connectedComponentsWithStats(visor, 8)
    best = None
    for i in range(1, n):
        area = stats[i, cv2.CC_STAT_AREA]
        d = np.hypot(cent[i][0] - eye[0], cent[i][1] - eye[1])
        if area >= 12 and d < 110 and (best is None or area > best[0]):
            best = (area, i)
    if best is not None:
        ys, xs = np.nonzero(lab == best[1])
        return [round(float(xs.mean()), 1), round(float(ys.mean()), 1)]
    yy, xx = np.nonzero(amber)
    near = (np.abs(xx - eye[0]) < rx) & (np.abs(yy - eye[1]) < ry)
    if near.sum() >= 10:
        return [round(float(xx[near].mean()), 1), round(float(yy[near].mean()), 1)]
    return eye


def main(sheet, pv=None):
    G = json.load(open(ROOT + '/render_pack/run_guide.json'))
    W, H, cols, rows, C, N = G['W'], G['H'], G['cols'], G['rows'], G['cell'], len(G['frames'])
    cw, ch = W // cols, H // rows
    im = clean(load_sheet(sheet, W, H))
    a = im[..., 3] / 255.0
    m = a > 0.35
    cell = split(m, cols, rows, N)

    poses = [B.run_pose(i / N) for i in range(N)]
    reg = []
    for j, f in enumerate(G['frames']):
        k = f['k']
        full, _ = mannequin(poses[j], C, k)
        x0, y0 = (j % cols) * cw - PAD, (j // cols) * ch - PAD
        PW, PH = cw + 2 * PAD, ch + 2 * PAD
        Ow = np.zeros((PH, PW), np.float32)
        sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(W, x0 + PW), min(H, y0 + PH)
        Ow[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = (cell[j] & m)[sy0:sy1, sx0:sx1]
        Gw = np.zeros((PH, PW), np.float32)
        gx, gy = f['x'] - x0, f['y'] - y0
        Gw[gy:gy + full.shape[0], gx:gx + full.shape[1]] = full
        ax, ay = gx + C['ax'] * k, gy + C['ay'] * k                      # his anchor (the ground under his hips) in this window
        best = None
        def at(s):
            M = np.float32([[s, 0, ax * (1 - s)], [0, s, ay * (1 - s)]])
            dx, dy, sc = best_shift(Ow, cv2.warpAffine(Gw, M, (PW, PH)))
            return (round(float(s), 3), dx, dy, sc)
        for s in np.arange(0.84, 1.181, 0.02):
            t = at(s)
            if best is None or t[3] > best[3]:
                best = t
        for s in (best[0] - 0.01, best[0] + 0.01):
            t = at(s)
            if t[3] > best[3]:
                best = t
        reg.append(dict(j=j, s=best[0], dx=best[1], dy=best[2], score=best[3], win=(x0, y0, PW, PH), Ow=Ow, Gw=Gw, an=(ax, ay)))
    S = float(np.median([r['s'] for r in reg]))
    print('sheet is %.2f of the guide (frame by frame: %s)' % (S, ' '.join('%.2f' % r['s'] for r in reg)))

    out = []
    for r in reg:
        j = r['j']; f = G['frames'][j]; k = f['k']; q = poses[j]
        s = r['s'] if abs(r['s'] - S) > 0.05 else S                       # one size for the whole sheet, unless a frame is plainly off it
        x0, y0, PW, PH = r['win']; ax, ay = r['an']
        M = np.float32([[s, 0, ax * (1 - s)], [0, s, ay * (1 - s)]])
        Gs = cv2.warpAffine(r['Gw'], M, (PW, PH))
        dx, dy, sc = best_shift(r['Ow'], Gs)
        # the legs alone, which a painter follows more closely than the hair: a finer fix on where he stands
        band = np.zeros((PH, PW), np.float32)
        top = int(ay + dy - 100 * k * s)
        band[max(0, top):, :] = 1
        Gl = np.roll(np.roll(Gs, dy, 0), dx, 1) * band
        ddx, ddy, sc2 = best_shift(r['Ow'] * band, Gl, lim=14)
        dx += ddx; dy += ddy
        note = ''
        if any(f['sock']['down']):
            # a planted foot: the sole goes where the mannequin's sole is
            Ga = np.roll(np.roll(Gs, dy, 0), dx, 1)
            grow = np.nonzero(Ga.sum(1) >= 4)[0].max()
            orow = np.nonzero(r['Ow'].sum(1) >= 4)[0].max()
            if abs(orow - grow) <= 22:
                dy += int(orow - grow); note = 'sole %+d' % (orow - grow)
            else:
                note = 'sole %+d (left alone)' % (orow - grow)
        # cut him out and bring him to cell size
        kst = 1.0 / (k * s)
        fr, bx0, by0 = cut(im, cell[j] & m, kst)
        fx, fy = (x0 + ax + dx - bx0) * kst, (y0 + ay + dy - by0) * kst    # his anchor inside the cut-out
        out.append(dict(fr=fr, fx=fx, fy=fy, s=s, dx=dx, dy=dy, score=sc, legs=sc2, note=note, q=q, sock=f['sock']))
        print('  frame %2d  size %.2f  shift %+4d %+4d  match %.3f  legs %.3f  %s' % (j, s, dx, dy, sc, sc2, note))

    # one cell big enough for every frame, the anchor in the same place in each
    L = max(max(o['fx'] for o in out), C['ax']); R = max(max(o['fr'].shape[1] - o['fx'] for o in out), C['w'] - C['ax'])
    U = max(max(o['fy'] for o in out), C['ay']); D = max(max(o['fr'].shape[0] - o['fy'] for o in out), C['h'] - C['ay'])
    AX, AY = int(np.ceil(L)) + 2, int(np.ceil(U)) + 2
    CW, CH = AX + int(np.ceil(R)) + 2, AY + int(np.ceil(D)) + 2
    atlas = np.zeros((CH * 2, CW * N, 4), np.uint8)
    meta = dict(n=N, w=CW, h=CH, ax=AX, ay=AY, eyes=[], cape=[], ham=[], clasp=[], ticks=G['ticks'], prop=[])
    ox, oy = AX - C['ax'], AY - C['ay']
    for i, o in enumerate(out):
        fr = o['fr']; h, w = fr.shape[:2]
        X, Y = i * CW + int(round(AX - o['fx'])), int(round(AY - o['fy']))
        atlas[Y:Y + h, X:X + w] = fr
        sk = o['sock']
        def P(v): return [round(v[0] + ox, 1), round(v[1] + oy, 1)]
        c = atlas[0:CH, i * CW:(i + 1) * CW]
        eye = amber_eye(c, P(sk['eyes']))
        # the hammer in his painted fist, lying on his painted shoulder; the second row is that fist (and his mask), which close over the shaft
        grip = P(sk['grip'])
        prop, keep, F, sh = on_shoulder(c, grip, eye, RUN_ANG)
        if not F: print('    frame %d: no fist found where the hammer is held' % i)
        top = c.copy()
        top[..., 3] = np.where(keep, top[..., 3], 0)
        atlas[CH:CH * 2, i * CW:(i + 1) * CW] = top
        meta['eyes'].append(eye); meta['cape'].append(P(sk['cape'])); meta['clasp'].append(P(sk['clasp']))
        meta['ham'].append(P(sk['ham'][:2]) + [sk['ham'][2], 0])
        meta['prop'].append(prop)
        o['mk'] = dict(prop=prop, f=(F[0], F[1]) if F else None, sh=sh)
    Image.fromarray(atlas).save(ROOT + '/art/grun.webp', quality=90, method=6)
    allm = json.load(open(ROOT + '/art/meta.json'))
    allm['grun'] = meta
    json.dump(allm, open(ROOT + '/art/meta.json', 'w'))
    print('cell %d x %d, anchor %d %d; atlas %d x %d, %d bytes' % (CW, CH, AX, AY, atlas.shape[1], atlas.shape[0], os.path.getsize(ROOT + '/art/grun.webp')))
    if pv:
        # every frame on the ground line, with the mannequin's outline over it
        sh = np.full((CH * 3, CW * 4, 3), (58, 62, 72), np.uint8)
        for i, o in enumerate(out):
            bx, by = (i % 4) * CW, (i // 4) * CH
            c = atlas[0:CH, i * CW:(i + 1) * CW]
            al = c[..., 3:4] / 255.0
            sh[by:by + CH, bx:bx + CW] = (c[..., :3] * al + sh[by:by + CH, bx:bx + CW] * (1 - al)).astype(np.uint8)
            full, _ = mannequin(o['q'], C, 1.0)
            edge = np.zeros((CH, CW), np.uint8)
            edge[oy:oy + C['h'], ox:ox + C['w']] = full
            cs, _ = cv2.findContours(edge, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            cv2.drawContours(sh[by:by + CH, bx:bx + CW], cs, -1, (90, 255, 170), 1)
            sh[by + AY, bx + 4:bx + CW - 4] = (200, 200, 210)
            for key, col in (('eyes', (255, 255, 255)), ('cape', (190, 140, 255))):
                p = meta[key][i]
                cv2.circle(sh, (int(bx + p[0]), int(by + p[1])), 5, col, 1)
            mk = o.get('mk')
            if mk:
                pp = mk['prop']; ux, uy = np.cos(pp[2]), np.sin(pp[2])
                cv2.line(sh, (int(bx + pp[0]), int(by + pp[1])), (int(bx + pp[0] + ux * pp[4]), int(by + pp[1] + uy * pp[4])), (120, 230, 255), 2)
                cv2.circle(sh, (int(bx + pp[0]), int(by + pp[1])), 10, (120, 230, 255), 2)
                cv2.circle(sh, (int(bx + pp[0] + ux * pp[5]), int(by + pp[1] + uy * pp[5])), 4, (255, 120, 255), -1)
                if mk['f']: cv2.circle(sh, (int(bx + mk['f'][0]), int(by + mk['f'][1])), 6, (255, 220, 60), 2)
        os.makedirs(pv, exist_ok=True)
        Image.fromarray(sh).save(pv + '/reg_run.png')
        Image.fromarray(atlas).save(pv + '/grun.png')


# ---- the standing set: poses and actions ----
# Where the hammer, eyes and cape sat in the frames the guides were made from, in those frames' own cells.
# ham: [x, y, angle, 0] the shaft's end at his neck, carried on the shoulder; [x, y, angle, 1] the middle of the head, held in both hands; None swung free.
GUIDE = {
    'poses': dict(atlas='gpose', w=268, h=317, ax=127, ay=304, ground=[1, 1, 1, 1, 0, 0, 0, 1],
                  ham=[[157.2, 160.2, 0.212, 0], [48.8, 102.8, 0.125, 1], [35.1, 92.5, 0.013, 1], [252.0, 228.1, 2.969, 1], [153.0, 161.3, 0.472, 0], [149.8, 160.5, 0.392, 0], [166.9, 134.0, 0.349, 0], [79.8, 146.4, 0.629, 0]],
                  eyes=[[174.3, 142.2], [113.6, 158.0], [147.5, 158.4], [154.6, 175.8], [163.0, 134.9], [185.7, 145.8], [176.0, 117.1], [179.2, 188.3]],
                  cape=[[132.2, 163.3], [109.2, 169.9], [141.4, 173.4], [127.5, 176.6], [134.5, 162.5], [136.0, 156.9], [143.1, 123.8], [103.0, 174.1]], front={3: 0},
                  carry={0: (19, -125, 0.60), 4: (46, -108, 0.60), 5: (47, -108, 0.50), 6: (70, -140, 0.70), 7: (-3, -94, 0.63)}),
    'actions': dict(atlas='gact', w=349, h=256, ax=155, ay=248, ground=[1, 1, 0, 1, 1, 0, 1, 1],
                    ham=[[194.3, 99.4, 0.275, 0], [202.6, 106.4, 0.646, 0], [192.0, 141.6, 0.469, 0], [153.7, 97.6, 0.484, 0], [143.2, 78.5, 0.294, 0], [210.3, 98.8, 1.034, 0], [105.2, 103.2, 0.588, 0], None],
                    eyes=[[226.4, 88.0], [237.3, 93.8], [255.7, 149.1], [203.3, 89.6], [171.2, 51.3], [232.1, 89.2], [138.8, 95.6], [208.9, 76.6]],
                    cape=[[176.3, 101.0], [187.7, 105.8], [211.1, 151.4], [147.5, 102.7], [149.4, 79.7], [179.1, 89.8], [91.8, 99.6], [158.2, 85.0]],
                    grip={7: [237.6, 120.0]}, fist={1: [323.8, 121.4]}, front={},
                    carry={0: (105, -125, 0.25), 1: (65, -115, 0.35), 2: (83, -78, 0.469, 'tuck'), 3: (29, -115, 0.48), 4: (43, -145, 0.30), 5: (38, -101, 1.267, 'tuck'), 6: (-25, -115, 0.588)}),
}
# carry: for each frame where the hammer rides on his shoulder, the fist that holds it (x, y from his foot anchor, picked off the painted frame)
# and the angle the shaft takes from head to hand; 'tuck' where no hand shows and the shaft's end stays hidden behind him.
REACH = 170.0                              # from the fist on the shaft to the middle of the hammer's head, cell px: the same in every carried frame, the run included
SHOWN = 26.0                               # how much shaft shows over his body before the fist, cell px


def fists(c, band=True):
    """His ruby fists in one frame: red patches that sit against a gold wrist band (or, with band off, any red patch). [(x, y, area, mask)]"""
    hsv = cv2.cvtColor(c[..., :3], cv2.COLOR_RGB2HSV).astype(np.int32)
    solid = c[..., 3] > 200
    red = (((hsv[..., 0] <= 8) | (hsv[..., 0] >= 170)) & (hsv[..., 1] > 140) & (hsv[..., 2] > 90) & solid).astype(np.uint8)
    gold = ((hsv[..., 0] >= 11) & (hsv[..., 0] <= 30) & (hsv[..., 1] > 110) & (hsv[..., 2] > 140) & solid).astype(np.uint8)
    red = cv2.morphologyEx(red, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    k, lab, st, ce = cv2.connectedComponentsWithStats(red, connectivity=4)
    out = []
    for q in range(1, k):
        if not 220 <= st[q][4] <= 3600:
            continue
        mk = (lab == q).astype(np.uint8)
        if band and (cv2.dilate(mk, np.ones((13, 13), np.uint8)) & gold).sum() < 14:
            continue
        out.append((float(ce[q][0]), float(ce[q][1]), int(st[q][4]), mk > 0))
    return out


CARRY_TAIL = 10                            # carried on the shoulder: how far past the middle of his fist the pommel reaches, game px (most of it hides in his hand)
RUN_ANG = 0.80                             # the shaft's slope in the run, from the head down to his fist (radians below level)


def on_shoulder(c, hint, eye, ang):
    """A carried hammer as it lies in one painted frame: gripped in the fist nearest hint, the shaft at angle ang.
    The shaft lies over him from where it meets his body behind (past the mane and the mask) to his fist.
    Returns (prop, the parts that close over the shaft, the fist found or None, where the shaft meets him)."""
    cands = fists(c)
    near = sorted((float(np.hypot(q[0] - hint[0], q[1] - hint[1])), q) for q in cands)
    F = near[0][1] if near and near[0][0] < 40 else None
    if not F:
        loose = sorted((float(np.hypot(q[0] - hint[0], q[1] - hint[1])), q) for q in fists(c, False))
        F = loose[0][1] if loose and loose[0][0] < 30 else None
    gp = (F[0], F[1]) if F else (float(hint[0]), float(hint[1]))
    ux, uy = float(np.cos(ang)), float(np.sin(ang))                        # head to hand
    hx, hy = gp[0] - ux * REACH, gp[1] - uy * REACH
    hsv = cv2.cvtColor(c[..., :3], cv2.COLOR_RGB2HSV).astype(np.int32)
    hair = (((hsv[..., 0] <= 8) | (hsv[..., 0] >= 170)) & (hsv[..., 1] > 140))
    pale = (hsv[..., 1] < 46) & (hsv[..., 2] > 190)
    solid = (c[..., 3] > 200) & ~hair & ~pale
    front, at = REACH - SHOWN, None
    for t in np.arange(40.0, REACH - 12, 2.0):                             # walking from the head toward the fist
        x, y = int(hx + ux * t), int(hy + uy * t)
        if 0 <= x < c.shape[1] and 0 <= y < c.shape[0] and solid[y, x]:
            front, at = t - 4.0, (x, y); break
    tail = REACH + CARRY_TAIL / SC
    prop = [round(hx, 1), round(hy, 1), round(float(ang), 3), REACH, round(tail, 1), round(max(0.0, front), 1), 1]
    keep = np.zeros(c.shape[:2], bool)
    if F: keep |= cv2.dilate(F[3].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
    keep |= cv2.dilate(mask_of(c, eye).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    return prop, keep, F, at


def mask_of(c, eye):
    """His white mask: the pale patch round his eyes."""
    hsv = cv2.cvtColor(c[..., :3], cv2.COLOR_RGB2HSV).astype(np.int32)
    pale = ((hsv[..., 1] < 46) & (hsv[..., 2] > 190) & (c[..., 3] > 200)).astype(np.uint8)
    k, lab, st, ce = cv2.connectedComponentsWithStats(pale, connectivity=8)
    best = None
    for q in range(1, k):
        if st[q][4] < 250:
            continue
        ys, xs = np.nonzero(lab == q)
        d = float(np.min(np.hypot(xs - eye[0], ys - eye[1])))
        if d < 26 and (best is None or d < best[0]):
            best = (d, lab == q)
    return best[1] if best else np.zeros(c.shape[:2], bool)


def main_set(kind, sheet, pv=None):
    S0 = GUIDE[kind]
    G = json.load(open(ROOT + '/render_pack/%s_guide.json' % kind))
    W, H, cols, rows, N = G['W'], G['H'], G['cols'], G['rows'], len(G['cells'])
    cw, ch = W // cols, H // rows
    g = np.array(Image.open(ROOT + '/render_pack/%s_guide.png' % kind).convert('RGB')).astype(int)
    gm = np.abs(g - 128).sum(2) > 40
    im = clean(load_sheet(sheet, W, H))
    a = im[..., 3] / 255.0
    m = a > 0.35
    cell = split(m, cols, rows, N)

    reg = []
    for j, c in enumerate(G['cells']):
        k = c['k']
        x0, y0 = (j % cols) * cw - PAD, (j // cols) * ch - PAD
        PW, PH = cw + 2 * PAD, ch + 2 * PAD
        def win(mask):
            w = np.zeros((PH, PW), np.float32)
            sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(W, x0 + PW), min(H, y0 + PH)
            w[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = mask[sy0:sy1, sx0:sx1]
            return w
        ours = np.zeros(m.shape, bool)
        ours[(j // cols) * ch:(j // cols + 1) * ch, (j % cols) * cw:(j % cols + 1) * cw] = True
        Gw, Ow = win(gm & ours), win(cell[j] & m)
        ax, ay = c['x'] + c['ax'] * k - x0, c['y'] + c['ay'] * k - y0
        best = None
        def at(s):
            M = np.float32([[s, 0, ax * (1 - s)], [0, s, ay * (1 - s)]])
            dx, dy, sc = best_shift(Ow, cv2.warpAffine(Gw, M, (PW, PH)))
            return (round(float(s), 3), dx, dy, sc)
        for s in np.arange(0.84, 1.181, 0.02):
            t = at(s)
            if best is None or t[3] > best[3]:
                best = t
        reg.append(dict(j=j, s=best[0], win=(x0, y0, PW, PH), Ow=Ow, Gw=Gw, an=(ax, ay)))
    S = float(np.median([r['s'] for r in reg]))
    print('sheet is %.2f of the guide (frame by frame: %s)' % (S, ' '.join('%.2f' % r['s'] for r in reg)))

    out = []
    for r in reg:
        j = r['j']; c = G['cells'][j]; k = c['k']
        s = r['s'] if abs(r['s'] - S) > 0.07 else S
        x0, y0, PW, PH = r['win']; ax, ay = r['an']
        M = np.float32([[s, 0, ax * (1 - s)], [0, s, ay * (1 - s)]])
        Gs = cv2.warpAffine(r['Gw'], M, (PW, PH))
        dx, dy, sc = best_shift(r['Ow'], Gs)
        Ga = np.roll(np.roll(Gs, dy, 0), dx, 1)
        rowsG = np.nonzero(Ga.sum(1) >= 4)[0]
        band = np.zeros((PH, PW), np.float32)
        band[int(rowsG.min() + 0.55 * (rowsG.max() - rowsG.min())):, :] = 1
        ddx, ddy, sc2 = best_shift(r['Ow'] * band, Ga * band, lim=14)
        dx += ddx; dy += ddy
        note = ''
        if S0['ground'][j]:
            Ga = np.roll(np.roll(Gs, dy, 0), dx, 1)
            grow = np.nonzero(Ga.sum(1) >= 4)[0].max()
            orow = np.nonzero(r['Ow'].sum(1) >= 4)[0].max()
            if abs(orow - grow) <= 26:
                dy += int(orow - grow); note = 'sole %+d' % (orow - grow)
            else:
                note = 'sole %+d (left alone)' % (orow - grow)
        kst = 1.0 / (k * s)
        fr, bx0, by0 = cut(im, cell[j] & m, kst)
        fx, fy = (x0 + ax + dx - bx0) * kst, (y0 + ay + dy - by0) * kst
        out.append(dict(fr=fr, fx=fx, fy=fy))
        print('  frame %d  size %.2f  shift %+4d %+4d  match %.3f  legs %.3f  %s' % (j, s, dx, dy, sc, sc2, note))

    L = max(max(o['fx'] for o in out), S0['ax']); R = max(max(o['fr'].shape[1] - o['fx'] for o in out), S0['w'] - S0['ax'])
    U = max(max(o['fy'] for o in out), S0['ay']); D = max(max(o['fr'].shape[0] - o['fy'] for o in out), S0['h'] - S0['ay'])
    AX, AY = int(np.ceil(L)) + 2, int(np.ceil(U)) + 2
    CW, CH = AX + int(np.ceil(R)) + 2, AY + int(np.ceil(D)) + 2
    ox, oy = AX - S0['ax'], AY - S0['ay']
    def P(v): return [round(v[0] + ox, 1), round(v[1] + oy, 1)]
    atlas = np.zeros((CH * 2, CW * N, 4), np.uint8)
    meta = dict(n=N, w=CW, h=CH, ax=AX, ay=AY, eyes=[], cape=[], ham=[], prop=[])
    if 'grip' in S0: meta['grip'] = {}
    if 'fist' in S0: meta['fist'] = {}
    marks = []
    for i, o in enumerate(out):
        fr = o['fr']; h, w = fr.shape[:2]
        X, Y = i * CW + int(round(AX - o['fx'])), int(round(AY - o['fy']))
        atlas[Y:Y + h, X:X + w] = fr
        c = atlas[0:CH, i * CW:(i + 1) * CW]
        eye = amber_eye(c, P(S0['eyes'][i]), 46, 40)
        cands = fists(c)
        keep = np.zeros((CH, CW), bool)
        hm = S0['ham'][i]; prop = None; mk = dict(eye=eye, f=[(q[0], q[1]) for q in cands])
        if hm and not hm[3]:
            # carried on the shoulder, in the fist picked for this frame
            sp = S0['carry'][i]; pt = (AX + sp[0], AY + sp[1]); ang = sp[2]; tuck = len(sp) > 3
            if tuck:
                # no hand shows: the shaft's end stays hidden behind him
                ux, uy = float(np.cos(ang)), float(np.sin(ang)); tail = REACH + 10
                prop = [round(pt[0] - ux * REACH, 1), round(pt[1] - uy * REACH, 1), ang, REACH, round(tail, 1), round(tail + 1, 1), 1]
                keep |= cv2.dilate(mask_of(c, eye).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
            else:
                prop, kp, F, shp = on_shoulder(c, pt, eye, ang)
                keep |= kp
                if not F: print('    frame %d: no fist found where the hammer is held' % i)
                mk['sh'] = shp
        elif hm:
            # held in both hands: the shaft runs from the head through both fists
            Hc = P(hm[:2]); ux, uy = np.cos(hm[2]), np.sin(hm[2]); on = []
            for q in cands:
                t = (q[0] - Hc[0]) * ux + (q[1] - Hc[1]) * uy; perp = abs((q[0] - Hc[0]) * uy - (q[1] - Hc[1]) * ux)
                if t > 20 and perp < 80: on.append((t, q))
            on.sort(key=lambda v: v[0])
            if on:
                far, near = on[-1][1], on[0][1]
                d = min(float(np.hypot(far[0] - Hc[0], far[1] - Hc[1])), 215.0); dn = float(np.hypot(near[0] - Hc[0], near[1] - Hc[1]))
                ang = float(np.arctan2(far[1] - Hc[1], far[0] - Hc[0]))
                prop = [Hc[0], Hc[1], round(ang, 3), round(d, 1), round(d + TAIL / SC, 1), S0['front'].get(i, round(max(0.0, dn - 22), 1)), 0]
                for t, q in on: keep |= cv2.dilate(q[3].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
            else:
                prop = [Hc[0], Hc[1], hm[2], 150.0, 150.0 + TAIL / SC, S0['front'].get(i, 120.0), 0]; print('    frame %d: no fists found on the shaft' % i)
        if i in S0.get('grip', {}):
            # swung free: the game holds the whole hammer where his fists meet
            gp = P(S0['grip'][i]); near = [q for q in cands if np.hypot(q[0] - gp[0], q[1] - gp[1]) < 70]
            if near:
                ar = sum(q[2] for q in near); gp = [round(sum(q[0] * q[2] for q in near) / ar, 1), round(sum(q[1] * q[2] for q in near) / ar, 1)]
                for q in near: keep |= cv2.dilate(q[3].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
            meta['grip'][str(i)] = gp; mk['grip'] = gp
        if i in S0.get('fist', {}):
            fp = P(S0['fist'][i])
            if cands:
                q = max(cands, key=lambda v: v[0]); fp = [round(q[0] + 8, 1), round(q[1], 1)]
            meta['fist'][str(i)] = fp
        top = c.copy(); top[..., 3] = np.where(keep, top[..., 3], 0)
        atlas[CH:CH * 2, i * CW:(i + 1) * CW] = top
        meta['eyes'].append(eye); meta['cape'].append(P(S0['cape'][i])); meta['prop'].append(prop)
        meta['ham'].append(None if hm is None else P(hm[:2]) + [hm[2], hm[3]])
        mk['prop'] = prop; mk['cape'] = P(S0['cape'][i]); marks.append(mk)
    Image.fromarray(atlas).save(ROOT + '/art/%s.webp' % S0['atlas'], quality=90, method=6)
    allm = json.load(open(ROOT + '/art/meta.json'))
    allm[S0['atlas']] = meta
    json.dump(allm, open(ROOT + '/art/meta.json', 'w'))
    print('cell %d x %d, anchor %d %d; atlas %d x %d, %d bytes' % (CW, CH, AX, AY, atlas.shape[1], atlas.shape[0], os.path.getsize(ROOT + '/art/%s.webp' % S0['atlas'])))
    if pv:
        # every frame on the ground line with the hammer's line drawn in: head (ring), shaft, pommel end, and the fists that were found
        sh = np.full((CH * rows, CW * cols, 3), (58, 62, 72), np.uint8)
        for i, mk in enumerate(marks):
            bx, by = (i % cols) * CW, (i // cols) * CH
            c = atlas[0:CH, i * CW:(i + 1) * CW]; al = c[..., 3:4] / 255.0
            sh[by:by + CH, bx:bx + CW] = (c[..., :3] * al + sh[by:by + CH, bx:bx + CW] * (1 - al)).astype(np.uint8)
            sh[by + AY, bx + 4:bx + CW - 4] = (200, 200, 210)
            pp = mk['prop']
            if pp:
                hx, hy = pp[0], pp[1]; ux, uy = np.cos(pp[2]), np.sin(pp[2])
                cv2.line(sh, (int(bx + hx), int(by + hy)), (int(bx + hx + ux * pp[4]), int(by + hy + uy * pp[4])), (120, 230, 255), 2)
                cv2.circle(sh, (int(bx + hx), int(by + hy)), 16, (120, 230, 255), 2)
                cv2.circle(sh, (int(bx + hx + ux * pp[3]), int(by + hy + uy * pp[3])), 6, (255, 220, 60), 2)
                if pp[5] < pp[4]: cv2.circle(sh, (int(bx + hx + ux * pp[5]), int(by + hy + uy * pp[5])), 4, (255, 120, 255), -1)
            for q in mk['f']: cv2.circle(sh, (int(bx + q[0]), int(by + q[1])), 3, (60, 255, 120), -1)
            cv2.circle(sh, (int(bx + mk['eye'][0]), int(by + mk['eye'][1])), 5, (255, 255, 255), 1)
            cv2.circle(sh, (int(bx + mk['cape'][0]), int(by + mk['cape'][1])), 5, (190, 140, 255), 1)
            if 'grip' in mk: cv2.circle(sh, (int(bx + mk['grip'][0]), int(by + mk['grip'][1])), 7, (255, 120, 60), 2)
        os.makedirs(pv, exist_ok=True)
        Image.fromarray(sh).save(pv + '/reg_%s.png' % kind)
        Image.fromarray(atlas).save(pv + '/%s.png' % S0['atlas'])


if __name__ == '__main__':
    args = sys.argv[1:]
    kind = args.pop(0) if args and args[0] in ('run', 'poses', 'actions') else 'run'
    if not args:
        raise SystemExit(__doc__)
    (main if kind == 'run' else lambda sh, pv=None: main_set(kind, sh, pv))(args[0], args[1] if len(args) > 1 else None)
