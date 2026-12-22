# Furniture gifts from Mossburrow, drawn as outlined pixel art to sit beside assets/furniture.png in the habitat.
# Each piece is drawn on a 64x64 grid, outlined, then scaled x4. Writes assets/gifts.png and prints the crops.
from PIL import Image, ImageDraw
import json

S = 64
OUT = (42, 31, 58, 255)

def cell():
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)

def outline(im):
    px = im.load()
    src = im.copy().load()
    for y in range(S):
        for x in range(S):
            if src[x, y][3]:
                continue
            if any(0 <= x + dx < S and 0 <= y + dy < S and src[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[x, y] = OUT
    return im

def moss_pouf():
    im, d = cell()
    d.ellipse((10, 30, 54, 60), fill='#3f8f4e')
    d.ellipse((12, 28, 52, 54), fill='#5fb35f')
    d.ellipse((18, 30, 44, 44), fill='#7fd06e')
    for x, y in ((20, 36), (30, 33), (40, 38), (26, 44), (36, 46), (46, 44)):
        d.point((x, y), fill='#b8f08a'); d.point((x + 1, y), fill='#b8f08a')
    for x, y in ((24, 40), (38, 42), (31, 48)):
        d.rectangle((x, y, x + 1, y + 1), fill='#ff9ad9')
    d.rectangle((14, 54, 50, 58), fill='#2e6b3c')
    return im

def lichen_lamp():
    im, d = cell()
    d.ellipse((20, 54, 44, 62), fill='#6b6478')
    d.rectangle((22, 52, 42, 58), fill='#8a8296')
    d.rectangle((29, 28, 35, 54), fill='#d8d0e8'); d.rectangle((29, 28, 30, 54), fill='#f3eefa')
    d.ellipse((12, 10, 52, 34), fill='#2fbfae')
    d.ellipse((16, 10, 48, 28), fill='#50f5ed')
    d.ellipse((22, 12, 36, 20), fill='#b8fff6')
    for x in (16, 24, 32, 40, 48):
        d.rectangle((x - 1, 30, x, 32), fill='#9bf4e8')
    return im

def shell_stool():
    im, d = cell()
    d.ellipse((12, 34, 52, 50), fill='#8f8a9e')
    d.rectangle((16, 42, 48, 58), fill='#6f6a80')
    d.ellipse((16, 52, 48, 62), fill='#5a5568')
    d.ellipse((14, 30, 50, 46), fill='#c8c3d6')
    for x in range(18, 48, 6):
        d.line((x, 33, x + 2, 44), fill='#9e98b0')
    d.ellipse((22, 32, 34, 37), fill='#ecebf5')
    for x in range(20, 46, 7):
        d.line((x, 46, x, 56), fill='#58536a')
    return im

def crystal_sculpture():
    im, d = cell()
    d.rectangle((16, 48, 48, 60), fill='#7b6a86'); d.rectangle((16, 48, 48, 50), fill='#a593b0')
    d.rectangle((20, 52, 22, 56), fill='#5d4e68'); d.rectangle((42, 52, 44, 56), fill='#5d4e68')
    for pts, c, h in (((24, 48), '#7a4fd0', 30), ((32, 48), '#9d6cf0', 42), ((40, 48), '#7a4fd0', 26)):
        x, y = pts
        d.polygon([(x - 6, y), (x, y - h), (x + 6, y)], fill=c)
        d.polygon([(x - 2, y), (x, y - h + 4), (x + 1, y)], fill='#d9b8ff')
    d.rectangle((31, 8, 32, 10), fill='#f3e6ff')
    return im

def spring_basin():
    im, d = cell()
    d.ellipse((8, 34, 56, 60), fill='#7a7488')
    d.ellipse((10, 32, 54, 52), fill='#9a94a8')
    d.ellipse((14, 35, 50, 49), fill='#2fbfd0')
    d.ellipse((18, 37, 40, 44), fill='#7ff4ff')
    for x, y in ((20, 26), (32, 18), (42, 24)):
        d.ellipse((x - 4, y - 4, x + 4, y + 3), fill=(244, 246, 255, 150))
    d.rectangle((14, 54, 50, 58), fill='#5d576a')
    return im

def story_screen():
    im, d = cell()
    d.rectangle((10, 8, 13, 60), fill='#8a6a4a'); d.rectangle((50, 8, 53, 60), fill='#8a6a4a')
    d.rectangle((8, 6, 55, 9), fill='#a07a52')
    d.rectangle((14, 10, 49, 52), fill='#d9a35a')
    d.rectangle((16, 12, 47, 50), fill='#f58939')
    d.rectangle((16, 12, 47, 15), fill='#50f5ed'); d.rectangle((16, 47, 47, 50), fill='#50f5ed')
    # glyph rows, like the ones carved on the quest stone
    for row, y in enumerate((20, 28, 36)):
        for k in range(4):
            x = 19 + k * 7
            d.rectangle((x, y, x + 4, y + 1), fill='#fff6da')
            d.rectangle((x + (row + k) % 3, y + 2, x + (row + k) % 3 + 1, y + 5), fill='#fff6da')
    for x in range(16, 48, 4):
        d.rectangle((x, 52, x + 1, 56), fill='#d9a35a')
    return im

ART = [moss_pouf, lichen_lamp, shell_stool, crystal_sculpture, spring_basin, story_screen]
sheet = Image.new('RGBA', (S * len(ART), S), (0, 0, 0, 0))
crops = []
for i, f in enumerate(ART):
    im = outline(f())
    sheet.alpha_composite(im, (i * S, 0))
    l, t, r, b = im.getbbox()
    crops.append([(i * S + l) * 4, t * 4, (r - l) * 4, (b - t) * 4])
sheet = sheet.resize((sheet.width * 4, S * 4), Image.NEAREST)
sheet.save('assets/gifts.png')
print(json.dumps(crops))
