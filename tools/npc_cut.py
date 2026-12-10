# Cuts the three wayfarers (Nell, Orren, Rue) out of the concept painting: python3 -I tools/npc_cut.py <painting> <outdir>
import sys, numpy as np, cv2
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src)                       # BGR
FIG = { 'nell': (95, 212, 668, 786), 'orren': (668, 6, 1078, 788), 'rue': (1085, 220, 1748, 788) }
# certainly not them (the ledge they stand on, flowers in front of it): polygons in painting coordinates
NOT = { 'nell': [], 'orren': [], 'rue': [] }
# certainly them: (cx, cy, rx, ry)
SURE = { 'nell': [], 'orren': [], 'rue': [] }
import json, os
extra = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'npc_seeds.json')
if os.path.exists(extra):
    j = json.load(open(extra)); NOT.update({k: [np.array(p) for p in v] for k, v in j.get('not', {}).items()}); SURE.update(j.get('sure', {}))
for name, (x0, y0, x1, y1) in FIG.items():
    sub = im[y0:y1, x0:x1].copy(); h, w = sub.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    m = 10; mask[m:h-m, m:w-m] = cv2.GC_PR_FGD; mask[:5, :] = cv2.GC_BGD; mask[-5:, :] = cv2.GC_BGD; mask[:, :5] = cv2.GC_BGD; mask[:, -5:] = cv2.GC_BGD
    for poly in NOT.get(name, []): cv2.fillPoly(mask, [poly - np.array([x0, y0])], cv2.GC_BGD)
    for (cx, cy, rx, ry) in SURE.get(name, []): cv2.ellipse(mask, (cx - x0, cy - y0), (rx, ry), 0, 0, 360, int(cv2.GC_FGD), -1)
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(sub, mask, None, bg, fg, 10, cv2.GC_INIT_WITH_MASK)
    a = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # keep the one big piece, close pinholes, and soften the edge by a pixel
    n, lab, st, _ = cv2.connectedComponentsWithStats(a, 8); big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); a = np.where(lab == big, 255, 0).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    a = cv2.erode(a, np.ones((3, 3), np.uint8)); a = cv2.GaussianBlur(a, (0, 0), 1.0)
    rgba = np.dstack([sub[:, :, ::-1], a]); ys, xs = np.where(a > 8); box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    Image.fromarray(rgba).crop(box).save('%s/%s.png' % (out, name)); print(name, 'at', (x0 + box[0], y0 + box[1]), 'size', (box[2] - box[0], box[3] - box[1]))
