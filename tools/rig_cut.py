# Cuts each painted enemy into jointed parts (polygons in source-image pixels) and packs them into one atlas per enemy.
# Out: art/rig_<name>.webp, art/rig.json, and a preview of the cuts.
#   python3 -I tools/rig_cut.py [preview.png]
import sys, os, json
import numpy as np, cv2
from PIL import Image, ImageDraw
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# parts in draw order, back to front. piv = joint in source pixels. par = parent part. sub = parts cut out of this one;
# the hole they leave is painted in (darkened) from this part's own pixels up to `band` px deep, so nothing shows through when they move.
DEF = {
 'tender': dict(ax=45, parts=[
   dict(n='branch', poly=[(6,0),(74,0),(80,20),(70,40),(62,57),(46,57),(40,45),(20,42),(6,32)], piv=(54,54), par='torso'),
   dict(n='legB', poly=[(44,300),(44,204),(68,204),(70,300)], piv=(54,206), par=None),
   dict(n='legF', poly=[(10,300),(10,240),(20,198),(45,198),(45,300)], piv=(34,202), par=None),
   dict(n='torso', poly=[(0,58),(40,44),(84,42),(102,62),(102,124),(88,130),(94,200),(96,240),(0,240)], piv=(50,170), par=None, sub=['branch','head','barm','farm'], band=8, bands=dict(head=5)),
   dict(n='head', poly=[(84,46),(86,14),(100,2),(126,4),(142,24),(142,54),(128,72),(108,70),(92,63)], piv=(95,58), par='torso'),
   dict(n='barm', poly=[(88,129),(98,123),(118,129),(149,158),(149,248),(122,248),(100,200),(88,160)], piv=(95,129), par='torso'),
   dict(n='farm', poly=[(77,127),(77,102),(98,90),(120,86),(126,64),(149,64),(149,108),(118,111),(104,119),(97,126)], piv=(80,117), par='torso'),
 ]),
 'courier': dict(ax=108, parts=[
   dict(n='scarf', poly=[(90,54),(60,54),(30,56),(4,64),(4,100),(30,94),(44,78),(70,72),(90,76)], piv=(90,66), par='torso'),
   dict(n='flags', poly=[(44,28),(76,0),(112,0),(112,34),(106,48),(94,63),(78,61),(60,55)], piv=(90,58), par='torso'),
   dict(n='cannon', poly=[(18,74),(46,76),(70,70),(88,60),(97,68),(97,92),(82,100),(78,116),(50,124),(18,120)], piv=(93,78), par='torso'),
   dict(n='legB', poly=[(0,250),(0,196),(26,158),(50,150),(74,156),(76,178),(60,200),(60,250)], piv=(70,158), par=None),
   dict(n='legF', poly=[(108,116),(152,114),(166,150),(164,178),(160,200),(184,210),(186,250),(106,250),(110,200),(124,170),(112,150)], piv=(128,126), par=None),
   dict(n='torso', poly=[(40,50),(118,40),(160,60),(160,96),(152,132),(120,140),(108,196),(70,196),(40,170)], piv=(112,138), par=None, sub=['scarf','flags','cannon','head','hand'], band=8, bands=dict(head=5)),
   dict(n='head', poly=[(114,40),(118,16),(138,6),(166,10),(176,30),(172,54),(167,68),(150,69),(138,63),(126,56)], piv=(142,60), par='torso'),
   dict(n='hand', poly=[(137,96),(150,97),(170,99),(186,92),(208,94),(208,126),(180,128),(160,132),(146,130),(138,114)], piv=(141,102), par='torso'),
 ]),
 'warden': dict(ax=167, parts=[
   dict(n='torso', poly=[(0,0),(334,0),(334,300),(0,300)], piv=(190,220), par=None, sub=['legL','legR','head','shield','cannon'], band=10, bands=dict(shield=44, head=5)),
   dict(n='legR', poly=[(200,300),(202,272),(224,262),(222,196),(264,188),(270,238),(300,260),(304,300)], piv=(240,200), par=None),
   dict(n='legL', poly=[(84,300),(88,236),(98,196),(126,158),(180,158),(182,205),(168,228),(166,256),(174,300)], piv=(150,170), par=None),
   dict(n='head', poly=[(196,42),(198,14),(214,2),(242,4),(256,22),(254,50),(242,67),(222,71),(206,61)], piv=(222,62), par='torso'),
   dict(n='cannon', poly=[(230,114),(262,106),(292,116),(320,138),(334,176),(334,224),(300,234),(268,214),(248,182),(230,152)], piv=(248,116), par='torso'),
   dict(n='shield', poly=[(0,300),(0,196),(18,120),(40,88),(72,74),(102,80),(114,100),(110,150),(98,182),(88,230),(86,300)], piv=(100,120), par='torso'),
 ]),
}

