import numpy as np, math
from PIL import Image, ImageDraw
from recolor2 import render, CACHE, classify
from hold import place, ITEMS
import hold2  # registers the drill

def polymask(poly):
    m=Image.new('L',(362,362),0); ImageDraw.Draw(m).polygon(poly,fill=255); return np.array(m)>0
def cut(a,m):
    p=a.copy(); p[~m]=0; return p
def inpaint(a,hole,body):
    """fill hole pixels that lie inside the body silhouette by growing neighbouring colours"""
    a=a.copy(); todo=hole&body; known=(a[...,3]>0)&~todo
    for _ in range(60):
        if not todo.any(): break
        acc=np.zeros(a.shape[:2]+(4,),float); n=np.zeros(a.shape[:2])
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
            sh=np.roll(np.roll(a,dy,0),dx,1).astype(float); kn=np.roll(np.roll(known,dy,0),dx,1)
            acc[kn]+=sh[kn]; n+=kn
        f=todo&(n>0)
        a[f]=(acc[f]/n[f][:,None]).astype(np.uint8); a[f,3]=255
        known|=f; todo&=~f
    return a
def seg(piece,pivot,axis_deg,target,length_scale=1.0,width=None,length=None,box=None):
    """take a piece (RGBA array, full frame), crop box, optionally resize, rotate so that its 'down' axis points along axis_deg, put pivot at target"""
    im=Image.fromarray(piece,'RGBA')
    if box: im=im.crop(box); pivot=(pivot[0]-box[0],pivot[1]-box[1])
    if width or length:
        W=width or im.width; L=length or im.height
        pivot=(pivot[0]*W/im.width,pivot[1]*L/im.height); im=im.resize((int(W),int(L)),Image.NEAREST)
    big=Image.new('RGBA',(600,600),(0,0,0,0)); off=(int(300-pivot[0]),int(300-pivot[1])); big.alpha_composite(im,off)
    # 'down' is 90deg in screen coords; rotate so down maps to axis_deg (screen, y down). PIL rotates counter-clockwise.
    big=big.rotate(-(axis_deg-90),resample=Image.NEAREST,center=(300,300))
    x0=int(round(300-target[0])); y0=int(round(300-target[1]))
    return big.crop((x0,y0,x0+362,y0+362))
def outline(im,col=(40,26,30,255)):
    a=np.array(im); al=a[...,3]>0; g=al.copy()
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): g|=np.roll(np.roll(al,dy,0),dx,1)
    ring=g&~al; o=a.copy(); o[ring]=col
    # also darken the piece's own edge pixels so cut sides read as outlined
    inner=al&~(np.roll(al,1,0)&np.roll(al,-1,0)&np.roll(al,1,1)&np.roll(al,-1,1)); o[inner,:3]=(o[inner,:3]*0.75).astype(np.uint8)
    return Image.fromarray(o,'RGBA')
def capsule(el,r,col):
    im=Image.new('RGBA',(362,362),(0,0,0,0)); ImageDraw.Draw(im).ellipse((el[0]-r,el[1]-r,el[0]+r,el[1]+r),fill=col); return im
def tube(im,a,b,w):
    m=Image.new('L',(362,362),0); d=ImageDraw.Draw(m); d.line([a,b],fill=255,width=int(w))
    for p in (a,b): d.ellipse((p[0]-w/2,p[1]-w/2,p[0]+w/2,p[1]+w/2),fill=255)
    x=np.array(im); x[np.array(m)==0]=0; return Image.fromarray(x,'RGBA')
def ang(a,b): return math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
def dist(a,b): return math.hypot(b[0]-a[0],b[1]-a[1])
def shade(im,f):
    a=np.array(im).astype(float); a[...,:3]*=f; return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')

