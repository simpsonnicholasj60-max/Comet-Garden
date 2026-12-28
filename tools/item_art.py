"""Detailed pixel art for the meals, fish, rod, machine goods and overnight machines, in the game's outlined and
shaded style (dark navy outline, darker inner contours between parts, banded shading lit from the top left).
Output:
  assets/goods.png    - 48px item icons, order GOODS (used by inventory.js goodsIcons)
  assets/machines.png - 112px cells, order SPOTS (drawn at half size in the world by spotArt)
Run: python3 tools/item_art.py   (assets/machines.png keeps the old small spots, upscaled, for the cells not redrawn here)"""
import math, os
import numpy as np
from PIL import Image, ImageDraw

GOODS = ['Stew', 'Broth', 'Roast', 'Tart', 'Jam', 'DriedCap', 'Prism', 'Frostfin', 'Glassfish', 'Auroraeel',
         'Rod', 'Chip', 'Chart', 'Trinket', 'Letter']
SPOTS = ['jar', 'jarReady', 'rack', 'rackReady', 'press', 'pressReady', 'hole', 'chest', 'chestOpen', 'meteor',
         'statue', 'down', 'up', 'sparkle', 'mound', 'pebble']
INK = (24, 20, 44, 255)
# ramps dark -> light
CREAM = [(118, 96, 82), (168, 146, 120), (212, 194, 164), (238, 226, 202), (252, 248, 236)]
ORANGE = [(122, 46, 26), (180, 78, 34), (224, 118, 50), (246, 160, 80), (255, 208, 140)]
GREY = [(44, 48, 66), (74, 80, 102), (110, 118, 142), (150, 160, 184), (200, 208, 226)]
STEEL = [(56, 66, 86), (88, 102, 126), (128, 144, 168), (176, 192, 212), (226, 236, 246)]
WOOD = [(62, 34, 24), (100, 60, 36), (140, 92, 54), (180, 130, 80), (214, 170, 116)]
GLASS = [(64, 104, 138), (104, 156, 192), (150, 202, 230), (200, 236, 250), (244, 252, 255)]
VIOLET = [(58, 30, 104), (104, 60, 172), (150, 100, 222), (196, 154, 248), (236, 214, 255)]
TEAL = [(14, 78, 88), (24, 132, 138), (52, 192, 190), (120, 236, 226), (206, 255, 248)]
BERRY = [(30, 36, 110), (48, 66, 170), (78, 110, 222), (130, 168, 246), (200, 222, 255)]
SNOWROOT = [(70, 30, 70), (118, 52, 110), (164, 84, 150), (204, 128, 184), (236, 186, 220)]
EMBER = [(120, 30, 20), (184, 56, 28), (232, 100, 40), (252, 156, 70), (255, 214, 130)]
MELON = [(60, 36, 92), (98, 62, 150), (140, 100, 200), (186, 150, 236), (226, 206, 255)]
GLOW = [(18, 88, 98), (28, 148, 156), (70, 210, 206), (150, 246, 236), (226, 255, 250)]
CAPTAN = [(96, 74, 50), (136, 108, 74), (176, 146, 104), (210, 184, 140), (236, 220, 186)]
GREEN = [(22, 70, 52), (34, 112, 72), (60, 160, 90), (110, 206, 120), (180, 240, 170)]
GOLD = [(110, 70, 20), (170, 116, 30), (220, 164, 48), (248, 206, 90), (255, 240, 170)]
PAPER = [(130, 106, 70), (176, 150, 104), (214, 192, 146), (238, 222, 184), (252, 244, 220)]
ICE = [(70, 110, 156), (110, 160, 206), (160, 206, 238), (210, 236, 252), (246, 252, 255)]
FISH1 = [(30, 70, 120), (50, 110, 170), (90, 156, 214), (150, 204, 244), (214, 240, 255)]
FISH2 = [(90, 120, 150), (140, 176, 200), (190, 222, 238), (226, 246, 255), (255, 255, 255)]
EEL = [(46, 30, 96), (70, 60, 160), (70, 140, 200), (120, 220, 200), (210, 255, 230)]


