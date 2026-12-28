"""Art for Mossburrow's quests and the new daily systems, in the game's soft outlined pixel style.
Output:
  assets/goods.png    - 40px item icons (drawn at 20px, doubled), see GOODS
  assets/foes2.png    - 56x40 frames: spitter x3, burrower mound, burrower up x2
  assets/machines.png - 56x56 cells, see SPOTS
Run: python3 tools/village_art.py"""
import math, sys, os
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from crop_art import blob, line, put, leaf, outline, LEAF, FROST

GOODS = ['Stew', 'Broth', 'Roast', 'Tart', 'Jam', 'DriedCap', 'Prism', 'Frostfin', 'Glassfish', 'Auroraeel',
         'Rod', 'Chip', 'Chart', 'Trinket', 'Letter']
SPOTS = ['jar', 'jarReady', 'rack', 'rackReady', 'press', 'pressReady', 'hole', 'chest', 'chestOpen', 'meteor',
         'statue', 'down', 'up', 'sparkle', 'mound', 'pebble']
CREAM = [(150, 132, 112), (196, 180, 152), (226, 212, 184), (246, 238, 220)]
ORANGE = [(150, 62, 30), (205, 98, 40), (236, 132, 60), (252, 176, 104)]
GREY = [(52, 56, 72), (84, 90, 110), (122, 130, 150), (170, 178, 196)]
WOOD = [(70, 40, 26), (112, 70, 42), (150, 100, 60), (190, 140, 90)]
GLASS = [(70, 110, 140), (120, 170, 200), (180, 220, 240), (236, 250, 255)]
VIOLET = [(70, 40, 120), (130, 80, 200), (180, 130, 240), (230, 210, 255)]
STONE = [(60, 58, 80), (96, 94, 120), (136, 134, 160), (186, 184, 206)]
TEAL = [(18, 92, 98), (34, 160, 160), (80, 222, 214), (190, 255, 248)]


def c(w=20, h=20): return np.zeros((h, w, 4), np.uint8)


def rect(a, x0, y0, x1, y1, ramp):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            t = (x - x0) / max(1, x1 - x0)
            put(a, x, y, ramp[0 if t > .85 else 1 if t > .6 else 3 if .1 < t < .3 else 2])


def bowl(a, ramp_food, steam=True):
    blob(a, 10, 12, 7, 3, ramp_food)
    for x in range(3, 18):
        d = abs(x - 10) / 7
        for y in range(12, 12 + int(5 * math.sqrt(max(0, 1 - d * d))) + 1):
            put(a, x, y, CREAM[3 if x < 8 else 2 if x < 13 else 1])
    line(a, 6, 17, 14, 17, CREAM[0])
    if steam:
        for k, x in enumerate((7, 10, 13)):
            for j in range(4): put(a, x + (j + k) % 2, 7 - j, (236, 240, 255), 170)


