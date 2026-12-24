import numpy as np
from PIL import Image
from head2 import Canvas, ramp5
HCX,HTOP=92,20
from recolor import hx
RACES={
 'mossling':{'name':'MOSSLING','desc':'PLANT FOLK','cols':{'fern':'#6FB04A','sage':'#9DB57A','bloom':'#C57AB0'}},
 'glimmerkin':{'name':'GLIMMERKIN','desc':'CRYSTAL FOLK','cols':{'ice':'#8FD3E8','amethyst':'#A88AE0','rose':'#E89AB0'}},
 'lumari':{'name':'LUMARI','desc':'GLOWING DRIFTERS','cols':{'lilac':'#B49AE6','aqua':'#6FD0C8','peach':'#F0A982'}},
 'burrowkin':{'name':'BURROWKIN','desc':'WATER BEAR FOLK','cols':{'tan':'#D8B48A','pebble':'#A9A49A','moss':'#9CB07A'}},
 'axolo':{'name':'AXOLO','desc':'FRILLED SWIMMERS','cols':{'pink':'#F2A0B4','gold':'#E8C26A','teal':'#5EB8B4'}},
 'cyclarn':{'name':'CYCLARN','desc':'ONE-EYED SEERS','cols':{'ember':'#E08A4A','slate':'#7F8FB0','jade':'#5FAE86'}},
}
def eye(c,ex,ey,w,h,iris,u,big=False):
    em=c.mask(lambda d:d.ellipse((ex-w/2,ey,ex+w/2,ey+h),fill=255)); c.put(em,(28,20,36))
    im=c.mask(lambda d:d.ellipse((ex-w/2+1*u,ey+h*0.3,ex+w/2-1*u,ey+h-0.5*u),fill=255))&em; c.put(im,iris)
    for dx,dy in [(0,0),(1,0),(0,1)]+([(1,1),(2,0),(0,2)] if big else []): c.px(ex-w*0.22+dx,ey+h*0.2+dy,(255,255,255))
    c.px(ex+w*0.2,ey+h*0.72,(230,235,245))
def mouth(c,cx,my,u,col):
    c.line([(cx-3*u,my),(cx,my+1.2*u),(cx+3*u,my)],col)
def blush(c,fm,cx,yb,W,u,tint=(235,120,130)):
    for sx in(-1,1):
        bx=cx+sx*W*0.30
        bm=c.mask(lambda d,bx=bx:d.ellipse((bx-5*u,yb,bx+5*u,yb+3.5*u),fill=255))&fm
        if bm.any(): c.a[bm,:3]=(c.a[bm,:3]*0.65+np.array(tint)*0.35).astype(np.uint8)
