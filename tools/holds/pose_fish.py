"""the in-game model fishing with the game's bone rod: hold, cast, reel, land. Arms, gloves and stripes come from pose_ingame.py / pose_rifle.py"""
import sys, random
from pose_ingame import *
from pose_rifle import clean
from recolor import load
from px import ptext
CREAM=[(118,96,82),(168,146,120),(212,194,164),(238,226,202),(252,248,236)]
WOOD=[(62,34,24),(100,60,36),(140,92,54),(180,130,80),(214,170,116)]
EMBER=[(120,30,20),(184,56,28),(232,100,40),(252,156,70),(255,214,130)]
GREY=[(44,48,66),(74,80,102),(110,118,142),(150,160,184),(200,208,226)]
RINK=(24,20,44,255); LINE=(220,236,250,255)
SW,SH=745,450; OX,OY=30,72                     # scene size, where the 362 frame sits in it
goods=Image.open('/tmp/f/goods.png').convert('RGBA'); mach=Image.open('/tmp/f/machines.png').convert('RGBA'); areas=Image.open('/tmp/f/areas.png').convert('RGBA')
def up2(im,k=2): return im.resize((im.width*k,im.height*k),Image.NEAREST)
FISH=up2(goods.crop((336,0,384,48))); HOLE=up2(mach.crop((6*112,0,7*112,112)))
def frame(col):
    p='/tmp/q/side%d.png'%col; Image.open('/tmp/f/gait.png').convert('RGB').crop((col*362,362,col*362+362,724)).save(p)
    a,al=load(p); return np.dstack([a.clip(0,255).astype(np.uint8),al])
def ink(a):
    al=a[...,3]>0; g=al.copy()
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0)): g|=np.roll(np.roll(al,dy,0),dx,1)
    a[g&~al]=RINK; return a
def rod(hand,deg,bend=0,length=176,butt=26):
    """the game's bone rod drawn along a curve, 2px pixels like the item art. hand: scene point the grip hand holds; deg: angle above horizontal; bend: degrees the tip curls toward the water"""
    N=240; pts=[]; x,y=hand; r=math.radians(deg); x-=butt*math.cos(r); y+=butt*math.sin(r)
    for k in range(N+1):
        t=k/N; pts.append((x,y)); a=math.radians(deg-bend*t**2.0); s=(length+butt)/N; x+=s*math.cos(a); y-=s*math.sin(a)
    P=np.array(pts)/2; h,w=SH//2,SW//2+1; o=np.zeros((h,w,4),np.uint8); yy,xx=np.mgrid[:h,:w]
    d=np.hypot(xx[...,None]-P[:,0],yy[...,None]-P[:,1]); i=d.argmin(-1); dist_=d.min(-1); t=i/N
    lit=-((xx-P[i,0])*0.5+(yy-P[i,1])*0.85)
    def paint(m,ramp,rad):
        v=np.clip(((lit/rad+1)/2*4.4+.3).astype(int),0,4); o[m]=np.dstack([np.array(ramp,np.uint8)[v],np.full(v.shape,255,np.uint8)])[m]
    paint(dist_<=2.9-1.2*t,CREAM,2.7)
    for kt in(.40,.59,.78,.97):                          # the four knuckles
        c=P[int(kt*N)]; q=np.hypot(xx-c[0],yy-c[1])<=4.5-1.5*kt; l0=lit; lit=-((xx-c[0])*0.5+(yy-c[1])*0.85); paint(q,CREAM,3.6); lit=l0
    paint((dist_<=4.7)&(t<=.27),WOOD,4.7)        # wrapped wooden grip
    for kt in(.05,.11,.17,.23): m=(dist_<=4.7)&(np.abs(t-kt)<.0065); o[m]=(*WOOD[0],255)
    im=up2(Image.fromarray(ink(o),'RGBA')).crop((0,0,SW,SH)); return im,pts[-1]
