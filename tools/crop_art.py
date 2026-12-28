"""Four new Cryvora crops, in the style of the Frostberry art (soft pixel shading, frosted leaves, a dirt mound).
Output:
  assets/cropstages.png - 4 rows (glowcap, snowroot, emberpod, starmelon) x 4 growth stages, 48x42 cells
  assets/cropicons.png  - 8 cells of 40px: the 4 harvests, then the 4 seed pouches (drawn at 20px, doubled)
Run: python3 tools/crop_art.py"""
import math
import numpy as np
from PIL import Image

W, H = 48, 42
INK = (30, 18, 30)
SOIL = [(58, 32, 20), (96, 56, 32), (134, 82, 46), (170, 112, 66)]
LEAF = [(22, 80, 70), (38, 128, 104), (70, 176, 140), (170, 232, 214)]
FROST = (236, 248, 255)
CROPS = {
    'glowcap': dict(seed=[(30, 110, 130), (60, 190, 210), (150, 250, 255)]),
    'snowroot': dict(seed=[(90, 60, 130), (150, 110, 190), (214, 186, 240)]),
    'emberpod': dict(seed=[(150, 50, 24), (226, 104, 40), (255, 184, 96)]),
    'starmelon': dict(seed=[(24, 30, 80), (50, 70, 150), (120, 150, 230)]),
}


def blank(w=W, h=H): return np.zeros((h, w, 4), np.uint8)


def put(a, x, y, c, al=255):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < a.shape[1] and 0 <= y < a.shape[0]:
        a[y, x, :3] = c; a[y, x, 3] = al


def blob(a, cx, cy, rx, ry, ramp, light=(-.5, -.6)):
    """filled ellipse, shaded dark at the far edge and light toward the top-left"""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            dx, dy = (x - cx) / max(rx, .5), (y - cy) / max(ry, .5)
            d = dx * dx + dy * dy
            if d > 1: continue
            t = dx * light[0] + dy * light[1]
            k = 0 if d > .78 and t < .1 else 3 if t > .55 and d < .5 else 2 if t > .05 else 1
            put(a, x, y, ramp[min(k, len(ramp) - 1)])


def line(a, x0, y0, x1, y1, c, w=1):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for i in range(n + 1):
        t = i / max(n, 1)
        for o in range(w): put(a, x0 + (x1 - x0) * t + o, y0 + (y1 - y0) * t, c)


def leaf(a, x, y, ang, ln, wd, ramp=LEAF, frost=True):
    """a pointed leaf from (x,y) at angle ang (radians, 0 = right, -pi/2 = up)"""
    ca, sa = math.cos(ang), math.sin(ang)
    for i in range(int(ln * 3)):
        t = i / (ln * 3)
        half = wd * math.sin(math.pi * min(1, t * 1.15)) * .5
        for j in np.linspace(-half, half, max(2, int(half * 4) + 1)):
            px, py = x + ca * t * ln - sa * j, y + sa * t * ln + ca * j
            k = 0 if abs(j) > half - .7 and j > 0 else 3 if j < -half * .3 and t < .7 else 2 if j < 0 else 1
            put(a, px, py, ramp[k])
    if frost:
        for i in range(int(ln * .55), int(ln) + 1):
            put(a, x + ca * i - sa * (-wd * .2), y + sa * i + ca * (-wd * .2), FROST)


def mound(a, w=30, cy=36):
    cx = W / 2
    blob(a, cx, cy, w / 2, 4, SOIL)
    rng = np.random.default_rng(int(w))
    for _ in range(10):
        put(a, cx + rng.uniform(-w / 2.4, w / 2.4), cy + rng.uniform(-2.5, 2.5), SOIL[3] if rng.random() < .5 else SOIL[0])


def seed_on(a, ramp):
    mound(a, 22); blob(a, W / 2, 31.5, 3.2, 2.6, [ramp[0], ramp[1], ramp[1], ramp[2]]); put(a, W / 2 - 1, 30.5, FROST)


def sprout(a, stem, lr=(5, 5), ramp=LEAF):
    mound(a, 24)
    line(a, W / 2, 34, W / 2, 26, stem)
    leaf(a, W / 2, 27, -2.5, lr[0], 3.6, ramp); leaf(a, W / 2, 27, -.64, lr[1], 3.6, ramp)