def alien_head(c,race,col,cx=HCX,top=HTOP,W=64,part='front'):
    u=W/54; sk=ramp5(col); Hh=W*0.98; x0=cx-W/2; x1=cx+W/2; y0=top; y1=top+Hh
    dk=tuple(int(v) for v in sk[0]); acc=ramp5(col)
    roundface=lambda d:(d.ellipse((x0,y0,x1,y1-6*u),fill=255),d.rounded_rectangle((x0+W*0.05,y0+Hh*0.3,x1-W*0.05,y1-1*u),int(W*0.3),fill=255))
    ey=y0+Hh*0.50
    if race=='mossling':
        leaf=ramp5('#4E8A3A')
        if part=='back':
            for ang,ln in [(-35,30),(0,36),(35,30)]:
                a=np.radians(ang-90); tx=cx+np.cos(a)*ln*u*1.3; ty=y0+4*u+np.sin(a)*ln*u
                c.vol(lambda d,tx=tx,ty=ty:d.polygon([(cx-6*u,y0+8*u),(tx-6*u,(ty+y0)/2),(tx,ty),(tx+6*u,(ty+y0)/2),(cx+6*u,y0+8*u)],fill=255),leaf,soft=2,off=1.5)
            return
        fm=c.vol(roundface,sk,spec=False,soft=3,off=2)
        # mossy cap
        cap=c.mask(lambda d:d.ellipse((x0-3*u,y0-4*u,x1+3*u,y0+Hh*0.42),fill=255))&~c.mask(lambda d:d.ellipse((x0+6*u,y0+Hh*0.26,x1-6*u,y0+Hh*1.2),fill=255))
        c.vol(cap,leaf,soft=2.5,off=1.5)
        ys,xs=np.nonzero(cap)
        for i in range(0,len(xs),9): c.px(xs[i],ys[i],leaf[3] if i%2 else leaf[1])
        # sprout
        c.line([(cx,y0-2*u),(cx+1*u,y0-10*u)],tuple(int(v) for v in leaf[1]),2)
        c.vol(lambda d:d.ellipse((cx+1*u,y0-16*u,cx+11*u,y0-8*u),fill=255),leaf,soft=1.5,off=1)
        c.vol(lambda d:d.ellipse((cx-9*u,y0-14*u,cx+1*u,y0-7*u),fill=255),leaf,soft=1.5,off=1)
        for sx in(-1,1): eye(c,cx+sx*W*0.20,ey,8*u,10*u,(40,90,40),u,True)
        blush(c,fm,cx,y0+Hh*0.72,W,u,(230,150,90)); mouth(c,cx,ey+16*u,u,dk)
        # freckle spots
        for sx in(-1,1):
            for k in range(3): c.px(cx+sx*(W*0.30+k*2*u),y0+Hh*0.66-k*u,sk[3])
    elif race=='glimmerkin':
        cr=ramp5(col)
        if part=='back':
            for sx,h in [(-1,30),(1,30),(0,40)]:
                bx=cx+sx*16*u
                c.vol(lambda d,bx=bx,h=h:d.polygon([(bx-7*u,y0+10*u),(bx,y0+10*u-h*u),(bx+7*u,y0+10*u)],fill=255),cr,soft=1.5,off=1.5)
            return
        fm=c.vol(roundface,ramp5('#C9D8EA' if col!='#E89AB0' else '#EAD0DA'),spec=False,soft=3,off=2)
        # facet lines
        for (a,b) in [((x0+6*u,y0+Hh*0.25),(cx-6*u,y0+6*u)),((x1-6*u,y0+Hh*0.25),(cx+6*u,y0+6*u)),((x0+4*u,y0+Hh*0.6),(x0+12*u,y0+Hh*0.85))]:
            m=c.mask(lambda d,a=a,b=b:d.line([a,b],fill=255,width=1))&fm; c.put(m,cr[1])
        # forehead gem
        c.vol(lambda d:d.polygon([(cx,y0+Hh*0.20),(cx+5*u,y0+Hh*0.30),(cx,y0+Hh*0.40),(cx-5*u,y0+Hh*0.30)],fill=255),cr,soft=1,off=1)
        for sx in(-1,1): eye(c,cx+sx*W*0.20,ey,8*u,9*u,tuple(int(v) for v in cr[1]),u,True)
        mouth(c,cx,ey+15*u,u,tuple(int(v) for v in cr[0]))
        blush(c,fm,cx,y0+Hh*0.72,W,u,tuple(int(v) for v in cr[2]))
    elif race=='lumari':
        if part=='back':
            for i,sx in enumerate([-1.0,-0.55,0.55,1.0]):
                bx=cx+sx*W*0.45
                c.vol(lambda d,bx=bx,i=i:d.rounded_rectangle((bx-4*u,y0+Hh*0.5,bx+4*u,y1+(20+6*(i%2))*u),int(4*u),fill=255),sk,soft=1.5,off=1)
            return
        dome=lambda d:(d.ellipse((x0-4*u,y0-14*u,x1+4*u,y0+Hh*0.75),fill=255),d.rounded_rectangle((x0+W*0.06,y0+Hh*0.3,x1-W*0.06,y1-1*u),int(W*0.3),fill=255))
        fm=c.vol(dome,sk,spec=True,soft=4,off=2.5)
        # glow spots on dome
        for (sx,sy,r) in [(-0.28,-0.05,3),(0.05,-0.12,2.5),(0.30,0.02,3),(-0.08,0.12,2)]:
            px_,py_=cx+sx*W,y0+sy*Hh+4*u
            c.vol(lambda d,px_=px_,py_=py_,r=r:d.ellipse((px_-r*u,py_-r*u,px_+r*u,py_+r*u),fill=255),ramp5('#FFF2B0'),soft=1,off=0.6,outline=False)
        for sx in(-1,1): eye(c,cx+sx*W*0.18,ey+2*u,9*u,9*u,(120,80,200),u,True)
        mouth(c,cx,ey+16*u,u,dk); blush(c,fm,cx,y0+Hh*0.74,W,u)
    elif race=='burrowkin':
        if part=='back': return
        def f(d):
            d.ellipse((x0-4*u,y0+2*u,x1+4*u,y1),fill=255)
        fm=c.vol(f,sk,spec=False,soft=4,off=2)
        # segment folds
        for k,yy in enumerate([y0+Hh*0.22,y0+Hh*0.38]):
            m=c.mask(lambda d,yy=yy:d.arc((x0-2*u,yy,x1+2*u,yy+Hh*0.5),200,340,fill=255,width=1))&fm; c.put(m,sk[1])
        # tiny ear nubs
        for sx in(-1,1):
            bx=cx+sx*(W*0.52); c.vol(lambda d,bx=bx:d.ellipse((bx-5*u,y0+Hh*0.45,bx+5*u,y0+Hh*0.62),fill=255),sk,soft=1.5,off=1)
        for sx in(-1,1): eye(c,cx+sx*W*0.17,ey+2*u,6*u,7*u,(30,24,30),u)
        # round snout
        c.vol(lambda d:d.ellipse((cx-7*u,ey+10*u,cx+7*u,ey+19*u),fill=255),ramp5(col),soft=1.5,off=1)
        m=c.mask(lambda d:d.ellipse((cx-2.5*u,ey+12.5*u,cx+2.5*u,ey+16.5*u),fill=255)); c.put(m,(70,40,46))
        blush(c,fm,cx,y0+Hh*0.70,W,u)
    elif race=='axolo':
        gill=ramp5({'#F2A0B4':'#E0607E','#E8C26A':'#D87A3A','#5EB8B4':'#7A6AD0'}[col])
        if part=='back':
            for sx in(-1,1):
                for k,ang in enumerate([-30,0,30]):
                    a=np.radians(ang); bx=cx+sx*W*0.48; by=y0+Hh*0.45+k*7*u-7*u
                    tx=bx+sx*16*u*np.cos(a); ty=by+16*u*np.sin(a)-4*u
                    c.vol(lambda d,bx=bx,by=by,tx=tx,ty=ty:d.line([(bx,by),(tx,ty)],fill=255,width=int(6*u)),gill,soft=1.5,off=1)
                    for j in range(4): c.px(bx+(tx-bx)*j/4,by+(ty-by)*j/4+2,gill[3])
            return
        def f(d): d.ellipse((x0-5*u,y0+2*u,x1+5*u,y1-2*u),fill=255)
        fm=c.vol(f,sk,spec=False,soft=4,off=2)
        for sx in(-1,1): eye(c,cx+sx*W*0.26,ey,6*u,6*u,(30,20,30),u)
        # wide smile
        m=c.mask(lambda d:d.arc((cx-12*u,ey-2*u,cx+12*u,ey+12*u),20,160,fill=255,width=1)); c.put(m,dk)
        blush(c,fm,cx,y0+Hh*0.62,W,u)
        ys,xs=np.nonzero(fm&c.mask(lambda d:d.rectangle((0,0,999,y0+Hh*0.3),fill=255)))
        for i in range(0,len(xs),23): c.px(xs[i],ys[i],sk[1])
    elif race=='cyclarn':
        if part=='back':
            hr=ramp5('#4A3A5A')
            for sx in(-1,1):
                bx=cx+sx*W*0.32
                c.vol(lambda d,bx=bx,sx=sx:d.polygon([(bx-5*u,y0+8*u),(bx+sx*10*u,y0-12*u),(bx+5*u,y0+6*u)],fill=255),hr,soft=1.5,off=1)
            return
        fm=c.vol(roundface,sk,spec=False,soft=3,off=2)
        # big single eye
        ex,ew,eh=cx,18*u,16*u
        wm=c.mask(lambda d:d.ellipse((ex-ew/2,ey-3*u,ex+ew/2,ey-3*u+eh),fill=255)); c.put(wm,(245,240,235)); 
        om=c.mask(lambda d:d.ellipse((ex-ew/2-1,ey-3*u-1,ex+ew/2+1,ey-3*u+eh+1),fill=255))&~wm; c.put(om,sk[0])
        im=c.mask(lambda d:d.ellipse((ex-6*u,ey,ex+6*u,ey+11*u),fill=255)); c.put(im,(60,150,170))
        pm=c.mask(lambda d:d.ellipse((ex-3*u,ey+2.5*u,ex+3*u,ey+8.5*u),fill=255)); c.put(pm,(20,20,30))
        for dx,dy in[(0,0),(1,0),(0,1),(1,1)]: c.px(ex-4*u+dx,ey+1*u+dy,(255,255,255))
        c.line([(ex-ew/2,ey-4*u),(ex+ew/2,ey-4*u)],sk[0],2)
        mouth(c,cx,ey+17*u,u,dk); blush(c,fm,cx,y0+Hh*0.76,W,u)
        # third-eye marks
        for sx in(-1,1): c.px(cx+sx*W*0.36,ey+2*u,sk[3]); c.px(cx+sx*W*0.36,ey+4*u,sk[3])

