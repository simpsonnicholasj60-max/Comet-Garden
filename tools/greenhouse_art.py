"""Pack the greenhouse interior from Nick's two painted pictures (2026-12-24, concept-art/interiors/habitat-style/
nick-painted/: greenhouse-new = one bed, greenhouse-full = all four). The player, beds and crops are painted in, so:
room = the new picture with the player and the one bed painted out (aisle floor repeated from the clean rows below
at the floor's own tile period; the back-left spot mirrored from the right, the room being symmetric), beds = the
painted bed emptied of crops (third plot's soil copied over the others), crops = cut from the pictures by difference
against the emptied room. Snowroot is not painted there; it keeps the earlier render. World = 600 wide."""
import json, numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC = '/mnt/project-files/concept-art/interiors/habitat-style/nick-painted/'
N = np.asarray(Image.open(SRC + 'greenhouse-new.png').convert('RGB')).astype(np.int16)
F = np.asarray(Image.open(SRC + 'greenhouse-full.png').convert('RGB')).astype(np.int16)
H, W = N.shape[:2]; WK = 600 / W; K = 2 * WK          # world per pixel; assets at twice world scale
AX = 834.5                                            # the room's mirror line
xs = np.round(2 * AX - np.arange(W)).astype(int).clip(0, W - 1)
# --- room
M = np.zeros((H, W), bool); M[478:622, 100:742] = True; M[425:478, 100:478] = True; M[450:478, 100:522] = True
a = np.clip(nd.distance_transform_edt(M) / 8, 0, 1)[..., None]
R = (N[:, xs] * a + N * (1 - a)).astype(np.int16)
x0, x1, y0, y1, PV = 734, 912, 546, 784, 77.5          # the painted player; PV = floor tile height here
S = np.zeros((y1 - y0, x1 - x0, 3))
for y in range(y0, y1):
    k = 1
    while y + k * PV < 786: k += 1
    ys = int(round(y + k * PV))
    if ys > 874: ys = int(round(ys - PV))
    S[y - y0] = R[ys, x0:x1]
