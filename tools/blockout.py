# The hero as a flat-colour mannequin, posed by numbers. It is the motion plan for painted frames:
# the run cycle is worked out here (feet that hold the ground, arms that stay in sight), drawn as a pose
# guide, and a painter (a person or an image model) draws the finished character over each pose.
#   python3 tools/blockout.py run <outdir>     writes run_guide.png, run_guide.json, run_sheet.png, run_preview.gif
# Units are sprite-cell pixels (the game draws them at HERO_SC), y up, origin on the ground under the hips.
import json, math, sys
from PIL import Image, ImageDraw

TAU = 2 * math.pi
THIGH, SHIN, ANK = 44.0, 42.0, 11.0          # leg bones and the ankle's height over the sole
TORSO, UPPER, FORE = 50.0, 29.0, 26.0
SPEED = 4.6 / (96 / 260.0)                    # the run, in cell pixels a tick
RUN_TICKS = 24                                # one full cycle of the run, both steps
STRIDE = SPEED * RUN_TICKS                    # ground covered in one cycle
STANCE = 0.25                                 # the share of the cycle a foot is down
HS = 0.78                                     # the mask's size: about a quarter of his height, sitting on the collar

COL = dict(hair=(210, 31, 38), hair2=(168, 20, 30), mask=(244, 244, 240), eye=(255, 176, 32),
           suit=(52, 56, 72), suit_far=(34, 37, 50), mantle=(96, 62, 176), mantle2=(72, 44, 140), clasp=(200, 140, 60), gem=(90, 220, 240),
           ivory=(230, 218, 190), ivory_far=(190, 178, 152), joint=(70, 64, 72), bracer=(86, 76, 86), gold=(226, 170, 60),
           fist=(204, 34, 44), fist_far=(160, 24, 34), boot=(122, 104, 96), boot_far=(84, 70, 66), line=(20, 16, 24))

