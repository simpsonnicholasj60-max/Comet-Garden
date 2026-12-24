"""Pack the greenhouse interior Nick approved (2026-12-24: long window, half wall, glass dome) for the game.
Layers were rendered by concept-art/interiors/src/gh_layers.py + gh_paint.py into
concept-art/interiors/habitat-style/long-window-dome/game-layers/: room (every bed spot unbuilt), beds (built,
empty), crops (sprout, then each crop young and ripe). World = 600 wide, so one render pixel = 600/1672."""
import json, numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC = '/mnt/project-files/concept-art/interiors/habitat-style/long-window-dome/game-layers/'
K = 1200 / 1672                                   # assets are stored at twice world scale
room = Image.open(SRC + 'room.png').convert('RGB')
room.resize((1200, round(941 * K)), Image.LANCZOS).save('assets/gh_room.jpg', quality=90)
def parts(im, solid=8, grow=6, pad=0):
    a = np.asarray(im)[..., 3] > solid
    lab, n = nd.label(nd.binary_dilation(a, iterations=grow))
    H, W = a.shape
    return [(max(0, sl[1].start - pad), max(0, sl[0].start - pad), min(W, sl[1].stop + pad), min(H, sl[0].stop + pad)) for sl in nd.find_objects(lab)]
meta = {}
beds = Image.open(SRC + 'beds.png')
boxes = sorted([b for b in parts(beds, 200, 2, 14) if (b[2] - b[0]) > 300], key=lambda b: (b[1] // 100, b[0]))
sheet = Image.new('RGBA', (sum(round((b[2] - b[0]) * K) + 4 for b in boxes), max(round((b[3] - b[1]) * K) for b in boxes)))
x = 0; meta['beds'] = []
px = np.asarray(beds).astype(int)
for b in boxes:
    w, h = round((b[2] - b[0]) * K), round((b[3] - b[1]) * K)
    sheet.alpha_composite(beds.crop(b).resize((w, h), Image.LANCZOS), (x, 0))
    c = px[b[1]:b[3], b[0]:b[2]]; soil = (c[..., 3] > 200) & (c[..., 0] < 130) & (c[..., 0] > 60) & (c[..., 1] < 85) & (c[..., 2] < 60) & (c[..., 0] > c[..., 2] + 25)
    ys, xs = np.nonzero(soil)
    meta['beds'].append(dict(sx=x, sw=w, sh=h, x=round(b[0] * K / 2, 1), y=round(b[1] * K / 2, 1),
                             soil=[round((b[0] + xs.min()) * K / 2, 1), round((b[1] + np.percentile(ys, 8)) * K / 2, 1), round((b[0] + xs.max()) * K / 2, 1), round((b[1] + np.percentile(ys, 92)) * K / 2, 1)]))
    x += w + 4
sheet.save('assets/gh_beds.png')
crops = Image.open(SRC + 'crops.png')
boxes = sorted(parts(crops), key=lambda b: b[0])
sheet = Image.new('RGBA', (sum(round((b[2] - b[0]) * K) + 4 for b in boxes), max(round((b[3] - b[1]) * K) for b in boxes)))
x = 0; meta['crops'] = []
for b in boxes:
    w, h = round((b[2] - b[0]) * K), round((b[3] - b[1]) * K)
    sheet.alpha_composite(crops.crop(b).resize((w, h), Image.LANCZOS), (x, 0))
    meta['crops'].append([x, w, h]); x += w + 4
sheet.save('assets/gh_crops.png')
print(json.dumps(meta))
