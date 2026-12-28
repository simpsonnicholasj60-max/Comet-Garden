"""Fishing poses for the in-game explorer (Nick approved the v3 fishing animation, 2026-12-22;
concept-art/fishing/v3). The posing code is the concept thread's (copied here: pose_fish.py, anim_fish.py, px.py,
font5.py); this script renders key frames of each fishing phase on the side view, then runs the same layer split as
build_holds.py, so the suit, accents, scarf and pack repaint with every look. The rod keeps its own colours.

Output: N frames of CWxF (the 362 side frame plus room on the right for the rod), in one row:
  assets/fish_fixed.png, fish_pack.png, fish_t1.png, fish_t2.png  (same meaning as the hold_* sheets)
and prints the frame list with the rod tip of each frame (cell pixels), for FISH_FRAMES in src/fishing.js.
Run: python3 tools/holds/build_fish.py
"""
import os, sys, json, math, shutil
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ASSETS = os.path.join(HERE, '..', '..', 'assets')
sys.path.insert(0, HERE)
os.makedirs('/tmp/q', exist_ok=True); os.makedirs('/tmp/f', exist_ok=True)
for n in ('goods', 'machines', 'areas', 'gait'): shutil.copy(os.path.join(ASSETS, n + '.png'), f'/tmp/f/{n}.png')
F = 362; CW = 470
gait = Image.open(os.path.join(ASSETS, 'gait.png')).convert('RGB')
for r, view in enumerate(['front', 'side', 'back']):
    gait.crop((3 * F, r * F, 4 * F, (r + 1) * F)).save(f'/tmp/q/{view}.png')
import anim_fish as AF, recolor2, layers
from recolor import lum
KEY = (255, 0, 255)
real_rod = AF.rod
def key_rod(*a, **k):
    im, tip = real_rod(*a, **k); x = np.array(im); x[x[..., 3] > 0, :3] = KEY; x[x[..., 3] > 0, 3] = 255
    return Image.fromarray(x, 'RGBA'), tip
def render(p, ph, br):
    im, tip = AF.man(p, ph, br)
    AF.rod = key_rod
    try: k, _ = AF.man(p, ph, br)
    finally: AF.rod = real_rod
    box = (AF.OX, AF.OY, AF.OX + CW, AF.OY + F)
    a = np.array(im.crop(box)); kk = np.array(k.crop(box))
    rodm = (kk[..., 3] > 0) & np.all(kk[..., :3] == KEY, -1)
    return a, rodm, (round(tip[0] - AF.OX), round(tip[1] - AF.OY))
TAU = 2 * math.pi
# (name, pose, phase, breath): hold 1, cast 8, wait 4, reel 4, land 6
FR = [('hold', AF.HOLDT, 0, 0)]
cast_keys = [(0, AF.HOLDT), (3, AF.HOLDT), (11, AF.BACK), (13, AF.BACK), (16, AF.FWD), (20, AF.FWD2), (27, AF.FWD2), (34, AF.WAIT), (39, AF.WAIT)]
for f in (5, 8, 11, 14, 16, 19, 24, 30): FR.append(('cast', AF.track(cast_keys, f), TAU * f / 13.33, 0))
for i in range(4):
    ph = TAU * i / 4; p = dict(AF.WAIT); p['bend'] = 10 + 2 * math.sin(2 * ph); FR.append(('wait', p, 4 * ph, round(1 + math.sin(ph))))
for i in range(4):
    p = dict(AF.REEL if i % 2 else AF.REEL2); p['bend'] += 4 * math.sin(i * 2.1); FR.append(('reel', p, TAU * i / 4, 0))
land_keys = [(0, AF.REEL2), (5, AF.REEL), (8, AF.REEL), (13, AF.LAND), (18, AF.LAND), (25, AF.LAND2), (47, AF.LAND2)]
for f in (6, 9, 12, 15, 20, 26): FR.append(('land', AF.track(land_keys, f), TAU * f / 12, 0))
N = len(FR)
fixed = np.zeros((F, N * CW, 4), np.uint8); packfix = np.zeros_like(fixed)
t1 = np.zeros((F, N * CW, 3), np.uint8); t2 = np.zeros_like(t1)
def tcode(a, mask):
    L = lum(a)[mask]; lo, hi = np.percentile(L, 1), np.percentile(L, 99)
    return (1 + np.round(np.clip((L - lo) / (hi - lo + 1e-6), 0, 1) * 254)).astype(np.uint8)
meta = []
for i, (name, p, ph, br) in enumerate(FR):
    a, rodm, tip = render(p, ph, br)
    body = a[:, :F].copy(); bmask = rodm[:, :F]
    nm = f'fish{i}'
    g = Image.new('RGBA', (F, F), (0, 255, 0, 255)); g.alpha_composite(Image.fromarray(body, 'RGBA')); g.convert('RGB').save(f'/tmp/q/{nm}.png')
    recolor2.BOOT[nm] = recolor2.BOOT['side']; recolor2.SEEDS[nm] = recolor2.SEEDS['side']; recolor2.BOX[nm] = recolor2.BOX['side']; layers.PATCH[nm] = layers.PATCH['side']
    la, al, m = layers.layers(nm)
    al = np.where(body[..., 3] > 0, 255, 0).astype(np.uint8)
    for k in m: m[k] = m[k] & (al > 0)
    for k in ('scarf', 'accent', 'pack', 'packfab', 'fabric'): m[k] = m[k] & ~bmask
    b = (layers.clean(m['base']) | (bmask & m['base'])) & (al > 0)
    fab = m['fabric'] & b; keep = b & ~fab & ~m['accent']
    xs = slice(i * CW, i * CW + F)
    fx = np.zeros((F, F, 4), np.uint8); fx[keep, :3] = np.clip(la[keep], 0, 255); fx[keep, 3] = 255
    fx[bmask, :3] = body[bmask, :3]; fx[bmask, 3] = 255
    fixed[:, xs] = fx
    rest = a[:, F:]; fixed[:, i * CW + F:(i + 1) * CW] = np.where(rest[..., 3:] > 0, rest, 0)   # rod past the frame
    T1 = np.zeros((F, F, 3), np.uint8)
    if fab.any(): T1[..., 0][fab] = tcode(la, fab)
    if m['accent'].any(): T1[..., 1][m['accent']] = tcode(la, m['accent'])
    if m['scarf'].any(): T1[..., 2][m['scarf']] = tcode(la, m['scarf'])
    t1[:, xs] = T1
    pf = m['packfab'] & m['pack']; pk = m['pack'] & ~pf
    px_ = np.zeros((F, F, 4), np.uint8); px_[pk, :3] = np.clip(la[pk], 0, 255); px_[pk, 3] = 255; packfix[:, xs] = px_
    T2 = np.zeros((F, F, 3), np.uint8)
    if pf.any(): T2[..., 0][pf] = tcode(la, pf)
    t2[:, xs] = T2
    meta.append([name, tip[0], tip[1]])
    print(nm, name, 'tip', tip, 'rod px', int(rodm.sum()), 'fabric', int(fab.sum()), 'accent', int(m['accent'].sum()), 'scarf', int(m['scarf'].sum()), flush=True)
Image.fromarray(fixed, 'RGBA').save(os.path.join(ASSETS, 'fish_fixed.png'))
Image.fromarray(packfix, 'RGBA').save(os.path.join(ASSETS, 'fish_pack.png'))
Image.fromarray(t1, 'RGB').save(os.path.join(ASSETS, 'fish_t1.png'))
Image.fromarray(t2, 'RGB').save(os.path.join(ASSETS, 'fish_t2.png'))
print('FRAMES', json.dumps(meta))