# ---- glowcap: luminous cyan mushrooms
def cap(a, x, y, r, glow=True):
    ramp = [(20, 96, 120), (40, 170, 196), (110, 236, 250), (220, 255, 255)]
    line(a, x, y, x, y + r * 1.3 + 2, (212, 224, 236), 2 if r > 3 else 1)
    blob(a, x, y, r, r * .62, ramp)
    for i in range(int(r)):
        put(a, x - r * .5 + i * 1.3, y - r * .2 + (i % 2), (240, 255, 255))
    if glow:
        for k in range(6):
            put(a, x + math.cos(k * 1.1) * (r + 2.5), y - 2 + math.sin(k * 1.7) * (r * .6 + 2), (150, 250, 255), 140)


def glowcap(st):
    a = blank()
    if st == 0: seed_on(a, CROPS['glowcap']['seed']); return a
    mound(a, 26)
    if st == 1:
        cap(a, 22, 29, 2, False); cap(a, 27, 30, 1.6, False)
    elif st == 2:
        cap(a, 20, 25, 4, False); cap(a, 28, 27, 3); leaf(a, 15, 34, -2.8, 6, 3); leaf(a, 32, 34, -.3, 6, 3)
    else:
        leaf(a, 12, 35, -2.9, 8, 4); leaf(a, 36, 35, -.25, 8, 4)
        cap(a, 17, 23, 5); cap(a, 31, 22, 6); cap(a, 24, 17, 7.5)
    return a


# ---- snowroot: frosted lavender leaves over a fat purple root
def snowroot(st):
    a = blank()
    ramp = [(70, 46, 110), (120, 88, 170), (176, 146, 218), (230, 214, 250)]
    if st == 0: seed_on(a, CROPS['snowroot']['seed']); return a
    if st == 1: sprout(a, (110, 150, 120)); return a
    mound(a, 30)
    if st == 3: blob(a, W / 2, 31, 8, 5.5, ramp); put(a, 21, 28, FROST); put(a, 22, 28, FROST)
    n = 5 if st == 2 else 7
    for i in range(n):
        ang = -math.pi / 2 + (i - (n - 1) / 2) * .42
        leaf(a, W / 2, 30 if st == 3 else 33, ang, 9 if st == 2 else 13, 4.5)
    return a


# ---- emberpod: red-stemmed plant hung with glowing orange pods
def pod(a, x, y, s=1):
    ramp = [(140, 36, 20), (214, 80, 32), (255, 150, 60), (255, 226, 160)]
    line(a, x, y - 3 * s, x, y - 1, (90, 120, 60))
    blob(a, x, y + 2.5 * s, 2.4 * s, 4 * s, ramp)
    put(a, x - 1, y + 1, (255, 240, 200))


def emberpod(st):
    a = blank()
    stem = (150, 60, 50)
    if st == 0: seed_on(a, CROPS['emberpod']['seed']); return a
    if st == 1: sprout(a, stem); return a
    mound(a, 28)
    line(a, 24, 34, 24, 14 if st == 3 else 20, stem, 2)
    line(a, 24, 27, 17, 21, stem); line(a, 24, 24, 31, 18, stem)
    for (x, y, ang) in [(17, 21, -2.4), (31, 18, -.7), (24, 15 if st == 3 else 20, -1.57), (24, 29, -2.9), (25, 28, -.2)]:
        leaf(a, x, y, ang, 7 if st == 3 else 5, 3.4)
    if st == 2:
        for x, y in [(19, 23), (29, 21)]: blob(a, x, y + 2, 1.3, 1.6, [(210, 110, 50), (250, 170, 80)])
    else:
        for x, y in [(18, 23), (30, 20), (22, 28), (28, 27)]: pod(a, x, y, 1.1)
        for k in range(5): put(a, 14 + k * 5, 12 + (k * 3) % 5, (255, 200, 120), 150)
    return a