class Sprite:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.a = np.zeros((h, w, 4), np.uint8)

    def mask(s, fn):
        m = Image.new('L', (s.w, s.h), 0)
        fn(ImageDraw.Draw(m))
        return np.array(m) > 127

    def part(s, m, ramp, mode='sph', light=(.3, .25), contour=True, gloss=True):
        """Fill mask m with banded shading from ramp. mode: sph (round), cyl (vertical cylinder), lin (top lit), flat."""
        ys, xs = np.nonzero(m)
        if not len(xs):
            return m
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        W, H = max(1, x1 - x0), max(1, y1 - y0)
        tx, ty = (xs - x0) / W, (ys - y0) / H
        if mode == 'sph':
            v = 1 - np.hypot(tx - light[0], ty - light[1]) * 1.15
        elif mode == 'cyl':
            v = 1 - np.abs(tx - light[0]) * 1.5 - ty * .15
        elif mode == 'lin':
            v = 1 - ty * .9
        else:
            v = np.full(tx.shape, .55)
        n = len(ramp)
        idx = np.clip((v * (n - .6) + .3).astype(int), 1, n - 1)
        col = np.array(ramp)[idx]
        s.a[ys, xs, :3] = col
        s.a[ys, xs, 3] = 255
        if contour:
            # darkest tone on the part's own edge, except toward the light (top-left), which gets a highlight rim
            pad = np.pad(m, 1)
            out_r = ~pad[1:-1, 2:] | ~pad[2:, 1:-1]   # right or below is outside
            out_l = ~pad[1:-1, :-2] | ~pad[:-2, 1:-1]  # left or above is outside
            e = m & out_r
            s.a[e, :3] = ramp[0]
            if gloss:
                g = m & out_l & ~out_r
                s.a[g, :3] = ramp[min(n - 1, 3)]
        return m

    def px(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.a[int(y), int(x)] = (*c[:3], 255)

    def ink(s):
        """Dark outer outline around everything drawn."""
        o = s.a[..., 3] > 0
        p = np.pad(o, 1)
        ring = (~o) & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:])
        s.a[ring] = INK
        return s

    def img(s):
        return Image.fromarray(s.a, 'RGBA')


def ell(cx, cy, rx, ry):
    return lambda d: d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)


def rec(x0, y0, x1, y1, r=0):
    return lambda d: d.rounded_rectangle([x0, y0, x1, y1], r, fill=255) if r else d.rectangle([x0, y0, x1, y1], fill=255)


def poly(pts):
    return lambda d: d.polygon(pts, fill=255)


def sparkle(S, x, y, c=(255, 250, 220), r=2):
    for k in range(-r, r + 1):
        S.px(x + k, y, c)
        S.px(x, y + k, c)


def steam(S, x, y):
    for j, (dx, dy) in enumerate([(0, 0), (1, -2), (0, -4), (-1, -6), (0, -8)]):
        S.px(x + dx, y + dy, (236, 246, 255))
        if j % 2:
            S.px(x + dx + 1, y + dy, (200, 220, 240))


# ---------------------------------------------------------------- goods (48px)
def bowl(S, food, garnish=None):
    S.part(S.mask(ell(24, 33, 17, 9)), CREAM, 'cyl', (.3, 0))       # bowl body
    S.part(S.mask(rec(11, 28, 37, 33)), CREAM, 'cyl', (.3, 0), gloss=False)
    S.part(S.mask(ell(24, 27, 17, 5)), CREAM, 'lin')                 # rim
    S.part(S.mask(ell(24, 27, 14, 3)), food, 'sph', (.35, .3))      # soup surface
    S.part(S.mask(ell(24, 41, 8, 2)), CREAM, 'flat', contour=False)  # foot
    for k in range(-15, 16, 6):
        S.px(24 + k, 36, ORANGE[2])                                  # painted band
        S.px(24 + k + 1, 36, ORANGE[3])
    if garnish:
        garnish(S)
    for x in (17, 24, 31):
        steam(S, x, 19)


