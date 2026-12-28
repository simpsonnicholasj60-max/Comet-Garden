import numpy as np
from PIL import Image
from recolor2 import classify, CACHE, dil, nb
from recolor import lum, hx, SCARF, PACK, ACCENT, SUIT
PRIMER='#9A9AA4'
def get(view):
    if view not in CACHE: CACHE[view]=classify(view)
    return CACHE[view]
LAY={}
def layers(view):
    """returns rgb, alpha, dict of masks: scarf, accent, pack, fabric, base(all pixels of base)"""
    if view in LAY: return LAY[view]
    a,al,cls,boot,pk=get(view); fg=al>0
    L=lum(a)
    dark=fg&(L<70)
    scarf=(cls==3)
    scarf_out=dark&dil(scarf,2)&~dil((cls==1)|(cls==2),1)
    scarf=scarf|scarf_out
    packm=dil(pk,1)&fg&~scarf
    pack_full=packm|(dil(pk,3)&dark&~dil(cls==1&~pk,1))
    accent=((cls==2)|boot)&~pk&~scarf
    fabric=(cls==1)&~boot&~pk&~scarf
    base=fg&~scarf&~pack_full
    LAY[view]=(a,al,dict(scarf=scarf,accent=accent,pack=pack_full,packfab=pk&((cls==1)|(cls==2)),fabric=fabric,base=base))
    return LAY[view]
def ramp(hexc):
    b=hx(hexc)
    return np.array([b*0.22+np.array([14,8,18]),b*0.55,b,b+(255-b)*0.30,b+(255-b)*0.62])
STOPS=np.array([0,0.22,0.5,0.78,1.0])
def gmap(a,mask,hexc,lo=None,hi=None):
    if not mask.any(): return
    L=lum(a)[mask]; lo=np.percentile(L,1) if lo is None else lo; hi=np.percentile(L,99) if hi is None else hi
    t=np.clip((L-lo)/(hi-lo+1e-6),0,1)
    r=ramp(hexc)
    out=np.stack([np.interp(t,STOPS,r[:,k]) for k in range(3)],-1)
    a[mask]=np.clip(out,0,255)
def relax(a,hole,iters=120):
    a=a.copy()
    for _ in range(iters):
        p=np.pad(a,((1,1),(1,1),(0,0)),mode='edge')
        avg=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4
        a[hole]=avg[hole]
    return a
def inpaint(a,hole,known,iters=60):
    a=a.astype(float); hole=hole.copy(); known=known.copy()
    for _ in range(iters):
        if not hole.any(): break
        acc=np.zeros(a.shape); cnt=np.zeros(a.shape[:2])
        p=np.pad(known,1); pa=np.pad(a,((1,1),(1,1),(0,0)))
        for dy in (-1,0,1):
            for dx in (-1,0,1):
                if not(dy or dx): continue
                k=p[1+dy:p.shape[0]-1+dy,1+dx:p.shape[1]-1+dx]
                acc+=pa[1+dy:pa.shape[0]-1+dy,1+dx:pa.shape[1]-1+dx]*k[...,None]; cnt+=k
        fill=hole&(cnt>=3)
        a[fill]=acc[fill]/cnt[fill][:,None]; known|=fill; hole&=~fill
    return a
DEF=dict(suit=SUIT['cream'],accent=ACCENT['orange'],scarf=SCARF['teal'],pack=PACK['cream'])
def part(view,name,color=None):
    """single layer on transparent, always colored from its own shading"""
    a,al,m=layers(view); a=a.copy(); msk=m[name]
    color=color or DEF[name]
    if name=='pack': gmap(a,m['packfab'],color)
    else: gmap(a,m[name],color)
    out=np.zeros((*al.shape,4),np.uint8); out[msk,:3]=a[msk].astype(np.uint8); out[msk,3]=255
    return Image.fromarray(out,'RGBA')
PATCH={'front':[('e',(128,146,240,188))],
       'side':[('e',(124,132,200,174))],
       'back':[('e',(126,148,242,190)),('r',(134,156,236,240))]}