# ---- starmelon: night-blue melon with gold star speckles on a vine
def starmelon(st):
    a = blank()
    if st == 0: seed_on(a, CROPS['starmelon']['seed']); return a
    if st == 1: sprout(a, (60, 120, 90)); return a
    mound(a, 34)
    line(a, 8, 34, 40, 33, (52, 110, 80)); line(a, 8, 33, 40, 32, (70, 150, 104))
    for x, ang in [(10, -2.4), (18, -1.1), (34, -2.0), (40, -.7)]:
        leaf(a, x, 33, ang, 7, 5)
    if st == 2:
        blob(a, 26, 29, 2.5, 2.5, [(200, 170, 60), (255, 226, 110), (255, 246, 200)])
        blob(a, 22, 31, 4, 3, [(24, 30, 80), (50, 70, 150), (90, 120, 210), (150, 180, 240)])
    else:
        blob(a, 24, 27, 11, 8.5, [(16, 20, 60), (36, 52, 126), (64, 92, 190), (140, 170, 240)])
        for k in (-6, 0, 6):
            for y in range(20, 35):
                dy = (y - 27) / 8.5
                put(a, 24 + k * math.sqrt(max(0, 1 - dy * dy)), y, (28, 38, 100))
        for (x, y) in [(19, 23), (27, 21), (30, 28), (21, 30), (25, 26)]:
            put(a, x, y, (255, 226, 110)); put(a, x + 1, y, (255, 200, 80)); put(a, x, y - 1, (255, 246, 200))
        put(a, 18, 21, FROST); put(a, 19, 20, FROST)
    return a


def outline(a):
    al = a[..., 3] > 200
    n = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): n |= np.roll(np.roll(al, dy, 0), dx, 1)
    e = n & ~(a[..., 3] > 0)
    a[e, :3] = INK; a[e, 3] = 255
    return a


def icon_crop(a20, fn, *args):
    return a20


def icons():
    cells = []
    # harvests at 20px
    g = blank(20, 20); cap(g, 10, 8, 6, False); cells.append(g)
    r = blank(20, 20); blob(r, 10, 12, 6, 5.5, [(70, 46, 110), (120, 88, 170), (176, 146, 218), (230, 214, 250)])
    for ang in (-2.1, -1.57, -1.0): leaf(r, 10, 7, ang, 6, 3)
    line(r, 10, 17, 12, 19, (120, 88, 170)); cells.append(r)
    e = blank(20, 20); pod(e, 10, 6, 2.2); leaf(e, 10, 3, -2.6, 4, 2.4); leaf(e, 10, 3, -.5, 4, 2.4); cells.append(e)
    m = blank(20, 20); blob(m, 10, 11, 8, 7, [(16, 20, 60), (36, 52, 126), (64, 92, 190), (140, 170, 240)])
    for (x, y) in [(7, 8), (12, 7), (13, 13), (8, 14)]: put(m, x, y, (255, 226, 110))
    leaf(m, 10, 4, -1.1, 4, 2.4); cells.append(m)
    # seed pouches: burlap sack with seeds spilling in the crop colour
    sack = [(92, 64, 40), (150, 110, 70), (196, 156, 104), (226, 196, 150)]
    for k, c in CROPS.items():
        p = blank(20, 20)
        blob(p, 10, 12, 6.5, 6, sack); line(p, 7, 6, 13, 6, (120, 84, 52)); blob(p, 10, 5, 3, 1.6, sack)
        line(p, 7, 7, 13, 7, (200, 60, 40))
        for (x, y) in [(5, 17), (8, 18), (14, 17)]: blob(p, x, y, 1.5, 1.2, [c['seed'][0], c['seed'][1], c['seed'][2]])
        blob(p, 10, 12, 2.2, 2.2, [c['seed'][0], c['seed'][1], c['seed'][2]])
        cells.append(p)
    o = Image.new('RGBA', (40 * len(cells), 40), (0, 0, 0, 0))
    for i, c in enumerate(cells):
        o.alpha_composite(Image.fromarray(outline(c), 'RGBA').resize((40, 40), Image.NEAREST), (i * 40, 0))
    o.save('assets/cropicons.png')


def stages():
    o = Image.new('RGBA', (W * 4, H * 4), (0, 0, 0, 0))
    for r, fn in enumerate([glowcap, snowroot, emberpod, starmelon]):
        for st in range(4):
            o.alpha_composite(Image.fromarray(outline(fn(st)), 'RGBA'), (st * W, r * H))
    o.save('assets/cropstages.png')


if __name__ == '__main__':
    stages(); icons()
