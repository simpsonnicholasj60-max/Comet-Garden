import numpy as np
from PIL import Image
from hold import place, ITEMS, SUITR, GLOVE, STRIPE, erase_gloves, grip_hand, support_hand
from head2 import Canvas, ramp5
ITEMS['drill']['top']=(40,8)
ITEMS['drillr']=dict(f='mining-drill-minigun-handle.png',grip=(5,13),top=(48,8))
FAR=[np.array(c,np.uint8) for c in [(96,60,50),(186,142,114),(212,178,148),(224,196,168),(232,210,186)]]; FARG=ramp5('#C45A20')
ARMR=[np.array(c,np.uint8) for c in [(120,78,64),(214,168,136),(240,210,178),(248,228,204),(252,240,222)]]
def folds(c,m,a,b,ramp,n=2,w=10):
    a=np.array(a,float); b=np.array(b,float); v=b-a; L=np.linalg.norm(v); v/=L; nrm=np.array([-v[1],v[0]])
    for k in range(1,n+1):
        q=a+v*L*k/(n+1)
        p0=q+nrm*w/2-v*1.2; p1=q-nrm*w/2+v*0.6
        lm=c.mask(lambda d:d.line([tuple(p0),tuple(q),tuple(p1)],fill=255,width=1))&m
        c.put(lm,ramp[1])
        hm=c.mask(lambda d:d.line([tuple(p0+v),tuple(q+v),tuple(p1+v)],fill=255,width=1))&m&~lm
        c.put(hm,ramp[3])
def bands(c,m,a,b,ts,w=12,th=4):
    a=np.array(a,float); b=np.array(b,float); v=b-a; L=np.linalg.norm(v); v/=L; nrm=np.array([-v[1],v[0]])
    for t in ts:
        q=a+v*L*t
        bm=c.mask(lambda d:d.line([tuple(q+nrm*w),tuple(q-nrm*w)],fill=255,width=int(round(th))))&m
        c.put(bm,STRIPE[2])
        lo=c.mask(lambda d:d.line([tuple(q+nrm*w+v*1.3),tuple(q-nrm*w+v*1.3)],fill=255,width=1))&bm; c.put(lo,STRIPE[1])
        hi=c.mask(lambda d:d.line([tuple(q+nrm*w-v*1.0),tuple(q-nrm*w-v*1.0)],fill=255,width=1))&bm; c.put(hi,STRIPE[3])
def limb(c,pts,w,ramp,cuff=True):
    m=c.mask(lambda d:d.line([tuple(p) for p in pts],fill=255,width=int(w),joint='curve'))
    for p in pts: m|=c.mask(lambda d,p=p:d.ellipse((p[0]-w/2,p[1]-w/2,p[0]+w/2,p[1]+w/2),fill=255))
    c.vol(m,ramp,soft=2,off=1.5)
    if cuff:
        a,b=np.array(pts[-2],float),np.array(pts[-1],float); v=(b-a)/np.linalg.norm(b-a); q=b-v*w*0.45
        cm=c.mask(lambda d:d.line([tuple(q-v*2),tuple(q+v*2)],fill=255,width=int(w)))&m
        c.vol(cm,STRIPE,soft=1,off=0.8)
    return m