def g_stew(S):
    bowl(S, SNOWROOT, lambda S: [S.part(S.mask(ell(x, y, 3, 2)), c, 'sph') for x, y, c in [(19, 27, SNOWROOT), (27, 26, ORANGE), (30, 28, GREEN)]])


def g_broth(S):
    bowl(S, GLOW, lambda S: [sparkle(S, x, y, GLOW[4], 1) for x, y in [(19, 27), (28, 26), (24, 28)]])


def g_roast(S):
    S.part(S.mask(lambda d: d.line([8, 40, 40, 10], fill=255, width=3)), WOOD, 'lin')   # skewer
    for k, (x, y) in enumerate([(16, 32), (24, 25), (32, 18)]):
        S.part(S.mask(ell(x, y, 7, 6)), EMBER, 'sph')
        S.px(x - 2, y - 2, EMBER[4]); S.px(x + 3, y + 2, (90, 30, 20))
    for x, y in [(12, 14), (36, 33), (20, 12)]:
        sparkle(S, x, y, (255, 200, 120), 1)


def g_tart(S):
    S.part(S.mask(ell(24, 32, 19, 9)), WOOD, 'cyl', (.3, 0))       # crust side
    S.part(S.mask(ell(24, 28, 19, 8)), CAPTAN, 'lin')               # crust rim
    S.part(S.mask(ell(24, 28, 15, 6)), MELON, 'sph', (.35, .3))      # filling
    for x, y in [(18, 27), (25, 25), (30, 29), (21, 31)]:
        sparkle(S, x, y, (255, 246, 200), 1)
    for k in range(0, 360, 30):
        a = math.radians(k)
        S.px(24 + 17 * math.cos(a), 28 + 7 * math.sin(a), CAPTAN[4])


def g_jam(S):
    S.part(S.mask(rec(13, 17, 35, 42, 4)), GLASS, 'cyl', (.25, 0))
    S.part(S.mask(rec(15, 24, 33, 40, 3)), BERRY, 'cyl', (.3, 0))
    S.part(S.mask(rec(12, 10, 36, 18, 2)), ORANGE, 'cyl', (.3, 0))   # lid
    S.part(S.mask(rec(16, 27, 32, 35, 1)), PAPER, 'flat')             # label
    for x in range(19, 30, 2):
        S.px(x, 31, BERRY[1])
    S.part(S.mask(ell(24, 31, 2, 2)), BERRY, 'sph')
    for y in range(20, 39, 3):
        S.px(16, y, GLASS[4])


def g_dried(S):
    for x, y, r in [(16, 30, 9), (31, 28, 8), (23, 20, 8)]:
        S.part(S.mask(ell(x, y, r, r - 3)), CAPTAN, 'sph')
        S.part(S.mask(ell(x, y + r - 4, 3, 2)), CREAM, 'flat')
        for k in range(-r + 3, r - 2, 3):
            S.px(x + k, y - 1, CAPTAN[0])
    S.part(S.mask(lambda d: d.line([6, 12, 42, 12], fill=255, width=1)), WOOD, 'flat', contour=False)


