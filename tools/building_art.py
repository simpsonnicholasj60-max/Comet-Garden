"""Pack Nick's approved camp buildings (2026-12-23) into assets/bldg.png: habitat, greenhouse, laboratory,
each in a 512x480 cell. The workshop, power plant and logistics art is kept in assets/later/ for when
those buildings are added; the game does not load it yet."""
import shutil
from PIL import Image
SRC = '/mnt/project-files/concept-art/habitat/buildings/no-dish/'
out = Image.new('RGBA', (512 * 3, 480))
for i, n in enumerate(['habitat', 'greenhouse', 'lab']):
    out.alpha_composite(Image.open(SRC + n + '.png').convert('RGBA'), (i * 512, 0))
out.save('assets/bldg.png')
for n in ['workshop', 'powerplant', 'logistics']:
    shutil.copy(SRC + n + '.png', 'assets/later/' + n + '.png')