def keep(base,ell):
    """pixels of base inside ellipse, to re-stack on top"""
    a=np.array(base).copy(); yy,xx=np.mgrid[:362,:362]
    x0,y0,x1,y1=ell; cx,cy,rx,ry=(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2
    inside=((xx-cx)/rx)**2+((yy-cy)/ry)**2<=1
    a[~inside]=0; return Image.fromarray(a,'RGBA')
def H(c): return c.img(2)
def rifle_side():
    base=Image.fromarray(erase_gloves('side',[(168,205,222,256)]),'RGBA')
    gun,mp=place('carbine',1.5,(214,222),9,clear=(40,33,54,44))
    gp=mp(ITEMS['carbine']['grip'])/2; sp=mp((74,33))/2
    out=Image.new('RGBA',(362,362),(0,0,0,0))
    cp=Canvas(181,181); cp.vol(lambda d:d.rounded_rectangle((78,104,100,132),6,fill=255),SUITR,soft=3,off=1.5,outline=False); out.alpha_composite(H(cp))
    out.alpha_composite(base)
    c=Canvas(181,181); m_=limb(c,[(104,110),(115,112),(sp[0]-3,sp[1]+5)],9,FAR); folds(c,m_,(115,112),(sp[0]-3,sp[1]+5),FAR,n=1,w=9); out.alpha_composite(H(c))   # left forearm behind the rifle, into the support wrist
    out.alpha_composite(gun)
    c=Canvas(181,181)   # whole near arm as one piece: upper arm over the stock, elbow, forearm into the right hand
    def arm_m(d):
        d.line([(88,86),(86,98),(84,110)],fill=255,width=13,joint='curve')
        for p_ in [(88,86),(86,98),(84,110)]: d.ellipse((p_[0]-6.5,p_[1]-6.5,p_[0]+6.5,p_[1]+6.5),fill=255)
        d.line([(84,110),(gp[0]-4,gp[1]+1)],fill=255,width=10)
    um=c.vol(c.mask(arm_m),ARMR,soft=2.5,off=1.5)
    bands(c,um,(88,86),(84,110),(0.24,0.44),w=10)
    folds(c,um,(84,110),(gp[0]-4,gp[1]+1),ARMR,n=1,w=10)
    v=np.array([gp[0]-4-84,gp[1]+1-110],float); v/=np.linalg.norm(v); q=np.array([gp[0]-4,gp[1]+1])-v*4
    cm=c.mask(lambda d:d.line([tuple(q-v*2),tuple(q+v*2)],fill=255,width=10))&um; c.vol(cm,STRIPE,soft=1,off=0.8)
    out.alpha_composite(H(c))
    c=Canvas(181,181); grip_hand(c,gp,0,7,thumb=False); flat_support(c,(sp[0],sp[1]-0.5),7); out.alpha_composite(H(c))
    return out
def flat_support(c,p,r):
    m=c.vol(lambda d:d.ellipse((p[0]-r*1.2,p[1]-r*0.1,p[0]+r*1.2,p[1]+r*1.1),fill=255),GLOVE,soft=2,off=1.5)
    for i in (-1,0,1): c.line([(p[0]+i*r*0.5,p[1]+r*0.2),(p[0]+i*r*0.5,p[1]+r*0.8)],tuple(int(v) for v in GLOVE[1]))
def rifle_front():
    ba=erase_gloves('front',[(92,222,156,275),(220,222,272,275)])
    base=Image.fromarray(ba,'RGBA')
    gun,mp=place('carbine',1.5,(150,236),12,clear=(40,33,54,44))
    gp=mp(ITEMS['carbine']['grip'])/2; sp=mp((74,33))/2
    out=Image.new('RGBA',(362,362),(0,0,0,0)); out.alpha_composite(base)
    c=Canvas(181,181); m_=limb(c,[(123,111),(122,118),(sp[0]+4,sp[1]+3)],10,ARMR); folds(c,m_,(122,118),(sp[0]+4,sp[1]+3),ARMR,n=1,w=10); out.alpha_composite(H(c))   # left forearm straight into the support wrist
    out.alpha_composite(gun)
    c=Canvas(181,181)   # right arm (viewer left) as one piece: shoulder, elbow out to the side, forearm into the grip hand
    def arm_m(d):
        pts=[(64,97),(60,103),(57,109)]
        d.line(pts,fill=255,width=14,joint='curve')
        for p_ in pts: d.ellipse((p_[0]-7,p_[1]-7,p_[0]+7,p_[1]+7),fill=255)
        d.line([(57,110),(gp[0]-3,gp[1]+1)],fill=255,width=11)
    um=c.vol(c.mask(arm_m),ARMR,soft=2.5,off=1.5)
    bands(c,um,(64,97),(57,109),(0.15,0.5),w=10)
    folds(c,um,(57,110),(gp[0]-3,gp[1]+1),ARMR,n=1,w=11)
    v=np.array([gp[0]-3-57,gp[1]+1-110],float); v/=np.linalg.norm(v); q=np.array([gp[0]-3,gp[1]+1])-v*4
    cm=c.mask(lambda d:d.line([tuple(q-v*2),tuple(q+v*2)],fill=255,width=11))&um; c.vol(cm,STRIPE,soft=1,off=0.8)
    out.alpha_composite(H(c))
    c=Canvas(181,181); grip_hand(c,gp,0,7,thumb=False); flat_support(c,(sp[0],sp[1]-0.5),7); out.alpha_composite(H(c))
    return out
def post_fist(c,tp):
    # fist closed around the upright grip: knuckles forward, wrist on top, post showing below
    p=(tp[0]+0.5,tp[1]+1)
    c.vol(lambda d:d.rounded_rectangle((p[0]-5,p[1]-4.5,p[0]+5.5,p[1]+4.5),3,fill=255),GLOVE,soft=2,off=1.5)
    k=tuple(int(v) for v in GLOVE[1])
    for i in range(1,4): c.line([(p[0]+1,p[1]-4.5+i*2.3),(p[0]+5,p[1]-4.5+i*2.3)],k)
    c.line([(p[0]+5.5,p[1]-3.5),(p[0]+5.5,p[1]+3.5)],tuple(int(v) for v in GLOVE[0]))
def top_fist(c,tp):
    # front view: hand over the top grip, back of the hand to the viewer, knuckles on top, fingers wrapping down
    p=(tp[0]+1,tp[1]-0.5)
    c.vol(lambda d:d.rounded_rectangle((p[0]-6,p[1]-4,p[0]+6,p[1]+5),3,fill=255),GLOVE,soft=2,off=1.5)
    k=tuple(int(v) for v in GLOVE[1])
    for i in range(1,4): c.line([(p[0]-6+i*3,p[1]),(p[0]-6+i*3,p[1]+5)],k)
    c.line([(p[0]-5,p[1]-0.5),(p[0]+5,p[1]-0.5)],k)
def side_top_fist(c,tp):
    # side view: palm over the top of the grip, knuckles up, fingers curling down the front of the post
    p=(tp[0]+0.5,tp[1]-3)
    c.vol(lambda d:d.rounded_rectangle((p[0]-5.5,p[1]-3.5,p[0]+5,p[1]+4),3,fill=255),GLOVE,soft=2,off=1.5)
    c.vol(lambda d:d.rounded_rectangle((p[0]+1.5,p[1]-1,p[0]+5.5,p[1]+6),2,fill=255),GLOVE,soft=1.2,off=1)
    k=tuple(int(v) for v in GLOVE[1])
    for i in range(1,3): c.line([(p[0]+1.5,p[1]-1+i*2.4),(p[0]+5,p[1]-1+i*2.4)],k)
    c.line([(p[0]-4.5,p[1]-1.5),(p[0]+3,p[1]-1.5)],k)
def drill_side():

    ba=erase_gloves('side',[(168,200,232,256)])
    ba[197:221,203:222]=0; ba[232:251,209:222]=0   # trim leftover sleeve bits so the far arm stays hidden
    base=Image.fromarray(ba,'RGBA')
    dr,mp=place('drillr',1.5,(198,246),0)
    gp=mp(ITEMS['drillr']['grip'])/2; tp=mp(ITEMS['drillr']['top'])/2
    out=Image.new('RGBA',(362,362),(0,0,0,0))
    cp=Canvas(181,181); cp.vol(lambda d:d.rounded_rectangle((78,104,100,132),6,fill=255),SUITR,soft=3,off=1.5,outline=False); out.alpha_composite(H(cp))
    out.alpha_composite(base)
    c=Canvas(181,181); m_=limb(c,[(107,100),(109,112),(tp[0]-3,tp[1]-2)],9,FAR); bands(c,m_,(107,100),(109,112),(0.25,),w=9); folds(c,m_,(109,112),(tp[0]-3,tp[1]-2),FAR,n=1,w=9); out.alpha_composite(H(c))   # left (far) arm, hanging in front of the chest
    c=Canvas(181,181); m_=limb(c,[(89,96),(80,111),(gp[0]-2,gp[1])],10,ARMR); bands(c,m_,(89,96),(80,111),(0.2,0.42),w=10); folds(c,m_,(80,111),(gp[0]-2,gp[1]),ARMR,n=1,w=10); out.alpha_composite(H(c))
    out.alpha_composite(dr)
    c=Canvas(181,181)
    side_top_fist(c,tp); grip_hand(c,gp,0,7,thumb=False); out.alpha_composite(H(c))
    return out
def drill_front():
    base=Image.fromarray(erase_gloves('front',[(92,222,156,275),(220,222,272,275)]),'RGBA')
    dr,mp=place('drillr',1.5,(128,244),0)
    gp=mp(ITEMS['drillr']['grip'])/2; tp=mp(ITEMS['drillr']['top'])/2
    out=Image.new('RGBA',(362,362),(0,0,0,0)); out.alpha_composite(base)
    c=Canvas(181,181); m_=limb(c,[(61,112),(63,119),(gp[0]-1,gp[1])],10,ARMR); folds(c,m_,(63,119),(gp[0]-1,gp[1]),ARMR,n=1,w=10); out.alpha_composite(H(c))
    out.alpha_composite(dr)
    c=Canvas(181,181); m_=limb(c,[(124,109),(129,116),(121,122),(tp[0]+5,tp[1])],9,ARMR); folds(c,m_,(121,122),(tp[0]+5,tp[1]),ARMR,n=1,w=9)
    top_fist(c,tp); grip_hand(c,gp,0,7,thumb=False); out.alpha_composite(H(c))
    return out
if __name__=='__main__':
    fs=[rifle_side,rifle_front,drill_side,drill_front]
    cv=Image.new('RGBA',(440*4,360),(20,32,52,255))
    for i,f in enumerate(fs): cv.alpha_composite(f().crop((110,150,330,330)).resize((440,360),Image.NEAREST),(i*440,0))
    cv.save('/tmp/q/h2z.png')
