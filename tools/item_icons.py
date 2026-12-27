"""Pack Nick's item pictures (2026-12-27, concept-art/items/: gear-sheet.png and food-sheet.png, 5 x 4 each, transparent)
into assets/icons.png: one 96 px square cell per item, in the order of ICONS (src/inventory.js newIcons uses the same).
The lantern (gear sheet, last cell) has no item in the game yet, so it is left out."""
from PIL import Image
SRC = '/mnt/project-files/concept-art/items/'
GEAR = ['Seed', 'GlowSeed', 'RootSeed', 'EmberSeed', 'MelonSeed', 'Drill', 'Spear', 'Carbine', 'Battery', 'Rod',
        'Core', 'Sprinkler', 'Pylon', 'Prism', 'Shard', 'Chip', 'Chart', 'Trinket', 'Wristmap', None]
FOOD = ['Berry', 'Glowcap', 'Snowroot', 'Emberpod', 'Starmelon', 'MossCake', 'Salve', 'Stew', 'Broth', 'Roast',
        'Tart', 'Jam', 'DriedCap', 'Frostfin', 'Glassfish', 'Auroraeel', 'Water', 'Ice', 'Scrap', 'Crystal']
C = 96
cells = []
for f, names in [('gear-sheet.png', GEAR), ('food-sheet.png', FOOD)]:
    im = Image.open(SRC + f).convert('RGBA'); W, H = im.size
    for i, k in enumerate(names):
        if not k: continue
        c = im.crop((round(i % 5 * W / 5), round(i // 5 * H / 4), round((i % 5 + 1) * W / 5), round((i // 5 + 1) * H / 4)))
        c = c.crop(c.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox())
        m = max(c.size); sq = Image.new('RGBA', (m, m)); sq.alpha_composite(c, ((m - c.width) // 2, (m - c.height) // 2))
        cells.append((k, sq.resize((C - 6, C - 6), Image.LANCZOS)))
out = Image.new('RGBA', (C * len(cells), C))
for j, (k, c) in enumerate(cells): out.alpha_composite(c, (j * C + 3, 3))
out.save('assets/icons.png')
print('{' + ','.join(f'{k}:{j}' for j, (k, _) in enumerate(cells)) + '}', len(cells))
