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
# Walking: each hold frame is made for each of the 4 walk frames. Above HIP the posed body (made on walk frame 4) is
# used; from HIP down, that walk frame's own hips and legs (aligned to frame 4 by SHIFT, its hanging gloves taken
# out), with the posed arms and the item on top. The game draws column view*4+frame at the frame's SHIFT.
HIP = {'front': 238, 'side': 222, 'back': 238}
SHIFT = {'front': [(13, 0), (8, 0), (4, 0), (0, 0)], 'side': [(14, 0), (8, 0), (4, 2), (0, 0)], 'back': [(13, 0), (8, 0), (4, 0), (0, 0)]}
from recolor import load
gaitf = {}
for r, view in enumerate(['front', 'side', 'back']):
    for f in range(4):
        gait.crop((f * F, r * F, (f + 1) * F, (r + 1) * F)).save('/tmp/q/_g.png')
        a, al = load('/tmp/q/_g.png'); x = np.zeros((F, F, 4), np.uint8); x[..., :3] = np.clip(a, 0, 255); x[..., 3] = al
        dx, dy = SHIFT[view][f]; y = np.zeros_like(x)          # align to frame 4: move by -shift
        y[max(0, -dy):F - max(0, dy), max(0, -dx):F - max(0, dx)] = x[max(0, dy):F - max(0, -dy), max(0, dx):F - max(0, -dx)]
        gaitf[view, f] = y
t1g = np.array(Image.open(os.path.join(HERE, '..', '..', 'assets', 'astro_t1.png')).convert('RGB'))
def grow(m, n):
    for _ in range(n):
        b = m.copy(); b[1:] |= m[:-1]; b[:-1] |= m[1:]; b[:, 1:] |= m[:, :-1]; b[:, :-1] |= m[:, 1:]; m = b
    return m
def gloves(acc):
    """the walk frame's hanging gloves: big accent blobs between chest and knee (not the knee stripes or boots)"""
    lab = np.zeros(acc.shape, int); keep = np.zeros_like(acc); n = 0
    for y0, x0 in zip(*np.nonzero(acc)):
        if lab[y0, x0]: continue
        n += 1; st = [(y0, x0)]; lab[y0, x0] = n; pts = []
        while st:
            a, b = st.pop(); pts.append((a, b))
            for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if 0 <= c < F and 0 <= d < F and acc[c, d] and not lab[c, d]: lab[c, d] = n; st.append((c, d))
        p = np.array(pts)
        if len(p) >= 300 and p[:, 0].min() >= 185 and p[:, 0].max() <= 268: keep[p[:, 0], p[:, 1]] = True
    return keep
