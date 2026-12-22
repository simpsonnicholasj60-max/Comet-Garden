import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H=lambda s: tuple(int(s[i:i+2],16) for i in (1,3,5))
R={
 'cream':[H('#5E4C3E'),H('#A8957C'),H('#D6C6A8'),H('#EDE2C8'),H('#FFF8E8')],
 'orange':[H('#5C2610'),H('#9E4119'),H('#DD6422'),H('#F39343'),H('#FFC47E')],
 'gun':[H('#1A1A24'),H('#2E303C'),H('#474A58'),H('#666B7C'),H('#9AA1B4')],
 'teal':[H('#0B3940'),H('#10767C'),H('#1FC2BE'),H('#6AF3E4'),H('#DAFFF8')],
 'navy':[H('#0A1424'),H('#10203A'),H('#1A3152'),H('#27497A'),H('#3B68A8')],
 'gold':[H('#5A3E10'),H('#9C6E1E'),H('#D9A43E'),H('#F2CB6A'),H('#FFF0B4')],
 'green':[H('#173A1A'),H('#2A6A2C'),H('#47A245'),H('#7FD26A'),H('#C8F7A8')],
 'snow':[H('#5F7898'),H('#93AECB'),H('#C4D8EC'),H('#E6F1FB'),H('#FFFFFF')],
 'wood':[H('#3A2216'),H('#5E3A24'),H('#8A5734'),H('#B07A4A'),H('#D4A070')],
 'rust':[H('#3A1A10'),H('#6A3218'),H('#93502A'),H('#B87040'),H('#D8945E')],
 'red':[H('#3A0C10'),H('#7A1820'),H('#C8303A'),H('#F06A5E'),H('#FFB0A0')],
 'purple':[H('#2A1040'),H('#4E2478'),H('#8A46C8'),H('#B884F0'),H('#EAD2FF')],
}
OUT=H('#16121C')
class S:
    def __init__(s,w,h):
        s.w,s.h=w,h; s.a=np.zeros((h,w,4),np.uint8)
    def mask(s,fn):
        m=Image.new('L',(s.w,s.h),0); fn(ImageDraw.Draw(m)); return np.array(m)>0
    def put(s,m,col):
        c=col if len(col)==4 else (*col,255); s.a[m]=c
    def shade(s,fn,ramp,hl=1,sh=2,left=True,flat=False,edge=True):
        """fill shape with column-wise top-light / bottom-dark banding"""
        m=s.mask(fn) if callable(fn) else fn
        r=R[ramp] if isinstance(ramp,str) else ramp
        if flat: s.put(m,r[2]); return m
        h,w=m.shape
        # distance from top/bottom edge within column
        dt=np.zeros(m.shape,int); db=np.zeros(m.shape,int)
        run=np.zeros(w,int)
        for y in range(h):
            run=np.where(m[y],run+1,0); dt[y]=run-1
        run=np.zeros(w,int)
        for y in range(h-1,-1,-1):
            run=np.where(m[y],run+1,0); db[y]=run-1
        dl=np.zeros(m.shape,int); run=np.zeros(h,int)
        for x in range(w):
            run=np.where(m[:,x],run+1,0); dl[:,x]=run-1
        if edge:
            dt=dt-1; db=db-1; dl=dl-1
        col=np.full(m.shape,2)
        col[dt<=hl+1]=3; col[dt<hl]=4
        if left: col[(dl==0)&(dt>hl)]=3
        col[db<=sh]=1; col[db==0]=0 if sh>=2 else 1
        pal=np.array([(*c,255) for c in r],np.uint8)
        if edge:
            p=np.pad(m,1); inner=p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]
            col[m&~inner]=-1
            col=np.clip(col,-1,4)
            pal=np.vstack([pal,np.array([[*OUT,255]],np.uint8)])
        s.a[m]=pal[col[m]]
        return m
    def line(s,pts,col,w=1):
        m=s.mask(lambda d:d.line(pts,fill=1,width=w)); s.put(m,col)
    def px(s,x,y,col):
        if 0<=x<s.w and 0<=y<s.h: s.a[y,x]=(*col,255)
    def rect(s,x0,y0,x1,y1,col):
        s.a[y0:y1+1,x0:x1+1]=(*col,255)
    def outline(s,col=OUT,inner=True):
        al=s.a[...,3]>0
        p=np.pad(al,1)
        dil=p[1:-1,1:-1]|p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]
        s.a[dil&~al]=(*col,255)
    def img(s,k=1):
        im=Image.fromarray(s.a,'RGBA')
        return im.resize((s.w*k,s.h*k),Image.NEAREST) if k>1 else im
    def glow(s,col,rad=3,k=1):
        """soft glow layer (returned as image, scaled) from pixels of given color-ish"""
        pass

FONT='/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf'
FONTX='/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf'
def ptext(canvas,xy,text,size=8,col=(240,230,210),k=3,font=FONT,shadow=OUT,anchor='la'):
    """pixel text: render 1-bit at small size then scale k"""
    f=ImageFont.truetype(font,size)
    bb=f.getbbox(text)
    w,h=bb[2]+2,bb[3]+2
    t=Image.new('L',(w,h),0); d=ImageDraw.Draw(t); d.fontmode='1'; d.text((0,0),text,font=f,fill=255)
    t=t.resize((w*k,h*k),Image.NEAREST)
    x,y=xy
    if anchor=='ma': x-=t.width//2
    if anchor=='ra': x-=t.width
    if shadow: canvas.paste(Image.new('RGBA',t.size,(*shadow,255)),(x+k,y+k),t)
    canvas.paste(Image.new('RGBA',t.size,(*col,255)),(x,y),t)
    return t.width

from font5 import G
def ptext(canvas,xy,text,size=8,col=(240,230,210),k=None,font=None,shadow=OUT,anchor='la'):
    """5x7 bitmap pixel text; size picks pixel scale"""
    k=k if k else max(2,round(size/2.7))
    if size<=4: k=2
    elif size<=6: k=3
    elif size<=8: k=4
    text=text.upper()
    w=len(text)*6-1; h=7
    t=Image.new('L',(w,h),0); px_=t.load()
    for i,ch in enumerate(text):
        g=G.get(ch,G['?'])
        for yy,row in enumerate(g):
            for xx,c in enumerate(row):
                if c=='1': px_[i*6+xx,yy]=255
    t=t.resize((w*k,h*k),Image.NEAREST)
    x,y=xy
    if anchor=='ma': x-=t.width//2
    if anchor=='ra': x-=t.width
    if shadow: canvas.paste(Image.new('RGBA',t.size,(*shadow,255)),(x+k//2+1,y+k//2+1),t)
    canvas.paste(Image.new('RGBA',t.size,(*col,255)),(x,y),t)
    return t.width