def polymask(W, H, poly, ss=4):
    m = Image.new('L', (W * ss, H * ss), 0)
    ImageDraw.Draw(m).polygon([(x * ss, y * ss) for x, y in poly], fill=255)
    return np.asarray(m.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255.0

out = {}
prev = []
for name, D in DEF.items():
    src = np.asarray(Image.open(root + '/art/' + name + '.webp').convert('RGBA')).astype(np.float32)
    H, W = src.shape[:2]
    A = src[..., 3] / 255.0
    masks = {p['n']: polymask(W, H, p['poly']) for p in D['parts']}
    un0 = ((A > 0.02) & (np.max([masks[q['n']] for q in D['parts']], axis=0) < 0.98)).astype(np.float32)
    masks['torso'] = np.maximum(masks['torso'], cv2.dilate(un0, np.ones((3, 3), np.uint8)) * (np.max([masks[q['n']] for q in D['parts'] if q['n'] != 'torso'], axis=0) < 0.5))
    layers = {}
    for p in D['parts']:
        m = masks[p['n']].copy()
        rgb = src[..., :3].copy()
        hole = np.zeros((H, W), np.float32)
        for s in p.get('sub', []):
            sm = masks[s] * (A > 0.03)
            m = m * (1 - np.clip(sm * 1.0, 0, 1))
        a = A * m
        if p.get('sub'):
            keep = (a > 0.6).astype(np.uint8)
            # paint the holes from this part's own pixels only
            inp = cv2.inpaint(src[..., :3].astype(np.uint8), (1 - keep).astype(np.uint8) * 255, 4, cv2.INPAINT_TELEA).astype(np.float32)
            names = [q['n'] for q in D['parts']]
            for s in p['sub']:
                if names.index(s) < names.index(p['n']): continue   # it lies behind this part: nothing to paint in
                band = p.get('bands', {}).get(s, p.get('band', 8))
                near = cv2.dilate(keep, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (band * 2 + 1, band * 2 + 1)))
                h = masks[p['n']] * masks[s] * A * near
                dk = inp * 0.62 if s != 'shield' else inp * 0.22 + np.array([14, 14, 26], np.float32) * 0.78
                rgb = rgb * (1 - h[..., None]) + dk * h[..., None]
                hole = np.maximum(hole, h)
            a = np.maximum(a, hole * (A > 0.5))
        else:
            # a part that lies on top overlaps its neighbours by a pixel, so no seam shows at rest
            a = A * np.clip(cv2.dilate(m, np.ones((3, 3), np.uint8)), 0, 1) if p['n'] not in ('legB', 'legF', 'legL', 'legR') else a
        layers[p['n']] = np.dstack([rgb, a * 255.0])
    # pack: one shelf, parts side by side
    rects = {}; x = 1; Hmax = 0; pad = 2
    for p in D['parts']:
        L = layers[p['n']]; ys, xs = np.where(L[..., 3] > 2)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        rects[p['n']] = [int(x), 1, int(x1 - x0), int(y1 - y0), int(x0), int(y0)]
        x += int(x1 - x0) + pad; Hmax = max(Hmax, int(y1 - y0))
    atlas = np.zeros((int(Hmax) + 2, int(x) + 1, 4), np.float32)
    for p in D['parts']:
        ax_, ay_, w, h, ox, oy = rects[p['n']]
        atlas[ay_:ay_ + h, ax_:ax_ + w] = layers[p['n']][oy:oy + h, ox:ox + w]
    Image.fromarray(np.clip(atlas, 0, 255).astype(np.uint8), 'RGBA').save(root + '/art/rig_' + name + '.webp', quality=92, method=6)
    out[name] = dict(W=W, H=H, ax=D['ax'], order=[p['n'] for p in D['parts']],
                     parts={p['n']: dict(r=rects[p['n']], p=list(p['piv']), par=p['par']) for p in D['parts']})
    # preview: the cuts over the painting, and the parts reassembled at rest next to it
    base = Image.new('RGBA', (W, H), (70, 70, 82, 255)); base.alpha_composite(Image.fromarray(src.astype(np.uint8), 'RGBA'))
    d = ImageDraw.Draw(base)
    cols = [(255, 80, 80), (80, 255, 120), (90, 160, 255), (255, 220, 60), (255, 120, 255), (80, 255, 255), (255, 160, 60), (200, 200, 255)]
    for i, p in enumerate(D['parts']):
        d.polygon(p['poly'], outline=cols[i % 8]); px, py = p['piv']; d.ellipse([px - 2, py - 2, px + 2, py + 2], fill=cols[i % 8], outline=(0, 0, 0))
    re = Image.new('RGBA', (W, H), (70, 70, 82, 255))
    for p in D['parts']: re.alpha_composite(Image.fromarray(np.clip(layers[p['n']], 0, 255).astype(np.uint8), 'RGBA'))
    # and exploded: the under-layers alone, to see what was painted in behind the moving parts
    ex = Image.new('RGBA', (W, H), (70, 70, 82, 255))
    for p in D['parts']:
        if p.get('sub') or p['n'].startswith('leg'): ex.alpha_composite(Image.fromarray(np.clip(layers[p['n']], 0, 255).astype(np.uint8), 'RGBA'))
    prev.append((base, re, ex))
    diff = np.abs(np.asarray(re).astype(int) - np.asarray(Image.alpha_composite(Image.new('RGBA', (W, H), (70, 70, 82, 255)), Image.fromarray(src.astype(np.uint8), 'RGBA'))).astype(int)).max(axis=2)
    un = (A > 0.5) & (np.max([masks[q['n']] for q in D['parts']], axis=0) < 0.5)
    print(name, 'atlas', atlas.shape[1], 'x', atlas.shape[0], 'rest diff px>40:', int((diff > 40).sum()), 'unassigned px:', int(un.sum()))
json.dump(out, open(root + '/art/rig.json', 'w'), separators=(',', ':'))
if len(sys.argv) > 1:
    z = 2; Wt = sum(b.width * 3 + 12 for b, _, _ in prev); Ht = max(b.height for b, _, _ in prev)
    sheet = Image.new('RGB', (Wt * z, Ht * z), (20, 20, 24)); x = 0
    for trio in prev:
        for im in trio:
            sheet.paste(im.convert('RGB').resize((im.width * z, im.height * z), Image.LANCZOS), (x, 0)); x += im.width * z + 4
        x += 12
    sheet.save(sys.argv[1]); print(sheet.size)
