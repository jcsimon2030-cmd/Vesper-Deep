#!/usr/bin/env python3
"""Cuts Vesper's painted run sheet into the game's run frames.

The sheet is 4 x 3, laid out like render_pack/run_guide.png: twelve frames
of him running to the right, no hammer and no long cape. Any size with that
shape will do, and a flat background is keyed out if the sheet has no
transparency.

  python3 -I tools/hero_import.py <sheet.png> [preview_dir]

in:  render_pack/run_guide.json, and tools/blockout.py for the mannequin
     each painted figure is lined up against
out: art/grun.webp and the 'grun' entry of art/meta.json

Each figure is matched to its mannequin for size and place (the whole
outline first, then the legs alone), and a planted foot is set on the
ground line, so the feet hold the ground as the blockout worked out.
The atlas has two rows: the frames, and under them the parts of each
frame that close over the hammer's shaft (forearm, fist and mask). The
game lays the hammer between the two.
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


def main(sheet, pv=None):
    G = json.load(open(ROOT + '/render_pack/run_guide.json'))
    W, H, cols, rows, C, N = G['W'], G['H'], G['cols'], G['rows'], G['cell'], len(G['frames'])
    cw, ch = W // cols, H // rows
    im = load_sheet(sheet, W, H)
    a = im[..., 3] / 255.0
    m = a > 0.35
    # which figure is which: every painted patch goes to the grid square its middle falls in
    dm = cv2.dilate(m.astype(np.uint8), np.ones((13, 13), np.uint8))
    kc, lab, stats, _ = cv2.connectedComponentsWithStats(dm, connectivity=8)
    cell = [np.zeros(m.shape, bool) for _ in range(N)]
    for i in range(1, kc):
        x0, y0, w, h, _ = stats[i]
        comp = (lab[y0:y0 + h, x0:x0 + w] == i) & m[y0:y0 + h, x0:x0 + w]
        if comp.sum() < 30:
            continue
        ys, xs = np.nonzero(comp)
        j = min(rows - 1, int((ys.mean() + y0) // ch)) * cols + min(cols - 1, int((xs.mean() + x0) // cw))
        if j < N:
            cell[j][y0:y0 + h, x0:x0 + w] |= (lab[y0:y0 + h, x0:x0 + w] == i)
    empty = [j for j in range(N) if not (cell[j] & m).any()]
    if empty:
        raise SystemExit('nothing painted in cell(s) %s: is this a %d x %d sheet?' % (empty, cols, rows))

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
        fm = cell[j] & m
        ys, xs = np.nonzero(fm)
        bx0, bx1, by0, by1 = max(0, xs.min() - 3), min(W, xs.max() + 4), max(0, ys.min() - 3), min(H, ys.max() + 4)
        crop = im[by0:by1, bx0:bx1].copy()
        crop[..., 3] *= cell[j][by0:by1, bx0:bx1]
        al = crop[..., 3:4] / 255.0
        kst = 1.0 / (k * s)
        w2, h2 = max(1, int(round(crop.shape[1] * kst))), max(1, int(round(crop.shape[0] * kst)))
        pm = cv2.resize(np.dstack([crop[..., :3] * al, al]), (w2, h2), interpolation=cv2.INTER_AREA)
        al2 = pm[..., 3:4]
        fr = np.dstack([np.clip(np.where(al2 > 1e-4, pm[..., :3] / np.maximum(al2, 1e-4), 0), 0, 255), np.clip(al2 * 255, 0, 255)]).astype(np.uint8)
        fx, fy = (x0 + ax + dx - bx0) * kst, (y0 + ay + dy - by0) * kst    # his anchor inside the cut-out
        out.append(dict(fr=fr, fx=fx, fy=fy, s=s, dx=dx, dy=dy, score=sc, legs=sc2, note=note, q=q, sock=f['sock']))
        print('  frame %2d  size %.2f  shift %+4d %+4d  match %.3f  legs %.3f  %s' % (j, s, dx, dy, sc, sc2, note))

    # one cell big enough for every frame, the anchor in the same place in each
    L = max(max(o['fx'] for o in out), C['ax']); R = max(max(o['fr'].shape[1] - o['fx'] for o in out), C['w'] - C['ax'])
    U = max(max(o['fy'] for o in out), C['ay']); D = max(max(o['fr'].shape[0] - o['fy'] for o in out), C['h'] - C['ay'])
    AX, AY = int(np.ceil(L)) + 2, int(np.ceil(U)) + 2
    CW, CH = AX + int(np.ceil(R)) + 2, AY + int(np.ceil(D)) + 2
    atlas = np.zeros((CH * 2, CW * N, 4), np.uint8)
    meta = dict(n=N, w=CW, h=CH, ax=AX, ay=AY, eyes=[], cape=[], ham=[], grip=[], clasp=[], ticks=G['ticks'], prop=1, back=BACK, tail=TAIL)
    ox, oy = AX - C['ax'], AY - C['ay']
    for i, o in enumerate(out):
        fr = o['fr']; h, w = fr.shape[:2]
        X, Y = i * CW + int(round(AX - o['fx'])), int(round(AY - o['fy']))
        atlas[Y:Y + h, X:X + w] = fr
        # the second row: what closes over the shaft
        _, ov = mannequin(o['q'], C, 1.0)
        keep = np.zeros((CH, CW), bool)
        keep[oy:oy + C['h'], ox:ox + C['w']] = ov
        top = atlas[0:CH, i * CW:(i + 1) * CW].copy()
        top[..., 3] = np.where(keep, top[..., 3], 0)
        atlas[CH:CH * 2, i * CW:(i + 1) * CW] = top
        sk = o['sock']
        def P(v): return [round(v[0] + ox, 1), round(v[1] + oy, 1)]
        eye = P(sk['eyes'])
        # his eyes: the amber nearest where the mannequin's are
        cellimg = atlas[0:CH, i * CW:(i + 1) * CW]
        hsv = cv2.cvtColor(cellimg[..., :3], cv2.COLOR_RGB2HSV)
        amber = (hsv[..., 0] > 10) & (hsv[..., 0] < 32) & (hsv[..., 1] > 130) & (hsv[..., 2] > 200) & (cellimg[..., 3] > 200)
        yy, xx = np.nonzero(amber)
        near = (np.abs(xx - eye[0]) < 30) & (np.abs(yy - eye[1]) < 22)
        if near.sum() >= 10:
            eye = [round(float(xx[near].mean()), 1), round(float(yy[near].mean()), 1)]
        meta['eyes'].append(eye); meta['cape'].append(P(sk['cape'])); meta['grip'].append(P(sk['grip'])); meta['clasp'].append(P(sk['clasp']))
        meta['ham'].append(P(sk['ham'][:2]) + [sk['ham'][2], 0])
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
            for key, col in (('eyes', (255, 255, 255)), ('grip', (255, 220, 60)), ('cape', (190, 140, 255))):
                p = meta[key][i]
                cv2.circle(sh, (int(bx + p[0]), int(by + p[1])), 5, col, 1)
        os.makedirs(pv, exist_ok=True)
        Image.fromarray(sh).save(pv + '/reg_run.png')
        Image.fromarray(atlas).save(pv + '/grun.png')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
