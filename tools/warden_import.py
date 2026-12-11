#!/usr/bin/env python3
"""Cuts a painted Warden sheet into the game's frames.

The sheet is 4 x 3, laid out like render_pack/warden_guide.png: he faces
left with the shield in front of him. Any size with that shape will do,
and a flat background is keyed out if the sheet has no transparency.

  python3 -I tools/warden_import.py <sheet.png> [preview_dir]

in:  render_pack/warden_guide.png, render_pack/warden_guide.json
out: art/fr_warden.webp, and the 'warden' entry of art/frames.json
     (frames in the game's own order, each with its foot anchor, the
     light on his chest, the solid of his body and the middle of his
     shield). Then run tools/armor_pieces.py warden.
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORE = 244          # stored height of the standing figure, px


def load_sheet(path, W, H):
    im = np.array(Image.open(path).convert('RGBA')).astype(np.float32)
    if im[..., 3].min() > 250:
        # no transparency: whatever colour runs round the border is the background
        edge = np.concatenate([im[0, :, :3], im[-1, :, :3], im[:, 0, :3], im[:, -1, :3]])
        bg = np.median(edge, 0)
        near = (np.abs(im[..., :3] - bg).sum(2) < 42).astype(np.uint8)
        k, lab = cv2.connectedComponents(near, connectivity=4)
        rim = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        out = np.isin(lab, list(rim)) & (near > 0)
        im[..., 3] = 255 * (1 - cv2.GaussianBlur(out.astype(np.float32), (0, 0), 0.8))
        print('keyed out a flat background of', [int(v) for v in bg])
    if im.shape[1] != W or im.shape[0] != H:
        a = im[..., 3:4] / 255.0
        pm = cv2.resize(np.dstack([im[..., :3] * a, a]), (W, H), interpolation=cv2.INTER_LANCZOS4 if im.shape[1] < W else cv2.INTER_AREA)
        a = np.clip(pm[..., 3:4], 0, 1)
        im = np.dstack([np.where(a > 1e-4, pm[..., :3] / np.maximum(a, 1e-4), 0), a * 255])
        print('resized to %d x %d' % (W, H))
    return np.clip(im, 0, 255)


def main(sheet, pv=None):
    G = json.load(open(ROOT + '/render_pack/warden_guide.json'))
    W, H, cw, ch = G['W'], G['H'], G['W'] // G['cols'], G['H'] // G['rows']
    im = load_sheet(sheet, W, H)
    a = im[..., 3] / 255.0
    m = a > 0.35
    dm = cv2.dilate(m.astype(np.uint8), np.ones((13, 13), np.uint8))
    k, lab, stats, cent = cv2.connectedComponentsWithStats(dm, connectivity=8)
    cell = [np.zeros(m.shape, bool) for _ in range(12)]
    for i in range(1, k):
        x0, y0, w, h, _ = stats[i]
        comp = (lab[y0:y0 + h, x0:x0 + w] == i) & m[y0:y0 + h, x0:x0 + w]
        if comp.sum() < 30:
            continue
        ys, xs = np.nonzero(comp)
        j = min(G['rows'] - 1, int((ys.mean() + y0) // ch)) * G['cols'] + min(G['cols'] - 1, int((xs.mean() + x0) // cw))
        cell[j][y0:y0 + h, x0:x0 + w] |= (lab[y0:y0 + h, x0:x0 + w] == i)
    g = np.array(Image.open(ROOT + '/render_pack/warden_guide.png').convert('RGB')).astype(int)
    gm = np.abs(g - 128).sum(2) > 40

    # the sheet's size against the guide, from the guard stance (the first cell)
    gy = np.nonzero(gm[:ch, :cw].any(1))[0]
    sy = np.nonzero((cell[0] & m).any(1))[0]
    s = float((sy.max() - sy.min() + 1) / (gy.max() - gy.min() + 1))
    kst = 1.0 / (G['k'] * s)

    def shift(j):
        """How far this figure sits from where the guide has it (the guide scaled about its anchor)."""
        c = G['cells'][j]
        pad = 96
        x0, y0 = (j % G['cols']) * cw - pad, (j // G['cols']) * ch - pad
        PW, PH = cw + 2 * pad, ch + 2 * pad

        def win(mask):
            w = np.zeros((PH, PW), np.float32)
            sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(W, x0 + PW), min(H, y0 + PH)
            w[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = mask[sy0:sy1, sx0:sx1]
            return w
        ours = np.zeros(m.shape, bool)
        ours[(j // G['cols']) * ch:(j // G['cols'] + 1) * ch, (j % G['cols']) * cw:(j % G['cols'] + 1) * cw] = True
        Gw, Ow = win(gm & ours), win(cell[j] & m)
        ax, ay = c['ax'] - x0, c['ay'] - y0
        M = np.float32([[s, 0, ax * (1 - s)], [0, s, ay * (1 - s)]])
        Gb = cv2.GaussianBlur(cv2.warpAffine(Gw, M, (PW, PH)), (0, 0), 3)
        Ob = cv2.GaussianBlur(Ow, (0, 0), 3)
        cc = np.fft.irfft2(np.fft.rfft2(Ob) * np.conj(np.fft.rfft2(Gb)), s=Ob.shape)
        jy, jx = np.unravel_index(np.argmax(cc), cc.shape)
        dy = jy if jy < PH / 2 else jy - PH
        dx = jx if jx < PW / 2 else jx - PW
        return int(dx), int(dy), float(cc[jy, jx] / np.sqrt((Gb * Gb).sum() * (Ob * Ob).sum() + 1e-9))

    frames = [None] * 12
    shields = [None] * 12
    print('sheet is %.3f of the guide; stored at %.3f' % (s, kst))
    for j in range(12):
        c = G['cells'][j]
        src = c['src']
        fm = cell[j]
        dx, dy, score = shift(j)
        ys, xs = np.nonzero(fm & m)
        x0, x1, y0, y1 = max(0, xs.min() - 3), xs.max() + 4, max(0, ys.min() - 3), ys.max() + 4
        rows = np.nonzero((fm & (a > 0.5)).sum(1) >= 4)[0]
        bottom = rows.max() + 1
        ax, ay = c['ax'] + dx, bottom
        crop = im[y0:y1, x0:x1].copy()
        crop[..., 3] *= fm[y0:y1, x0:x1]
        al = crop[..., 3:4] / 255.0
        pm = np.dstack([crop[..., :3] * al, al])
        w2, h2 = max(1, int(round(crop.shape[1] * kst))), max(1, int(round(crop.shape[0] * kst)))
        pm = cv2.resize(pm, (w2, h2), interpolation=cv2.INTER_AREA)
        al2 = pm[..., 3:4]
        fr = np.dstack([np.clip(np.where(al2 > 1e-4, pm[..., :3] / np.maximum(al2, 1e-4), 0), 0, 255), np.clip(al2 * 255, 0, 255)]).astype(np.uint8)
        fx, fy = (ax - x0) * kst, (ay - y0) * kst
        # the light on his chest: the biggest patch of teal
        hsv = cv2.cvtColor(fr[..., :3], cv2.COLOR_RGB2HSV)
        teal = ((hsv[..., 0] > 78) & (hsv[..., 0] < 100) & (hsv[..., 1] > 70) & (hsv[..., 2] > 165) & (fr[..., 3] > 200)).astype(np.uint8)
        teal = cv2.morphologyEx(teal, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        kk, ll, st2, ce2 = cv2.connectedComponentsWithStats(teal, connectivity=8)
        spots = sorted([(int(st2[q][4]), round(float(ce2[q][0] - fx), 1), round(float(ce2[q][1] - fy), 1)) for q in range(1, kk) if st2[q][4] >= 10], reverse=True)
        glow = [spots[0][1], spots[0][2]] if spots else [None, None]
        # the solid of his body, thin things worn away: what a blow can land on
        ke = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))
        bm = cv2.erode((fr[..., 3] > 128).astype(np.uint8), ke)
        kb, lb, sb, cb = cv2.connectedComponentsWithStats(bm, connectivity=8)
        if kb > 1:
            keep = [q for q in range(1, kb) if sb[q][4] >= 0.12 * sb[1:, 4].max()]
            ys_, xs_ = np.nonzero(cv2.dilate(np.isin(lb, keep).astype(np.uint8), ke))
            core = [round(float(xs_.min() - fx), 1), round(float(ys_.min() - fy), 1), round(float(xs_.max() + 1 - fx), 1), round(float(ys_.max() + 1 - fy), 1)]
        else:
            core = [round(-fx, 1), round(-fy, 1), round(fr.shape[1] - fx, 1), round(fr.shape[0] - fy, 1)]
        frames[src] = (fr, fx, fy, glow, core)
        shields[src] = c['shield']
        print('  cell %2d -> frame %2d  shift %+4d %+4d  match %.3f  feet %+3d from the guide  %dx%d' % (j, src, dx, dy, score, bottom - round(c['ay']), w2, h2))

    AW = 1024
    x = y = rowh = 0
    pos = []
    for fr, fx, fy, glow, core in frames:
        h, w = fr.shape[:2]
        if x + w + 2 > AW:
            x, y, rowh = 0, y + rowh + 2, 0
        pos.append((x, y))
        x += w + 2
        rowh = max(rowh, h)
    atlas = np.zeros((y + rowh, AW, 4), np.uint8)
    meta = []
    for (fr, fx, fy, glow, core), (px, py) in zip(frames, pos):
        h, w = fr.shape[:2]
        atlas[py:py + h, px:px + w] = fr
        meta.append([px, py, w, h, round(fx, 1), round(fy, 1)] + glow + core)
    Image.fromarray(atlas).save(ROOT + '/art/fr_warden.webp', quality=92, method=6)
    allf = json.load(open(ROOT + '/art/frames.json'))
    allf['warden'] = {'hh': STORE, 'f': meta, 'sh': shields}
    json.dump(allf, open(ROOT + '/art/frames.json', 'w'), separators=(',', ':'))
    print('atlas %d x %d, %d bytes' % (AW, atlas.shape[0], os.path.getsize(ROOT + '/art/fr_warden.webp')))
    if pv:
        # every frame on its anchor over a ground line, in the game's order
        pw, ph = 400, 330
        sh = np.full((ph * 3, pw * 4, 3), (58, 62, 72), np.uint8)
        for i, (fr, fx, fy, glow, core) in enumerate(frames):
            bx, by = (i % 4) * pw + 230, (i // 4) * ph + 300
            sh[by:by + 1, (i % 4) * pw + 10:(i % 4 + 1) * pw - 10] = (150, 150, 160)
            sh[by - 6:by + 6, bx:bx + 1] = (255, 80, 80)
            h, w = fr.shape[:2]
            X, Y = int(round(bx - fx)), int(round(by - fy))
            xs0, ys0, xs1, ys1 = max(0, X), max(0, Y), min(sh.shape[1], X + w), min(sh.shape[0], Y + h)
            sub = fr[ys0 - Y:ys1 - Y, xs0 - X:xs1 - X]
            al = sub[..., 3:4] / 255.0
            sh[ys0:ys1, xs0:xs1] = (sub[..., :3] * al + sh[ys0:ys1, xs0:xs1] * (1 - al)).astype(np.uint8)
            cv2.rectangle(sh, (int(bx + core[0]), int(by + core[1])), (int(bx + core[2]), int(by + core[3])), (90, 200, 255), 1)
            if glow[0] is not None:
                cv2.circle(sh, (int(bx + glow[0]), int(by + glow[1])), 5, (255, 255, 255), 1)
            cv2.circle(sh, (int(bx + shields[i][0]), int(by + shields[i][1])), 7, (255, 220, 60), 1)
        os.makedirs(pv, exist_ok=True)
        Image.fromarray(sh).save(pv + '/reg_warden.png')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
