# Packs the concept-art sprites (from /mnt/project-files/concept-art/sprites) into assets/gear.png.
# Row 0: 104px square icon cells (drill: the official M-1 model, carbine, tower damaged/patched/online, workbench).
# Row 1: workshop day, night, build stages 0-2 (150x110). Row 2: workshop interior (200x124), workbench, workbench crafting.
import sys
from PIL import Image
src=sys.argv[1] if len(sys.argv)>1 else '/mnt/project-files/concept-art/sprites/'
o=Image.new('RGBA',(750,338),(0,0,0,0))
def put(name,x,y,cell=None):
    im=Image.open(src+name+'.png').convert('RGBA')
    if cell:x+=(cell-im.width)//2;y+=(cell-im.height)//2
    o.alpha_composite(im,(x,y))
for i,n in enumerate(['mining-drill-official','pulse-carbine','tower-damaged','tower-patched','tower-online','workbench']):put(n,i*104,0,104)
for i,n in enumerate(['workshop-day','workshop-night','workshop-stage0','workshop-stage1','workshop-stage2']):put(n,i*150,104)
put('workshop-interior',0,214);put('workbench',200,214);put('workbench-crafting',300,214)
o.save('assets/gear.png')