def clean(m,r=4,th=25):
    p=np.pad(m.astype(int),r); w=sum(p[r+dy:p.shape[0]-r+dy,r+dx:p.shape[1]-r+dx] for dy in range(-r,r+1) for dx in range(-r,r+1))
    return m&(w>th)
def base(view,suit=None,primer=True):
    from head2 import Canvas, ramp5
    a,al,m=layers(view); a=a.copy()
    b=clean(m['base'])
    gmap(a,m['fabric'],suit or DEF['suit'])
    if primer: gmap(a,m['accent'],PRIMER)
    out=np.zeros((*al.shape,4),np.uint8); out[b,:3]=np.clip(a[b],0,255).astype(np.uint8); out[b,3]=255
    # paint the body parts hidden by scarf / backpack (collar ring, back panel)
    c=Canvas(181,181); rp=ramp5(suit or DEF['suit'])
    for kind,(x0,y0,x1,y1) in PATCH[view]:
        bx=(x0/2,y0/2,x1/2,y1/2)
        if kind=='e': c.vol(lambda d,bx=bx:d.ellipse(bx,fill=255),rp,spec=False)
        else:
            c.vol(lambda d,bx=bx:d.rounded_rectangle(bx,8,fill=255),rp,spec=False)
            cx=(x0+x1)/4; c.line([(cx,bx[1]+3),(cx,bx[3]-2)],rp[1])
            for yy in (bx[1]+12,bx[1]+26): c.line([(bx[0]+4,yy),(bx[2]-4,yy)],rp[1])
    patch=np.array(c.img(2))
    need=(patch[...,3]>0)&~b
    out[need]=patch[need]
    return Image.fromarray(out,'RGBA')
def fill_region(view,m):
    """area of the body hidden by scarf/pack: pixels whose left & right (or up & down) both hit base within 40px"""
    b=m['base']; h,w=b.shape
    def reach(mask,axis,rev):
        arr=mask if not rev else np.flip(mask,axis)
        c=np.maximum.accumulate(np.where(arr,np.arange(arr.shape[axis])[:,None] if axis==0 else np.arange(arr.shape[1])[None,:],-999),axis=axis)
        idx=np.arange(arr.shape[axis])[:,None] if axis==0 else np.arange(arr.shape[1])[None,:]
        d=idx-c; d=np.flip(d,axis) if rev else d
        return d<40
    lr=reach(b,1,False)&reach(b,1,True)
    ud=reach(b,0,False)&reach(b,0,True)
    return lr&ud
def assemble(view,suit=None,accent=None,scarf=None,pack=None):
    im=base(view,suit,primer=False)
    acc=part(view,'accent',accent); im.alpha_composite(acc)
    im.alpha_composite(part(view,'pack',pack))
    im.alpha_composite(part(view,'scarf',scarf))
    return im

def reach(mask,axis,dist,rev=False):
    arr=np.flip(mask,axis) if rev else mask
    n=arr.shape[axis]
    idx=(np.arange(n)[:,None]*np.ones(arr.shape[1],int)[None,:]) if axis==0 else (np.ones(arr.shape[0],int)[:,None]*np.arange(n)[None,:])
    last=np.maximum.accumulate(np.where(arr,idx,-9999),axis=axis)
    d=idx-last
    d=np.flip(d,axis) if rev else d
    return d<=dist
def hole_region(view,m):
    b=m['base']; sc=m['scarf']
    ys=np.nonzero(sc.any(1))[0]; yb=ys.max()
    # torso span right under the scarf
    rows=b[yb+4:yb+16]; xs=np.nonzero(rows.any(0))[0]
    x0,x1=xs.min(),xs.max()
    span=np.zeros_like(b); span[:,x0:x1+1]=True
    ud=reach(b,0,80)&reach(b,0,80,True)
    h=sc&ud&span
    if view=='side':
        lr=reach(b,1,30)&reach(b,1,30,True); h|=m['pack']&lr
    elif view=='back':
        h|=dil(m['pack'],2)&ud&span&~(m['fabric']|m['accent'])
    return h