def fish(a, body, fin, spots=None):
    blob(a, 9, 10, 7, 3.6, body)
    for y in range(6, 15):
        put(a, 16 + abs(y - 10) // 2, y, fin[1]); put(a, 17 + abs(y - 10) // 2, y, fin[0])
    line(a, 8, 6, 11, 6, fin[1])
    put(a, 4, 9, (20, 20, 30)); put(a, 4, 8, (255, 255, 255))
    for (x, y) in spots or []: put(a, x, y, fin[2])


def goods():
    out = {}
    a = c(); bowl(a, [(70, 46, 110), (150, 110, 190), (200, 170, 230), (236, 220, 250)]); out['Stew'] = a
    a = c(); bowl(a, [(20, 96, 120), (60, 190, 210), (140, 240, 250), (220, 255, 255)]); out['Broth'] = a
    a = c()
    line(a, 3, 16, 17, 6, (120, 90, 60), 2)
    for (x, y) in [(6, 13), (10, 11), (14, 8)]: blob(a, x, y, 2.6, 3.2, ORANGE)
    out['Roast'] = a
    a = c(); blob(a, 10, 13, 8, 4, WOOD)
    blob(a, 10, 11, 7, 3, [(16, 20, 60), (36, 52, 126), (64, 92, 190), (140, 170, 240)])
    for (x, y) in [(7, 10), (11, 9), (13, 12)]: put(a, x, y, (255, 226, 110))
    out['Tart'] = a
    a = c(); rect(a, 5, 7, 15, 17, GLASS); rect(a, 6, 10, 14, 16, [(40, 50, 120), (70, 90, 190), (110, 140, 230), (180, 200, 255)])
    rect(a, 4, 4, 16, 6, ORANGE); out['Jam'] = a
    a = c()
    for k, (x, y) in enumerate([(6, 8), (13, 9), (9, 14)]):
        blob(a, x, y, 3.6, 2.4, [(120, 110, 80), (170, 160, 120), (210, 200, 160), (240, 236, 210)])
        put(a, x, y + 3, (150, 140, 110))
    out['DriedCap'] = a
    a = c()
    pts = [(10, 2), (16, 9), (13, 17), (7, 17), (4, 9)]
    for y in range(20):
        for x in range(20):
            inside = all((pts[(i + 1) % 5][0] - pts[i][0]) * (y - pts[i][1]) - (pts[(i + 1) % 5][1] - pts[i][1]) * (x - pts[i][0]) >= 0 for i in range(5))
            if inside: put(a, x, y, VIOLET[3 if x + y < 18 else 2 if x < 11 else 1])
    for (x, y, col) in [(9, 6, (255, 160, 200)), (12, 10, (150, 255, 240)), (8, 12, (255, 240, 160))]: put(a, x, y, col)
    out['Prism'] = a
    a = c(); fish(a, [(40, 80, 120), (90, 150, 200), (160, 210, 240), (230, 250, 255)], [(40, 90, 140), (90, 160, 210), (200, 240, 255)]); out['Frostfin'] = a
    a = c(); fish(a, [(120, 170, 190), (180, 230, 240), (220, 250, 255), (255, 255, 255)], [(110, 180, 200), (170, 240, 250), (255, 255, 255)], [(8, 10), (11, 9)]); out['Glassfish'] = a
    a = c()
    for x in range(2, 18):
        y = 10 + math.sin(x * .7) * 3
        hue = [(80, 230, 150), (100, 200, 240), (200, 120, 240)][x % 3]
        blob(a, x, y, 1.6, 2.2, [tuple(v // 2 for v in hue), hue, tuple(min(255, v + 50) for v in hue)])
    put(a, 3, 8, (20, 20, 30)); out['Auroraeel'] = a
    a = c(); line(a, 3, 18, 15, 3, WOOD[2], 2); line(a, 15, 3, 17, 12, (220, 230, 240))
    blob(a, 17, 13, 1.5, 1.5, [(200, 60, 50), (240, 100, 80), (255, 170, 150)]); blob(a, 6, 15, 2.2, 2.2, GREY); out['Rod'] = a
    a = c(); rect(a, 3, 5, 16, 15, [(20, 60, 40), (30, 110, 70), (50, 150, 90), (90, 200, 130)])
    for x in range(4, 16, 2): put(a, x, 16, (230, 200, 100)); put(a, x, 4, (230, 200, 100))
    rect(a, 7, 8, 12, 12, GREY); out['Chip'] = a
    a = c(); rect(a, 3, 3, 16, 16, [(140, 120, 80), (200, 180, 130), (230, 214, 170), (246, 236, 200)])
    for (x, y) in [(6, 6), (12, 8), (8, 12), (14, 13), (5, 14)]: put(a, x, y, (60, 70, 140))
    line(a, 6, 6, 12, 8, (200, 90, 60)); line(a, 12, 8, 8, 12, (200, 90, 60)); out['Chart'] = a
    a = c(); blob(a, 10, 11, 6, 5, [(120, 80, 30), (200, 150, 60), (240, 200, 100), (255, 240, 180)])
    blob(a, 10, 10, 2.5, 2.5, [(30, 120, 140), (60, 200, 220), (180, 255, 255)]); out['Trinket'] = a
    a = c(); blob(a, 10, 11, 8, 6, STONE)
    for (x, y) in [(6, 9), (9, 11), (12, 9), (14, 12), (7, 13)]: put(a, x, y, (255, 230, 170))
    out['Letter'] = a
    o = Image.new('RGBA', (40 * len(GOODS), 40), (0, 0, 0, 0))
    for i, k in enumerate(GOODS):
        o.alpha_composite(Image.fromarray(outline(out[k]), 'RGBA').resize((40, 40), Image.NEAREST), (i * 40, 0))
    o.save('assets/goods.png')


SPIKE = [(200, 60, 140), (240, 110, 180), (255, 190, 220)]
SHELL = [(50, 30, 80), (90, 60, 140), (130, 100, 190), (180, 160, 230)]


def spitter(f):
    a = c(56, 40)
    bob = [0, 1, 0][f]
    blob(a, 26, 26 + bob, 13, 8, SHELL)
    blob(a, 40, 22 + bob, 7, 6, SHELL)                   # head with a swollen throat sac
    blob(a, 43, 25 + bob, 4, 3.5, [(30, 120, 140), (60, 200, 220), (150, 250, 255), (230, 255, 255)])
    put(a, 42, 19 + bob, (255, 240, 120)); put(a, 43, 19 + bob, (255, 240, 120))
    for k, x in enumerate(range(16, 36, 6)):
        line(a, x, 33 + bob, x - 2 + (k + f) % 3, 37, SHELL[0])
    for x, h in [(20, 6), (26, 8), (32, 5)]:
        line(a, x, 19 + bob, x + 1, 19 + bob - h, (120, 230, 255))
    return a


def burrower(f):
    a = c(56, 40)
    if f == 0:   # a moving mound of snow and rubble
        blob(a, 28, 32, 16, 6, [(120, 130, 170), (180, 190, 220), (220, 230, 250), (250, 252, 255)])
        for x in (18, 26, 35): blob(a, x, 30, 2.5, 2, STONE)
        return a
    up = 4 if f == 1 else 0
    blob(a, 28, 35, 18, 4, [(120, 130, 170), (180, 190, 220), (220, 230, 250), (250, 252, 255)])
    blob(a, 28, 22 + up, 9, 12, [(110, 50, 40), (170, 80, 60), (210, 120, 90), (240, 180, 150)])
    for y in range(14 + up, 32, 4): line(a, 21, y, 35, y, (120, 56, 44))
    blob(a, 28, 13 + up, 7, 4, [(60, 20, 20), (120, 30, 40), (200, 60, 70), (255, 120, 120)])  # open jaws
    for x in (23, 26, 30, 33): put(a, x, 12 + up, (250, 250, 240))
    put(a, 24, 17 + up, (255, 240, 120)); put(a, 32, 17 + up, (255, 240, 120))
    return a


def foes2():
    frames = [spitter(0), spitter(1), spitter(2), burrower(0), burrower(1), burrower(2)]
    o = Image.new('RGBA', (56 * len(frames), 40), (0, 0, 0, 0))
    for i, a in enumerate(frames): o.alpha_composite(Image.fromarray(outline(a), 'RGBA'), (i * 56, 0))
    o.save('assets/foes2.png')


def spot(kind):
    a = c(56, 56)
    shadow = [(40, 44, 80), (40, 44, 80), (40, 44, 80), (40, 44, 80)]
    if kind in ('jar', 'jarReady'):
        blob(a, 28, 50, 16, 4, shadow)
        rect(a, 14, 18, 42, 50, GLASS)
        rect(a, 16, 42 if kind == 'jar' else 22, 40, 48, [(40, 50, 120), (70, 90, 190), (110, 140, 230), (180, 200, 255)])
        rect(a, 12, 12, 44, 17, ORANGE)
        if kind == 'jarReady':
            for (x, y) in [(20, 7), (28, 4), (36, 7)]: blob(a, x, y, 1.5, 1.5, [(255, 220, 100), (255, 240, 160), (255, 255, 230)])
    elif kind in ('rack', 'rackReady'):
        blob(a, 28, 51, 20, 4, shadow)
        for x in (8, 46): line(a, x, 14, x, 50, WOOD[1], 3)
        for y in (18, 30, 42): line(a, 8, y, 48, y, WOOD[2], 2)
        cap = [(120, 110, 80), (170, 160, 120), (210, 200, 160), (240, 236, 210)] if kind == 'rackReady' else [(20, 96, 120), (60, 190, 210), (140, 240, 250), (220, 255, 255)]
        for y in (18, 30, 42):
            for x in (16, 28, 40): blob(a, x, y + 3, 3.5, 2.6, cap)
    elif kind in ('press', 'pressReady'):
        blob(a, 28, 51, 20, 4, shadow)
        rect(a, 10, 30, 46, 50, GREY); rect(a, 14, 8, 42, 14, GREY)
        for x in (14, 40): line(a, x, 14, x, 30, GREY[2], 3)
        rect(a, 22, 15, 34, 24, ORANGE)
        rect(a, 18, 32, 38, 40, [(40, 20, 70), (70, 40, 120), (100, 60, 160), (140, 100, 200)])
        if kind == 'pressReady':
            blob(a, 28, 36, 5, 4, VIOLET)
            for (x, y) in [(18, 26), (38, 26), (28, 28)]: put(a, x, y, (255, 200, 240))
    elif kind == 'hole':
        blob(a, 28, 34, 22, 12, [(150, 190, 230), (190, 225, 250), (220, 240, 255), (245, 252, 255)])
        blob(a, 28, 34, 12, 6, [(10, 30, 70), (20, 50, 110), (30, 70, 140), (60, 110, 180)])
        for (x, y) in [(10, 30), (44, 38), (16, 42)]: blob(a, x, y, 3, 2, STONE)
    elif kind in ('chest', 'chestOpen'):
        blob(a, 28, 50, 18, 4, shadow)
        rect(a, 10, 28, 46, 50, [(60, 40, 90), (100, 70, 150), (140, 100, 200), (190, 160, 240)])
        rect(a, 10, 26, 46, 29, ORANGE)
        if kind == 'chest':
            blob(a, 28, 25, 18, 6, [(60, 40, 90), (100, 70, 150), (140, 100, 200), (190, 160, 240)]); rect(a, 25, 27, 31, 34, ORANGE)
        else:
            rect(a, 12, 8, 44, 24, [(60, 40, 90), (100, 70, 150), (140, 100, 200), (190, 160, 240)])
            for (x, y) in [(18, 24), (28, 22), (38, 24)]: blob(a, x, y, 3, 3, [(200, 150, 40), (250, 210, 80), (255, 240, 170)])
    elif kind == 'meteor':
        blob(a, 28, 44, 24, 9, [(40, 30, 40), (80, 60, 60), (120, 90, 80), (160, 130, 110)])
        blob(a, 28, 34, 13, 11, [(30, 26, 40), (60, 50, 70), (90, 80, 110), (140, 130, 170)])
        for (x, y) in [(23, 30), (32, 36), (27, 40)]: blob(a, x, y, 2.5, 2.5, [(200, 80, 30), (255, 150, 60), (255, 230, 160)])
    elif kind == 'statue':
        blob(a, 28, 52, 16, 3, shadow)
        rect(a, 16, 44, 40, 52, STONE)
        blob(a, 28, 34, 12, 9, VIOLET)
        blob(a, 36, 28, 5, 5, VIOLET)
        for x in (20, 25, 30, 35): line(a, x, 40, x, 44, VIOLET[0])
        put(a, 38, 27, (255, 255, 255))
    elif kind in ('down', 'up'):
        blob(a, 28, 34, 22, 14, [(20, 14, 30), (40, 30, 60), (60, 50, 90), (90, 80, 120)])
        blob(a, 28, 36, 16, 9, [(4, 2, 10), (8, 6, 16), (12, 10, 24), (20, 16, 34)])
        for k in range(5): line(a, 14 + k * 7, 26, 16 + k * 7, 46, WOOD[2])
        col = (120, 255, 200) if kind == 'up' else (255, 160, 80)
        for k in range(3):
            y = (8 + k * 5) if kind == 'up' else (4 + k * 5)
            line(a, 28 - 3, y + (3 if kind == 'up' else 0), 28, y + (0 if kind == 'up' else 3), col); line(a, 28, y + (0 if kind == 'up' else 3), 31, y + (3 if kind == 'up' else 0), col)
    elif kind == 'sparkle':
        blob(a, 28, 44, 8, 3, shadow)
        blob(a, 28, 38, 6, 5, [(120, 80, 30), (200, 150, 60), (240, 200, 100), (255, 240, 180)])
        for (x, y) in [(18, 26), (38, 24), (28, 18), (22, 34), (36, 32)]:
            line(a, x - 2, y, x + 2, y, (255, 255, 220)); line(a, x, y - 2, x, y + 2, (255, 255, 220))
    elif kind == 'mound':
        blob(a, 28, 40, 18, 9, [(150, 170, 210), (200, 215, 240), (230, 240, 252), (250, 252, 255)])
        rect(a, 24, 30, 32, 36, WOOD)
    elif kind == 'pebble':
        blob(a, 28, 46, 10, 3, shadow)
        blob(a, 28, 40, 9, 7, STONE)
        for (x, y) in [(24, 38), (28, 40), (32, 37), (26, 43)]: put(a, x, y, (255, 230, 170))
    return a


def machines():
    o = Image.new('RGBA', (56 * len(SPOTS), 56), (0, 0, 0, 0))
    for i, k in enumerate(SPOTS): o.alpha_composite(Image.fromarray(outline(spot(k)), 'RGBA'), (i * 56, 0))
    o.save('assets/machines.png')


if __name__ == '__main__':
    goods(); foes2(); machines()
    print('goods', GOODS); print('spots', SPOTS)
