import numpy as np
from PIL import Image
from recolor2 import render, classify, CACHE, dil
from head2 import Canvas, ramp5
import os
SPR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sprites')+'/'
ITEMS={'carbine':dict(f='pulse-carbine.png',grip=(34,38),sup=(68,33)),
       'drill':dict(f='mining-drill.png',grip=(32,44),sup=(56,39))}
SUITR=ramp5('#D8C8AA'); GLOVE=ramp5('#DD6422'); STRIPE=ramp5('#DD6422')
def rot(p,ang):
    a=np.radians(ang); return np.array([p[0]*np.cos(a)-p[1]*np.sin(a), p[0]*np.sin(a)+p[1]*np.cos(a)])
def place(item,scale,target,ang,clear=None):
    """ang in degrees, positive = muzzle tilts down (clockwise on screen). returns image (full 362) and point mapper"""
    g=Image.open(SPR+ITEMS[item]['f']).convert('RGBA')
    if clear:
        ga=np.array(g); x0,y0,x1,y1=clear; ga[y0:y1,x0:x1]=0; g=Image.fromarray(ga,'RGBA')
    g=g.resize((round(g.width*scale),round(g.height*scale)),Image.NEAREST)
    gp=np.array(ITEMS[item]['grip'])*scale
    big=Image.new('RGBA',(600,600),(0,0,0,0)); off=np.array([300,300])-gp
    big.alpha_composite(g,tuple(int(v) for v in off))
    big=big.rotate(-ang,resample=Image.NEAREST,center=(300,300))
    out=Image.new('RGBA',(362,362),(0,0,0,0))
    out.alpha_composite(big,(int(target[0]-300),int(target[1]-300)) if False else (0,0),(int(300-target[0]),int(300-target[1])))
    def mp(sp):
        v=(np.array(sp)*scale-gp); return np.array(target)+rot(v,ang)
    return out,mp
def arm(c,p0,p1,w,ramp,stripe=False):
    m=c.mask(lambda d:d.line([tuple(p0),tuple(p1)],fill=255,width=int(w)))
    m|=c.mask(lambda d:d.ellipse((p0[0]-w/2,p0[1]-w/2,p0[0]+w/2,p0[1]+w/2),fill=255))
    m=c.vol(m,ramp,soft=2,off=1.5)
    if stripe:
        q=np.array(p0)+(np.array(p1)-np.array(p0))*0.75
        sm=c.mask(lambda d:d.ellipse((q[0]-w/2,q[1]-w/2,q[0]+w/2,q[1]+w/2),fill=255))&m
        sm&=~c.mask(lambda d:d.ellipse((q[0]-w/2+2,q[1]-w/2+2,q[0]+w/2-2,q[1]+w/2-2),fill=255))
    return m
def grip_hand(c,p,ang,r=8,thumb=True):
    """fist wrapped around a vertical-ish handle at p (half-res). knuckles toward viewer"""
    m=c.vol(lambda d:d.rounded_rectangle((p[0]-r,p[1]-r*0.9,p[0]+r,p[1]+r*0.9),int(r*0.7),fill=255),GLOVE,soft=2,off=1.5)
    k=GLOVE[1]
    for i in range(1,4):
        yy=p[1]-r*0.9+i*r*1.8/4
        c.line([(p[0]-r*0.2,yy),(p[0]+r*0.85,yy)],tuple(int(v) for v in k))
    if thumb: c.vol(lambda d:d.ellipse((p[0]-r*0.9,p[1]-r*1.2,p[0]+r*0.3,p[1]-r*0.2),fill=255),GLOVE,soft=1.2,off=1)
    return m
def support_hand(c,p,r=8):
    """palm under the barrel, fingers curling up the far side; thumb on near side"""
    m=c.vol(lambda d:d.ellipse((p[0]-r*1.1,p[1]-r*0.2,p[0]+r*1.1,p[1]+r*1.2),fill=255),GLOVE,soft=2,off=1.5)
    for i in range(3):
        xx=p[0]-r*0.6+i*r*0.6
        c.vol(lambda d,xx=xx:d.rounded_rectangle((xx-r*0.3,p[1]-r*0.9,xx+r*0.3,p[1]+r*0.3),int(r*0.3),fill=255),GLOVE,soft=1,off=0.8)
    return m
def erase_gloves(view,boxes):
    im=render(view); a=np.array(im)
    if view not in CACHE: classify(view)
    cls=CACHE[view][2]; yy,xx=np.mgrid[:362,:362]
    for (x0,y0,x1,y1) in boxes:
        inb=(xx>=x0)&(xx<=x1)&(yy>=y0)&(yy<=y1)
        g=(cls==2)&inb
        g=dil(g,3)&inb&(cls!=1)
        a[g]=0
    return a
def side(item,scale=1.5):
    a=erase_gloves('side',[(168,205,222,256)])
    # fill torso hole left by the glove with suit cream
    base=Image.fromarray(a,'RGBA')
    out=Image.new('RGBA',(362,362),(0,0,0,0))
    c0=Canvas(181,181)
    # far (support) arm behind the gun
    gun,mp=place(item,scale,(206,246),18)
    sp=mp(ITEMS[item]['sup'])/2; gp=mp(ITEMS[item]['grip'])/2
    arm(c0,(92,112),(sp[0]-4,sp[1]+3),9,ramp5('#B8A88C'))
    out.alpha_composite(c0.img(2))
    # torso patch where the glove was
    cp=Canvas(181,181); cp.vol(lambda d:d.rounded_rectangle((78,104,100,132),6,fill=255),SUITR,soft=3,off=1.5,outline=False)
    out.alpha_composite(cp.img(2)); out.alpha_composite(base)
    out.alpha_composite(gun)
    c1=Canvas(181,181)
    support_hand(c1,(sp[0],sp[1]+2),7)
    # near arm: elbow from hanging upper arm, forearm down-forward to grip
    arm(c1,(96,106),(gp[0]-2,gp[1]-3),10,SUITR)
    c1.vol(lambda d:d.rounded_rectangle((gp[0]-6,gp[1]-9,gp[0]+3,gp[1]-3),3,fill=255),STRIPE,soft=1,off=1)  # cuff
    grip_hand(c1,gp,18,7)
    out.alpha_composite(c1.img(2))
    return out
def front(item,scale=1.5):
    a=erase_gloves('front',[(92,222,156,275),(220,222,272,275)])
    base=Image.fromarray(a,'RGBA')
    out=Image.new('RGBA',(362,362),(0,0,0,0)); out.alpha_composite(base)
    gun,mp=place(item,scale,(140,246),16)
    sp=mp(ITEMS[item]['sup'])/2; gp=mp(ITEMS[item]['grip'])/2
    c0=Canvas(181,181); arm(c0,(122,113),(sp[0]+1,sp[1]+5),10,SUITR); out.alpha_composite(c0.img(2))
    out.alpha_composite(gun)
    c1=Canvas(181,181)
    support_hand(c1,(sp[0],sp[1]+2),7)
    arm(c1,(60,113),(gp[0]-2,gp[1]-4),10,SUITR)
    grip_hand(c1,gp,22,7)
    out.alpha_composite(c1.img(2))
    return out
if __name__=='__main__':
    cv=Image.new('RGBA',(362*4,362),(20,32,52,255))
    for i,(fn,it) in enumerate([(side,'carbine'),(front,'carbine'),(side,'drill'),(front,'drill')]): cv.alpha_composite(fn(it),(i*362,0))
    cv.save('/tmp/q/hold.png')
