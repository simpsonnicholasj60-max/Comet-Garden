import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from recolor import hx
def ramp5(hexc, warm=True):
    b=hx(hexc)
    sh=np.array([0.42,0.30,0.55]) if warm else np.array([0.3,0.3,0.4])
    d0=b*0.40+np.array([10,0,12]); d1=b*0.70+np.array([4,0,6])
    l1=b+(255-b)*0.28; l2=b+(255-b)*0.55
    return [np.clip(c,0,255).astype(np.uint8) for c in (d0,d1,b,l1,l2)]
class Canvas:
    def __init__(s,w,h): s.w,s.h=w,h; s.a=np.zeros((h,w,4),np.uint8)
    def mask(s,fn):
        m=Image.new('L',(s.w,s.h),0); fn(ImageDraw.Draw(m)); return np.array(m)>127
    def vol(s,m,ramp,light=(-0.6,-0.8),soft=None,off=None,outline=True,spec=True,clip=None):
        """volumetric toon shading of mask m"""
        if callable(m): m=s.mask(m)
        if clip is not None: m=m&clip
        if not m.any(): return m
        ys,xs=np.nonzero(m); size=max(np.ptp(xs),np.ptp(ys))+1
        soft=float(soft or max(2,size/3.5)); off=float(off or max(1.5,size/9))
        B=np.array(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(soft))).astype(float)/255
        def shift(img,dx,dy):
            out=np.zeros_like(img); dx=int(round(dx)); dy=int(round(dy))
            ys0=slice(max(0,dy),s.h+min(0,dy)); ys1=slice(max(0,-dy),s.h+min(0,-dy))
            xs0=slice(max(0,dx),s.w+min(0,dx)); xs1=slice(max(0,-dx),s.w+min(0,-dx))
            out[ys1,xs1]=img[ys0,xs0]; return out
        lx,ly=light
        toward=shift(B,lx*off,ly*off); away=shift(B,-lx*off,-ly*off)
        t=0.72+0.75*(away-toward)+0.25*(B-0.85)
        idx=np.clip(np.round(t*3.2),0,4).astype(int)
        idx=np.clip(idx,1,3 if not spec else 4)
        pal=np.array([[*c,255] for c in ramp],np.uint8)
        col=pal[idx]
        if outline:
            p=np.pad(m,1); inner=p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]
            edge=m&~inner
            oc=np.array([*(ramp[0]*0.55).astype(np.uint8),255],np.uint8)
            col[edge]=oc
        s.a[m]=col[m]
        return m
    def put(s,m,c):
        c=np.array([*c,255] if len(c)==3 else c,np.uint8); s.a[m]=c
    def px(s,x,y,c):
        if 0<=x<s.w and 0<=y<s.h: s.a[int(y),int(x)]=(*[int(v) for v in c],255)
    def line(s,pts,c,w=1):
        m=s.mask(lambda d:d.line(pts,fill=255,width=w)); s.put(m,c)
    def img(s,k=1):
        im=Image.fromarray(s.a,'RGBA'); return im.resize((s.w*k,s.h*k),Image.NEAREST) if k>1 else im
SKIN={'porcelain':'#F6D2BC','light':'#EDBB98','medium':'#D29468','tan':'#B57446','brown':'#8A5232','deep':'#5C3320'}
HAIR={'black':'#2E2733','dkbrown':'#4E3022','brown':'#80502E','auburn':'#B0482A','blonde':'#E8C062','silver':'#D2D4DE','teal':'#2FA6A0','lavender':'#A27ED6'}
STYLES=['buzz','crop','curly','bob','wavy','twists','ponytail','straight','braids']
STYLE_NAME={'buzz':'BUZZ','crop':'CROP','curly':'CURLS','bob':'BOB','wavy':'WAVES','twists':'TWISTS','ponytail':'PONYTAIL','straight':'LONG','braids':'BRAIDS'}
STYLE_LEN={'buzz':'SHORT','crop':'SHORT','curly':'SHORT','bob':'MEDIUM','wavy':'MEDIUM','twists':'MEDIUM','ponytail':'LONG','straight':'LONG','braids':'LONG'}

