"""Two-handed holds for the in-game explorer (Nick-approved: pulse carbine v12, mining drill v9;
concept-art/holding/in-game). The posing code is the concept thread's (copied here: pose_ingame.py, pose_rifle.py,
hold.py, hold2.py); this script renders its side and front poses, adds a back view, then runs the same layer split
as tools/astronaut_layers.py so the posed arms, gloves, suit, pack and scarf repaint with every look.

Outputs: 3x2 frames of 362px (columns front, side, back; rows carbine, drill), laid out like the astro sheets:
  assets/hold_fixed.png  RGBA  pixels that never change (outlines, visor, belt, and the item itself)
  assets/hold_pack.png   RGBA  backpack pixels that keep their colour
  assets/hold_t1.png     RGB   shading codes: R suit fabric, G accents (gloves, stripes, boots), B scarf
  assets/hold_t2.png     RGB   shading codes: R backpack fabric
Back view: the game's own back frame with the gloves taken out (the hands are in front of the chest, hidden by the
body), sleeves cut at the cuff like the posed arms, and the item's tip showing past the body.
Run: python3 tools/holds/build_holds.py
"""
import os, sys, json
import numpy as np
from PIL import Image, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
os.makedirs('/tmp/q', exist_ok=True)
F = 362
gait = Image.open(os.path.join(HERE, '..', '..', 'assets', 'gait.png')).convert('RGB')
for r, view in enumerate(['front', 'side', 'back']):
    gait.crop((3 * F, r * F, 4 * F, (r + 1) * F)).save(f'/tmp/q/{view}.png')

import hold, pose_ingame, pose_rifle, recolor2, layers
from recolor import lum
real_place = hold.place
KEY = (255, 0, 255)
def key_place(*a, **k):
    out, mp = real_place(*a, **k)
    x = np.array(out); x[x[..., 3] > 0, :3] = KEY; x[x[..., 3] > 0, 3] = 255
    return Image.fromarray(x, 'RGBA'), mp
def posed(fn):
    """the pose, plus the mask of the item's visible pixels (rendered again with the item in a key colour)"""
    im = np.array(fn())
    for mod in (pose_ingame, pose_rifle): mod.place = key_place
    try: k = np.array(fn())
    finally:
        for mod in (pose_ingame, pose_rifle): mod.place = real_place
    item = (k[..., 3] > 0) & np.all(k[..., :3] == KEY, -1)
    return im, item

def back_pose(item):
    a = hold.erase_gloves('back', [(100, 218, 156, 256), (222, 218, 272, 256)])
    if item == 'carbine': it, _ = real_place('carbine', 1.5, (150, 236), 12, clear=(40, 33, 54, 44)); off = (-22, 4)
    else: it, _ = real_place('drillr', 1.5, (128, 244), 0); off = (0, 0)
    it = ImageOps.mirror(it)
    out = Image.new('RGBA', (F, F), (0, 0, 0, 0)); out.alpha_composite(it, off)
    body = Image.fromarray(a, 'RGBA'); out.alpha_composite(body)
    im = np.array(out)
    k = np.array(Image.new('RGBA', (F, F)).copy()); kk = np.array(it); kk[kk[..., 3] > 0, :3] = KEY
    t = Image.new('RGBA', (F, F), (0, 0, 0, 0)); t.alpha_composite(Image.fromarray(kk, 'RGBA'), off); t.alpha_composite(body)
    t = np.array(t); mask = (t[..., 3] > 0) & np.all(t[..., :3] == KEY, -1)
    return im, mask

FRAMES = [('carbine', 'front', lambda: posed(pose_rifle.front_rifle)), ('carbine', 'side', lambda: posed(pose_rifle.side_rifle)),
          ('carbine', 'back', lambda: back_pose('carbine')),
          ('drill', 'front', lambda: posed(pose_ingame.front_pose)), ('drill', 'side', lambda: posed(pose_ingame.side_pose)),
          ('drill', 'back', lambda: back_pose('drill'))]
