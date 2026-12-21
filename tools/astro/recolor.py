import numpy as np
from PIL import Image
import colorsys
def hx(s): return np.array([int(s[i:i+2],16) for i in (1,3,5)],float)
def load(path):
    a=np.array(Image.open(path).convert('RGB')).astype(float)
    r,g,b=a[...,0],a[...,1],a[...,2]
    bg=(g>r+35)&(g>b+35)&(g>110)
    # despill edge pixels
    alpha=np.where(bg,0,255).astype(np.uint8)
    spill=(g>np.maximum(r,b))&~bg
    a[...,1]=np.where(spill,np.maximum(r,b),g)
    return a,alpha
def hsv(a):
    x=a/255.0; mx=x.max(-1); mn=x.min(-1); d=mx-mn+1e-9
    r,g,b=x[...,0],x[...,1],x[...,2]
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    s=np.where(mx>0,d/(mx+1e-9),0); return h,s,mx
def classes(a,alpha):
    h,s,v=hsv(a); fg=alpha>0
    orange=fg&(h>=4)&(h<=40)&(s>0.52)&(v>0.42)
    teal=fg&(h>=160)&(h<=215)&(s>0.25)&(v>0.15)&(v<0.95)
    cream=fg&(h>=10)&(h<=60)&(s<=0.52)&(v>0.50)&~orange
    return dict(orange=orange,teal=teal,cream=cream)
def lum(a): return a[...,0]*0.3+a[...,1]*0.59+a[...,2]*0.11
def remap(a,mask,target,ref=None,gain=1.0):
    """recolor masked pixels to target keeping relative shading"""
    if not mask.any(): return
    L=lum(a); ref=ref or np.median(L[mask])
    t=hx(target); tl=t[0]*0.3+t[1]*0.59+t[2]*0.11
    ratio=L[mask]/ref
    out=np.where(ratio[:,None]<=1, t[None,:]*ratio[:,None]**gain,
                 t[None,:]+(255-t[None,:])*np.clip((ratio[:,None]-1)*1.2,0,0.55))
    a[mask]=np.clip(out,0,255)

SCARF={'teal':'#1FA8A2','orange':'#E0662A','lavender':'#9A72D6','crimson':'#C23A44','forest':'#3F8A44','gold':'#E2AE3A','sky':'#5A9CE0','rose':'#E07AA8'}
PACK={'cream':'#DCCDB0','charcoal':'#4A4C58','olive':'#6C7A3A','orange':'#D9692A','navy':'#2F4A7A','plum':'#7A4A86'}
ACCENT={'orange':'#DD6422','teal':'#1FB2AC','gold':'#D9A43E','red':'#C8303A','lime':'#7DC24A','violet':'#8A56D0'}
SUIT={'cream':'#D8C8AA','white':'#E8E8EE','olive':'#77864A','charcoal':'#4C4F5C','lavender':'#A694CC','slate':'#5D78A6'}
PACKBOX={'side':(105,156,152,232),'back':(141,160,230,234)}
SRC={}
def frame(view):
    if view not in SRC:
        a,al=load(f'/tmp/q/{view}.png'); SRC[view]=(a,al,classes(a,al))
    a,al,c=SRC[view]; return a.copy(),al,c
def render(view='front',suit='cream',accent='orange',scarf='teal',pack='cream'):
    a,al,c=frame(view)
    packm=np.zeros(al.shape,bool)
    if view in PACKBOX:
        x0,y0,x1,y1=PACKBOX[view]; packm[y0:y1,x0:x1]=True
    L=lum(a)
    cref=np.median(L[c['cream']]); oref=np.median(L[c['orange']]); tref=np.median(L[c['teal']])
    if suit!='cream': remap(a,c['cream']&~packm,SUIT[suit],cref)
    if pack!='cream': remap(a,c['cream']&packm,PACK[pack],cref)
    if accent!='orange': remap(a,c['orange'],ACCENT[accent],oref)
    if scarf!='teal': remap(a,c['teal'],SCARF[scarf],tref*1.12)
    out=np.dstack([a.astype(np.uint8),al])
    return Image.fromarray(out,'RGBA')
