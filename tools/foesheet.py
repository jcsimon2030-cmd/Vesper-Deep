# python3 -I tools/foesheet.py <out.png> <cols> [title]  — one row per enemy, the middle frame of each filmed state (plus extra frames of the longest states)
import sys, os
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]; cols = int(sys.argv[2])
rows = []
for who in ['tender', 'courier', 'warden']:
    idx = [l.split() for l in open(here + '/e_' + who + '_index.txt').read().strip().split('\n')]
    groups = []
    for row in idx:
        i, lab = row[0], row[1]
        if groups and groups[-1][0] == lab: groups[-1][1].append(int(i))
        else: groups.append([lab, [int(i)]])
    picks = [(g[1][len(g[1]) // 2], g[0]) for g in groups]
    extra = sorted(groups, key=lambda g: -len(g[1]))
    k = 0
    while len(picks) < cols and k < 40:
        g = extra[k % len(extra)]; n = len(g[1]); cand = g[1][(n * (1 + 2 * (k // len(extra)))) // 4 % n]
        if all(cand != p[0] for p in picks): picks.append((cand, g[0]))
        k += 1
    picks = sorted(picks)[:cols]; rows.append((who, picks))
im0 = Image.open(here + '/e_tender_000.png'); w, h = im0.size
sheet = Image.new('RGB', (w * cols, h * len(rows)), (8, 12, 20)); d = ImageDraw.Draw(sheet)
for r, (who, picks) in enumerate(rows):
    for c, (i, lab) in enumerate(picks):
        sheet.paste(Image.open(here + '/e_%s_%03d.png' % (who, i)).convert('RGB'), (c * w, r * h))
        d.text((c * w + 8, r * h + 6), lab, fill=(210, 225, 240))
sheet.save(out); print(out, sheet.size, [[p[1] for p in pk] for _, pk in rows])