def head(c,cx,top,body,skin,hair,hc,part,beard=False,W=54):
    """draw on half-res canvas c. part 'back' or 'front'"""
    sk=ramp5(SKIN[skin]); hr=ramp5(HAIR[hc])
    Hh=int(W*0.98); x0=cx-W/2; x1=cx+W/2; y0=top; y1=top+Hh
    u=W/54
    def strands(m,n=7,col=None,lw=1,y_from=None,y_to=None,curve=0):
        col=hr[1] if col is None else col
        ys,xs=np.nonzero(m)
        if not len(xs): return
        X0,X1=xs.min(),xs.max(); Y0=ys.min() if y_from is None else y_from; Y1=ys.max() if y_to is None else y_to
        for i in range(1,n):
            fx=X0+(X1-X0)*i/n
            pts=[(fx+(fx-cx)*0.15*t+curve*np.sin(t*3)*u, Y0+(Y1-Y0)*t) for t in np.linspace(0.1,0.95,8)]
            lm=c.mask(lambda d:d.line(pts,fill=255,width=lw))&m
            c.put(lm,col)
    def shine(m,y,thick=2):
        band=c.mask(lambda d:d.arc((x0-2*u,y-6*u,x1+2*u,y+20*u),205,250,fill=255,width=max(1,int(thick*u))))&m
        c.put(band,hr[3])
    if part=='back':
        if hair=='bob':
            m=c.vol(lambda d:d.rounded_rectangle((x0-6*u,y0-4*u,x1+6*u,y1+2*u),int(16*u),fill=255),hr); strands(m,9)
        elif hair=='wavy':
            def f(d):
                d.rounded_rectangle((x0-6*u,y0-2*u,x1+6*u,y1+10*u),int(14*u),fill=255)
                for i in range(7):
                    xx=x0-6*u+i*(W+12*u)/6; d.ellipse((xx-6*u,y1+4*u,xx+6*u,y1+18*u),fill=255)
            m=c.vol(f,hr); strands(m,10,curve=2.5)
        elif hair=='twists':
            for i in range(-4,5):
                xx=cx+i*W/7.5; ln=y1+(14-abs(i)*1.5)*u
                m=c.vol(lambda d,xx=xx,ln=ln:d.rounded_rectangle((xx-4.5*u,y0+2*u,xx+4.5*u,ln),int(4*u),fill=255),hr,soft=2,off=1.5)
                for yy in np.arange(y0+8*u,ln,4*u): c.line([(xx-2.5*u,yy),(xx+2.5*u,yy+2*u)],hr[1])
        elif hair=='straight':
            m=c.vol(lambda d:d.rounded_rectangle((x0-7*u,y0-3*u,x1+7*u,y1+46*u),int(14*u),fill=255),hr); strands(m,11)
        elif hair=='ponytail':
            def f(d):
                d.ellipse((x1-6*u,y0-2*u,x1+12*u,y0+16*u),fill=255)
                d.polygon([(x1,y0+8*u),(x1+12*u,y0+8*u),(x1+16*u,y1),(x1+12*u,y1+30*u),(x1+4*u,y1+40*u),(x1+2*u,y1+18*u),(x1-2*u,y0+20*u)],fill=255)
            m=c.vol(f,hr); strands(m,5,curve=2)
        elif hair=='braids':
            c.vol(lambda d:d.rounded_rectangle((x0-4*u,y0-4*u,x1+4*u,y1-6*u),int(18*u),fill=255),hr)
        return
    # ears
    for ex in (x0-1.5*u,x1-5.5*u):
        c.vol(lambda d,ex=ex:d.ellipse((ex,y0+Hh*0.48,ex+7*u,y0+Hh*0.70),fill=255),sk,soft=1.5,off=1)
    # face: chibi round with soft chin
    jaw=0.07 if body=='f' else 0.04
    def face(d):
        d.ellipse((x0,y0,x1,y1-6*u),fill=255)
        d.rounded_rectangle((x0+W*jaw,y0+Hh*0.30,x1-W*jaw,y1-1*u),int(W*0.30),fill=255)
    fm=c.vol(face,sk,spec=False,soft=3,off=2)
    # blush
    for sx in (-1,1):
        bx=cx+sx*W*0.30
        bm=c.mask(lambda d,bx=bx:d.ellipse((bx-5*u,y0+Hh*0.70,bx+5*u,y0+Hh*0.78),fill=255))&fm
        blush=(np.array(c.a[bm][:,:3],float)*0.65+np.array([235,110,110])*0.35).astype(np.uint8) if bm.any() else None
        if bm.any(): c.a[bm,:3]=blush
    # eyes
    ey=y0+Hh*0.52; ew=7*u; eh=(9 if body=='f' else 8)*u
    for sx in (-1,1):
        ex=cx+sx*W*0.20
        em=c.mask(lambda d:d.ellipse((ex-ew/2,ey,ex+ew/2,ey+eh),fill=255))
        c.put(em,(40,24,30))
        im_=c.mask(lambda d:d.ellipse((ex-ew/2+1*u,ey+eh*0.35,ex+ew/2-1*u,ey+eh-0.5*u),fill=255))&em
        c.put(im_,(96,62,48) if skin in('porcelain','light') else (70,44,34))
        c.px(ex-ew*0.25,ey+eh*0.25,(255,255,255)); c.px(ex-ew*0.25+1,ey+eh*0.25,(255,255,255)); c.px(ex-ew*0.25,ey+eh*0.25+1,(255,255,255))
        c.px(ex+ew*0.2,ey+eh*0.7,(230,230,240))
        # lashes / lid
        c.line([(ex-ew/2-0.5*u,ey+0.5*u),(ex+ew/2+0.5*u,ey+0.5*u)],(30,18,22),w=2 if body=='f' else 1)
        if body=='f':
            wx=ex+sx*(ew/2+1.5*u); c.line([(ex+sx*ew/2,ey),(wx,ey-1.5*u)],(30,18,22),w=1)
        # brows
        by=ey-4.5*u
        c.line([(ex-ew*0.6,by+0.6*u),(ex-ew*0.1,by),(ex+ew*0.6,by+0.6*u)],hr[0],w=2 if body=='m' else 1)
    # nose + mouth
    c.px(cx,ey+eh+2.5*u,sk[0]); c.px(cx+1,ey+eh+2*u,sk[1])
    my=ey+eh+6*u
    lip=(160,64,70) if body=='f' else tuple(int(v) for v in sk[0])
    c.line([(cx-3*u,my),(cx,my+1*u),(cx+3*u,my)],lip,w=1)
    if beard and body=='m':
        def bf(d):
            d.ellipse((x0+1*u,y0+Hh*0.30,x1-1*u,y1+3*u),fill=255)
        bm=c.mask(bf)&~c.mask(lambda d:d.ellipse((x0+5*u,y0+Hh*0.22,x1-5*u,y1-3*u),fill=255))
        bm|=c.mask(lambda d:d.ellipse((cx-7*u,my-3*u,cx+7*u,y1+3*u),fill=255))
        bm&=c.mask(lambda d:d.rectangle((0,y0+Hh*0.62,999,999),fill=255))
        c.vol(bm,hr,soft=2,off=1.5,outline=False)
        ys,xs=np.nonzero(bm)
        for i in range(0,len(xs),7): c.px(xs[i],ys[i],hr[1] if i%2 else hr[3])
        c.line([(cx-3*u,my),(cx,my+1*u),(cx+3*u,my)],(150,70,70) if True else 0)
    # front hair
    def capmask(win_pts,cap=None):
        capm=c.mask(cap or (lambda d:d.ellipse((x0-3*u,y0-6*u,x1+3*u,y0+Hh*0.75),fill=255)))
        win=c.mask(lambda d:d.polygon(win_pts,fill=255))
        return capm&~win
    low=[(x1+10*u,y1+20*u),(x0-10*u,y1+20*u)]
    if hair=='buzz':
        m=capmask([(x0+3*u,y0+Hh*0.30),(cx-8*u,y0+Hh*0.22),(cx+8*u,y0+Hh*0.22),(x1-3*u,y0+Hh*0.30)]+low,
                  lambda d:d.ellipse((x0-1*u,y0-3*u,x1+1*u,y0+Hh*0.7),fill=255))
        c.vol(m,hr,spec=False)
        # stubble texture
        ys,xs=np.nonzero(m)
        for i in range(0,len(xs),5): c.px(xs[i],ys[i],hr[1])
    elif hair=='crop':
        m=capmask([(x0+2*u,y0+Hh*0.36),(x0+10*u,y0+Hh*0.26),(x0+16*u,y0+Hh*0.34),(cx,y0+Hh*0.24),(cx+10*u,y0+Hh*0.32),(x1-8*u,y0+Hh*0.22),(x1-2*u,y0+Hh*0.34)]+low)
        m=c.vol(m,hr); strands(m,8,y_to=y0+Hh*0.3); shine(m,y0+4*u)
    elif hair=='curly':
        def f(d):
            for i in range(11):
                ang=np.pi*(-0.1+1.2*i/10); r=8*u
                xx=cx-np.cos(ang)*W*0.52; yy=y0+Hh*0.36-np.sin(ang)*Hh*0.50
                d.ellipse((xx-r,yy-r,xx+r,yy+r),fill=255)
            d.ellipse((x0-2*u,y0-6*u,x1+2*u,y0+Hh*0.5),fill=255)
        m=c.mask(f)&~c.mask(lambda d:d.polygon([(x0+3*u,y0+Hh*0.38),(cx-10*u,y0+Hh*0.30),(cx,y0+Hh*0.36),(cx+10*u,y0+Hh*0.28),(x1-3*u,y0+Hh*0.38)]+low,fill=255))
        m=c.vol(m,hr)
        # curl spirals
        for i in range(16):
            ang=np.pi*(i/15); xx=cx-np.cos(ang)*W*0.42; yy=y0+Hh*0.30-np.sin(ang)*Hh*0.38
            cm=c.mask(lambda d,xx=xx,yy=yy:d.arc((xx-3*u,yy-3*u,xx+3*u,yy+3*u),20,250,fill=255,width=1))&m
            c.put(cm,hr[1])
            c.px(xx-1*u,yy-1*u,hr[4])
    elif hair in ('bob','wavy','straight'):
        win=[(x0+2*u,y0+Hh*0.42),(x0+12*u,y0+Hh*0.30),(cx-4*u,y0+Hh*0.38),(cx+6*u,y0+Hh*0.26),(x1-8*u,y0+Hh*0.34),(x1-2*u,y0+Hh*0.40)]+low
        m=capmask(win); m=c.vol(m,hr); strands(m,9,y_to=y0+Hh*0.4); shine(m,y0+4*u)
        ln={'bob':y1,'wavy':y1+12*u,'straight':y1+44*u}[hair]
        for sx in (-1,1):
            xa=x0-5*u if sx<0 else x1-4*u
            if hair=='wavy':
                for k in range(5):
                    yy=y0+Hh*0.25+k*(ln-y0-Hh*0.25)/5; off=(1 if k%2 else -1)*sx*2*u
                    c.vol(lambda d,xa=xa,yy=yy,off=off:d.ellipse((xa+off,yy,xa+off+10*u,yy+(ln-y0)/3.6),fill=255),hr,soft=2,off=1.5)
            else:
                wd=6*u if hair=='bob' else 8*u; xa2=xa if sx<0 else xa+9*u-wd
                sm=c.vol(lambda d,xa2=xa2,wd=wd:d.rounded_rectangle((xa2,y0+Hh*0.25,xa2+wd,ln),int(3*u),fill=255),hr,soft=2,off=1.5)
                strands(sm,3)
    elif hair=='twists':
        m=capmask([(x0+3*u,y0+Hh*0.34),(cx,y0+Hh*0.26),(x1-3*u,y0+Hh*0.34)]+low)
        m=c.vol(m,hr)
        for i in range(-5,6):
            xx=cx+i*W/11; c.line([(xx,y0-3*u),(xx+(xx-cx)*0.2,y0+Hh*0.3)],hr[1])
        for sx in (-1,1):
            for j in range(1):
                xa=(x0-3*u) if sx<0 else (x1-1*u)
                c.vol(lambda d,xa=xa:d.rounded_rectangle((xa-4*u,y0+Hh*0.3,xa+4*u,y1+12*u),int(4*u),fill=255),hr,soft=1.5,off=1)
                for yy in np.arange(y0+Hh*0.35,y1+12*u,4*u): c.line([(xa-2*u,yy),(xa+2*u,yy+2*u)],hr[1])
        c.vol(lambda d:d.rounded_rectangle((x0-8*u,y0+Hh*0.62,x0-1*u,y0+Hh*0.66),1,fill=255),ramp5('#E2AE3A'),soft=1,off=1)
    elif hair=='ponytail':
        m=capmask([(x0+3*u,y0+Hh*0.38),(x0+18*u,y0+Hh*0.24),(x1-3*u,y0+Hh*0.32)]+low)
        m=c.vol(m,hr); strands(m,8,y_to=y0+Hh*0.35); shine(m,y0+4*u)
        c.vol(lambda d:d.ellipse((x1-4*u,y0+2*u,x1+4*u,y0+10*u),fill=255),ramp5('#E0662A'),soft=1,off=1)
    elif hair=='braids':
        m=capmask([(x0+3*u,y0+Hh*0.36),(cx-2*u,y0+Hh*0.24),(cx+2*u,y0+Hh*0.24),(x1-3*u,y0+Hh*0.36)]+low)
        m=c.vol(m,hr); c.line([(cx,y0-5*u),(cx,y0+Hh*0.24)],hr[0]); shine(m,y0+4*u)
        for sx in (-1,1):
            xa=x0-6*u if sx<0 else x1-4*u
            for k in range(9):
                yy=y0+Hh*0.45+k*7*u
                c.vol(lambda d,xa=xa,yy=yy:d.ellipse((xa,yy,xa+10*u,yy+8.5*u),fill=255),hr,soft=1.5,off=1)
            c.vol(lambda d,xa=xa:d.rounded_rectangle((xa+2*u,y0+Hh*0.45+63*u,xa+8*u,y0+Hh*0.45+66*u),1,fill=255),ramp5('#E2AE3A'),soft=1,off=1)
