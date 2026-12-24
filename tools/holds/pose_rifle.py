"""the in-game model holding the pulse carbine: same arms, gloves and sleeves as pose_ingame.py, posed like the approved carbine sheet"""
from pose_ingame import *
def clean(im):
    """turned glove: swap its broken old edge for one even outline"""
    x=np.array(im); dark=(x[...,3]>0)&(x[...,0]<120)
    for _ in range(4):                       # only dark pixels connected to the outside
        al=x[...,3]>0; rim=al&~(np.roll(al,1,0)&np.roll(al,-1,0)&np.roll(al,1,1)&np.roll(al,-1,1)); x[rim&dark]=0
    al=x[...,3]>0; n=sum(np.roll(np.roll(al,dy,0),dx,1).astype(int) for dy in(-1,0,1) for dx in(-1,0,1)); x[al&(n<5)]=0
    al=x[...,3]>0; g=al.copy()
    for _ in range(2): g=g|np.roll(g,1,0)|np.roll(g,-1,0)|np.roll(g,1,1)|np.roll(g,-1,1)
    x[g&~al]=(24,12,20,255); return Image.fromarray(x,'RGBA')
SUP=dict(cuff=-100,cd=(0,0),cut=-8.5,sa=[(198,201,12),(218,235,12),(250,233.5,11.5)],fa=[(235,211,13),(255,254,12),(216,254,11.5)],ax=-98,s=(256.5,223.5),f=(209,245),mir=True)
def support(G,target,f=1.0,flip=False):
    """the same glove, fingers up over the near side of the handguard, with its cuff turned to face the forearm"""
    if flip: target=(361-target[0],target[1])
    yy,xx=np.mgrid[:362,:362]; along=(xx-196)*math.cos(math.radians(68))+(yy-230)*math.sin(math.radians(68))      # 0 = middle of the fist, negative = toward the cuff
    def turn(piece,ax,t):
        im=np.array(seg(piece,(196,230),-ax,(t[0],361-t[1]),box=(174,206,218,252)).transpose(Image.FLIP_TOP_BOTTOM))
        dark=(im[...,3]>0)&(im[...,0]<120)
        for _ in range(4):
            al=im[...,3]>0; rim=al&~(np.roll(al,1,0)&np.roll(al,-1,0)&np.roll(al,1,1)&np.roll(al,-1,1)); im[rim&dark]=0
        return Image.fromarray(im,'RGBA')
    out=turn(G,SUP['cuff'],(target[0]+SUP['cd'][0],target[1]+SUP['cd'][1]))                     # whole glove, cuff at the wrist angle
    b=np.array(out); b[yy<target[1]+3]=0; out=Image.fromarray(b,'RGBA')      # only its palm is used, to fill in where the old cuff was; the fingers come from the fist below
    fist=turn(cut(G,along>SUP['cut']),SUP['ax'],target); out.alpha_composite(fist)              # fist with the fingers pointing up
    out.alpha_composite(turn(cut(G,along<=SUP['cut']),SUP['cuff'],(target[0]+SUP['cd'][0],target[1]+SUP['cd'][1])))
    im=np.array(clean(shade(out,f)))
    # fingers: pixel for pixel the approved ones (v6), everywhere except where the turned cuff sits
    old=np.array(clean(shade(seg(G,(196,230),-SUP['ax'],(target[0],361-target[1]),box=(174,206,218,252)).transpose(Image.FLIP_TOP_BOTTOM),f)))
    keep=(yy<target[1]-4)&(xx>target[0]-11+(yy-(target[1]-14))*0.0); im[keep]=old[keep]
    im=Image.fromarray(im,'RGBA')
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
def side_rifle():
    a,fr,cls,S,G,base=side_base()
    gun,mp=place('carbine',1.5,(214,222),9,clear=(40,33,54,44))
    out=Image.new('RGBA',(362,362),(0,0,0,0))
    yy,xx=np.mgrid[:362,:362]; h=polymask([(180,228),(204,228),(204,247),(196,252),(186,252),(180,244)])&(base[...,3]>0)
    c=suit_color(-0.30-0.25*np.clip((244-yy)/12,0,1)-0.012*np.abs(xx-190)); base[h,:3]=c[h].astype(np.uint8)      # trousers where the hand used to hang, in the arm's shade
    out.alpha_composite(arm(fr,SUP['sa'],0.55,False))        # far arm, behind the body
    out.alpha_composite(Image.fromarray(base,'RGBA'))
    out.alpha_composite(gun)
    out.alpha_composite(support(G,SUP['s'],0.95))      # support hand, in front of the handguard
    fld={}; near=arm(fr,[(174,195,18),(165,230,14),(202,225,12.5)],lead=(175.5,179,17),field=fld)
    upper(out,a,cls,S,near,fld,26)
    out.alpha_composite(clean(seg(G,(196,230),34,(215,226),box=(174,206,218,252))))
    return out
def front_rifle():
    a,cls,body,base,sleeve,SL,SR,GR,G=front_base(); yy,xx=np.mgrid[:362,:362]
    gun,mp=place('carbine',1.5,(150,236),12,clear=(40,33,54,44))
    g=np.array(gun); g[:,:132]=0; gun=Image.fromarray(g,'RGBA')      # stock is tucked behind the arm
    al=base[...,3]>0; e=al&~(np.roll(al,1,1)&np.roll(al,-1,1)); e[:236]=False; e[276:]=False; e|=np.roll(e,1,1)&al&(xx<181); base[e]=INK   # hip outline where the hand used to hang
    base[268:276,136:143]=0
    out=Image.fromarray(base,'RGBA').copy()
    out.alpha_composite(sleeve(arm(a,SUP['fa'],lead=(229,186,10)),SR,yy<=206+(266-xx)*14/42,206+(266-xx)*14/42))
    out.alpha_composite(gun)
    out.alpha_composite(support(G,SUP['f'],flip=True))
    out.alpha_composite(sleeve(arm(a,[(135,211,13),(120,236,11.5),(143,238,12)],lead=(142,186,10)),SL,yy<=206+(xx-104)*14/45,206+(xx-104)*14/45))
    out.alpha_composite(clean(seg(G,(196,230),34,(153,239),box=(174,206,218,252))))
    out.alpha_composite(Image.fromarray(cut(a,(cls==3)&body&(yy<204)),'RGBA'))
    return out