def bez(p0,p1,p2,n=80): return [((1-t)**2*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]) for t in np.linspace(0,1,n)]
def line(im,pts):
    s=Image.new('RGBA',(SW//2+1,SH//2),(0,0,0,0)); ImageDraw.Draw(s).line([(int(x/2),int(y/2)) for x,y in pts],fill=LINE,width=1); im.alpha_composite(up2(s).crop((0,0,SW,SH)))
def float_(im,x,y):
    s=np.zeros((14,14,4),np.uint8); yy,xx=np.mgrid[:14,:14]; m=np.hypot(xx-6.5,yy-6.5)<=3.6; v=np.clip(((1-np.hypot(xx-5,yy-5)/6)*4.4).astype(int),0,4); s[m]=np.dstack([np.array(EMBER,np.uint8)[v],np.full(v.shape,255,np.uint8)])[m]
    im.alpha_composite(up2(Image.fromarray(ink(s),'RGBA')),(int(x)-14,int(y)-14))
HOOK=up2(goods.crop((480+31,34,480+47,45)))
def hook(im,x,y): im.alpha_composite(HOOK,(int(x)-16,int(y)))
def paste(im,layer,dx=0,dy=0): im.alpha_composite(layer,(OX+dx,OY+dy))
def lean(im,k,hip=262):
    """tip the body over its feet: rows above the hip slide sideways, so no pixel is resampled"""
    a=np.array(im); o=np.zeros_like(a); H=hip+OY
    for y in range(a.shape[0]):
        s=int(round(max(0,H-y)*k)); o[y]=np.roll(a[y],s,0)
        if s>0:o[y,:s]=0
        if s<0:o[y,s:]=0
    return Image.fromarray(o,'RGBA')
def lp(p,k,hip=262): return (p[0]+round(max(0,hip+OY-p[1])*k),p[1])
def body(legs):
    a,fr,cls,S,G,base=side_base(); yy,xx=np.mgrid[:362,:362]; b=base.copy()
    back=polymask([(150,196),(184,196),(184,212),(176,222),(150,222)])&(b[...,3]>0)&(a[...,3]>0)&polymask([(157,172),(163,164),(206,164),(206,209),(196,211),(180,219),(175,228),(168,222),(160,210),(158,196)])
    b[back]=(78,54,56,255)                                     # strap and pack side, seen once the arm has swung forward
    front=polymask([(178,204),(211,204),(214,222),(216,240),(214,262),(196,262),(178,250)])
    h=(front&(b[...,3]==0))|(polymask([(178,214),(212,214),(214,249),(196,256),(184,255),(178,246)])&((a[...,0].astype(int)-a[...,2]>95)|(base[...,3]==0)|polymask([(176,214),(210,214),(210,246),(182,250)])))
    v=0.25-0.75*np.clip((xx-190)/26,0,1)**2-0.55*np.clip((186-xx)/12,0,1)-0.35*(np.abs(yy-(234+(xx-196)*.25))<1.2)-0.3*np.clip((224-yy)/10,0,1)
    c=suit_color(v); b[h,:3]=c[h].astype(np.uint8); b[h,3]=255    # front of the suit, which the hanging arm used to cover
    b[204:271,217:]=0
    al=b[...,3]>0; e=al&~(np.roll(al,-1,1)&np.roll(al,-2,1))&(xx>198)&(yy>200)&(yy<262); b[e]=INK
    col,cut_,dx,dy=legs; L=np.roll(np.roll(frame(col),dx,1),dy,0); b[246:cut_,:154]=0; L[:226,204:]=0; L[:283,206:]=0 if col==1 else L[:283,206:]; b[cut_:]=L[cut_:]
    return a,fr,cls,S,G,b
STAND=(1,271,0,0); STRIDE=(0,213,0,0)
GR=dict(off=-15,cut=-1,f=.95,back=3)
def grip(G,t,pole,ax):
    """the game glove in two layers, for a pole at angle `pole` passing through it at t"""
    box=(174,206,218,252); yy,xx=np.mgrid[:362,:362]; c,s_=math.cos(math.radians(68)),math.sin(math.radians(68))
    along=(xx-196)*c+(yy-230)*s_; side=-(xx-196)*s_+(yy-230)*c                     # along the fingers / across them
    back=clean(shade(seg(G,(196,230),ax,t,box=box),.88))
    m=(along>GR['cut'])&~((along<GR['cut']+7)&(np.hypot(np.maximum(np.abs(side)-10,0),along-GR['cut']-7)>7))      # rounded knuckle end
    q=math.radians(pole); b_=np.array(back); b_[(xx-t[0])*math.sin(q)+(yy-t[1])*math.cos(q)>1]=0; back=Image.fromarray(b_,'RGBA')      # only the palm side shows past the pole
    p=(t[0]-GR['off']*math.sin(q)-GR['back']*math.cos(q),t[1]-GR['off']*math.cos(q)+GR['back']*math.sin(q))
    g=cut(G,m); lum_=g[...,:3].astype(int).sum(-1); tip=m&(along>9)&(g[...,3]>0)      # the glove's own finger creases, carried on down to the knuckles
    v=[(lum_[tip&(np.abs(side-k)<.8)].mean() if (tip&(np.abs(side-k)<.8)).any() else 999,k) for k in np.arange(-10,10.5,.5)]; pick=[]
    for _,k in sorted(v):
        if all(abs(k-o)>=5.5 for o in pick) and len(pick)<3: pick.append(k)
    for k in pick:
        r=(np.abs(side-k)<.75)&(along>3)&(along<19)&(g[...,3]>0); g[r,:3]=(168,48,18)
    fr=seg(g,(196,230),112+pole,(p[0],361-p[1]),box=box).transpose(Image.FLIP_TOP_BOTTOM)
    return back,clean(shade(fr,GR['f']))
def figure_(legs,rodim,near,far=None,turn=26,near_ax=34,near_t=None,far_ax=0,far_t=None,lead=(175.5,179,17),far_dim=.55,pole=45):
    a,fr,cls,S,G,b=body(legs); im=Image.new('RGBA',(SW,SH),(0,0,0,0)); box=(174,206,218,252)
    if far: paste(im,arm(fr,far,far_dim,False))
    back,front=grip(G,far_t,pole,far_ax) if far_t else (None,None)
    if back: paste(im,back)      # palm and cuff on the far side: behind the body and the pole
    paste(im,Image.fromarray(b,'RGBA')); im.alpha_composite(rodim)
    if front: paste(im,front)    # fingers come round under the pole and close over the front of it
    t=Image.new('RGBA',(362,362),(0,0,0,0)); fld={}; n=arm(fr,near,lead=lead,field=fld); upper(t,a,cls,S,n,fld,turn); paste(im,t)
    paste(im,clean(seg(G,(196,230),near_ax,near_t,box=box))); return im
S_=lambda p:(p[0]+OX,p[1]+OY)
def ground():
    im=Image.new('RGBA',(SW,SH),(0,0,0,0)); ice=up2(areas.crop((40,170,345,235)),2).resize((720,130),Image.NEAREST)
    m=Image.new('L',(360,65),0); ImageDraw.Draw(m).ellipse((0,0,359,64),fill=255); m=m.resize((720,130),Image.NEAREST)
    x=Image.new('RGBA',(SW,SH),(0,0,0,0)); d=ImageDraw.Draw(x); d.ellipse((12,322,733,452),fill=(196,214,244,255)); im.alpha_composite(x)
    im.paste(ice,(13,316),m); d=ImageDraw.Draw(im); d.ellipse((125,384,315,408),fill=(40,90,140,120)); return im
HX,HY=505,388                                        # middle of the water
def hole(im): im.alpha_composite(HOLE,(HX-88-14,HY-150))
def drops(im,cx,cy,n,spread,high,seed):
    r=random.Random(seed); d=ImageDraw.Draw(im)
    for _ in range(n):
        u=r.uniform(-1,1); x=cx+u*spread; y=cy-r.uniform(.15,1)*high*(1-abs(u)*.55); s=r.choice([2,4,4,6]); x,y=int(x)//2*2,int(y)//2*2
        d.rectangle((x-2,y-2,x+s+1,y+s+1),fill=(30,70,120,255)); d.rectangle((x,y,x+s-1,y+s-1),fill=r.choice([(160,206,238,255),(210,236,252,255),(246,252,255,255)]))
def rings(im,cx,cy,rs):
    s=Image.new('RGBA',(SW//2+1,SH//2),(0,0,0,0)); d=ImageDraw.Draw(s)
    for r in rs: d.ellipse((cx/2-r,cy/2-r*.32,cx/2+r,cy/2+r*.32),outline=(200,236,250,255))
    im.alpha_composite(up2(s).crop((0,0,SW,SH)))
def hold():
    r,tip=rod(S_((214,229)),62,4); f=figure_(STAND,r,[(174,195,18),(165,230,14),(200,228,12.5)],near_ax=30,near_t=(214,229))
    e=Image.new('RGBA',(SW,SH),(0,0,0,0)); x,y=tip; line(e,[(x,y),(x,y+84)]); float_(e,x,y+46); hook(e,x,y+82); return f,e
def cast():
    k=.07; r,tip=rod(S_((232,197)),40,-14); f=figure_(STRIDE,r,[(182,190,17),(196,218,14),(220,203,12.5)],far=[(206,190,12),(224,194,12),(246,180,11.5)],turn=-18,pole=40,near_ax=-12,near_t=(232,197),far_ax=-14,far_t=(259,174))
    return lean(f,k),lp(tip,k)
def reel():
    k=-.09; r,tip=rod(S_((216,226)),58,86); f=figure_(STAND,r,[(174,195,18),(163,230,14),(202,226,12.5)],far=[(202,196,12),(214,204,12),(228,194,11.5)],pole=58,near_ax=20,near_t=(216,226),far_ax=-12,far_t=(240,189)); return lean(f,k),lp(tip,k)
def land():
    k=-.13; r,tip=rod(S_((228,205)),66,44); f=figure_(STAND,r,[(178,193,18),(180,226,14),(216,210,12.5)],far=[(204,188,12),(218,194,12),(233,174,11.5)],turn=8,pole=66,near_ax=-14,near_t=(228,205),far_ax=-16,far_t=(245,168)); return lean(f,k),lp(tip,k)
def ui(im,x0,y0,k=1.6):
    """the mini game meter, same layout and colours as drawFishing() in the game"""
    d=ImageDraw.Draw(im); X=lambda v:int(round(x0+(v+6)*k)); Y=lambda v:int(round(y0+(v+24)*k))
    def D(x,y,w,h,c): d.rectangle((X(x),Y(y),X(x+w)-1,max(Y(y),Y(y+h)-1)),fill=c)
    w,h=30,186; zone=.16; hk=.46; fishp=.42; prog=.62
    D(-6,-24,w+40,h+44,'#0a1430'); D(-6,-24,w+40,2,'#f3dfaf'); D(-6,h+18,w+40,2,'#f3dfaf'); D(-6,-24,2,h+44,'#f3dfaf'); D(w+32,-24,2,h+44,'#f3dfaf')
    ptext(im,(X(w/2+12),Y(-18)),'HOLD E',4,(243,223,175),anchor='ma')
    D(0,0,w,h,'#123a66')
    for q in range(4,h,12): D(2,q,w-4,1,'#1d5288')
    zt=(hk-zone)*h; zh=zone*2*h; D(1,zt,w-2,zh,'#5bc098'); D(1,zt,w-2,2,'#bfffd6'); D(1,zt+zh-2,w-2,2,'#3fae6e')
    im.alpha_composite(goods.crop((336,0,384,48)).resize((48,48),0),(X(w/2)-24,Y(fishp*h)-24))
    D(w+8,0,12,h,'#1a1530'); D(w+9,h-prog*h,10,prog*h,'#ffd166')
def scene(n):
    im=ground(); hole(im); e=Image.new('RGBA',(SW,SH),(0,0,0,0)); W_=(HX+11,HY)
    if n==0: f,l=hold(); im.alpha_composite(f); im.alpha_composite(l); return im
    if n==1:
        f,t=cast(); a=Image.new('RGBA',(SW//2+1,SH//2),(0,0,0,0)); d=ImageDraw.Draw(a); c=S_((205,205))       # path the tip has swung through
        R=math.hypot(t[0]-c[0],t[1]-c[1]); a0=math.degrees(math.atan2(t[1]-c[1],t[0]-c[0]))
        for q in range(3):
            r=(R-q*9)/2; d.arc((c[0]/2-r,c[1]/2-r,c[0]/2+r,c[1]/2+r),a0-62+q*12,a0-5,fill=(150,226,236,230-q*60),width=2 if q==0 else 1)
        im.alpha_composite(up2(a).crop((0,0,SW,SH))); im.alpha_composite(f)
        en=(545,236); line(e,bez(t,(t[0]+130,t[1]-70),en)); im.alpha_composite(e); float_(im,en[0],en[1]); line(im,[(en[0],en[1]+14),(en[0],en[1]+34)]); hook(im,en[0],en[1]+32); return im
    if n==2:
        f,t=reel(); im.alpha_composite(f); rings(im,W_[0],W_[1],(9,17)); line(im,[t,(W_[0],W_[1]-10)]); float_(im,W_[0],W_[1]-6); drops(im,W_[0],W_[1]-4,12,30,34,5); ui(im,626,84,1.5); return im
    f,t=land(); im.alpha_composite(f); fx,fy=t[0]+72,t[1]+92
    line(im,bez(t,(t[0]+50,t[1]+20),(fx,fy))); float_(im,fx-22,fy-38)
    im.alpha_composite(FISH.rotate(-68,resample=Image.NEAREST,expand=True),(int(fx)-46,int(fy)-26))
    rings(im,W_[0],W_[1],(9,17,25)); drops(im,W_[0],W_[1],34,58,120,11); return im
if __name__=='__main__':
    c=Image.new('RGBA',(SW*2,SH*2),(18,28,52,255))
    for i in range(4): c.alpha_composite(scene(i),((i%2)*SW,(i//2)*SH))
    c.save('/tmp/q/fish.png')