def g_prism(S):
    S.part(S.mask(poly([(24, 4), (36, 22), (24, 44), (12, 22)])), VIOLET, 'sph', (.35, .3))
    S.part(S.mask(poly([(24, 4), (24, 44), (12, 22)])), VIOLET, 'lin')
    S.part(S.mask(poly([(24, 8), (32, 22), (24, 22)])), [VIOLET[2], VIOLET[3], VIOLET[4], (255, 255, 255), (255, 255, 255)], 'flat', contour=False)
    for k, c in enumerate([(255, 120, 140), (255, 200, 110), (140, 240, 160), (110, 200, 255)]):
        for j in range(5):
            S.px(37 + j, 26 + k + j // 2, c)
    sparkle(S, 9, 10, (255, 250, 230), 2)


def fish(S, ramp, fin, spots=None, glow=None):
    S.part(S.mask(poly([(35, 24), (45, 14), (43, 24), (45, 34)])), fin, 'lin')          # tail
    S.part(S.mask(ell(22, 24, 15, 9)), ramp, 'sph', (.3, .25))                          # body
    S.part(S.mask(poly([(16, 16), (26, 9), (28, 17)])), fin, 'lin')                     # dorsal fin
    S.part(S.mask(poly([(20, 28), (26, 34), (28, 28)])), fin, 'lin')                    # pectoral
    S.part(S.mask(ell(13, 22, 2, 2)), [(20, 20, 30)] * 3 + [(240, 240, 255)] * 2, 'sph', contour=False)
    S.px(12, 21, (255, 255, 255))
    for x in range(10, 32, 3):
        S.px(x, 27, ramp[1])
    if spots:
        for x, y in spots:
            S.px(x, y, ramp[4]); S.px(x + 1, y, ramp[3])
    if glow:
        for x, y in glow:
            sparkle(S, x, y, (220, 255, 240), 1)


def g_frostfin(S): fish(S, FISH1, ICE, spots=[(20, 20), (25, 22), (29, 19)])


def g_glass(S):
    fish(S, FISH2, GLASS)
    for x in range(14, 30, 4):            # visible bones through glassy body
        for y in range(19, 30):
            if (y + x) % 3 == 0:
                S.px(x, y, GLASS[1])


def g_eel(S):
    pts = [(6 + k * 2.2, 24 + 7 * math.sin(k * .5)) for k in range(18)]
    for i, (x, y) in enumerate(pts):
        S.part(S.mask(ell(x, y, 4.5 - i * .12, 4.5 - i * .12)), EEL, 'sph', contour=False)
    m = S.a[..., 3] > 0
    S.part(m, EEL, 'lin')
    for i in range(0, 18, 3):
        x, y = pts[i]
        S.px(x, y - 3, (255, 140, 220)); S.px(x + 1, y - 3, (140, 255, 220))
    S.part(S.mask(ell(6, 24, 4, 4)), EEL, 'sph')
    S.px(5, 23, (255, 255, 255))
    sparkle(S, 40, 10, (180, 255, 220), 2)


def g_rod(S):
    S.part(S.mask(lambda d: d.line([8, 42, 38, 8], fill=255, width=3)), CREAM, 'lin')     # bone rod
    for k in range(4):
        S.part(S.mask(ell(11 + k * 8, 39 - k * 9, 2.5, 2.5)), CREAM, 'sph')           # knuckles
    S.part(S.mask(rec(6, 36, 14, 44, 2)), WOOD, 'cyl')                                  # grip wrap
    for y in range(9, 34):
        S.px(39, y, (220, 236, 250))                                                     # line
    S.part(S.mask(lambda d: d.arc([33, 31, 43, 41], 0, 200, fill=255, width=2)), GREY, 'flat')  # hook
    S.part(S.mask(ell(39, 24, 3, 3)), EMBER, 'sph')                                      # bobber


def g_chip(S):
    S.part(S.mask(rec(8, 10, 40, 38, 2)), GREEN, 'lin')
    S.part(S.mask(rec(18, 18, 30, 30, 1)), GREY, 'lin')
    for k in range(10, 40, 4):
        for y in (8, 39):
            S.px(k, y, GOLD[3])
    for x, y in [(12, 14), (34, 34), (12, 34)]:
        S.px(x, y, GOLD[3])
    sparkle(S, 23, 23, (180, 255, 210), 1)


def g_chart(S):
    S.part(S.mask(rec(9, 8, 39, 40, 1)), PAPER, 'lin')
    S.part(S.mask(rec(6, 6, 12, 42, 2)), WOOD, 'cyl')
    S.part(S.mask(rec(36, 6, 42, 42, 2)), WOOD, 'cyl')
    pts = [(16, 34), (21, 26), (27, 28), (32, 16)]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for t in np.linspace(0, 1, 12):
            S.px(round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t), (200, 70, 60))
    for x, y in pts:
        sparkle(S, x, y, (60, 80, 170), 1)


def g_trinket(S):
    S.part(S.mask(ell(24, 26, 14, 14)), GOLD, 'sph')
    S.part(S.mask(ell(24, 26, 8, 8)), TEAL, 'sph', (.3, .3))
    S.part(S.mask(rec(21, 6, 27, 13, 2)), GOLD, 'cyl')
    sparkle(S, 38, 12, (255, 250, 220), 2)


