"""The workbench upgrade screen: the navy panels and upgrade trees from Nick's workshop art (assets/tree.png),
cut away from the painted scenery so the live game shows around them. The title and footer text are cleared
(the game writes its own). Output assets/bench.png (1238x857, from tree.png x 426-1664, y 84-941).
Run: python3 tools/bench_art.py"""
import os
import numpy as np
from PIL import Image, ImageDraw
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
src = Image.open('assets/tree.png').convert('RGBA')
X0, Y0 = 426, 84
m = Image.new('L', src.size, 0)
ImageDraw.Draw(m).polygon([(426, 84), (962, 84), (986, 119), (1665, 119), (1665, 941), (426, 941)], fill=255)
a = np.array(src)
a[..., 3] = np.array(m)
# clear the baked title text and the footer hint
for (x0, y0, x1, y1), sample in [((522, 96, 945, 142), (980, 100)), ((500, 884, 1190, 922), (1195, 902))]:
    col = a[sample[1], sample[0], :3]
    for y in range(y0, y1):
        row = a[y, x1 + 4, :3] if y else col
        a[y, x0:x1, :3] = row
o = Image.fromarray(a).crop((X0, Y0, 1665, 941))
o.save('assets/bench.png')
print(o.size)
