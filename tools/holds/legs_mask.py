"""Mask for the walk sheet under a two-handed hold: the game draws the walk frame's legs from BAND rows above the
hold's cut (so the hips join the legs smoothly), minus the hanging gloves of the walk pose (accent pixels in that band,
grown by a few pixels to take their outlines too). Output assets/legs_mask.png, same layout as assets/astro_*.
Run: python3 tools/holds/legs_mask.py"""
import os
import numpy as np
from PIL import Image
def binary_dilation(a, iterations=1):
    for _ in range(iterations):
        b = a.copy(); b[1:] |= a[:-1]; b[:-1] |= a[1:]; b[:, 1:] |= a[:, :-1]; b[:, :-1] |= a[:, 1:]; a = b
    return a
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, '..', '..', 'assets')
F, BAND = 362, 16
CUT = [258, 260, 258]
t1 = np.array(Image.open(os.path.join(A, 'astro_t1.png')).convert('RGB'))
m = np.zeros(t1.shape[:2], np.uint8)
for r in range(3):
    for c in range(4):
        ys, xs = slice(r * F, (r + 1) * F), slice(c * F, (c + 1) * F)
        k = np.zeros((F, F), bool); k[CUT[r] - BAND:] = True
        glove = t1[ys, xs, 1] > 0; glove[CUT[r]:] = False; glove[:CUT[r] - BAND - 30] = False
        if r != 1 or c in (1, 3): k &= ~binary_dilation(glove, iterations=4)   # side frames 1, 3: the swinging glove sits over the hip, keep it
        m[ys, xs] = k * 255
im = np.zeros(m.shape + (4,), np.uint8); im[..., 3] = m
Image.fromarray(im, 'RGBA').save(os.path.join(A, 'legs_mask.png'))
