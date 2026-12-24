import numpy as np
from PIL import Image
from head2 import Canvas, head, ramp5, SKIN, HAIR
MSTYLES=['sidepart','quiff','spikes','undercut','mohawk','afro','shag','manbun','shaved']
MNAME={'sidepart':'SIDE PART','quiff':'QUIFF','spikes':'SPIKES','undercut':'UNDERCUT','mohawk':'MOHAWK','afro':'AFRO','shag':'SHAG','manbun':'MAN BUN','shaved':'SHAVED'}
FACIAL=['none','stubble','mustache','handlebar','goatee','chinstrap','short','full','long','chops']
FNAME={'none':'CLEAN','stubble':'STUBBLE','mustache':'MUSTACHE','handlebar':'HANDLEBAR','goatee':'GOATEE','chinstrap':'CHIN STRAP','short':'SHORT BEARD','full':'FULL BEARD','long':'LONG BEARD','chops':'MUTTON CHOPS'}
def geo(cx,top,W):
    u=W/54; Hh=W*0.98; x0=cx-W/2; x1=cx+W/2; y0=top; y1=top+Hh
    return u,Hh,x0,x1,y0,y1
def facemask(c,cx,top,W):
    u,Hh,x0,x1,y0,y1=geo(cx,top,W); j=0.04
    return c.mask(lambda d:(d.ellipse((x0,y0,x1,y1-6*u),fill=255),d.rounded_rectangle((x0+W*j,y0+Hh*0.30,x1-W*j,y1-1*u),int(W*0.30),fill=255)))
