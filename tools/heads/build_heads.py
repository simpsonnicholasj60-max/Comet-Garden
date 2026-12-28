"""Head atlas for the suit locker (Nick-approved v3 character art, concept-art/characters/v3).

Humans: 2 bodies x 9 hair styles plus 9 male-only styles and 9 facial hair styles (concept-art/characters/male-hair), each as a 'back' part (hair behind the suit) and a 'front' part (face and front hair).
They are drawn with marker ramps so the game can paint any skin tone and hair colour:
  assets/heads_fixed.png  RGBA pixels that never change (eyes, mouth, hair ties)
  assets/heads_code.png   R = skin code, G = hair code (1-5 = ramp shade 0-4, 6 = outline), B = 1 where blush tints skin, 2 for the iris (eye colour)
Aliens: 6 races x 3 colours, back + front, drawn in full colour into heads_fixed.png.
Tiles are 181x211 half-res pixels (shown at 2x), head anchored like the concept figures (top 50, centre x 92).
Run: python3 tools/heads/build_heads.py
"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import head2
from head2 import Canvas, STYLES
import aliens
from aliens import RACES, alien_head
import mhair  # imported after the ramp5 patch below takes effect through mhair.ramp5

TW, TH, TOP, CX = 181, 211, 50, 92
SKIN_MK = [np.array([200, 20 + i * 30, 11], np.uint8) for i in range(5)]
HAIR_MK = [np.array([11, 20 + i * 30, 200], np.uint8) for i in range(5)]
real_ramp5 = head2.ramp5
def ramp5(hexc, warm=True):
    if hexc == 'SKINMK': return [m.copy() for m in SKIN_MK]
    if hexc == 'HAIRMK': return [m.copy() for m in HAIR_MK]
    return real_ramp5(hexc, warm)
head2.ramp5 = ramp5
head2.SKIN['mk'] = 'SKINMK'; head2.HAIR['mk'] = 'HAIRMK'
mhair.ramp5 = ramp5
IRIS = np.array([70, 44, 34], np.uint8)
TINT = np.array([235, 110, 110])

def decode(a):
    """split a marker render into fixed RGBA + code RGB"""
    fixed = a.copy(); code = np.zeros(a.shape[:2] + (3,), np.uint8)
    rgb = a[..., :3]; on = a[..., 3] > 0
    def mark(col, ch, val, blush=False):
        m = on & np.all(rgb == col, axis=-1)
        code[m, ch] = val; fixed[m] = 0
        if blush: code[m, 2] = 1
        return m
    for i in range(5):
        mark(SKIN_MK[i], 0, i + 1); mark(HAIR_MK[i], 1, i + 1)
        mark((SKIN_MK[i].astype(float) * 0.65 + TINT * 0.35).astype(np.uint8), 0, i + 1, True)
    mark((SKIN_MK[0] * 0.55).astype(np.uint8), 0, 6); mark((HAIR_MK[0] * 0.55).astype(np.uint8), 1, 6)
    m = on & np.all(rgb == IRIS, axis=-1); code[m, 2] = 2; fixed[m] = 0
    return fixed, code

# 0-35: female and male in the 9 shared styles; 36-53: the 9 male styles; 54-62: 9 facial hair styles; 63+: aliens
tiles = []  # (fixed, code)
for body in ('f', 'm'):
    for st in STYLES:
        for part in ('back', 'front'):
            c = Canvas(TW, TH); head2.head(c, CX, TOP, body, 'mk', st, 'mk', part, False, W=64)
            tiles.append(decode(c.a))
for st in mhair.MSTYLES:
    for part in ('back', 'front'):
        c = Canvas(TW, TH)
        if part == 'front': head2.head(c, CX, TOP, 'm', 'mk', 'none', 'mk', 'front', False, W=64)
        mhair.mhair(c, CX, TOP, st, 'mk', part)
        tiles.append(decode(c.a))
for fh in mhair.FACIAL[1:]:
    c = Canvas(TW, TH); mhair.facial(c, CX, TOP, fh, 'mk'); tiles.append(decode(c.a))
for r in RACES:
    for col in RACES[r]['cols'].values():
        for part in ('back', 'front'):
            c = Canvas(TW, TH); alien_head(c, r, col, cx=CX, top=TOP, W=64, part=part)
            tiles.append((c.a.copy(), np.zeros((TH, TW, 3), np.uint8)))
cols = 12; rows = (len(tiles) + cols - 1) // cols
F = np.zeros((rows * TH, cols * TW, 4), np.uint8); C = np.zeros((rows * TH, cols * TW, 3), np.uint8)
for n, (f, cd) in enumerate(tiles):
    y, x = n // cols * TH, n % cols * TW
    F[y:y + TH, x:x + TW] = f; C[y:y + TH, x:x + TW] = cd
out = os.path.join(os.path.dirname(__file__), '..', '..', 'assets')
Image.fromarray(F, 'RGBA').save(os.path.join(out, 'heads_fixed.png'))
Image.fromarray(C, 'RGB').save(os.path.join(out, 'heads_code.png'))
_ = sum(int(((f[..., 3] > 0) & (np.abs(f[..., :3].astype(int) - [200, 0, 11]).sum(-1) < 0)).sum()) for f, _ in tiles)
print(len(tiles), 'tiles', F.shape, 'marker-like pixels left:',
      sum(int((np.all(f[..., [0, 2]] == [200, 11], -1) | np.all(f[..., [0, 2]] == [11, 200], -1)).sum()) for f, _ in tiles[:63]))
