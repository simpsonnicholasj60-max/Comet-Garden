"""Pixel-art generator for Cryvora's tardigrades and their village.

Run `python3 tools/tardigrade_art.py` to rebuild assets/tardigrade.png and assets/areas.png
(it prints the areaSheet boxes to paste into src/zones.js).
Shapes are built from shaded ellipsoids, then quantized to small colour ramps with dark
outlines and crease lines, to sit beside the game's chunky outlined pixel art.
"""
import math
import numpy as np
from PIL import Image

LIGHT = np.array([-0.45, -0.7, 0.62]); LIGHT /= np.linalg.norm(LIGHT)
BAYER = np.array([[0, 2], [3, 1]]) / 4 - 0.375


def hexes(*h):
    return [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in h]


# outline, dark, mid-dark, mid, light, highlight
PALETTES = {
    'peach': hexes('#3b2232', '#8a4f4a', '#b8705e', '#d9957a', '#efbb98', '#ffe2c6'),
    'stone': hexes('#2b2a36', '#5e5a62', '#857f84', '#aaa3a3', '#cbc5c0', '#efeae2'),
    'moss': hexes('#1e2b2a', '#3f6150', '#5e8a64', '#82ad78', '#a9cf93', '#d8f0b9'),
    'frost': hexes('#2a2442', '#5b5287', '#7f78b0', '#a59ed1', '#c8c3ea', '#eeeaff'),
}
CLAW = hexes('#2d2633', '#9a92a6')
MOUTH = hexes('#3a1a20', '#c8641f', '#f3a23a', '#ffd36a')


def h(x, y, s=0):
    return ((x * 73856093) ^ (y * 19349663) ^ (s * 83492791)) % 1000 / 1000