L = nd.uniform_filter1d(R[y0:y1, x0 - 8:x0].mean(1) - S[:, :8].mean(1), 21, axis=0)
Rt = nd.uniform_filter1d(R[y0:y1, x1:x1 + 8].mean(1) - S[:, -8:].mean(1), 21, axis=0)
t = np.linspace(0, 1, x1 - x0)[None, :, None]; S += L[:, None] * (1 - t) + Rt[:, None] * t
yy, xx = np.mgrid[0:y1 - y0, 0:x1 - x0]; d = np.minimum.reduce([xx, x1 - x0 - 1 - xx, yy, y1 - y0 - 1 - yy])
a = np.clip(d / 7, 0, 1)[..., None]; R[y0:y1, x0:x1] = (S * a + R[y0:y1, x0:x1] * (1 - a))
R = R.clip(0, 255)
# Nick 2026-12-27: no decorative plants (hanging baskets, shelves, planters, ferns); the tank and computer stay.
# Fill from the same room rendered bare (bare-render.png, aligned with his painting), colour-matched to the ring
# around each spot and feathered in.
BARE = np.asarray(Image.open(SRC + 'bare-render.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
PLANTS = [(30, 0, 172, 214), (272, 0, 418, 214), (1252, 0, 1422, 214), (1490, 0, 1640, 214),    # hanging baskets
          (60, 206, 290, 478), (1380, 206, 1610, 478),                                         # plant shelves + shadows
          (290, 290, 466, 474), (1214, 290, 1400, 474), (1034, 286, 1180, 474),                 # planters, fern + shadows
          (30, 730, 158, 866), (1512, 730, 1646, 866),                                          # front ferns
          (640, 426, 728, 508), (456, 436, 512, 478)]                                                                 # tank bowl (cut by the bed spot)
R = R.astype(float)
for x0_, y0_, x1_, y1_ in PLANTS:
    box = np.zeros((H, W), bool); box[y0_:y1_, x0_:x1_] = True
    ring = nd.binary_dilation(box, iterations=14) & ~box
    fill = BARE.copy()
    for c in range(3):
        a_, b_ = R[..., c][ring], BARE[..., c][ring]
        fill[..., c] = (BARE[..., c] - b_.mean()) / (b_.std() + 1) * (a_.std() + 1) + a_.mean()
    w = np.clip(nd.distance_transform_edt(nd.binary_dilation(box, iterations=6)) / 10, 0, 1)[..., None]
    sl = (slice(max(0, y0_ - 24), y1_ + 24), slice(max(0, x0_ - 24), x1_ + 24))
    R[sl] = fill[sl] * w[sl] + R[sl] * (1 - w[sl])
R = R.clip(0, 255)
Image.fromarray(R.astype(np.uint8)).resize((1200, round(H * 1200 / W)), Image.LANCZOS).save('assets/gh_room.jpg', quality=90)
# --- empty bed (back left), cut by difference against the room
B = N.copy()
B[506:554, 548:588] = N[506:554, 592:632]; B[506:554, 640:680] = N[506:554, 596:636]
for d0, d1 in [(170, 332), (345, 508)]:
    B[498:563, d0:d1] = np.asarray(Image.fromarray(B[498:563, 530:692].astype(np.uint8)).resize((d1 - d0, 65), Image.LANCZOS))
B[478:614, 122:177] = B[478:614, 734:679:-1]           # left end post = the clean right one, mirrored
for c0, c1 in [(326, 350), (506, 532)]:                 # dividers: crops spill over their tops, so rebuild them:
    B[490:519, c0:c1] = B[490:519, c0 - 40:c1 - 40]           # the back rim runs straight across,
    B[519:534, c0:c1] = B[540:555, c0:c1]                     # the divider continues from its clean lower part
bx0, by0, bx1, by1 = 112, 476, 744, 618
diff = np.abs(B - R).max(2)[by0:by1, bx0:bx1] > 26
diff[:500 - by0, 172 - bx0:690 - bx0] = False          # above the rim only the end posts stand
diff = nd.binary_fill_holes(nd.binary_closing(diff, iterations=4))
lab, n = nd.label(diff); diff = lab == (np.bincount(lab.ravel())[1:].argmax() + 1)
bed = np.dstack([B[by0:by1, bx0:bx1], (nd.gaussian_filter(diff.astype(float), .7) * 255)]).clip(0, 255).astype(np.uint8)
bed = Image.fromarray(bed, 'RGBA')
FB = (90, 662, 726, 794); BB = (125, 482, 731, 611)    # front and back bed outlines in the pictures
sx, sy = (FB[2] - FB[0]) / (BB[2] - BB[0]), (FB[3] - FB[1]) / (BB[3] - BB[1])
beds = [(bed, bx0, by0), (bed.transpose(Image.FLIP_LEFT_RIGHT), 2 * AX - bx1, by0)]
fb = bed.resize((round(bed.width * sx), round(bed.height * sy)), Image.LANCZOS)
fx, fy = FB[0] - (BB[0] - bx0) * sx, FB[1] - (BB[1] - by0) * sy
beds += [(fb, fx, fy), (fb.transpose(Image.FLIP_LEFT_RIGHT), 2 * AX - fx - fb.width, fy)]
meta = {'beds': []}
ims = [im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS) for im, _, _ in beds]
sheet = Image.new('RGBA', (sum(i.width + 4 for i in ims), max(i.height for i in ims))); x = 0
for im, (_, px, py) in zip(ims, beds):
    sheet.alpha_composite(im, (x, 0)); meta['beds'].append(dict(sx=x, sw=im.width, sh=im.height, x=round(px * WK, 1), y=round(py * WK, 1))); x += im.width + 4
sheet.save('assets/gh_beds.png')
# Crops: tools/crop_pixels.py (pixel art from Nick's crop pictures).
print(json.dumps(meta))