COL = {'front': 0, 'side': 1, 'back': 2}
CUT = {'front': 258, 'side': 260, 'back': 258}   # rows below hold only the legs (from the walk cycle)
STOPS = np.array([0, .22, .5, .78, 1.0])
W, H = 3 * F, 2 * F
fixed = np.zeros((H, W, 4), np.uint8); packfix = np.zeros((H, W, 4), np.uint8)
t1 = np.zeros((H, W, 3), np.uint8); t2 = np.zeros((H, W, 3), np.uint8)
def tcode(a, mask, ref):
    L = lum(a)[mask]; lo, hi = np.percentile(lum(a)[ref], 1), np.percentile(lum(a)[ref], 99)
    return (1 + np.round(np.clip((L - lo) / (hi - lo + 1e-6), 0, 1) * 254)).astype(np.uint8)
muzzles = {}
for row, (item, view, fn) in enumerate(FRAMES):
    r = 0 if item == 'carbine' else 1; c = COL[view]
    im, imask = fn()
    name = f'{item}_{view}'
    # walking: the game draws the walk frame's legs below CUT, so only the item stays below it here
    cut = CUT[view]; im[cut:][~imask[cut:]] = 0
    g = Image.new('RGBA', (F, F), (0, 255, 0, 255)); g.alpha_composite(Image.fromarray(im, 'RGBA'))
    g.convert('RGB').save(f'/tmp/q/{name}.png')      # the layer code keys out a green background
    recolor2.BOOT[name] = recolor2.BOOT[view]
    if view in recolor2.SEEDS: recolor2.SEEDS[name] = recolor2.SEEDS[view]; recolor2.BOX[name] = recolor2.BOX[view]
    layers.PATCH[name] = layers.PATCH[view]
    a, al, m = layers.layers(name)
    al = np.where(im[..., 3] > 0, 255, 0).astype(np.uint8)
    for k in m: m[k] = m[k] & (al > 0)
    for k in ('scarf', 'accent', 'pack', 'packfab', 'fabric'): m[k] = m[k] & ~imask
    b = (layers.clean(m['base']) | (imask & m['base'])) & (al > 0)
    fab = m['fabric'] & b
    keep = b & ~fab & ~m['accent']
    ys, xs = slice(r * F, (r + 1) * F), slice(c * F, (c + 1) * F)
    fx = np.zeros((F, F, 4), np.uint8); fx[keep, :3] = np.clip(a[keep], 0, 255); fx[keep, 3] = 255
    fx[imask, :3] = im[imask, :3]; fx[imask, 3] = 255
    fixed[ys, xs] = fx
    T1 = np.zeros((F, F, 3), np.uint8)
    # shading ranges come from the whole body so the new arms shade like the rest of the suit
    if fab.any(): T1[..., 0][fab] = tcode(a, fab, fab)
    if m['accent'].any(): T1[..., 1][m['accent']] = tcode(a, m['accent'], m['accent'])
    if m['scarf'].any(): T1[..., 2][m['scarf']] = tcode(a, m['scarf'], m['scarf'])
    t1[ys, xs] = T1
    pf = m['packfab'] & m['pack']; pk = m['pack'] & ~pf
    px = np.zeros((F, F, 4), np.uint8); px[pk, :3] = np.clip(a[pk], 0, 255); px[pk, 3] = 255
    packfix[ys, xs] = px
    T2 = np.zeros((F, F, 3), np.uint8)
    if pf.any(): T2[..., 0][pf] = tcode(a, pf, pf)
    t2[ys, xs] = T2
    yy, xx = np.nonzero(imask)
    if len(xx):
        far = xx >= xx.max() - 2 if view != 'back' else xx <= xx.min() + 2
        muzzles[name] = [int(xx[far].mean()), int(yy[far].mean())]
    print(name, 'item px', int(imask.sum()), 'fabric', int(fab.sum()), 'accent', int(m['accent'].sum()), 'scarf', int(m['scarf'].sum()))
out = os.path.join(HERE, '..', '..', 'assets')
Image.fromarray(fixed, 'RGBA').save(os.path.join(out, 'hold_fixed.png'))
Image.fromarray(packfix, 'RGBA').save(os.path.join(out, 'hold_pack.png'))
Image.fromarray(t1, 'RGB').save(os.path.join(out, 'hold_t1.png'))
Image.fromarray(t2, 'RGB').save(os.path.join(out, 'hold_t2.png'))
print('muzzles', json.dumps(muzzles), 'cut', json.dumps(CUT))