def render(prims, w, hgt, wrinkle=True):
    """prims: dicts cx,cy,rx,ry,depth,z,ramp,shift. Returns RGBA array, winner ids."""
    zbuf = np.full((hgt, w), -1e9); win = np.full((hgt, w), -1); val = np.zeros((hgt, w))
    ys, xs = np.mgrid[0:hgt, 0:w] + 0.5
    for i, p in enumerate(prims):
        u = (xs - p['cx']) / p['rx']; v = (ys - p['cy']) / p['ry']; q = u * u + v * v
        inside = q < 1
        root = np.sqrt(np.clip(1 - q, 1e-3, 1))
        z = p['z'] + p['depth'] * root
        nx = p['depth'] * u / p['rx'] / root; ny = p['depth'] * v / p['ry'] / root
        n = np.stack([nx, ny, np.ones_like(nx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
        lit = np.clip(n @ LIGHT, 0, 1) * .85 + .2 - p.get('shift', 0) * .17
        m = inside & (z > zbuf)
        zbuf[m] = z[m]; win[m] = i; val[m] = lit[m]
    out = np.zeros((hgt, w, 4), np.uint8)
    mask = win >= 0
    for y in range(hgt):
        for x in range(w):
            if not mask[y, x]:
                continue
            p = prims[win[y, x]]; ramp = p['ramp']
            v = val[y, x] + BAYER[y % 2, x % 2] * .07
            idx = 1 + int(np.clip(v, 0, .999) * 4.6)
            idx = min(5, max(1, idx))
            if p.get('clump'):
                c = h(x // 3 + (y // 3) % 2, y // 3, 9)
                idx = min(5, max(1, idx + (1 if c > .8 else -1 if c < .2 else 0)))
            if wrinkle and p.get('wrinkle', True) and idx >= 3:
                band = (x - p['cx']) / p['rx'] if p.get('folds') == 'x' else (y - p['cy']) / p['ry']
                if h(x // 3, y // 2, win[y, x]) < .04 or (abs((band * 2.6) % 1 - .5) < .06 and h(x, y // 2) < .7):
                    idx -= 1
            out[y, x, :3] = ramp[idx]; out[y, x, 3] = 255
    # creases between primitives and the silhouette outline
    res = out.copy()
    for y in range(hgt):
        for x in range(w):
            if not mask[y, x]:
                continue
            ramp = prims[win[y, x]]['ramp']
            edge = any(not (0 <= y + dy < hgt and 0 <= x + dx < w) or not mask[y + dy, x + dx]
                       for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if edge:
                res[y, x, :3] = ramp[0]
                continue
            for dx, dy in ((1, 0), (0, 1), (-1, 0), (0, -1)):
                o = win[y + dy, x + dx]
                if o != win[y, x] and zbuf[y + dy, x + dx] > zbuf[y, x] + .5 and not prims[o].get('soft'):
                    res[y, x, :3] = ramp[1] if prims[win[y, x]].get('shift', 0) == 0 else ramp[0]
                    break
    return res, win


def put(img, x, y, c, a=255):
    x, y = int(x), int(y)
    if 0 <= y < img.shape[0] and 0 <= x < img.shape[1]:
        img[y, x, :3] = c; img[y, x, 3] = a


def claws(img, x, y, direction):
    """Hooked claws under a foot at (x,y); direction 1 = toward the right."""
    for k in (-2, 0, 2):
        put(img, x + k, y, CLAW[0]); put(img, x + k, y + 1, CLAW[0]); put(img, x + k + direction, y + 2, CLAW[0])
    put(img, x, y + 1, CLAW[1]); put(img, x + 2 * direction, y + 1, CLAW[1])


def side(pal, frame):
    W, H = 72, 52
    bob = 1 if frame % 2 else 0
    P = PALETTES[pal]
    body = [  # rear to head
        dict(cx=10, cy=30, rx=7, ry=8.5), dict(cx=18, cy=27.5, rx=9.5, ry=11.5),
        dict(cx=27, cy=26, rx=10, ry=13), dict(cx=36, cy=25.5, rx=10, ry=13.5),
        dict(cx=45, cy=26.5, rx=9.5, ry=12.5), dict(cx=53.5, cy=30, rx=8, ry=9.5),
    ]
    prims = []
    for j, lx in enumerate((14, 25, 36, 47)):
        ph = frame * math.pi / 2 + (j % 2) * math.pi
        prims.append(dict(cx=lx + 3 - 2 * math.sin(ph), cy=41 + bob, rx=3.6, ry=4.5, depth=3, z=-9, ramp=P, shift=1, wrinkle=False))
    for b in body:
        prims.append(dict(b, cy=b['cy'] + bob, depth=b['ry'], z=0, ramp=P, folds='x'))
    prims.append(dict(cx=60.5, cy=33 + bob, rx=5, ry=5, depth=5, z=4, ramp=P, wrinkle=False))
    feet = []
    for j, lx in enumerate((14, 25, 36, 47)):
        ph = frame * math.pi / 2 + (j % 2) * math.pi + math.pi
        lift = 1 if math.cos(ph) > .6 else 0
        fx = lx + 2 * math.sin(ph)
        prims.append(dict(cx=fx, cy=39 + bob - lift, rx=4.6, ry=4.5, depth=4, z=5, ramp=P, wrinkle=False))
        prims.append(dict(cx=fx + .5, cy=43 + bob - lift, rx=3.4, ry=3.2, depth=3, z=6, ramp=P, wrinkle=False, soft=True))
        feet.append((round(fx), 46 + bob - lift))
    img, _ = render(prims, W, H)
    for fx, fy in feet:
        claws(img, fx, fy, 1)
    # mouth tube opening at the tip of the snout
    my = 33 + bob
    for yy in range(my - 2, my + 3):
        put(img, 66, yy, MOUTH[0])
    for yy in (my - 2, my + 2):
        put(img, 65, yy, MOUTH[0])
    for yy in (my - 1, my, my + 1):
        put(img, 65, yy, MOUTH[2]); put(img, 64, yy, MOUTH[1])
    put(img, 65, my, MOUTH[3])
    # eyespot
    ex, ey = 56, 27 + bob
    put(img, ex, ey, P[0]); put(img, ex + 1, ey, P[0]); put(img, ex, ey + 1, P[0]); put(img, ex + 1, ey + 1, P[0]); put(img, ex, ey, (255, 255, 255))
    return img


def front(pal, frame):
    W, H = 72, 52
    P = PALETTES[pal]
    b = 1 if frame else 0
    prims = [
        dict(cx=15, cy=37, rx=4, ry=5.5, depth=3, z=-12, ramp=P, shift=1, wrinkle=False),
        dict(cx=57, cy=37, rx=4, ry=5.5, depth=3, z=-12, ramp=P, shift=1, wrinkle=False),
        dict(cx=36, cy=22 + b * .5, rx=21 + b * .5, ry=15, depth=12, z=-4, ramp=P, wrinkle=False),
        dict(cx=36, cy=27 + b * .5, rx=17.5 + b * .5, ry=14, depth=13, z=-1, ramp=P, wrinkle=False),
        dict(cx=36, cy=31 + b, rx=12.5, ry=11, depth=12, z=4, ramp=P, wrinkle=False),
        dict(cx=36, cy=35 + b, rx=6, ry=5.5, depth=5, z=14, ramp=P, wrinkle=False),
        dict(cx=21, cy=41, rx=4.2, ry=6, depth=4, z=6, ramp=P, wrinkle=False),
        dict(cx=51, cy=41, rx=4.2, ry=6, depth=4, z=6, ramp=P, wrinkle=False),
    ]
    img, _ = render(prims, W, H)
    claws(img, 20, 47, -1); claws(img, 52, 47, 1); claws(img, 14, 42, -1); claws(img, 58, 42, 1)
    cx, cy = 36, 35 + b
    ring = [(-1, -2), (0, -2), (1, -2), (2, -1), (2, 0), (2, 1), (1, 2), (0, 2), (-1, 2), (-2, 1), (-2, 0), (-2, -1)]
    for dx, dy in ring:
        put(img, cx + dx, cy + dy, MOUTH[1])
    for dx, dy in ((-1, -1), (0, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (0, 1), (1, 1)):
        put(img, cx + dx, cy + dy, MOUTH[2])
    put(img, cx, cy, MOUTH[0]); put(img, cx - 1, cy - 1, MOUTH[3])
    for ex in (29, 42):
        for dx in (0, 1):
            for dy in (0, 1):
                put(img, ex + dx, 27 + b + dy, P[0])
        put(img, ex, 27 + b, (255, 255, 255))
    return img


def tardigrade_sheet():
    pals = list(PALETTES)
    sheet = np.zeros((52 * len(pals), 72 * 6, 4), np.uint8)
    for r, pal in enumerate(pals):
        for f in range(4):
            sheet[r * 52:(r + 1) * 52, f * 72:(f + 1) * 72] = side(pal, f)
        for f in range(2):
            sheet[r * 52:(r + 1) * 52, (4 + f) * 72:(5 + f) * 72] = front(pal, f)
    Image.fromarray(sheet).save('assets/tardigrade.png')


# ---------------------------------------------------------------- village
MOSS = hexes('#16242a', '#24493f', '#356a4f', '#4e8a5a', '#74ad68', '#a8d68a')
SNOW = hexes('#4a4f82', '#8e93c9', '#b7bbe6', '#d9dbf6', '#eef0ff', '#ffffff')
STONE = hexes('#252338', '#4b4763', '#6a6584', '#8b87a3', '#aeaac2', '#d2cfe0')
GLOW = hexes('#5a2a1a', '#c2541f', '#f0902e', '#ffc35a', '#ffe7a0', '#fffbe6')
CYAN = hexes('#123a4a', '#1e7d8f', '#35b9c4', '#6fe6e4', '#b8fff5', '#ffffff')


def hut(W, H, R, door=True, windows=()):
    """A moss burrow dome with a snow cap, round warm doorway and porthole windows."""
    cx, base = W / 2, H - 6
    prims = [dict(cx=cx, cy=base, rx=R, ry=R * .86, depth=R * .8, z=0, ramp=MOSS, wrinkle=False, clump=True)]
    for k in (-1, 1):
        prims.append(dict(cx=cx + k * R * .8, cy=base - R * .12, rx=R * .24, ry=R * .2, depth=R * .25, z=R * .3, ramp=STONE, wrinkle=False))
    img, win = render(prims, W, H)
    # snow cap where the dome faces upward
    ys, xs = np.mgrid[0:H, 0:W]
    for y in range(H):
        for x in range(W):
            if win[y, x] != 0 or img[y, x, 3] == 0:
                continue
            v = (y - base) / (R * .86)
            u = (x - cx) / R
            edge = -0.62 + .1 * math.sin(x * .7) + .08 * math.sin(x * 1.9 + 1)
            if v < edge and u * u + v * v < .97:
                light = 5 if (u < -.15 and v < -.8) else 4 if u < .25 else 3
                img[y, x, :3] = SNOW[light]
            elif abs(v - edge) < .05 and u * u + v * v < .97:
                img[y, x, :3] = SNOW[2]
    # outline again over the snow
    for y in range(H):
        for x in range(W):
            if img[y, x, 3] and any(not (0 <= y + dy < H and 0 <= x + dx < W) or img[y + dy, x + dx, 3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                img[y, x, :3] = MOSS[0] if win[y, x] == 0 else STONE[0]
    if door:
        dw, dh = R * .34, R * .42
        for y in range(H):
            for x in range(W):
                u = (x - cx) / dw; v = (y - (base - .5)) / dh
                if v <= 0 and u * u + v * v < 1:
                    d = u * u + v * v
                    img[y, x, :3] = GLOW[4] if d < .25 else GLOW[3] if d < .55 else GLOW[2] if d < .8 else GLOW[1]
                elif v <= 0 and u * u + v * v < 1.35:
                    img[y, x, :3] = STONE[1] if (x + y) % 3 else STONE[2]
    for wx, wy in windows:
        for y in range(-3, 4):
            for x in range(-3, 4):
                d = x * x + y * y
                if d <= 9:
                    put(img, int(cx + wx + x), int(base + wy + y), STONE[0] if d > 5 else GLOW[3] if d > 1 else GLOW[5])
    # moss tufts and snow drifts at the base
    for k in range(int(R * 1.4)):
        x = int(cx - R + h(k, 7) * 2 * R); y = int(base - 1 + h(k, 3) * 3)
        if img[min(H - 1, y), x, 3]:
            put(img, x, y - 1, MOSS[4]); put(img, x, y, MOSS[3])
    return img


def lamp():
    W, H = 20, 44
    img = np.zeros((H, W, 4), np.uint8)
    for y in range(16, 42):
        put(img, 9, y, STONE[1]); put(img, 10, y, STONE[2]); put(img, 8, y, STONE[0]); put(img, 11, y, STONE[0])
    for k, (x, y) in enumerate(((10, 24), (11, 30), (9, 35))):
        put(img, x + 2, y, MOSS[3]); put(img, x + 3, y, MOSS[4]); put(img, x + 2, y + 1, MOSS[1])
    for y in range(4, 18):
        for x in range(2, 18):
            u = (x + .5 - 10) / 7.5; v = (y + .5 - 11) / 7
            d = u * u + v * v
            if d < 1:
                c = CYAN[0] if d > .8 else CYAN[2] if d > .5 else CYAN[3] if d > .2 else CYAN[4]
                put(img, x, y, c)
    put(img, 7, 8, CYAN[5]); put(img, 8, 8, CYAN[5]); put(img, 7, 9, CYAN[5])
    for x in range(6, 15):
        put(img, x, 42, MOSS[2]); put(img, x, 43, MOSS[0])
    return img


def totem():
    W, H = 40, 64
    prims = [dict(cx=20, cy=36, rx=11, ry=26, depth=8, z=0, ramp=STONE),
             dict(cx=20, cy=58, rx=16, ry=5, depth=4, z=2, ramp=STONE, wrinkle=False)]
    img, win = render(prims, W, H)
    for y in range(18, 50):
        for x in range(9, 31):
            if win[y, x] == 0 and h(x, y, 4) < .22 and y > 30:
                img[y, x, :3] = MOSS[3]
    for y in range(10, 22):
        for x in range(10, 30):
            if win[y, x] == 0 and img[y, x, 3] and (x - 20) ** 2 / 100 + (y - 13) ** 2 / 25 < 1:
                img[y, x, :3] = SNOW[4] if x < 22 else SNOW[3]
    return img


def spring():
    W, H = 150, 84
    img = np.zeros((H, W, 4), np.uint8)
    cx, cy = W / 2, H / 2
    WATER = hexes('#123a4a', '#1d6a80', '#2fa1b0', '#56d0d2', '#9cf0e6', '#e6fffb')
    for y in range(H):
        for x in range(W):
            u = (x + .5 - cx) / (W / 2 - 1); v = (y + .5 - cy) / (H / 2 - 1)
            w = .05 * math.sin(math.atan2(v, u) * 5)
            d = u * u + v * v - w
            if d < 1:
                if d > .82:
                    c = STONE[3] if h(x // 3, y // 2) > .45 else STONE[2]
                    if d > .93 or h(x, y, 2) < .08:
                        c = STONE[0] if d > .97 else STONE[1]
                    if v < -.55 and d < .95:
                        c = SNOW[4] if h(x // 2, y) > .3 else SNOW[3]
                else:
                    t = d + .03 * (h(x // 2, y // 2, 5) - .5)
                    c = WATER[4] if t < .1 else WATER[3] if t < .35 else WATER[2] if t < .65 else WATER[1]
                    for rx_, ry_, rr in ((-.35, -.2, .16), (.3, .25, .12), (.05, -.45, .1)):
                        e = ((u - rx_) / rr) ** 2 + ((v - ry_) / (rr * .6)) ** 2
                        if .75 < e < 1 and v < ry_ + .02:
                            c = WATER[5]
                put(img, x, y, c)
    return img


def blobmask(W, H, circles):
    m = np.zeros((H, W), bool)
    ys, xs = np.mgrid[0:H, 0:W] + .5
    for cx, cy, rx, ry in circles:
        m |= ((xs - cx) / rx) ** 2 + ((ys - cy) / ry) ** 2 < 1
    return m


def outline(img, color, mask=None):
    H, W = img.shape[:2]
    a = img[:, :, 3] > 0 if mask is None else mask
    for y in range(H):
        for x in range(W):
            if a[y, x] and any(not (0 <= y + dy < H and 0 <= x + dx < W) or not a[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                img[y, x, :3] = color; img[y, x, 3] = 255


def moss_patch(seed):
    W, H = 112, 56
    rnd = np.random.default_rng(seed)
    circles = [(56, 30, 40, 16)] + [(rnd.uniform(18, 94), rnd.uniform(18, 40), rnd.uniform(10, 20), rnd.uniform(7, 11)) for _ in range(7)]
    m = blobmask(W, H, circles)
    img = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            if not m[y, x]:
                continue
            c = h(x // 2, y // 2, seed)
            lit = 1 if y > 0 and not m[y - 1, x] else 0
            idx = 2 + (c > .35) + (c > .75) + lit
            if y + 1 < H and not m[y + 1, x]:
                idx = 1
            put(img, x, y, MOSS[min(5, idx)])
    for k in range(40):
        x, y = int(rnd.uniform(10, 102)), int(rnd.uniform(10, 46))
        if m[y, x] and m[y - 2, x]:
            put(img, x, y - 1, MOSS[5]); put(img, x, y - 2, MOSS[4])
    for k in range(9):
        x, y = int(rnd.uniform(14, 98)), int(rnd.uniform(14, 42))
        if m[y, x]:
            col = hexes('#e05f8c', '#9fe8ff', '#ffd36a')[k % 3]
            put(img, x, y, col); put(img, x + 1, y, col); put(img, x, y - 1, (255, 255, 255))
    return img


ICE = hexes('#1b3f66', '#2e6f9e', '#4aa3cf', '#7fd0ec', '#b6ecfb', '#effcff')


def frozen_lake():
    W, H = 384, 196
    rnd = np.random.default_rng(7)
    cx, cy = W / 2, H / 2
    pts = np.stack([rnd.uniform(0, W, 70), rnd.uniform(0, H, 70)], 1)
    img = np.zeros((H, W, 4), np.uint8)
    cell = np.zeros((H, W), int)
    for y in range(H):
        for x in range(W):
            d = ((pts[:, 0] - x) / 1.6) ** 2 + (pts[:, 1] - y) ** 2
            cell[y, x] = int(np.argmin(d))
    for y in range(H):
        for x in range(W):
            u = (x + .5 - cx) / (W / 2 - 2); v = (y + .5 - cy) / (H / 2 - 2)
            ang = math.atan2(v, u)
            r = u * u + v * v - .04 * math.sin(ang * 6) - .03 * math.sin(ang * 11 + 2)
            if r >= 1:
                continue
            if r > .86:
                c = SNOW[4] if v < 0 else SNOW[3]
                if r > .95:
                    c = SNOW[1] if v > 0 else SNOW[2]
                if h(x // 6, y // 4, 3) < .18 and r > .9:
                    c = STONE[3] if v < 0 else STONE[2]
                put(img, x, y, c)
                continue
            k = cell[y, x]
            border = any(0 <= x + dx < W and 0 <= y + dy < H and cell[y + dy, x + dx] != k for dx, dy in ((1, 0), (0, 1)))
            depth = 1 - r
            base = 2 + (h(k, 1, 9) > .5) + (depth < .35)
            shade = base + (1 if (u + v) < -.6 else 0)
            if h(k, 2, 9) < .14:
                shade = 4
            c = ICE[min(5, shade)]
            if border:
                c = ICE[1] if depth > .2 else ICE[2]
            if h(x // 2, y, k) < .015:
                c = ICE[5]
            put(img, x, y, c)
    for sx, sy, l in ((110, 70, 26), (150, 58, 18), (230, 120, 22), (270, 84, 14)):
        for j in range(l):
            put(img, sx + j, sy + j // 3, ICE[5])
    return img


def ice_spire():
    W, H = 50, 76
    img = np.zeros((H, W, 4), np.uint8)
    shards = [((25, 4), 9, 64, 0), ((14, 22), 6, 66, -1), ((37, 28), 6, 66, 1), ((8, 44), 4, 70, -1), ((43, 46), 4, 70, 1)]
    for (tx, ty), half, bottom, lean in shards:
        for y in range(ty, bottom):
            f = (y - ty) / (bottom - ty)
            w = max(1, half * min(1, f * 2.2))
            mid = tx + lean * f * 3
            for x in range(int(mid - w), int(mid + w) + 1):
                side = (x - mid) / max(w, 1)
                c = ICE[5] if side < -.45 else ICE[4] if side < 0 else ICE[3] if side < .5 else ICE[2]
                if f < .12:
                    c = ICE[5]
                put(img, x, y, c)
    outline(img, ICE[0])
    for x in range(4, 47):
        for y in range(66, 76):
            u = (x - 25) / 22; v = (y - 69) / 6
            if u * u + v * v < 1:
                put(img, x, y, SNOW[4] if v < .2 else SNOW[2])
    return img


def crater():
    W, H = 360, 168
    img = np.zeros((H, W, 4), np.uint8)
    ASH = hexes('#1e1a2a', '#2d2840', '#3f3654', '#56496b', '#73648a', '#9a8db0')
    cx, cy = W / 2, H / 2
    for y in range(H):
        for x in range(W):
            u = (x + .5 - cx) / (W / 2 - 2); v = (y + .5 - cy) / (H / 2 - 2)
            ang = math.atan2(v, u)
            r = math.sqrt(u * u + v * v) - .05 * math.sin(ang * 7) - .03 * math.sin(ang * 13)
            if r >= 1:
                continue
            n = h(x // 5, y // 3, 4)
            if r > .82:
                c = SNOW[3] if v < 0 else SNOW[2]
                if n < .35:
                    c = ASH[4] if v < 0 else ASH[3]
                put(img, x, y, c)
                continue
            t = r + (n - .5) * .12 + v * .15
            c = ASH[1] if t < .3 else ASH[2] if t < .55 else ASH[3] if t < .72 else ASH[4]
            if r > .7 and v < 0:
                c = ASH[2]
            if h(x, y, 11) < .0015:
                c = hexes('#ff9a3c')[0]
            put(img, x, y, c)
    for k in range(26):
        x, y = int(h(k, 1, 5) * W), int(h(k, 2, 5) * H)
        if img[y, x, 3]:
            for dx in range(3):
                put(img, x + dx, y, STONE[2]); put(img, x + dx, y - 1, STONE[3])
            put(img, x, y - 1, STONE[4])
    return img


def area_sheet():
    parts = {'hut': hut(192, 140, 86, windows=((-46, -34), (42, -38))), 'small': hut(140, 104, 62, windows=((32, -26),)),
             'lamp': lamp(), 'totem': totem(), 'spring': spring(), 'moss0': moss_patch(1), 'moss1': moss_patch(2),
             'lake': frozen_lake(), 'spire': ice_spire(), 'crater': crater(), 'stall': stall(), 'board': board(), 'cave': cave_mouth()}
    W = 1024
    x = y = rowh = 0
    boxes = {}
    placed = []
    for name, p in parts.items():
        if x + p.shape[1] > W:
            x = 0; y += rowh + 2; rowh = 0
        placed.append((x, y, p)); boxes[name] = [x, y, p.shape[1], p.shape[0]]
        x += p.shape[1] + 2; rowh = max(rowh, p.shape[0])
    sheet = np.zeros((y + rowh, W, 4), np.uint8)
    for x, y, p in placed:
        sheet[y:y + p.shape[0], x:x + p.shape[1]] = p
    Image.fromarray(sheet).save('assets/areas.png')
    print('const areaSheet=' + str(boxes).replace("'", '').replace(' ', ''))




def hud_icons():
    """HUD icons: seedling, water, scrap, crystal and sun cropped from the workshop art (tree.png), plus a moon and a snowflake."""
    src = Image.open('assets/tree.png').convert('RGBA')
    out = Image.new('RGBA', (40 * 7, 38))
    for k, x in enumerate((1046, 1157, 1266, 1367, 1501)):
        c = src.crop((x, 12, x + 40, 50))
        px = c.load()
        for yy in range(38):
            for xx in range(40):
                r, g_, b, a = px[xx, yy]
                if abs(r - 5) + abs(g_ - 18) + abs(b - 42) < 46 or (yy > 33 and r > 150 and b > 120):
                    px[xx, yy] = (0, 0, 0, 0)
        out.paste(c, (k * 40, 0))
    moon = Image.new('RGBA', (13, 13)); d = moon.load()
    for y in range(13):
        for x in range(13):
            if (x - 6) ** 2 + (y - 6) ** 2 <= 30 and (x - 9) ** 2 + (y - 4) ** 2 > 20:
                edge = (x - 6) ** 2 + (y - 6) ** 2 > 20 or (x - 9) ** 2 + (y - 4) ** 2 <= 28
                d[x, y] = (196, 160, 70, 255) if edge else (255, 236, 160, 255)
    out.paste(moon.resize((39, 39), Image.NEAREST).crop((0, 0, 39, 38)), (5 * 40, 0))
    flake = Image.new('RGBA', (13, 13)); d = flake.load()
    for t in range(-5, 6):
        for x, y in ((6 + t, 6), (6, 6 + t), (6 + t, 6 + t), (6 + t, 6 - t)):
            if abs(t) < 5 or x in (6,) or y in (6,):
                d[x, y] = (214, 244, 255, 255)
    d[6, 6] = (255, 255, 255, 255)
    out.paste(flake.resize((39, 39), Image.NEAREST).crop((0, 0, 39, 38)), (6 * 40, 0))
    out.save('assets/hud.png')



VIOLET = hexes('#160c22', '#2e1a46', '#4a2a6b', '#6a3d8f', '#8c58b0', '#b386d4')
SHARD = hexes('#1a3a5a', '#2f7fb0', '#55c8e8', '#9cf2ff', '#e6feff', '#ffffff')
PINK = hexes('#3a0f2a', '#8a1f5c', '#d23c8a', '#ff7ab8', '#ffc0dd', '#ffffff')
WOOD = hexes('#2a1810', '#4e2f1e', '#6b4a3a', '#8a5d44', '#b98563', '#e0b48a')


def shard_tri(img, x, y, h_, w, ramp):
    for yy in range(h_):
        half = w * yy / h_ / 2
        for xx in range(int(-half), int(half) + 1):
            c = ramp[4] if xx < 0 else ramp[2]
            if yy < 2:
                c = ramp[5]
            put(img, x + xx, y - h_ + yy, c)


def shardback(frame):
    W, H = 56, 40
    up = 2 if frame == 2 else 0
    img = np.zeros((H, W, 4), np.uint8)
    # legs behind the body
    for j, lx in enumerate((14, 24, 34)):
        ph = (frame + j) % 2
        for side, shade in ((1, VIOLET[0]), (-1, VIOLET[1])):
            fx = lx + (3 if ph else -3) * side
            for t in range(9):
                put(img, int(lx + (fx - lx) * t / 8), 26 + t, shade)
    prims = [dict(cx=26, cy=25 - up, rx=19, ry=10, depth=9, z=0, ramp=VIOLET, wrinkle=False),
             dict(cx=44, cy=27 - up * 1.5, rx=8, ry=7, depth=7, z=2, ramp=VIOLET, wrinkle=False)]
    body, win = render(prims, W, H)
    m = body[:, :, 3] > 0
    img[m] = body[m]
    for (x, y, hh, w, r) in ((16, 19, 9, 6, SHARD), (24, 17, 13, 7, PINK), (32, 18, 10, 6, SHARD), (10, 22, 6, 5, PINK)):
        shard_tri(img, x, y - up, hh, w, r)
    for ex, ey in ((47, 25), (50, 27)):
        put(img, ex, ey - up * 1.5, (255, 70, 70)); put(img, ex + 1, ey - up * 1.5, (255, 200, 120))
    # mandibles
    my = int(30 - up * 1.5)
    for k in range(4):
        put(img, 51 + k, my + (k // 2 if frame == 2 else 0), VIOLET[0]); put(img, 51 + k, my + 3 - (k // 2 if frame == 2 else 0), VIOLET[0])
    return img


def hive():
    W, H = 104, 96
    prims = [dict(cx=52, cy=78, rx=46, ry=22, depth=16, z=0, ramp=VIOLET, wrinkle=False, clump=True),
             dict(cx=52, cy=56, rx=30, ry=32, depth=22, z=4, ramp=VIOLET, wrinkle=False, clump=True)]
    img, _ = render(prims, W, H)
    for (x, y, hh, w, r) in ((30, 50, 26, 10, SHARD), (52, 30, 30, 12, PINK), (72, 48, 24, 10, SHARD), (20, 74, 14, 8, PINK), (86, 76, 14, 8, SHARD), (62, 40, 18, 8, SHARD)):
        shard_tri(img, x, y, hh, w, r)
    # the glowing mouth of the hive
    for y in range(-9, 10):
        for x in range(-12, 13):
            d = (x / 12) ** 2 + (y / 9) ** 2
            if d < 1:
                put(img, 52 + x, 70 + y, PINK[0] if d > .75 else PINK[1] if d > .45 else PINK[2] if d > .2 else PINK[3])
    return img


def foes_sheet():
    parts = [shardback(0), shardback(1), shardback(2)]
    sheet = np.zeros((96, 56 * 3 + 104, 4), np.uint8)
    for k, p in enumerate(parts):
        sheet[0:40, k * 56:(k + 1) * 56] = p
    sheet[0:96, 168:272] = hive()
    Image.fromarray(sheet).save('assets/foes.png')


def icon_spear():
    img = np.zeros((40, 40, 4), np.uint8)
    for t in range(30):
        x, y = 6 + t, 34 - t
        put(img, x, y, WOOD[3]); put(img, x + 1, y, WOOD[4]); put(img, x, y + 1, WOOD[1])
    for t in range(9):  # shell blade
        for w in range(-(3 - abs(t - 4) // 2), 4 - abs(t - 4) // 2):
            put(img, 31 + t // 2 + w, 9 - t + w // 2, PINK[3] if w < 0 else PINK[4])
    for x, y in ((14, 26), (15, 25), (16, 24)):
        put(img, x, y, MOSS[4]); put(img, x + 1, y + 1, MOSS[2])
    outline(img, (24, 14, 20))
    return img


def icon_cake():
    img = np.zeros((40, 40, 4), np.uint8)
    for y in range(14, 32):
        for x in range(6, 34):
            u = (x - 20) / 14; v = (y - 23) / 9
            if u * u + v * v < 1:
                put(img, x, y, MOSS[4] if v < -.3 else MOSS[3] if v < .3 else MOSS[2])
    for x, y in ((12, 18), (20, 16), (27, 19), (16, 22), (24, 23)):
        put(img, x, y, (224, 95, 140)); put(img, x + 1, y, (255, 200, 220))
    outline(img, MOSS[0])
    return img


def icon_salve():
    img = np.zeros((40, 40, 4), np.uint8)
    for y in range(12, 34):
        for x in range(10, 30):
            if y < 15 and not (13 <= x <= 26):
                continue
            c = WOOD[4] if y < 15 else CYAN[3] if x < 16 else CYAN[2]
            put(img, x, y, c)
    for y in range(6, 12):
        for x in range(15, 25):
            put(img, x, y, WOOD[3])
    put(img, 13, 20, CYAN[5]); put(img, 13, 21, CYAN[5])
    outline(img, (20, 24, 40))
    return img


def icon_shard():
    img = np.zeros((40, 40, 4), np.uint8)
    shard_tri(img, 16, 34, 26, 12, PINK)
    shard_tri(img, 26, 34, 18, 10, SHARD)
    outline(img, (30, 10, 40))
    return img


def items_sheet():
    sheet = np.zeros((40, 160, 4), np.uint8)
    for k, f in enumerate((icon_spear, icon_cake, icon_salve, icon_shard)):
        sheet[:, k * 40:(k + 1) * 40] = f()
    Image.fromarray(sheet).save('assets/items.png')


def stall():
    W, H = 124, 100
    img = np.zeros((H, W, 4), np.uint8)
    for x in (10, 112):
        for y in range(30, 96):
            put(img, x, y, WOOD[2]); put(img, x + 1, y, WOOD[3]); put(img, x + 2, y, WOOD[1])
    for y in range(64, 92):  # counter
        for x in range(4, 120):
            c = WOOD[3] if y < 68 else WOOD[2] if (x // 10) % 2 else WOOD[1]
            put(img, x, y, c)
    for y in range(10, 34):  # striped moss-cloth awning, scalloped edge
        for x in range(0, 124):
            if y > 28 and (x % 12 - 6) ** 2 + (y - 28) ** 2 * 4 > 40:
                continue
            put(img, x, y, MOSS[3] if (x // 12) % 2 else (234, 220, 180))
    for x in range(0, 124):
        put(img, x, 9, MOSS[1])
    goods = [(20, CYAN), (36, PINK), (52, MOSS), (70, GLOW), (88, CYAN), (102, PINK)]
    for gx, r in goods:
        for y in range(56, 64):
            for x in range(gx - 5, gx + 6):
                if (x - gx) ** 2 + (y - 60) ** 2 * 2 < 30:
                    put(img, x, y, r[3] if x < gx else r[2])
        put(img, gx - 2, 57, r[5])
    outline(img, (24, 14, 20))
    return img


def board():
    W, H = 70, 80
    prims = [dict(cx=35, cy=44, rx=26, ry=32, depth=10, z=0, ramp=STONE),
             dict(cx=35, cy=74, rx=32, ry=6, depth=4, z=2, ramp=STONE, wrinkle=False)]
    img, win = render(prims, W, H)
    for k, (x, y) in enumerate(((22, 28), (40, 26), (24, 46), (42, 44))):
        for yy in range(y, y + 12):
            for xx in range(x, x + 10):
                put(img, xx, yy, WOOD[4] if yy == y else WOOD[3])
        for j in range(3):
            put(img, x + 2 + j * 3, y + 4, (197, 139, 255)); put(img, x + 2 + j * 3, y + 7, (197, 139, 255))
    for y in range(12, 20):
        for x in range(14, 56):
            if win[y, x] == 0 and img[y, x, 3]:
                img[y, x, :3] = SNOW[4]
    return img


def cave_mouth():
    W, H = 160, 104
    prims = [dict(cx=80, cy=96, rx=78, ry=70, depth=30, z=0, ramp=STONE, clump=True, wrinkle=False)]
    img, _ = render(prims, W, H)
    for y in range(H):
        for x in range(W):
            u = (x - 80) / 34; v = (y - 98) / 50
            if u * u + v * v < 1 and img[y, x, 3]:
                d = u * u + v * v
                img[y, x, :3] = (8, 6, 18) if d < .55 else (22, 16, 40) if d < .8 else (40, 30, 60)
    for y in range(26, 40):
        for x in range(30, 130):
            if img[y, x, 3] and h(x // 3, y // 2, 6) > .35 and (x - 80) ** 2 / 2500 + (y - 96) ** 2 / 4900 > .55:
                img[y, x, :3] = SNOW[4]
    for (x, y, hh, w, r) in ((44, 96, 14, 7, PINK), (118, 98, 12, 6, SHARD), (34, 90, 8, 5, SHARD)):
        shard_tri(img, x, y, hh, w, r)
    return img


def vital_icons():
    """O2 bubble, food (frostberry) and heart, 13x13 pixel icons scaled like the HUD art."""
    out = []
    o2 = Image.new('RGBA', (13, 13)); d = o2.load()
    for y in range(13):
        for x in range(13):
            r = (x - 6) ** 2 + (y - 6) ** 2
            if r <= 36:
                d[x, y] = (30, 90, 160, 255) if r > 26 else (90, 200, 255, 255) if (x < 6 and y < 6) else (60, 160, 230, 255)
    for x, y in ((4, 4), (5, 3), (4, 5)):
        d[x, y] = (230, 250, 255, 255)
    for x, y in ((5, 6), (6, 5), (7, 6), (6, 7), (5, 7), (7, 7), (5, 5), (7, 5)):
        pass
    out.append(o2)
    food = Image.new('RGBA', (13, 13)); d = food.load()
    for cx, cy in ((4, 8), (8, 8), (6, 5)):
        for y in range(13):
            for x in range(13):
                rr = (x - cx) ** 2 + (y - cy) ** 2
                if rr <= 8:
                    d[x, y] = (40, 70, 160, 255) if rr > 5 else (90, 140, 240, 255)
    for x, y in ((3, 7), (7, 7), (5, 4)):
        d[x, y] = (220, 235, 255, 255)
    for x, y in ((6, 1), (7, 1), (5, 2), (8, 2)):
        d[x, y] = (110, 200, 90, 255)
    out.append(food)
    heart = Image.new('RGBA', (13, 13)); d = heart.load()
    for y in range(13):
        for x in range(13):
            a = ((x - 4) ** 2 + (y - 4) ** 2 <= 9) or ((x - 8) ** 2 + (y - 4) ** 2 <= 9) or (y >= 4 and abs(x - 6) <= 11 - y and y <= 11)
            if a and 1 <= x <= 11:
                d[x, y] = (230, 60, 80, 255)
    for x, y in ((3, 3), (4, 3), (3, 4)):
        d[x, y] = (255, 190, 200, 255)
    out.append(heart)
    return out


def hud_more():
    base = Image.open('assets/hud.png')
    out = Image.new('RGBA', (40 * 10, 38))
    out.paste(base, (0, 0))
    for k, ic in enumerate(vital_icons()):
        # dark outline
        big = ic.resize((39, 39), Image.NEAREST).crop((0, 0, 39, 38))
        arr = np.array(big); m = arr[:, :, 3] > 0
        ol = np.zeros_like(arr)
        for dx, dy in ((3, 0), (-3, 0), (0, 3), (0, -3)):
            sh = np.roll(np.roll(m, dy, 0), dx, 1)
            ol[sh & ~m] = (12, 16, 34, 255)
        ol[m] = arr[m]
        out.paste(Image.fromarray(ol), ((7 + k) * 40, 0))
    out.save('assets/hud.png')


if __name__ == '__main__':
    tardigrade_sheet()
    area_sheet()
    hud_icons()
    hud_more()
    foes_sheet()
    items_sheet()
