# Cuts Morrow's three poses out of the concept painting: python3 -I cut.py <painting> <outdir>
import sys, numpy as np, cv2
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src)                       # BGR
POSES = { 'perch': (10, 150, 920, 800), 'fly': (850, 40, 1350, 395), 'beam': (945, 415, 1345, 850) }
# things inside a pose's box that are not her: the branch under her feet, the light she throws
NOT = { 'perch': [np.array([[300,800],[400,740],[470,748],[560,740],[660,748],[720,720],[920,770],[920,800]])],
        'beam': [np.array([[1232,668],[1345,625],[1345,850],[1280,850],[1238,720]])] }
# and things that certainly are: (cx, cy, rx, ry)
SURE = { 'perch': [(525, 325, 105, 90), (545, 560, 95, 95), (470, 235, 45, 25), (590, 470, 40, 30)], 'beam': [(1150, 690, 45, 50), (1196, 672, 14, 18), (1190, 590, 60, 50)], 'fly': [] }
for name, (x0, y0, x1, y1) in POSES.items():
    sub = im[y0:y1, x0:x1].copy(); h, w = sub.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    m = 14; mask[m:h-m, m:w-m] = cv2.GC_PR_FGD; mask[:6, :] = cv2.GC_BGD; mask[-6:, :] = cv2.GC_BGD; mask[:, :6] = cv2.GC_BGD; mask[:, -6:] = cv2.GC_BGD
    for poly in NOT.get(name, []): cv2.fillPoly(mask, [poly - np.array([x0, y0])], cv2.GC_BGD)
    for (cx, cy, rx, ry) in SURE.get(name, []): cv2.ellipse(mask, (cx - x0, cy - y0), (rx, ry), 0, 0, 360, int(cv2.GC_FGD), -1)
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(sub, mask, None, bg, fg, 8, cv2.GC_INIT_WITH_MASK)
    a = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    # keep the one big piece, close pinholes, and soften the edge by a pixel
    n, lab, st, _ = cv2.connectedComponentsWithStats(a, 8); big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); a = np.where(lab == big, 255, 0).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); inv = cv2.bitwise_not(a); n, lab, st, _ = cv2.connectedComponentsWithStats(inv, 4)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] < 400 and st[i, 0] > 0 and st[i, 1] > 0 and st[i, 0] + st[i, 2] < w and st[i, 1] + st[i, 3] < h: a[lab == i] = 255
    a = cv2.erode(a, np.ones((3, 3), np.uint8)); a = cv2.GaussianBlur(a, (0, 0), 1.1)
    rgba = np.dstack([sub[:, :, ::-1], a]); ys, xs = np.where(a > 8); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    Image.fromarray(rgba).crop(box).save('%s/%s.png' % (out, name)); print(name, box, (box[2] - box[0], box[3] - box[1]))