def walk_frame(im, imask, view, f):
    r = ['front', 'side', 'back'].index(view); dx, dy = SHIFT[view][f]
    g = gaitf[view, f].copy(); base = gaitf[view, 3]
    gl = t1g[r * F:(r + 1) * F, f * F:(f + 1) * F, 1] > 0
    gs = np.zeros_like(gl); gs[max(0, -dy):F - max(0, dy), max(0, -dx):F - max(0, dx)] = gl[max(0, dy):F - max(0, -dy), max(0, dx):F - max(0, -dx)]
    yy = np.arange(F)[:, None] * np.ones((1, F), int)
    glove = grow(gloves(gs), 3)
    # posed pixels: whatever the pose changed from walk frame 4 (arms, hands, the item and the cloth behind them)
    d = np.abs(im[..., :3].astype(int) - base[..., :3].astype(int)).max(-1)
    posed = ((im[..., 3] > 0) != (base[..., 3] > 0)) | ((im[..., 3] > 0) & (d > 30)) | imask
    g3 = t1g[r * F:(r + 1) * F, 3 * F:4 * F, 1] > 0      # posed gloves drawn over the old ones match them in colour
    ga = im[..., :3].astype(int); orange = (ga[..., 0] > ga[..., 2] + 60) & (ga[..., 0] > 120)
    posed |= (im[..., 3] > 0) & orange & grow(g3, 2)
    out = im.copy()
    low = yy >= HIP[view]
    out[low] = 0
    legs = low & (g[..., 3] > 0) & ~glove
    out[legs] = g[legs]
    # where the walk's hanging glove was: inside the leg's own span on that row, carry the neighbouring leg pixels
    # across (so the leg never breaks); outside it, leave it empty. Then give the new edges an outline.
    gone = low & glove & (g[..., 3] > 0)
    for y in np.nonzero(gone.any(1))[0]:
        keep = np.nonzero(legs[y])[0]
        if len(keep) < 2: continue
        for x in np.nonzero(gone[y])[0]:
            if keep[0] < x < keep[-1]:
                l = keep[keep < x]; rr = keep[keep > x]
                src = l[-1] if x - l[-1] <= rr[0] - x else rr[0]
                out[y, x] = g[y, src] if g[y, src, :3].max() > 90 or True else g[y, src]
    filled = gone & (out[..., 3] > 0)
    al = out[..., 3] > 0
    edge = al & low & ~(np.roll(al, 1, 0) & np.roll(al, -1, 0) & np.roll(al, 1, 1) & np.roll(al, -1, 1))
    near = grow(gone, 1)
    out[edge & near & ~imask] = (24, 12, 20, 255)
    arms = grow(imask | (posed & (yy < HIP[view])), 0)
    reach = posed.copy()
    for _ in range(40):          # posed pixels joined to the arms above the hip or to the item
        reach2 = reach & grow(arms, 1); 
        if (reach2 == (arms & reach)).all(): break
        arms = arms | reach2
    top = low & arms & (im[..., 3] > 0); out[top] = im[top]
    out[imask] = im[imask]
    return out
STOPS = np.array([0, .22, .5, .78, 1.0])
W, H = 12 * F, 2 * F
fixed = np.zeros((H, W, 4), np.uint8); packfix = np.zeros((H, W, 4), np.uint8)
t1 = np.zeros((H, W, 3), np.uint8); t2 = np.zeros((H, W, 3), np.uint8)
def tcode(a, mask, ref):
    L = lum(a)[mask]; lo, hi = np.percentile(lum(a)[ref], 1), np.percentile(lum(a)[ref], 99)
    return (1 + np.round(np.clip((L - lo) / (hi - lo + 1e-6), 0, 1) * 254)).astype(np.uint8)
muzzles = {}
JOBS = []
for item, view, fn in FRAMES:
    im0, imask = fn()
    for f in range(4): JOBS.append((item, view, f, walk_frame(im0, imask, view, f), imask))
for item, view, f, im, imask in JOBS:
    r = 0 if item == 'carbine' else 1; c = COL[view] * 4 + f
    name = f'{item}_{view}{f}'
    recolor2.BOOT[view + str(f)] = recolor2.BOOT[view]
    g = Image.new('RGBA', (F, F), (0, 255, 0, 255)); g.alpha_composite(Image.fromarray(im, 'RGBA'))
    g.convert('RGB').save(f'/tmp/q/{name}.png')      # the layer code keys out a green background
    recolor2.BOOT[name] = recolor2.BOOT[view]
    yyn, xxn = np.nonzero(imask)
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
    yy, xx = yyn, xxn
    if f == 3 and len(xx):
        far = xx >= xx.max() - 2 if view != 'back' else xx <= xx.min() + 2
        muzzles[f'{item}_{view}'] = [int(xx[far].mean()), int(yy[far].mean())]
    print(name, 'item px', int(imask.sum()), 'fabric', int(fab.sum()), 'accent', int(m['accent'].sum()), 'scarf', int(m['scarf'].sum()))
out = os.path.join(HERE, '..', '..', 'assets')
Image.fromarray(fixed, 'RGBA').save(os.path.join(out, 'hold_fixed.png'))
Image.fromarray(packfix, 'RGBA').save(os.path.join(out, 'hold_pack.png'))
Image.fromarray(t1, 'RGB').save(os.path.join(out, 'hold_t1.png'))
Image.fromarray(t2, 'RGB').save(os.path.join(out, 'hold_t2.png'))
print('muzzles', json.dumps(muzzles))