def rot(v, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return (v[0] * c - v[1] * s, v[0] * s + v[1] * c)
def add(a, b): return (a[0] + b[0], a[1] + b[1])
def sub(a, b): return (a[0] - b[0], a[1] - b[1])
def mul(a, k): return (a[0] * k, a[1] * k)
def down(deg, L):                              # a bone of length L hanging at deg from straight down, forward positive
    a = math.radians(deg); return (math.sin(a) * L, -math.cos(a) * L)
def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def lerp(a, b, t): return a + (b - a) * t

def spline(keys, p):                           # Catmull-Rom through (p, value...) keys, not wrapped
    n = len(keys)
    for i in range(n - 1):
        if keys[i][0] <= p <= keys[i + 1][0]: break
    k0, k1, k2, k3 = keys[max(0, i - 1)], keys[i], keys[i + 1], keys[min(n - 1, i + 2)]
    t = (p - k1[0]) / (k2[0] - k1[0]); out = []
    for j in range(1, len(k1)):
        m1 = (k2[j] - k0[j]) / (k2[0] - k0[0]) * (k2[0] - k1[0]); m2 = (k3[j] - k1[j]) / (k3[0] - k1[0]) * (k2[0] - k1[0])
        out.append((2 * t ** 3 - 3 * t * t + 1) * k1[j] + (t ** 3 - 2 * t * t + t) * m1 + (-2 * t ** 3 + 3 * t * t) * k2[j] + (t ** 3 - t * t) * m2)
    return out

def leg_ik(hip, ank):                          # thigh angle and knee flex that put the ankle there, knee forward
    dx, dy = ank[0] - hip[0], ank[1] - hip[1]; d = min(math.hypot(dx, dy), THIGH + SHIN - 0.3)
    base = math.degrees(math.atan2(dx, -dy))
    ca = (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d); a = math.degrees(math.acos(max(-1, min(1, ca))))
    ck = (THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN); flex = 180 - math.degrees(math.acos(max(-1, min(1, ck))))
    return base + a, flex

HEEL, TOE, BALL = (-11.0, -ANK), (27.0, -ANK), (17.0, -ANK)

def hip_y(phi): return 92.0 - 3.0 * math.cos(2 * TAU * (phi - 0.07))

def stance_ankle(p):                           # the planted foot: its ball rides back at ground speed, the heel strikes and later lifts
    pitch = 12.0 * (1 - smooth(0.0, 0.045, p)) - 42.0 * smooth(0.12, STANCE, p)
    ball_x = 26.0 + BALL[0] - STRIDE * p
    h, t, b = rot(HEEL, pitch), rot(TOE, pitch), rot(BALL, pitch)
    return (ball_x - b[0], -min(h[1], t[1])), pitch

# the swinging leg, as thigh angle, knee flex and ankle extension; the ends are filled in from the planted foot so the two join
SWING = [(0.36, -26.0, 78.0, -22.0), (0.47, 2.0, 116.0, -26.0), (0.58, 34.0, 112.0, -18.0), (0.70, 60.0, 92.0, -6.0),
         (0.82, 57.0, 52.0, 6.0), (0.92, 40.0, 24.0, 12.0)]

def leg(phi_leg, hipx):
    p = phi_leg % 1.0; phi = phi_leg
    def planted(pp, ph):
        hip = (hipx(ph), hip_y(ph)); ank, pitch = stance_ankle(pp); th, fl = leg_ik(hip, ank); return th, fl, pitch - (th - fl)
    if p <= STANCE:
        hip = (hipx(phi), hip_y(phi)); ank, pitch = stance_ankle(p); th, fl = leg_ik(hip, ank)
    else:
        e = 0.004
        a0 = planted(STANCE, phi - (p - STANCE)); a0b = planted(STANCE - e, phi - (p - STANCE) - e)
        a1 = planted(0.0, phi + (1 - p)); a1b = planted(e, phi + (1 - p) + e)
        keys = [(STANCE - 0.11,) + tuple(a0[j] - (a0[j] - a0b[j]) / e * 0.11 for j in range(3)), (STANCE,) + a0] + SWING + \
               [(1.0,) + a1, (1.11,) + tuple(a1[j] + (a1b[j] - a1[j]) / e * 0.11 for j in range(3))]
        th, fl, ext = spline(keys, p); hip = (hipx(phi), hip_y(phi)); pitch = th - fl + ext
    knee = add(hip, down(th, THIGH)); ank = add(knee, down(th - fl, SHIN))
    return dict(hip=hip, knee=knee, ank=ank, pitch=pitch, down=p <= STANCE)

def arm(sh, a, flex, up=UPPER, fore=FORE):
    el = add(sh, down(a, up)); return dict(sh=sh, el=el, fist=add(el, down(a + flex, fore)))

def run_pose(phi):
    c = math.cos(TAU * phi)                    # +1 as the near foot lands, -1 as the far foot lands
    hy = hip_y(phi); lean = 18.0 + 1.5 * math.sin(2 * TAU * (phi - 0.1))
    near = leg(phi, lambda ph: 3.5 * math.cos(TAU * ph)); far = leg(phi + 0.5, lambda ph: -3.5 * math.cos(TAU * ph))
    hipc = (0.0, hy); chest = add(hipc, rot((0, TORSO), -lean))
    shN = add(chest, rot((-10.0 - 5.0 * c, -2.0), -lean)); shF = add(chest, rot((1.0 + 5.0 * c, -4.0), -lean))
    # the free arm streams back behind him, in sight the whole way round, and gives a little with each step
    farA = arm(shF, -63.0 + 11.0 * math.cos(TAU * (phi - 0.05)) + 3.0 * math.cos(2 * TAU * (phi - 0.2)), 15.0 + 9.0 * math.cos(TAU * (phi - 0.16)), UPPER + 2, FORE + 3)
    grip = add(chest, rot((31.0 + 2.0 * c, -19.0 + 1.5 * math.sin(2 * TAU * (phi - 0.16))), -lean))   # the fist on the shaft, steady in front of the chest
    dx, dy = grip[0] - shN[0], grip[1] - shN[1]; d = min(math.hypot(dx, dy), UPPER + FORE - 0.5)
    ca = (UPPER ** 2 + d * d - FORE ** 2) / (2 * UPPER * d); a = math.degrees(math.atan2(dx, -dy)) - math.degrees(math.acos(max(-1, min(1, ca))))
    el = add(shN, down(a, UPPER)); nearA = dict(sh=shN, el=el, fist=grip)
    head = add(chest, rot((9.0, 31.0 + 0.8 * math.cos(2 * TAU * (phi - 0.2))), -lean * 0.45)); tilt = -6.0 - 1.5 * math.sin(2 * TAU * (phi - 0.15))
    return dict(phi=phi, hip=hipc, chest=chest, lean=lean, near=near, far=far, nearA=nearA, farA=farA, head=head, tilt=tilt,
                rest=add(shN, rot((-1.0, 7.0), -lean)))

# ---- drawing ----
from PIL import ImageFilter, ImageChops
class Pen:
    def __init__(self, w, h, ox, oy, k, ss=3):
        self.k = k * ss; self.ss = ss; self.w, self.h = w, h; self.ox, self.oy = ox * k * ss, oy * k * ss
        self.im = Image.new('RGBA', (w * ss, h * ss), (0, 0, 0, 0)); self.layers = []; self.layer(None)
    def layer(self, name):                     # parts are drawn on their own layers so each keeps a dark edge where it crosses another
        self.cur = Image.new('RGBA', self.im.size, (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.cur); self.layers.append((name, self.cur))
    def P(self, p): return (self.ox + p[0] * self.k, self.oy - p[1] * self.k)
    def disc(self, p, r, col):
        x, y = self.P(p); r *= self.k; self.d.ellipse([x - r, y - r, x + r, y + r], fill=col + (255,))
    def poly(self, pts, col): self.d.polygon([self.P(p) for p in pts], fill=col + (255,))
    def cap(self, a, b, ra, rb, col):          # a tapered limb
        self.disc(a, ra, col); self.disc(b, rb, col)
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
        self.poly([(a[0] + nx * ra, a[1] + ny * ra), (b[0] + nx * rb, b[1] + ny * rb), (b[0] - nx * rb, b[1] - ny * rb), (a[0] - nx * ra, a[1] - ny * ra)], col)
    def oval(self, c, rx, ry, deg, col, n=40):
        self.poly([add(c, rot((rx * math.cos(TAU * i / n), ry * math.sin(TAU * i / n)), deg)) for i in range(n)], col)
    def paste(self, img, at):                  # a ready-made picture (the hammer), given at this pen's supersampled size
        self.cur.alpha_composite(img, (int(at[0]), int(at[1])))
    def out(self, only=None):
        im = Image.new('RGBA', self.im.size, (0, 0, 0, 0)); e = max(3, int(round(1.5 * self.k)) | 1)
        for name, L in self.layers:
            if only and name not in only: continue
            a = L.getchannel('A')
            if name != 'hammer':
                edge = Image.new('RGBA', L.size, COL['line'] + (255,)); edge.putalpha(a.filter(ImageFilter.MaxFilter(e))); im.alpha_composite(edge)
            im.alpha_composite(L)
        return im.resize((self.w, self.h), Image.LANCZOS)
    def seen(self, name):                      # how much of a layer is left in sight once everything over it is drawn
        idx = [i for i, (n, _) in enumerate(self.layers) if n == name][0]; a = self.layers[idx][1].getchannel('A'); tot = sum(a.resize((a.width // 6, a.height // 6)).getdata()) or 1
        for n, L in self.layers[idx + 1:]: a = ImageChops.subtract(a, L.getchannel('A'))
        return sum(a.resize((a.width // 6, a.height // 6)).getdata()) / tot

def strand(pen, root, ang, L, w, phi, off, col, amp=1.0):
    p = root; n = 14; left = []; right = []
    for i in range(n + 1):
        s = i / n; a2 = ang + amp * (7 + 20 * s) * math.sin(TAU * (phi - 0.55 * s) + off) + amp * 5 * s * math.sin(2 * TAU * (phi - 0.4 * s) + off * 1.7)
        d = (math.cos(math.radians(a2)), math.sin(math.radians(a2))); ww = w * (1 - s * s) ** 0.8 + 0.6
        left.append((p[0] - d[1] * ww, p[1] + d[0] * ww)); right.append((p[0] + d[1] * ww, p[1] - d[0] * ww)); p = (p[0] + d[0] * L / n, p[1] + d[1] * L / n)
    pen.poly(left + right[::-1], col)

def boot(pen, L, shade):
    ank, pitch, k = L['ank'], L['pitch'], L['knee']; col = COL['boot'] if not shade else COL['boot_far']
    pen.poly([add(ank, rot(v, pitch)) for v in [(-12, -ANK), (-13, -2), (-9, 8), (7, 8), (13, 0), (23, -2), (28, -6), (27, -ANK)]], col)
    dx, dy = k[0] - ank[0], k[1] - ank[1]; n = math.hypot(dx, dy) or 1; u = (dx / n, dy / n)
    top = add(ank, mul(u, 21.0)); pen.cap(ank, top, 10.5, 12.0, col)
    pen.cap(add(ank, mul(u, 17.0)), add(ank, mul(u, 24.0)), 13.5, 14.0, tuple(int(v * 0.84) for v in col))      # the turned-down cuff

def draw(pen, q, hammer=None):
    phi = q['phi']; lean = q['lean']; head = q['head']; tilt = q['tilt']
    F, N = q['far'], q['near']; fa, na = q['farA'], q['nearA']; hipc, chest = q['hip'], q['chest']
    pen.layer('far_arm')
    pen.cap(fa['sh'], fa['el'], 8.5, 7.5, COL['ivory_far']); pen.cap(fa['el'], fa['fist'], 8.0, 8.5, COL['ivory_far']); pen.disc(fa['el'], 5.5, COL['joint'])
    pen.cap(add(fa['el'], mul(sub(fa['fist'], fa['el']), 0.56)), add(fa['el'], mul(sub(fa['fist'], fa['el']), 0.70)), 9.5, 9.5, COL['gold'])
    pen.layer('far_fist')
    pen.oval(add(fa['fist'], mul(sub(fa['fist'], fa['el']), 0.34)), 17, 15.5, math.degrees(math.atan2(fa['fist'][1] - fa['el'][1], fa['fist'][0] - fa['el'][0])), COL['fist_far'])
    pen.layer('far_leg')
    pen.cap(F['hip'], F['knee'], 13.5, 10.5, COL['suit_far']); pen.cap(F['knee'], F['ank'], 10.5, 9.0, COL['suit_far']); boot(pen, F, True)
    pen.layer('torso')
    pen.cap(add(hipc, (0, -3)), add(chest, rot((0, -8), -lean)), 16.5, 19.0, COL['suit'])
    pen.layer('near_leg')
    pen.cap(N['hip'], N['knee'], 14.5, 11.0, COL['suit']); pen.cap(N['knee'], N['ank'], 11.0, 9.5, COL['suit']); boot(pen, N, False)
    pen.layer('near_upper')
    pen.cap(na['sh'], na['el'], 10.0, 8.5, COL['ivory'])
    pen.layer('mantle')
    flap = add(chest, rot((-21, 3), -lean))
    for i, (dy, ang, L, w, off) in enumerate([(-9, 208, 40, 12, 0.9), (1, 198, 48, 13, 1.9)]):
        strand(pen, add(flap, (0, dy)), ang, L, w, phi, off + 1.0, COL['mantle2'], 0.8)
    pen.poly([add(chest, rot(v, -lean)) for v in [(-27, 10), (-30, -6), (-22, -17), (-6, -15), (8, -17), (22, -9), (27, 4), (18, 13), (-10, 15)]], COL['mantle'])
    pen.layer('clasp')
    cl = add(chest, rot((21, 1), -lean)); pen.disc(cl, 7.0, COL['clasp']); pen.disc(cl, 3.6, COL['gem'])
    if hammer: pen.layer('hammer'); hammer(pen, q)
    pen.layer('mane')                          # the mane streams back over his shoulders (and over the hammer's head, as it does in the game)
    def H(v): return add(head, rot((v[0] * HS, v[1] * HS), tilt))
    for i, (dy, ang, L, w, off) in enumerate([(-24, 197, 80, 14, 0.3), (-11, 189, 98, 17, 1.1), (4, 181, 110, 19, 2.0), (18, 173, 100, 16, 2.9), (29, 162, 80, 13, 3.8)]):
        strand(pen, H((-20, 6 + dy)), ang, L, w, phi, off, COL['hair2'] if i % 2 else COL['hair'])
    pen.oval(H((-13, 8)), 35 * HS, 36 * HS, tilt, COL['hair'])
    for i, (ang, L, w, off) in enumerate([(132, 38, 11, 0.2), (152, 48, 12, 1.4)]):
        strand(pen, H((-12, 26)), ang + tilt, L, w, phi, off, COL['hair'], 0.6)
    pen.layer('mask')
    pen.poly([H(v) for v in [(-8, 32), (12, 33), (27, 20), (31, 0), (26, -20), (12, -37), (0, -33), (-18, -22), (-24, 0), (-20, 20)]], COL['mask'])   # cut in planes, a pointed chin
    pen.poly([H(v) for v in [(12, 33), (27, 20), (31, 0), (17, 6)]], (226, 228, 232)); pen.poly([H(v) for v in [(26, -20), (12, -37), (0, -33), (10, -16)]], (214, 216, 224))
    pen.layer('eyes')
    for ex, sc in ((8.0, 1.0), (23.0, 0.55)):
        pen.poly([H((ex + v[0] * sc, v[1] - 3)) for v in [(-9, 4), (0, 7), (9, 1.5), (0, -3.5)]], COL['eye'])
    pen.layer('near_fore')                     # the heavy bracer, its gold band, the fist closed on the shaft
    pen.cap(na['el'], na['fist'], 11.0, 12.5, COL['bracer']); pen.disc(na['el'], 6.0, COL['joint'])
    pen.cap(add(na['el'], mul(sub(na['fist'], na['el']), 0.56)), add(na['el'], mul(sub(na['fist'], na['el']), 0.70)), 13.5, 13.5, COL['gold'])
    pen.layer('near_fist')
    pen.oval(add(na['fist'], mul(sub(na['fist'], na['el']), 0.30)), 18.5, 17, math.degrees(math.atan2(na['fist'][1] - na['el'][1], na['fist'][0] - na['el'][0])), COL['fist'])

HAM = None
def hammer(pen, q, art='art/hammer.webp'):
    global HAM
    if HAM is None: HAM = Image.open(art).convert('RGBA')
    g, r = q['nearA']['fist'], q['rest']; d = sub(r, g); L = math.hypot(*d); u = (d[0] / L, d[1] / L)
    bob = 2.5 * math.sin(2 * TAU * (q['phi'] - 0.22)); n = (-u[1], u[0])
    headc = add(add(r, mul(u, 122.0)), mul(n, -bob)); tail = sub(g, mul(u, 24.0))
    pen.cap(tail, headc, 3.4, 3.4, (58, 50, 70)); pen.disc(tail, 5.5, (200, 40, 50)); pen.cap(add(tail, mul(u, 5)), add(tail, mul(u, 9)), 4.6, 4.6, COL['gold'])
    sc = (130 / (96 / 260.0)) / HAM.height * pen.k            # the sprite's full length is BIGHAM game pixels
    piece = HAM.crop((0, int(HAM.height * 0.60), HAM.width, HAM.height)); piece = piece.resize((max(1, round(piece.width * sc)), max(1, round(piece.height * sc))), Image.LANCZOS)
    cx, cy = 0.52 * HAM.width * sc, 0.20 * HAM.height * sc; S = int(max(piece.size) * 2.4) | 1; can = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    can.alpha_composite(piece, (int(S / 2 - cx), int(S / 2 - cy))); can = can.rotate(math.degrees(math.atan2(u[0], -u[1])), resample=Image.BICUBIC)
    X, Y = pen.P(headc); pen.paste(can, (X - S / 2, Y - S / 2))

CELL = dict(w=250, h=252, ax=128, ay=238)

def frame(q, k, hammer=None, cell=CELL, report=None):
    pen = Pen(round(cell['w'] * k), round(cell['h'] * k), cell['ax'], cell['ay'], k); draw(pen, q, hammer)
    if report is not None: report.append((pen.seen('far_fist'), pen.seen('near_fist')))
    return pen.out()

def sockets(q, cell=CELL):
    def C(p): return [round(cell['ax'] + p[0], 1), round(cell['ay'] - p[1], 1)]
    head, tilt = q['head'], q['tilt']; g = q['nearA']['fist']; r = q['rest']
    ang = math.atan2(r[1] - g[1], g[0] - r[0])
    return dict(grip=C(g), rest=C(r), ham=[C(r)[0], C(r)[1], round(ang, 3), 0], eyes=C(add(head, rot((14 * HS, -3 * HS), tilt))), clasp=C(add(q['chest'], rot((21, 1), -q['lean']))),
                cape=C(add(q['chest'], rot((-16, -2), -q['lean']))), fist_l=C(q['farA']['fist']), mask=C(add(head, rot((3 * HS, -1 * HS), tilt))),
                feet=[C(q['near']['ank']), C(q['far']['ank'])], down=[q['near']['down'], q['far']['down']])

def main():
    what, out = sys.argv[1], sys.argv[2]
    if what != 'run': raise SystemExit('only "run" so far')
    N = 12; poses = [run_pose(i / N) for i in range(N)]
    # the guide: 4x3 on flat grey, 3:2
    W, H, cols, rows = 2304, 1536, 4, 3; cw, ch = W // cols, H // rows; k = 1.9
    G = Image.new('RGBA', (W, H), (128, 128, 128, 255)); table = []
    for i, q in enumerate(poses):
        f = frame(q, k); x = (i % cols) * cw + cw // 2 - round(CELL['ax'] * k) + 10; y = (i // cols) * ch + ch - 28 - round(CELL['ay'] * k)
        G.alpha_composite(f, (x, y)); table.append(dict(i=i, x=x, y=y, k=k, sock=sockets(q)))
    G.convert('RGB').save(out + '/run_guide.png')
    json.dump(dict(W=W, H=H, cols=cols, rows=rows, cell=CELL, ticks=RUN_TICKS, frames=table), open(out + '/run_guide.json', 'w'))
    # a review sheet with the ground drawn, and the two checks that matter: no foot slides, no hand goes out of sight
    S = Image.new('RGBA', (CELL['w'] * 6, CELL['h'] * 2), (70, 74, 84, 255)); d = ImageDraw.Draw(S); rep = []
    for i, q in enumerate(poses):
        x, y = (i % 6) * CELL['w'], (i // 6) * CELL['h']; S.alpha_composite(frame(q, 1.0, report=rep), (x, y))
        d.line([(x, y + CELL['ay']), (x + CELL['w'], y + CELL['ay'])], fill=(0, 255, 160, 255)); d.text((x + 6, y + 6), str(i), fill=(255, 255, 255, 255))
    S = S.resize((S.width * 2, S.height * 2), Image.LANCZOS); S.convert('RGB').save(out + '/run_sheet.png')
    print('far fist in sight  ', ' '.join('%3d%%' % round(r[0] * 100) for r in rep)); print('near fist in sight ', ' '.join('%3d%%' % round(r[1] * 100) for r in rep))
    step = STRIDE / N
    for nm, off in (('near', 0.0), ('far', 0.5)):
        xs = []
        for i, q in enumerate(poses):
            L = q[nm]
            if L['down']: b = add(L['ank'], rot(BALL, L['pitch'])); xs.append((i, round(b[0] + i * step - (0 if nm == 'near' or i >= 6 else -STRIDE) , 2), round(min(add(L['ank'], rot(HEEL, L['pitch']))[1], add(L['ank'], rot(TOE, L['pitch']))[1]), 2)))
        print(nm, 'foot on the ground in frames', [v[0] for v in xs], 'ball of the foot in world x', [v[1] for v in xs], 'sole height', [v[2] for v in xs])
    print('hip height', [round(q['hip'][1], 1) for q in poses])
    # the run as it will play: 2 ticks a frame over ground that moves at his speed, so a planted foot can be seen to hold its mark
    PV = dict(w=440, h=360, ax=280, ay=340)
    k = 1.25; fr = []; W2, H2 = 560, 470; gy = 430; step = STRIDE / N * k; per = STRIDE * k / 4
    for i, q in enumerate(poses):
        im = Image.new('RGBA', (W2, H2), (10, 15, 26, 255)); d = ImageDraw.Draw(im); d.rectangle([0, gy, W2, H2], fill=(28, 40, 52, 255)); d.line([(0, gy), (W2, gy)], fill=(70, 150, 110, 255), width=2)
        for m in range(-2, 9):
            x = m * per - (i * step) % per; d.line([(x, gy), (x, gy + 12)], fill=(120, 200, 160, 255), width=2); d.ellipse([x + per * 0.45 - 3, gy + 16, x + per * 0.45 + 3, gy + 22], fill=(60, 84, 100, 255))
        f = frame(q, k, hammer=hammer, cell=PV); im.alpha_composite(f, (round(350 - PV['ax'] * k), round(gy - PV['ay'] * k))); fr.append(im.convert('RGB'))
    fr[0].save(out + '/run_preview.gif', save_all=True, append_images=fr[1:], duration=33, loop=0, disposal=1)
    T = Image.new('RGB', (W2 * 4, H2 * 3));
    for i, f in enumerate(fr): T.paste(f, ((i % 4) * W2, (i // 4) * H2))
    T.save(out + '/run_preview_frames.png')
    print('guide', G.size, 'stride', round(STRIDE, 1), 'cell px a cycle')

if __name__ == '__main__': main()