def g_letter(S):
    S.part(S.mask(ell(24, 26, 17, 13)), GREY, 'sph')
    for x, y in [(17, 22), (24, 27), (31, 23), (21, 31), (28, 32)]:
        S.px(x, y, (200, 180, 255)); S.px(x + 1, y, (160, 140, 230))


def goods():
    fns = [g_stew, g_broth, g_roast, g_tart, g_jam, g_dried, g_prism, g_frostfin, g_glass, g_eel, g_rod, g_chip, g_chart, g_trinket, g_letter]
    o = Image.new('RGBA', (48 * len(fns), 48))
    for i, f in enumerate(fns):
        S = Sprite(48, 48)
        f(S)
        o.alpha_composite(S.ink().img(), (i * 48, 0))
    o.save('assets/goods.png')
    return o


# ---------------------------------------------------------------- machines (112px cells, drawn at half size)
def shadow(S, cx, cy, rx, ry):
    m = S.mask(ell(cx, cy, rx, ry))
    S.a[m] = (20, 26, 60, 90)


def plinth(S, cx, y, w):
    S.part(S.mask(rec(cx - w, y - 6, cx + w, y + 4, 3)), STEEL, 'lin')
    for x in range(cx - w + 4, cx + w - 2, 7):
        S.px(x, y - 1, STEEL[4]); S.px(x, y, STEEL[0])


def m_jar(S, ready):
    shadow(S, 56, 100, 34, 8)
    plinth(S, 56, 98, 30)
    S.part(S.mask(rec(30, 34, 82, 92, 10)), GLASS, 'cyl', (.25, 0))
    fill = BERRY if ready else [(40, 50, 110), (60, 80, 150), (90, 120, 190), (130, 160, 220), (180, 200, 240)]
    S.part(S.mask(rec(34, 54 if ready else 70, 78, 88, 8)), fill, 'cyl', (.3, 0))
    if not ready:
        for x, y in [(42, 64), (56, 60), (68, 66), (50, 56)]:
            S.part(S.mask(ell(x, y, 5, 5)), BERRY, 'sph')                               # whole berries waiting
    S.part(S.mask(rec(26, 24, 86, 38, 4)), ORANGE, 'cyl', (.3, 0))                     # lid
    S.part(S.mask(rec(50, 14, 62, 26, 3)), ORANGE, 'cyl', (.3, 0))                     # knob
    S.part(S.mask(rec(40, 62, 72, 80, 2)), PAPER, 'flat')                               # label
    S.part(S.mask(ell(56, 71, 5, 5)), BERRY, 'sph')
    for y in range(40, 88, 6):
        S.px(36, y, GLASS[4]); S.px(37, y + 1, GLASS[4])
    if ready:
        for x, y in [(30, 14), (84, 10), (96, 30), (18, 34)]:
            sparkle(S, x, y, (255, 240, 170), 3)


def m_rack(S, ready):
    shadow(S, 56, 102, 40, 8)
    for x in (22, 88):
        S.part(S.mask(rec(x - 4, 20, x + 4, 100, 2)), WOOD, 'cyl')                     # posts
    S.part(S.mask(rec(14, 14, 98, 22, 3)), WOOD, 'lin')                                  # top beam
    for y in (42, 64, 86):
        S.part(S.mask(rec(20, y, 92, y + 4, 1)), WOOD, 'lin')                           # shelves
        for k, x in enumerate(range(30, 88, 14)):
            if ready:
                S.part(S.mask(ell(x, y - 4, 6, 4)), CAPTAN, 'sph')
                S.px(x - 2, y - 5, CAPTAN[0])
            else:
                S.part(S.mask(ell(x, y - 5, 6, 5)), GLOW, 'sph')
                S.px(x - 2, y - 7, GLOW[4])
    S.part(S.mask(lambda d: d.line([30, 20, 30, 38], fill=255, width=1)), GREY, 'flat', contour=False)
    if not ready:
        for x, y in [(12, 30), (100, 50), (60, 30)]:
            sparkle(S, x, y, (190, 255, 240), 2)
    else:
        for x, y in [(14, 6), (98, 4)]:
            sparkle(S, x, y, (255, 240, 170), 3)