def texture(c,m,hr,step=6,a=1,b=3):
    ys,xs=np.nonzero(m)
    for i in range(0,len(xs),step): c.px(xs[i],ys[i],hr[a] if (i//step)%2 else hr[b])
def mhair(c,cx,top,hair,hc,part,W=64):
    u,Hh,x0,x1,y0,y1=geo(cx,top,W); hr=ramp5(HAIR[hc])
    low=[(x1+10*u,y1+20*u),(x0-10*u,y1+20*u)]
    def cap(win,ext=(3,6,0.75)):
        a,b,h=ext
        m=c.mask(lambda d:d.ellipse((x0-a*u,y0-b*u,x1+a*u,y0+Hh*h),fill=255))
        return m&~c.mask(lambda d:d.polygon(win+low,fill=255))
    def shine(m,y):
        band=c.mask(lambda d:d.arc((x0-2*u,y-6*u,x1+2*u,y+20*u),205,250,fill=255,width=max(1,int(2*u))))&m; c.put(band,hr[3])
    def lines(m,n,ya,yb,slant=0.15,col=1):
        ys,xs=np.nonzero(m)
        if not len(xs): return
        X0,X1=xs.min(),xs.max()
        for i in range(1,n):
            fx=X0+(X1-X0)*i/n; lm=c.mask(lambda d,fx=fx:d.line([(fx,ya),(fx+(fx-cx)*slant,yb)],fill=255,width=1))&m; c.put(lm,hr[col])
    if part=='back':
        if hair=='afro':
            c.vol(lambda d:d.ellipse((x0-14*u,y0-18*u,x1+14*u,y0+Hh*0.85),fill=255),hr,soft=5,off=3)
        elif hair=='shag':
            def f(d):
                d.rounded_rectangle((x0-6*u,y0-4*u,x1+6*u,y1-2*u),int(16*u),fill=255)
                for i in range(6):
                    xx=x0-4*u+i*(W+8*u)/5; d.polygon([(xx-6*u,y1-8*u),(xx,y1+6*u),(xx+6*u,y1-8*u)],fill=255)
            m=c.vol(f,hr); lines(m,9,y0+Hh*0.5,y1+4*u,0.1)
        elif hair=='manbun':
            c.vol(lambda d:d.ellipse((cx-10*u,y0-16*u,cx+10*u,y0+2*u),fill=255),hr,soft=2.5,off=1.5)
        return
    if hair=='sidepart':
        win=[(x0+2*u,y0+Hh*0.36),(x0+8*u,y0+Hh*0.20),(x0+16*u,y0+Hh*0.16),(cx+6*u,y0+Hh*0.26),(x1-6*u,y0+Hh*0.34),(x1-1*u,y0+Hh*0.42)]
        m=c.vol(cap(win),hr)
        for i in range(1,8):
            fx=x0+14*u+i*5*u
            lm=c.mask(lambda d,fx=fx:d.line([(x0+16*u,y0-2*u),(fx,y0+Hh*0.12),(fx+3*u,y0+Hh*0.34)],fill=255,width=1))&m; c.put(lm,hr[1])
        pm=c.mask(lambda d:d.line([(x0+16*u,y0-4*u),(x0+15*u,y0+Hh*0.16)],fill=255,width=2))&m; c.put(pm,hr[0]); shine(m,y0+4*u)
    elif hair=='quiff':
        m=cap([(x0+2*u,y0+Hh*0.36),(cx,y0+Hh*0.28),(x1-2*u,y0+Hh*0.36)],(1,2,0.7))
        m|=c.mask(lambda d:d.ellipse((cx-24*u,y0-14*u,cx+16*u,y0+14*u),fill=255))
        m=c.vol(m,hr); lines(m,8,y0-14*u,y0+Hh*0.25,-0.2); shine(m,y0-6*u)
    elif hair=='spikes':
        def f(d):
            d.ellipse((x0-2*u,y0-4*u,x1+2*u,y0+Hh*0.7),fill=255)
            for i in range(7):
                xx=x0+2*u+i*(W-4*u)/6; tip=y0-(14-abs(i-3)*2)*u
                d.polygon([(xx-7*u,y0+4*u),(xx+(xx-cx)*0.25,tip),(xx+7*u,y0+4*u)],fill=255)
        m=c.mask(f)&~c.mask(lambda d:d.polygon([(x0+3*u,y0+Hh*0.34),(x0+12*u,y0+Hh*0.26),(x0+20*u,y0+Hh*0.33),(cx+2*u,y0+Hh*0.25),(cx+12*u,y0+Hh*0.33),(x1-8*u,y0+Hh*0.25),(x1-3*u,y0+Hh*0.34)]+low,fill=255))
        m=c.vol(m,hr); shine(m,y0)
    elif hair=='undercut':
        side=cap([(x0+2*u,y0+Hh*0.42),(cx,y0+Hh*0.34),(x1-2*u,y0+Hh*0.42)],(1,3,0.72))
        c.vol(side,ramp5(HAIR[hc]),spec=False,soft=2); texture(c,side,hr,4,1,2)
        top=c.mask(lambda d:d.ellipse((x0+4*u,y0-12*u,x1+2*u,y0+Hh*0.30),fill=255))
        top&=~c.mask(lambda d:d.polygon([(x0+4*u,y0+Hh*0.30),(x1+2*u,y0+Hh*0.10),(x1+20*u,y1),(x0,y1)],fill=255))
        m=c.vol(top,hr); lines(m,7,y0-10*u,y0+Hh*0.2,0.3); shine(m,y0-2*u)
    elif hair=='mohawk':
        side=cap([(x0+2*u,y0+Hh*0.42),(cx,y0+Hh*0.34),(x1-2*u,y0+Hh*0.42)],(1,3,0.72))
        c.vol(side,ramp5(HAIR[hc]),spec=False,soft=2); texture(c,side,hr,4,1,2)
        def f(d):
            d.rounded_rectangle((cx-9*u,y0-8*u,cx+9*u,y0+Hh*0.30),int(7*u),fill=255)
            for k,(tx,ty) in enumerate([(cx-10*u,y0-18*u),(cx-2*u,y0-24*u),(cx+7*u,y0-20*u)]):
                d.polygon([(cx-9*u+k*6*u,y0-2*u),(tx,ty),(cx-3*u+k*6*u,y0-2*u)],fill=255)
        m=c.vol(f,hr,soft=2,off=1.5); lines(m,4,y0-18*u,y0+Hh*0.3,0)
    elif hair=='afro':
        m=c.mask(lambda d:d.ellipse((x0-12*u,y0-16*u,x1+12*u,y0+Hh*0.62),fill=255))
        m&=~c.mask(lambda d:d.polygon([(x0+2*u,y0+Hh*0.40),(cx-10*u,y0+Hh*0.30),(cx+10*u,y0+Hh*0.30),(x1-2*u,y0+Hh*0.40)]+low,fill=255))
        m=c.vol(m,hr,soft=5,off=3)
        for i in range(60):
            rng=np.random.RandomState(i); xx=rng.uniform(x0-10*u,x1+10*u); yy=rng.uniform(y0-14*u,y0+Hh*0.5)
            cm=c.mask(lambda d,xx=xx,yy=yy:d.arc((xx-2*u,yy-2*u,xx+2*u,yy+2*u),30,250,fill=255,width=1))&m; c.put(cm,hr[1])
    elif hair=='shag':
        win=[(x0+3*u,y0+Hh*0.44),(x0+10*u,y0+Hh*0.34),(x0+16*u,y0+Hh*0.42),(cx-2*u,y0+Hh*0.32),(cx+6*u,y0+Hh*0.42),(x1-10*u,y0+Hh*0.32),(x1-3*u,y0+Hh*0.44)]
        m=c.vol(cap(win,(5,6,0.8)),hr); lines(m,10,y0-4*u,y0+Hh*0.42,0.1); shine(m,y0+3*u)
    elif hair=='manbun':
        m=c.vol(cap([(x0+3*u,y0+Hh*0.38),(cx,y0+Hh*0.30),(x1-3*u,y0+Hh*0.38)],(1,3,0.72)),hr)
        lines(m,9,y0-2*u,y0+Hh*0.32,-0.15); shine(m,y0+4*u)
        c.vol(lambda d:d.rounded_rectangle((cx-7*u,y0-4*u,cx+7*u,y0-1*u),1,fill=255),ramp5('#3A2A2A'),soft=1,off=1)
    elif hair=='shaved':
        m=cap([(x0+2*u,y0+Hh*0.40),(cx,y0+Hh*0.32),(x1-2*u,y0+Hh*0.40)],(0,1,0.7))
        ys,xs=np.nonzero(m)
        for i in range(0,len(xs),3): c.px(xs[i],ys[i],hr[1] if i%2 else hr[2])
def facial(c,cx,top,style,hc,W=64):
    if style=='none': return
    u,Hh,x0,x1,y0,y1=geo(cx,top,W); hr=ramp5(HAIR[hc]); fm=facemask(c,cx,top,W)
    ey=y0+Hh*0.52; my=ey+8*u+6*u
    def el(a,b,cc,dd): return c.mask(lambda d:d.ellipse((a,b,cc,dd),fill=255))
    jaw=fm&~el(x0+6*u,y0+Hh*0.18,x1-6*u,y1-5*u)&c.mask(lambda d:d.rectangle((0,y0+Hh*0.55,999,999),fill=255))
    stache=lambda: c.mask(lambda d:d.polygon([(cx-9*u,my+1*u),(cx-6*u,my-3.5*u),(cx,my-2.5*u),(cx+6*u,my-3.5*u),(cx+9*u,my+1*u),(cx,my-0.5*u)],fill=255))
    chin=el(cx-8*u,my+2*u,cx+8*u,y1+1*u)
    if style=='stubble':
        m=(jaw|el(cx-11*u,my-4*u,cx+11*u,y1))&fm
        ys,xs=np.nonzero(m)
        for i in range(0,len(xs),3): c.px(xs[i],ys[i],hr[1] if i%2 else hr[2])
        return
    if style=='mustache': c.vol(stache(),hr,soft=1.5,off=1)
    elif style=='handlebar':
        m=stache()|c.mask(lambda d:(d.arc((cx-17*u,my-8*u,cx-5*u,my+3*u),20,180,fill=255,width=int(2.5*u)),d.arc((cx+5*u,my-8*u,cx+17*u,my+3*u),0,160,fill=255,width=int(2.5*u))))
        c.vol(m,hr,soft=1.5,off=1)
    elif style=='goatee':
        c.vol(stache()|c.mask(lambda d:(d.line([(cx-7*u,my),(cx-6*u,my+6*u)],fill=255,width=int(2*u)),d.line([(cx+7*u,my),(cx+6*u,my+6*u)],fill=255,width=int(2*u))))|chin,hr,soft=1.5,off=1)
    elif style=='chinstrap':
        c.vol((jaw&~el(x0+3*u,y0,x1-3*u,y1-3*u))|(chin&fm)|(jaw&c.mask(lambda d:d.rectangle((0,y1-8*u,999,999),fill=255))),hr,soft=1.5,off=1,spec=False)
    elif style in('short','full','long'):
        ext={'short':1,'full':6,'long':22}[style]
        def f(d):
            d.ellipse((x0+1*u,y0+Hh*0.30,x1-1*u,y1+ext*u),fill=255)
            if style=='long': d.polygon([(x0+8*u,y1-4*u),(cx,y1+ext*u+8*u),(x1-8*u,y1-4*u)],fill=255)
        m=c.mask(f)&~el(x0+6*u,y0+Hh*0.20,x1-6*u,my-1*u)
        m&=c.mask(lambda d:d.rectangle((0,y0+Hh*0.50,999,999),fill=255))
        m|=stache()
        m&=~c.mask(lambda d:d.ellipse((cx-4*u,my-0.5*u,cx+4*u,my+3*u),fill=255))
        m=c.vol(m,hr,soft=2.5,off=1.5,spec=False); texture(c,m,hr,7,1,3)
        c.line([(cx-3*u,my+0.5*u),(cx,my+1.5*u),(cx+3*u,my+0.5*u)],(130,60,64))
        return
    elif style=='chops':
        for sx in(-1,1):
            xa=x0+1*u if sx<0 else x1-10*u
            m=c.mask(lambda d,xa=xa:d.rounded_rectangle((xa,y0+Hh*0.50,xa+9*u,y1-8*u),int(4*u),fill=255))&fm
            m|=c.mask(lambda d,sx=sx:d.ellipse((cx+sx*13*u-5*u,my-3*u,cx+sx*13*u+5*u,my+3*u),fill=255))&fm
            c.vol(m,hr,soft=1.5,off=1,spec=False,outline=False); texture(c,m,hr,5,1,3)
        c.vol(stache(),hr,soft=1.5,off=1)

