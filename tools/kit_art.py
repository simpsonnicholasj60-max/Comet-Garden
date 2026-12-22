"""New gear in the game's pixel style (same palette as the concept sprites: cream casing, orange trim, teal cells,
dark plum outline). Drawn at 52px and doubled, like the other 104px icons.
Output assets/kit.png: 104px cells - 0 battery, 1 radar pylon, 2 wrist map tool, 3 battery (empty).
Run: python3 tools/kit_art.py"""
import numpy as np
from PIL import Image
S = 52
INK = (36, 20, 34)
CREAM = [(150, 132, 112), (196, 180, 152), (226, 212, 184), (246, 238, 220)]
ORANGE = [(150, 62, 30), (205, 98, 40), (236, 132, 60), (252, 176, 104)]
TEAL = [(18, 92, 98), (34, 160, 160), (80, 222, 214), (190, 255, 248)]
GREY = [(52, 56, 72), (84, 90, 110), (122, 130, 150), (170, 178, 196)]
def canvas(): return np.zeros((S, S, 4), np.uint8)
def rect(a, x0, y0, x1, y1, ramp, shade='h'):
    """filled box shaded across (h) or down (v): dark edge, light middle"""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            t = (x - x0) / max(1, x1 - x0) if shade == 'h' else (y - y0) / max(1, y1 - y0)
            k = 0 if t > .85 else 1 if t > .6 else 3 if .12 < t < .3 else 2
            a[y, x, :3] = ramp[k]; a[y, x, 3] = 255
def outline(a):
    al = a[..., 3] > 0
    n = np.zeros_like(al)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): n |= np.roll(np.roll(al, dy, 0), dx, 1)
    e = n & ~al; a[e, :3] = INK; a[e, 3] = 255
def px(a, x, y, c): a[y, x, :3] = c; a[y, x, 3] = 255
def save(cells, path):
    o = Image.new('RGBA', (104 * len(cells), 104), (0, 0, 0, 0))
    for i, c in enumerate(cells):
        im = Image.fromarray(c, 'RGBA').resize((104, 104), Image.NEAREST); o.alpha_composite(im, (i * 104, 0))
    o.save(path)
def battery(full=True):
    a = canvas()
    rect(a, 21, 5, 30, 8, GREY)                 # terminal
    rect(a, 15, 9, 36, 13, GREY)                # top cap
    rect(a, 14, 14, 37, 44, CREAM)              # casing
    rect(a, 14, 17, 37, 19, ORANGE)             # orange band
    rect(a, 14, 41, 37, 44, GREY)               # base cap
    rect(a, 19, 22, 32, 38, [INK, INK, INK, INK])
    for i in range(4):                          # charge bars in the teal window
        y = 35 - i * 4
        on = full or i == 0
        rect(a, 21, y, 30, y + 2, TEAL if on else [(40, 44, 60)] * 4, 'v')
    for x in range(16, 18):
        for y in range(21, 40): px(a, x, y, CREAM[3])
    px(a, 34, 11, GREY[3]); px(a, 33, 11, GREY[3])
    outline(a); return a
def pylon():
    a = canvas()
    for i in range(14):                         # tripod legs
        px(a, 17 - i // 2, 34 + i, GREY[1]); px(a, 18 - i // 2, 34 + i, GREY[2])
        px(a, 34 + i // 2, 34 + i, GREY[1]); px(a, 33 + i // 2, 34 + i, GREY[0])
    rect(a, 24, 24, 28, 47, GREY)              # middle leg / mast foot
    rect(a, 22, 14, 30, 36, CREAM)             # mast
    rect(a, 22, 26, 30, 28, ORANGE)
    rect(a, 23, 31, 29, 34, [INK] * 4); rect(a, 24, 32, 28, 33, TEAL, 'v')
    for y in range(4, 14):                     # dish
        w = int(2 + (13 - y) * 1.1)
        for x in range(26 - w, 26 + w): px(a, x, y, CREAM[3] if y < 6 else CREAM[2] if x < 26 else CREAM[1])
    rect(a, 25, 10, 27, 14, GREY); rect(a, 25, 1, 26, 4, GREY); px(a, 25, 0, TEAL[3]); px(a, 26, 0, TEAL[2])
    outline(a)
    for r, al in ((7, 60), (11, 35)):          # radar rings
        for t in np.linspace(-.9, .9, 40):
            x, y = int(26 + r * np.cos(t - 1.57) * 1.6), int(6 + r * np.sin(t - 1.57) * .5 + r * .2)
            if 0 <= x < S and 0 <= y < S and a[y, x, 3] == 0: a[y, x] = (*TEAL[3], al + 120)
    return a
def maptool():
    a = canvas()
    rect(a, 8, 22, 43, 34, [(60, 40, 56), (84, 58, 76), (110, 80, 96), (130, 98, 112)], 'v')   # strap
    rect(a, 14, 14, 37, 40, CREAM)             # module
    rect(a, 14, 14, 37, 16, ORANGE)
    rect(a, 17, 19, 34, 36, [INK] * 4)
    rect(a, 18, 20, 33, 35, [(14, 60, 70)] * 4)
    for (x0, y0, x1, y1) in ((19, 30, 24, 33), (25, 22, 31, 26), (20, 23, 23, 26)):           # map shapes
        rect(a, x0, y0, x1, y1, TEAL, 'v')
    for y in range(21, 35, 3):
        for x in range(19, 33, 3): px(a, x, y, TEAL[1])
    px(a, 27, 29, ORANGE[3]); px(a, 28, 29, ORANGE[3]); px(a, 27, 30, ORANGE[2])
    rect(a, 38, 24, 40, 30, GREY)              # button
    outline(a); return a
save([battery(), pylon(), maptool(), battery(False)], 'assets/kit.png')
