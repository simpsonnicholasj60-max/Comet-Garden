import numpy as np
from PIL import Image
from recolor import load,hsv,lum,hx,SCARF,PACK,ACCENT,SUIT
def nb(m):
    p=np.pad(m,1); return [p[1+dy:p.shape[0]-1+dy,1+dx:p.shape[1]-1+dx] for dy in (-1,0,1) for dx in (-1,0,1) if dy or dx]
def dil(m,n=1):
    for _ in range(n):
        m=np.logical_or.reduce([m]+nb(m))
    return m
BOOT={'front':280,'side':272,'back':274}
SEEDS={'side':[(128,190),(120,175),(135,210)],'back':[(165,200),(210,200),(186,222),(160,180),(215,180)]}
BOX={'side':(100,150,156,236),'back':(138,158,234,238)}
def classify(view):
    a,al=load(f'/tmp/q/{view}.png'); h,s,v=hsv(a); fg=al>0
    blue=fg&(h>=195)&(h<=265)&(s>0.25)
    visor=dil(blue,2)
    teal=fg&(h>=155)&(h<=215)&(s>0.22)&(v>0.15)&~blue
    orange=fg&(h<=42)&(s>0.5)&(v>0.30)&~((s<0.68)&(v<0.45))
    cream=fg&((((h<=70)|(h>=330))&(s<=0.62)&(s>0.05)&(v>0.42))|((v>0.80)&(s<0.2)&~visor))&~orange&~teal&~blue
    dark_or=fg&((h<=30)|(h>=330))&(s>0.5)&(v>0.12)&dil(orange,2)&~orange
    orange=orange|dark_or
    cream=cream&~orange
    teal=teal|(fg&(h>=150)&(h<=225)&(s>0.12)&(v>0.06)&dil(teal,2)&~blue&~orange)
    cls=np.zeros(al.shape,np.int8)  # 0 none,1 cream,2 orange,3 teal
    cls[cream]=1; cls[orange]=2; cls[teal]=3
    # fill unclassified mid/light pixels from neighbours (anti-alias, specks)
    cand=fg&(v>0.33)&~visor&~blue&(cls==0)&~((s<0.12)&(v<0.8))
    for _ in range(3):
        cnt=[sum((n==k).astype(int) for n in nb(cls)) for k in (1,2,3)]
        cnt=np.stack(cnt); best=cnt.argmax(0)+1; ok=cnt.max(0)>=3
        fill=cand&(cls==0)&ok; cls[fill]=best[fill]
    # majority clean-up of isolated specks
    for _ in range(2):
        cnt=np.stack([sum((n==k).astype(int) for n in nb(cls)) for k in (1,2,3)]); best=cnt.argmax(0)+1
        iso=(cls>0)&(cnt.max(0)>=6)&(best!=cls)
        cls[iso]=best[iso]
    # tiny accent specks (on straps etc): count orange in 5x5 window
    o=(cls==2).astype(int); p=np.pad(o,2)
    win=sum(p[2+dy:p.shape[0]-2+dy,2+dx:p.shape[1]-2+dx] for dy in range(-2,3) for dx in range(-2,3))
    speck=(cls==2)&(win<9)
    cls[speck]=4
    # boots: everything cream/orange below boot line is accent
    yy=np.arange(al.shape[0])[:,None]*np.ones(al.shape[1],int)[None,:]
    boot=(yy>=BOOT[view])&((cls==1)|(cls==2))
    # pack: flood fill from seeds inside box over light non-outline pixels
    pack=np.zeros(al.shape,bool)
    if view in BOX:
        x0,y0,x1,y1=BOX[view]; box=np.zeros(al.shape,bool); box[y0:y1,x0:x1]=True
        passable=box&(v>0.40)&((cls==1)|(cls==2))
        m=np.zeros(al.shape,bool)
        for x,y in SEEDS[view]:
            if passable[y,x]: m[y,x]=True
        for _ in range(200):
            m2=dil(m)&passable
            if (m2==m).all(): break
            m=m2
        # close holes, absorb nearby accent specks
        for _ in range(3):
            c8=sum(n.astype(int) for n in nb(m)); m=m|(box&(c8>=5)&((cls==1)|(cls==2)))
        m=m|(dil(m,3)&box&(cls==2))
        pack=m
    return a,al,cls,boot,pack
CACHE={}
def remap(a,mask,target,ref,cap=None):
    if not mask.any(): return
    L=lum(a); t=hx(target); ratio=L[mask]/ref
    if cap: ratio=np.minimum(ratio,cap)
    out=np.where(ratio[:,None]<=1,t[None,:]*ratio[:,None],t[None,:]+(255-t[None,:])*np.clip((ratio[:,None]-1)*1.2,0,0.55))
    a[mask]=np.clip(out,0,255)
def render(view='front',suit='cream',accent='orange',scarf='teal',pack='cream',force=False):
    if view not in CACHE: CACHE[view]=classify(view)
    a,al,cls,boot,pk=CACHE[view]; a=a.copy(); L=lum(a)
    cref=np.median(L[cls==1]); oref=np.median(L[cls==2]); tref=np.median(L[cls==3])
    creamm=(cls==1)&~boot; orm=(cls==2)&~boot
    packbody=pk&(cls==1); packstripe=pk&(cls==2)
    if suit!='cream': remap(a,creamm&~pk,SUIT[suit],cref)
    if pack!='cream':
        remap(a,packbody,PACK[pack],cref); remap(a,packstripe,PACK[pack],oref*1.45)
    if accent!='orange': remap(a,orm&~pk,ACCENT[accent],oref)
    cuff=boot&(cls==1); bo=boot&(cls==2)
    remap(a,cuff,ACCENT[accent],cref*0.9,cap=1.05)
    if accent!='orange': remap(a,bo,ACCENT[accent],oref)
    remap(a,cls==3,SCARF[scarf],tref*1.12)
    if accent!='orange': remap(a,(cls==4)&~pk,'#5A3A2A',oref)
    return Image.fromarray(np.dstack([a.astype(np.uint8),al]),'RGBA')
