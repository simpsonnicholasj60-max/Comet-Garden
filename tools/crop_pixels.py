"""Growing crops for the greenhouse beds, in pixel art, from Nick's crop pictures (2026-12-27,
concept-art/items/food-sheet.png, top row). Each is shrunk to world size, its colours reduced, given a dark outline and
stored at 2x with hard pixels. Young = the same plant smaller with its fruit still green; sprout is drawn by hand.
Writes assets/gh_crops.png and prints the cells for ghCropArt in src/greenhouse.js."""
import colorsys, numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC = '/mnt/project-files/concept-art/items/food-sheet.png'
OUT = (42, 31, 46)                                       # outline colour, the game's dark plum
sheet = Image.open(SRC).convert('RGBA'); W, H = sheet.size
def pic(i):
    c = sheet.crop((round(i * W / 5), 0, round((i + 1) * W / 5), round(H / 4)))
    return c.crop(c.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
def pixel(im, width, colours=14):
    h = max(1, round(im.height * width / im.width))
    a = np.asarray(im.resize((width, h), Image.LANCZOS)).copy()
    solid = a[..., 3] > 110
    rgb = Image.fromarray(a[..., :3]).quantize(colours, method=Image.Quantize.MEDIANCUT).convert('RGB')
    a[..., :3] = np.asarray(rgb); a[..., 3] = solid * 255
    a = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    edge = nd.binary_dilation(a[..., 3] > 0) & (a[..., 3] == 0)
    a[edge] = (*OUT, 255)
    return Image.fromarray(a, 'RGBA')
def unripe(im):
    a = np.asarray(im).astype(float) / 255; out = a.copy()
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            r, g, b, al = a[y, x]
            if al < .1: continue
            h, l, s = colorsys.rgb_to_hls(r, g, b)
            if not (.17 < h < .45) and .08 < l < .93:          # fruit, not leaves: pale green while it grows
                out[y, x, :3] = colorsys.hls_to_rgb(.26, min(.62, l * .85 + .06), max(s * .8, .4))
    return Image.fromarray((out * 255).astype(np.uint8), 'RGBA')
def sprout():
    G, D, S = (122, 196, 82), (62, 138, 60), (92, 64, 44)
    px = {(4, 7): S, (5, 7): S, (4, 6): D, (4, 5): D, (4, 4): D, (3, 3): G, (2, 3): G, (1, 2): G, (2, 2): D, (5, 3): G, (6, 3): G, (7, 2): G, (6, 2): D, (5, 4): D}
    a = np.zeros((9, 10, 4), np.uint8)
    for (x, y), c in px.items(): a[y, x] = (*c, 255)
    a = np.pad(a, ((1, 1), (1, 1), (0, 0))); edge = nd.binary_dilation(a[..., 3] > 0) & (a[..., 3] == 0); a[edge] = (*OUT, 255)
    return Image.fromarray(a, 'RGBA')
# world widths when ripe: frostberry, glowcap, snowroot, emberpod, starmelon (sheet order)
WIDE = {0: 22, 1: 22, 2: 20, 3: 24, 4: 22}
cells = [sprout()]
for i in (0, 3, 1, 2, 4):                                 # game order: berry, emberpod, glowcap, snowroot, starmelon
    p = pic(i); cells += [pixel(unripe(p), round(WIDE[i] * .66), 10), pixel(p, WIDE[i])]
cells = [c.resize((c.width * 2, c.height * 2), Image.NEAREST) for c in cells]
out = Image.new('RGBA', (sum(c.width + 4 for c in cells), max(c.height for c in cells))); x = 0; meta = []
for c in cells: out.alpha_composite(c, (x, 0)); meta.append([x, c.width, c.height]); x += c.width + 4
out.save('assets/gh_crops.png'); print(meta)