def m_press(S, ready):
    shadow(S, 56, 102, 38, 8)
    S.part(S.mask(rec(20, 60, 92, 100, 6)), STEEL, 'lin')                               # base
    S.part(S.mask(rec(26, 18, 36, 64, 2)), GREY, 'cyl')                                   # columns
    S.part(S.mask(rec(76, 18, 86, 64, 2)), GREY, 'cyl')
    S.part(S.mask(rec(20, 10, 92, 24, 4)), ORANGE, 'lin')                                # top beam
    S.part(S.mask(rec(48, 22, 64, 44, 2)), STEEL, 'cyl')                                  # piston
    S.part(S.mask(rec(40, 42, 72, 50, 2)), ORANGE, 'lin')                                # plate
    S.part(S.mask(rec(30, 64, 82, 76, 3)), GREY, 'lin')                                   # anvil
    S.part(S.mask(rec(34, 82, 78, 94, 2)), [(20, 30, 40), (24, 40, 50), (30, 60, 70), (40, 90, 96), (60, 120, 120)], 'flat')  # window
    for k, c in enumerate([(255, 120, 120), (255, 210, 120), (120, 240, 160)]):
        S.part(S.mask(ell(42 + k * 14, 88, 3, 3)), [c] * 5, 'flat', contour=False)
    if ready:
        S.part(S.mask(poly([(56, 48), (66, 60), (56, 70), (46, 60)])), VIOLET, 'sph')
        for x, y in [(16, 40), (96, 36), (56, 4)]:
            sparkle(S, x, y, (255, 240, 170), 3)
    else:
        for x, y in [(46, 58), (56, 56), (66, 58)]:
            S.part(S.mask(poly([(x, y - 5), (x + 4, y), (x, y + 4), (x - 4, y)])), VIOLET, 'sph')
        S.part(S.mask(ell(70, 58, 4, 3)), EMBER, 'sph')


def m_hole(S):
    S.part(S.mask(ell(56, 74, 40, 20)), ICE, 'lin')
    S.part(S.mask(ell(56, 74, 28, 12)), [(8, 22, 50), (12, 34, 72), (18, 52, 100), (30, 80, 130), (60, 120, 170)], 'sph', (.5, .8), gloss=False)
    for k in range(0, 360, 40):
        a = math.radians(k)
        S.part(S.mask(ell(56 + 38 * math.cos(a), 74 + 18 * math.sin(a), 5, 3)), ICE, 'sph')
    for x, y in [(44, 72), (64, 78)]:
        S.px(x, y, (140, 200, 240)); S.px(x + 1, y, (100, 160, 210))
    S.part(S.mask(rec(88, 40, 92, 74, 1)), WOOD, 'cyl')                                  # a little marker stick
    S.part(S.mask(poly([(92, 40), (104, 45), (92, 50)])), ORANGE, 'lin')


def machines():
    old = Image.open('assets/machines.png').convert('RGBA')
    cell = old.height  # 56 in the old sheet, 112 after a previous run
    o = Image.new('RGBA', (112 * len(SPOTS), 112))
    for i, name in enumerate(SPOTS):
        S = Sprite(112, 112)
        k = name.replace('Ready', '')
        if k in ('jar', 'rack', 'press'):
            {'jar': m_jar, 'rack': m_rack, 'press': m_press}[k](S, name.endswith('Ready'))
            o.alpha_composite(S.ink().img(), (i * 112, 0))
        elif name == 'hole':
            m_hole(S)
            o.alpha_composite(S.ink().img(), (i * 112, 0))
        else:
            piece = old.crop((i * cell, 0, (i + 1) * cell, cell))
            if cell != 112:
                piece = piece.resize((112, 112), Image.NEAREST)
            o.alpha_composite(piece, (i * 112, 0))
    o.save('assets/machines.png')
    return o


if __name__ == '__main__':
    os.chdir(os.path.join(os.path.dirname(__file__), '..'))
    goods()
    machines()
