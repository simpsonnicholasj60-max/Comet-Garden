# Builds the layered astronaut used in game from the approved layer art
# (concept-art/characters/layers, made by concept-art/src/layers.py; copies of that code are in tools/astro/).
# The concept sheets cover the idle frame of each view; here the same layer split runs on all 12 walk frames.
#
# Outputs (each 1448x1086, 4x3 frames of 362px, same layout as assets/gait.png):
#   assets/astro_fixed.png  RGBA  pixels that never change colour (visor, belt, outlines, straps)
#   assets/astro_pack.png   RGBA  backpack pixels that keep their colour (buckles, outlines)
#   assets/astro_t1.png     RGB   shading codes: R suit fabric, G accents, B scarf
#   assets/astro_t2.png     RGB   shading codes: R backpack fabric
# A shading code is 0 where the layer is absent, else 1 + 254*t, t in 0..1 along the colour ramp
# (layers.py ramp: dark, shade, base, light, highlight at 0, .22, .5, .78, 1). The game paints each layer
# with the chosen colour's ramp, then stacks: fixed, suit, accents, pack, pack fabric, scarf.
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, 'astro'))
os.makedirs('/tmp/q', exist_ok=True)
import recolor, recolor2, layers
from recolor import lum
from head2 import Canvas, ramp5

gait = Image.open(os.path.join(HERE, '..', 'assets', 'gait.png')).convert('RGB')
F = 362
VIEWS = ['front', 'side', 'back']

def fg_box(name):
    a, al = recolor.load(f'/tmp/q/{name}.png')
    ys, xs = np.nonzero(al[:120] > 0)       # helmet: the top of the figure
    return xs.mean(), ys.min()

# write every frame where the concept code expects its sources
for r, view in enumerate(VIEWS):
    for c in range(4):
        gait.crop((c * F, r * F, (c + 1) * F, (r + 1) * F)).save(f'/tmp/q/{view}{c}.png')
    gait.crop((3 * F, r * F, 4 * F, (r + 1) * F)).save(f'/tmp/q/{view}.png')

# per-frame copies of the hand-placed constants, shifted with the helmet
for r, view in enumerate(VIEWS):
    hx0, hy0 = fg_box(view)
    for c in range(4):
        name = f'{view}{c}'
        hx1, hy1 = fg_box(name)
        dx, dy = int(round(hx1 - hx0)), int(round(hy1 - hy0))
        recolor2.BOOT[name] = recolor2.BOOT[view]
        if view in recolor2.SEEDS:
            recolor2.SEEDS[name] = [(x + dx, y + dy) for x, y in recolor2.SEEDS[view]]
            x0, y0, x1, y1 = recolor2.BOX[view]
            recolor2.BOX[name] = (x0 + dx - 2, y0 + dy - 2, x1 + dx + 2, y1 + dy + 2)
        layers.PATCH[name] = [(k, (b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy)) for k, b in layers.PATCH[view]]

STOPS = np.array([0, .22, .5, .78, 1.0])
W, H = 4 * F, 3 * F
fixed = np.zeros((H, W, 4), np.uint8)
packfix = np.zeros((H, W, 4), np.uint8)
t1 = np.zeros((H, W, 3), np.uint8)
t2 = np.zeros((H, W, 3), np.uint8)

def tcode(a, mask):
    L = lum(a)[mask]
    lo, hi = np.percentile(L, 1), np.percentile(L, 99)
    return (1 + np.round(np.clip((L - lo) / (hi - lo + 1e-6), 0, 1) * 254)).astype(np.uint8)

def patch_codes(name):
    """the suit fabric hidden under the scarf and pack, painted as in layers.base(), as shading codes"""
    c = Canvas(181, 181)
    grey = '#808080'
    rp = ramp5(grey)
    for kind, (x0, y0, x1, y1) in layers.PATCH[name]:
        bx = (x0 / 2, y0 / 2, x1 / 2, y1 / 2)
        if kind == 'e':
            c.vol(lambda d, bx=bx: d.ellipse(bx, fill=255), rp, spec=False)
        else:
            c.vol(lambda d, bx=bx: d.rounded_rectangle(bx, 8, fill=255), rp, spec=False)
            cx = (x0 + x1) / 4
            c.line([(cx, bx[1] + 3), (cx, bx[3] - 2)], rp[1])
            for yy in (bx[1] + 12, bx[1] + 26):
                c.line([(bx[0] + 4, yy), (bx[2] - 4, yy)], rp[1])
    p = np.array(c.img(2))
    levels = np.array([x.astype(float) for x in rp])
    d = np.abs(p[..., :3].astype(float)[..., None, :] - levels[None, None]).sum(-1)
    t = STOPS[d.argmin(-1)]
    return p[..., 3] > 0, (1 + np.round(t * 254)).astype(np.uint8)

for r, view in enumerate(VIEWS):
    for c in range(4):
        name = f'{view}{c}'
        a, al, m = layers.layers(name)
        ys, xs = slice(r * F, (r + 1) * F), slice(c * F, (c + 1) * F)
        b = layers.clean(m['base'])
        fab = m['fabric'] & b
        keep = b & ~fab & ~m['accent']
        fx = np.zeros((F, F, 4), np.uint8); fx[keep, :3] = np.clip(a[keep], 0, 255); fx[keep, 3] = 255
        fixed[ys, xs] = fx
        T1 = np.zeros((F, F, 3), np.uint8)
        pm, pc = patch_codes(name)
        need = pm & ~b
        T1[..., 0][need] = pc[need]
        if fab.any(): T1[..., 0][fab] = tcode(a, fab)
        if m['accent'].any(): T1[..., 1][m['accent']] = tcode(a, m['accent'])
        if m['scarf'].any(): T1[..., 2][m['scarf']] = tcode(a, m['scarf'])
        t1[ys, xs] = T1
        pf = m['packfab'] & m['pack']
        pk = m['pack'] & ~pf
        px = np.zeros((F, F, 4), np.uint8); px[pk, :3] = np.clip(a[pk], 0, 255); px[pk, 3] = 255
        packfix[ys, xs] = px
        T2 = np.zeros((F, F, 3), np.uint8)
        if pf.any(): T2[..., 0][pf] = tcode(a, pf)
        t2[ys, xs] = T2
        print(name, 'pack px', int(pf.sum()), 'scarf px', int(m['scarf'].sum()), 'fabric px', int(fab.sum()))

out = os.path.join(HERE, '..', 'assets')
Image.fromarray(fixed, 'RGBA').save(os.path.join(out, 'astro_fixed.png'))
Image.fromarray(packfix, 'RGBA').save(os.path.join(out, 'astro_pack.png'))
Image.fromarray(t1, 'RGB').save(os.path.join(out, 'astro_t1.png'))
Image.fromarray(t2, 'RGB').save(os.path.join(out, 'astro_t2.png'))