def join(out,fo,sl):
    """forearm first, then the sleeve over it, dropping the sleeve's dark hem where the two overlap so they read as one arm"""
    out.alpha_composite(fo)
    f=np.array(fo); x=np.array(sl)
    dark=x[...,:3].astype(int).sum(-1)<400
    solid=(f[...,3]>0)&(f[...,:3].astype(int).sum(-1)>=400)
    near=solid.copy()
    for _ in range(2):
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): near|=np.roll(np.roll(solid,dy,0),dx,1)&(f[...,3]>0)
    orange=(x[...,0].astype(int)-x[...,2]>110)
    x[dark&near&~orange]=0
    out.alpha_composite(Image.fromarray(x,'RGBA'))
GRIP=(198,246); TOP=(262,238)   # side drill handles (full res)
INK=(34,20,26,255)
def forearm(a_front,p0,p1,w0,w1,f=1.0):
    """tapered forearm textured with the game's own lower sleeve (front frame, below the stripes)"""
    tex=Image.fromarray(a_front,'RGBA').crop((114,215,146,228)).resize((32,16),Image.NEAREST)
    L=int(dist(p0,p1)); W=int(max(w0,w1)); n=max(1,round(L/16))
    strip=Image.new('RGBA',(32,16*n))
    for k in range(n): strip.paste(tex if k%2==0 else tex.transpose(Image.FLIP_TOP_BOTTOM),(0,16*k))
    strip=strip.resize((W+4,L+int(w0)+4),Image.NEAREST)
    big=Image.new('RGBA',(600,600),(0,0,0,0)); big.paste(strip,(300-strip.width//2,300-int(w0/2)-2))
    big=big.rotate(-(ang(p0,p1)-90),resample=Image.NEAREST,center=(300,300))
    x0,y0=int(300-p0[0]),int(300-p0[1]); im=big.crop((x0,y0,x0+362,y0+362))
    m=Image.new('L',(362,362),0); d=ImageDraw.Draw(m)
    for k in range(41):
        t=k/40; x=p0[0]+(p1[0]-p0[0])*t; y=p0[1]+(p1[1]-p0[1])*t; r=(w0+(w1-w0)*t)/2
        d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    x=np.array(im); x[np.array(m)==0]=0
    return shade(outline(Image.fromarray(x,'RGBA'),INK),f)
def suit_lut(n=14):
    """the suit's own cream range, dark to light: every cream pixel on the real sleeves, torso and trousers of both views, by brightness"""
    if 'lut' in SG: return SG['lut']
    px=[]
    for v,boxes in (('side',[(158,164,206,218),(150,225,204,266)]),('front',[(112,212,148,231),(226,212,258,231),(150,236,222,276),(160,190,215,216)])):
        a=np.array(render(v)).astype(int)
        for x0,y0,x1,y1 in boxes:
            q=a[y0:y1,x0:x1].reshape(-1,4); r,g,b=q[:,0],q[:,1],q[:,2]
            px.append(q[(q[:,3]>0)&(r>g)&(g>b)&(r-b<85)&(r-b>14)&(q[:,:3].sum(1)>400),:3])
    px=np.concatenate(px).astype(float); px=px[np.argsort(px@[.3,.59,.11])]
    SG['lut']=np.array([c.mean(0) for c in np.array_split(px,n)]); return SG['lut']
def suit_color(val):
    """light value -1..1 -> suit colour, with the same small hand-painted mottling the sprite has"""
    yy,xx=np.mgrid[:362,:362]; L=suit_lut(); rnd=np.random.RandomState(7)
    def patch(w,h,amp): return np.kron(rnd.uniform(-amp,amp,(362//h+1,362//w+1)),np.ones((h,w)))[:362,:362]
    v=val+patch(2,3,0.10)+patch(5,7,0.10)
    return L[np.clip(((v+1)/2*len(L)).astype(int),0,len(L)-1)]
def arm(fr,pts,dim=0.0,crease=True,lead=None,field=None):
    """one continuous arm below the stripes: pts=[(x,y,r),...] through the elbow to the wrist"""
    yy,xx=np.mgrid[:362,:362]; best=np.full((362,362),9.0); val=np.zeros((362,362))
    P=[np.array(p,float) for p in pts]; path=[]
    for k in range(61):                       # smooth bend (quadratic through the elbow)
        t=k/60; path.append((1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2] if len(P)==3 else P[0]+(P[1]-P[0])*t)
    full=path if lead is None else [np.array(lead,float)+(P[0]-np.array(lead,float))*k/30 for k in range(30)]+path
    for x,y,r in full:
        dx=(xx-x)/r; dy=(yy-y)/r; d=np.hypot(dx,dy); m=d<best; best[m]=d[m]; val[m]=(-0.45*dx-0.8*dy)[m]
    mask=best<=1; o=np.zeros((362,362,4),np.uint8)
    F=suit_color(val*1.45+0.38-dim); o[mask,:3]=F[mask].astype(np.uint8); o[mask,3]=255
    if field is not None: field['F']=F
    a_=mask.copy()
    for _ in range(2):
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): a_=a_|np.roll(np.roll(mask if _==0 else ring,dy,0),dx,1)
        ring=a_.copy()
    o[a_&~mask]=(24,12,20,255)
    im=Image.fromarray(o,'RGBA')
    if crease:                                # soft padding folds on the inside of the elbow
        d=ImageDraw.Draw(im); col=tuple(int(v) for v in suit_lut()[1])+(255,)
        for k in (32,):
            x,y,r=path[k]; tx,ty=path[k+1][0]-path[k-1][0],path[k+1][1]-path[k-1][1]; L=math.hypot(tx,ty); nx,ny=-ty/L,tx/L
            sg=1 if (P[0][0]+P[2][0]-2*P[1][0])*nx+(P[0][1]+P[2][1]-2*P[1][1])*ny>0 else -1
            d.line([(x+sg*nx*r*0.9,y+sg*ny*r*0.9),(x+sg*nx*r*0.35,y+sg*ny*r*0.35)],fill=col)
    return im
def side_glove():
    side_base(); return SG['g']
SG={}
TURN=36
def upper(out,a,cls,S,near,fld,turn):
    yy=np.mgrid[:362,:362][0]
    # shoulder and stripes turned to run down the same line as the upper arm (Nick's line: shoulder -> elbow (163,224) -> hand)
    up=np.array(seg(S,(177,182),90+turn,(178,182)))
    dk=(up[...,3]>0)&(up[...,:3].max(-1)<150); up[dk]=0          # drop the broken old edge, redraw it clean
    m0=up[...,3]>0; m1=m0.copy()
    for _ in range(2):
        g=m1.copy()
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)): g|=np.roll(np.roll(m1,dy,0),dx,1)
        m1=g
    rim=np.zeros_like(up); rim[m1]=(24,12,20,255); out.alpha_composite(Image.fromarray(rim,'RGBA'))
    o_=(S[...,3]>0)&(S[...,0].astype(int)-S[...,2]>105)&(S[...,1]<175)
    band=np.zeros_like(o_)
    for x in range(362):
        ys=np.where(o_[:,x])[0]
        if len(ys)>3: band[ys.min():ys.max()+1,x]=True
    bd=np.array(seg(cut(S,band),(177,182),90+turn,(178,182)))
    cream=(up[...,3]>0); up[cream,:3]=fld['F'][cream].astype(np.uint8)       # shoulder in the same material as the arm
    out.alpha_composite(near); out.alpha_composite(Image.fromarray(up,'RGBA')); out.alpha_composite(Image.fromarray(bd,'RGBA'))
    sc=cut(a,(cls==3)&(yy<200)); out.alpha_composite(Image.fromarray(sc,'RGBA'))   # scarf stays on top of the shoulder
def side_base():
    a=np.array(render('side')); fr=np.array(render('front')); body=a[...,3]>0
    if 'side' not in CACHE: CACHE['side']=classify('side')
    cls=CACHE['side'][2]
    # true silhouette of the hanging arm, so the scarf, strap and chest pack are left alone
    sleeve=polymask([(157,172),(163,164),(180,162),(189,170),(193,186),(203,199),(206,209),(196,211),(180,219),(175,228),(168,222),(160,210),(158,196)])&body
    glove=polymask([(176,222),(182,216),(198,209),(207,209),(215,222),(215,236),(207,245),(190,250),(182,244),(177,230)])&body&~sleeve
    arm_=sleeve|glove
    S=cut(a,sleeve&polymask([(140,150),(215,150),(215,187),(203,189),(158,210),(140,214)])); G=cut(a,glove); 
    ga=G.astype(int); pale=(G[...,3]>0)&(ga[...,0]-ga[...,2]<90)&(ga[...,:3].sum(-1)>260); G[pale]=INK   # suit pixels caught on the glove rim
    SG['g']=G
    base=a.copy(); base[arm_]=0
    yy,xx=np.mgrid[:362,:362]
    col=suit_color(-0.05-0.65*np.clip((xx-178)/34,0,1))        # chest behind the arm, in the arm's shade
    fill=arm_&polymask([(150,160),(206,160),(210,205),(211,250),(150,262)])
    base[fill,:3]=col[fill].astype(np.uint8); base[fill,3]=255
    strap=fill&(xx<176)&(yy<204); base[strap]=(78,54,56,255)      # behind the turned shoulder is the backpack strap
    al=base[...,3]>0
    edge=fill&~(np.roll(al,1,1)&np.roll(al,-1,1)&np.roll(al,1,0)&np.roll(al,-1,0)); base[edge]=INK
    return a,fr,cls,S,G,base
def side_pose():
    a,fr,cls,S,G,base=side_base()
    dr,_=place('drillr',1.5,GRIP,0)
    out=Image.new('RGBA',(362,362),(0,0,0,0))
    # far arm: behind the body, reaching forward to the top grip
    out.alpha_composite(arm(fr,[(203,198,12),(214,216,12),(254,221,12)],0.55,False))
    out.alpha_composite(Image.fromarray(base,'RGBA')); out.alpha_composite(dr)
    out.alpha_composite(shade(seg(G,(196,230),90,(TOP[0]-1,TOP[1]-5),box=(174,206,218,252)),0.85))
    # near arm: sleeve swings back, forearm comes forward to the back grip
    el=(166,217); wr=(GRIP[0]-9,GRIP[1]-3)
    fld={}; near=arm(fr,[(171,195,18),(163,226,17),(190,235,13)],lead=(173.5,179,17),field=fld)
    upper(out,a,cls,S,near,fld,TURN)
    out.alpha_composite(seg(G,(196,230),90-20,(GRIP[0]+1,GRIP[1]),box=(174,206,218,252)))
    return out
GRIPF=(140,247); TOPF=(204,239)   # front drill handles (full res)
def front_base():
    G=side_glove()
    a=np.array(render('front')); body=a[...,3]>0
    if 'front' not in CACHE: CACHE['front']=classify('front')
    cls=CACHE['front'][2]
    gl=polymask([(226,232),(266,232),(266,268),(226,268)])&(cls==2); g2=gl.copy()
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0),(1,1),(-1,-1),(1,-1),(-1,1)): g2|=np.roll(np.roll(gl,dy,0),dx,1)
    GR=cut(a,g2&body)
    SR=cut(a,polymask([(222,180),(266,180),(266,206),(224,220)])&body)
    SL=cut(a,polymask([(104,180),(149,180),(149,220),(104,206)])&body)
    base=a.copy()
    base[polymask([(222,221),(266,207),(275,272),(230,272),(226,236)])]=0; base[polymask([(148,221),(104,207),(98,272),(143,272),(147,236)])]=0      # hanging gloves out
    for im_ in (base,SL,SR): im_[204:216,96:119]=0; im_[204:216,251:275]=0      # corners of the old sleeve hem
    for x0,x1 in ((143,152),(220,229)):                  # close pin-holes between belt and arm
        h=base[212:236,x0:x1]; h[h[...,3]==0]=INK
    # old outer sleeve edge comes out: the new arm carries a single outline from shoulder to cuff
    yy,xx=np.mgrid[:362,:362]
    outer=polymask([(143,176),(143,222),(96,222),(96,200),(120,188),(134,176)])|polymask([(228,176),(228,222),(275,222),(275,200),(252,188),(237,176)])
    tail=(cls==3)&(xx<150)
    for _ in range(2): tail=tail|np.roll(tail,1,0)|np.roll(tail,-1,0)|np.roll(tail,1,1)|np.roll(tail,-1,1)
    base[outer&(cls!=3)&~(tail&(a[...,:3].max(-1)<90))]=0; base[205:222,252:262]=0      # scarf keeps its own outline
    def sleeve(im,S,low,line):
        """game's own painted sleeve and stripes, fitted inside the new arm's outline"""
        o=np.array(im); ins=(o[...,3]>0)&(o[...,:3].max(-1)>60); zone=ins&low&(yy>=184)
        good=(S[...,3]>0)&(S[...,:3].max(-1)>165)&(cls!=3)
        for y in range(184,224):
            g=np.where(good[y])[0]
            if len(g)<4: continue
            lo,hi=g.min()+1,g.max()-1
            for x in np.where(zone[y])[0]: 
                q=min(max(x,lo),hi)
                band=y>=line[y,x]-15
                if not band and (x!=q or not good[y,x] or y<187): continue      # stripes reach both edges, cloth is only used where it is clean
                if S[y,q,3] and (good[y,q] or lo<x<hi):
                    k=1 if band else min(1,(y-186)/6)*min(1,(min(x-lo,hi-x)+1)/4)
                    o[y,x,:3]=(S[y,q,:3]*k+o[y,x,:3]*(1-k)).astype(np.uint8)
        return Image.fromarray(o,'RGBA')
    return a,cls,body,base,sleeve,SL,SR,GR,G
def front_pose():
    a,cls,body,base,sleeve,SL,SR,GR,G=front_base(); yy,xx=np.mgrid[:362,:362]
    dr,_=place('drillr',1.5,GRIPF,0)
    out=Image.fromarray(base,'RGBA').copy(); out.alpha_composite(dr)
    # right arm: same hand placement as the side view - forearm comes down and forward, glove closed over the back bar
    out.alpha_composite(sleeve(arm(a,[(135,211,13),(127,226,12.5),(132,236,12.5)],lead=(142,186,10)),SL,yy<=206+(xx-104)*14/45,206+(xx-104)*14/45))
    out.alpha_composite(seg(G,(196,230),90-20,(GRIPF[0]+1,GRIPF[1]),box=(174,206,218,252)))
    # left arm: bends at the elbow and reaches in to the top grip
    out.alpha_composite(sleeve(arm(a,[(235,211,13),(246,236,12.5),(216,231,12)],lead=(229,186,10)),SR,yy<=206+(266-xx)*14/42,206+(266-xx)*14/42))
    out.alpha_composite(Image.fromarray(cut(a,(cls==3)&body&(yy<204)),'RGBA'))      # scarf stays in front of the shoulders
    out.alpha_composite(seg(GR,(245,248),90+35,(TOPF[0]+1,TOPF[1]-1),box=(224,230,268,270)))
    return out
if __name__=='__main__':
    front_pose().crop((80,150,300,320)).resize((660,510),Image.NEAREST).save('/tmp/q/pf.png')
    im=side_pose(); im.crop((120,140,320,320)).resize((600,540),Image.NEAREST).save('/tmp/q/ps.png')
