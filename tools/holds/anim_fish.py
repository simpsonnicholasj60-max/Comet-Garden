"""animated GIFs of the fishing poses. Every pose is a set of numbers, blended between key poses; art comes from pose_fish.py"""
import sys, functools, pose_fish as F
from pose_fish import *
F.body=functools.lru_cache(None)(F.body)
def K(hand,deg,bend,near,ax,turn,far=None,fax=0,lean=0.0,reach=41,legs=STAND): return dict(hand=hand,deg=deg,bend=bend,near=near,ax=ax,turn=turn,far=far,fax=fax,lean=lean,reach=reach,legs=legs)
HOLD=K((214,229),62,4,[(174,195,18),(165,230,14),(200,228,12.5)],30,26)
WAIT=K((212,231),42,10,[(174,195,18),(165,231,14),(198,231,12.5)],24,26,[(202,197,12),(214,210,12),(230,207,11.5)],-4,-.01)
BACK=K((234,186),118,-8,[(180,191,17),(194,222,14),(224,197,12.5)],-34,-8,[(206,190,12),(222,190,12),(214,168,11.5)],-60,-.07,34)
FWD=K((232,197),40,-14,[(182,190,17),(196,218,14),(220,203,12.5)],-12,-18,[(206,190,12),(224,194,12),(246,180,11.5)],-14,.07,35,STRIDE)
FWD2=K((234,205),24,14,[(182,191,17),(194,222,14),(222,209,12.5)],0,-14,[(206,192,12),(226,200,12),(252,193,11.5)],-4,.08,35,STRIDE)
REEL=K((216,226),58,86,[(174,195,18),(163,230,14),(202,226,12.5)],20,26,[(202,196,12),(214,204,12),(228,194,11.5)],-12,-.09,44)
REEL2=K((219,232),48,62,[(174,195,18),(165,232,14),(205,231,12.5)],24,26,[(202,197,12),(216,210,12),(234,204,11.5)],-6,-.03,44)
LAND=K((228,205),66,44,[(178,193,18),(180,226,14),(216,210,12.5)],-14,8,[(204,188,12),(218,194,12),(233,174,11.5)],-16,-.13,41)
LAND2=K((224,212),62,22,[(177,194,18),(176,228,14),(212,215,12.5)],0,14,[(204,190,12),(217,198,12),(233,181,11.5)],-14,-.06,41)
def mix(a,b,t):
    if isinstance(a,dict): return {k:(a[k] if k=='legs' and t<.5 else b[k] if k=='legs' else mix(a[k],b[k],t)) for k in a}
    if isinstance(a,(list,tuple)): return type(a)(mix(p,q,t) for p,q in zip(a,b))
    if a is None or b is None: return a if t<.5 else b
    return a+(b-a)*t
ease=lambda t:t*t*(3-2*t)
def track(keys,f):
    for (f0,a),(f1,b) in zip(keys,keys[1:]):
        if f<=f1: return mix(a,b,ease((f-f0)/(f1-f0)))
    return keys[-1][1]
def flutter(im,ph):
    a=np.array(im); o=a.copy(); y0,y1=OY+128,OY+194; o[y0:y1,:OX+101]=0
    for x in range(OX+20,OX+101):
        s=int(round(3.4*math.sin(ph-(OX+101-x)*.07)*(OX+101-x)/70)); o[y0:y1,x]=np.roll(a[y0:y1,x],s,axis=0)
    return Image.fromarray(o,'RGBA')
def breathe(im,s,hip=246):
    """rows above the hip sink by s pixels"""
    if s<=0: return im
    a=np.array(im); o=a.copy(); H=OY+hip; o[s:H]=a[:H-s]; o[:s]=0; return Image.fromarray(o,'RGBA')
def man(p,ph,br=0):
    """-> figure layer, pole tip in the scene"""
    r,tip=rod(S_(p['hand']),p['deg'],p['bend']); q=math.radians(p['deg']); h=p['hand']; ft=(h[0]+p['reach']*math.cos(q)+2,h[1]-p['reach']*math.sin(q))
    im=figure_(p['legs'],r,p['near'],far=p['far'],turn=p['turn'],near_ax=p['ax'],near_t=h,far_ax=p['fax'],pole=p['deg'],far_t=ft if p['far'] else None)
    im=breathe(flutter(lean(im,p['lean']),ph),br); t=lp(tip,p['lean']); return im,(t[0],t[1]+br)
BG=Image.new('RGBA',(SW,SH),(11,20,38,255)); g_=ground(); hole(g_); BG.alpha_composite(g_)
W_=(HX+11,HY); TAU=2*math.pi
def sag(a,b,d): return bez(a,((a[0]+b[0])/2,(a[1]+b[1])/2+d),b)
def tackle(im,t,ang_,L=46):                               # bobber and hook hanging from the tip
    b=(t[0]+math.sin(ang_)*L,t[1]+math.cos(ang_)*L); h=(t[0]+math.sin(ang_*1.25)*(L+36),t[1]+math.cos(ang_*1.25)*(L+36)); line(im,[t,b,h]); float_(im,*b); hook(im,*h)
def water(im,f,n,c=W_):                                 # slow rings around the bobber
    u=(f%n)/n; rings(im,c[0],c[1],[6+u*18]+([6+(u+.5)%1*18]))
def burst(im,u,n,seed,power=130):
    """splash: u 0..1 through its life"""
    r=random.Random(seed); d=ImageDraw.Draw(im)
    for _ in range(n):
        vx=r.uniform(-62,62); vy=r.uniform(.45,1)*power; x=W_[0]+vx*u*1.25; y=W_[1]-4-(4*vy*u*(1-u)); s=r.choice([2,4,4,6]); x,y=int(x)//2*2,int(y)//2*2
        d.rectangle((x-2,y-2,x+s+1,y+s+1),fill=(30,70,120,255)); d.rectangle((x,y,x+s-1,y+s-1),fill=r.choice([(160,206,238,255),(210,236,252,255),(246,252,255,255)]))
def g_hold():
    out=[]
    for f in range(24):
        ph=TAU*f/24; im=BG.copy(); m,t=man(HOLD,2*ph,round(1+math.sin(ph))); im.alpha_composite(m); tackle(im,t,.16*math.sin(ph+.8)); out.append(im)
    return out
def g_wait():
    out=[]
    for f in range(48):
        ph=TAU*f/48; p=dict(WAIT); p['bend']=10+2*math.sin(2*ph); im=BG.copy(); m,t=man(p,4*ph,round(1+math.sin(2*ph))); im.alpha_composite(m)
        water(im,f,24); b=(W_[0]+2*math.sin(ph),W_[1]-6+2.6*math.sin(3*ph)); line(im,sag(t,(b[0],b[1]-8),46+6*math.sin(2*ph))); float_(im,*b); out.append(im)
    return out
def g_cast():
    out=[]; ks=[(0,HOLDT),(3,HOLDT),(11,BACK),(13,BACK),(16,FWD),(20,FWD2),(27,FWD2),(34,WAIT),(39,WAIT)]; prev=[]
    for f in range(40):
        p=track(ks,f); im=BG.copy(); m,t=man(p,TAU*f/13.33,1 if f>34 else 0)
        if 13<f<=18 and prev:                               # sweep left behind the tip
            tr=Image.new('RGBA',(SW//2+1,SH//2),(0,0,0,0)); d=ImageDraw.Draw(tr); q=(prev+[t])[-4:]
            for (a,b),w,al in zip(zip(q,q[1:]),(1,1,2),(90,150,220)): d.line([a[0]/2,a[1]/2,b[0]/2,b[1]/2],fill=(150,226,236,al),width=w)
            im.alpha_composite(up2(tr).crop((0,0,SW,SH)))
        prev.append(t); im.alpha_composite(m)
        if f<=14: tackle(im,t,-.75*ease(min(1,max(0,(f-3)/6)))*(1 if f<12 else .8))
        elif f<=25:
            u=(f-14)/11; b=bez((225,95),(500,-60),(W_[0],W_[1]-6),101)[int(u**1.1*100)]
            line(im,bez(t,((t[0]+b[0])/2,min(t[1],b[1])-26*(1-u)+30*u),b)); float_(im,*b)
            if f<25: line(im,[(b[0]-4,b[1]+12),(b[0]-14,b[1]+30)]); hook(im,b[0]-14,b[1]+28)
        else:
            k=f-25; dip=max(0,7-k*2) if k<4 else 0; b=(W_[0],W_[1]-6+dip+2*math.sin(k*.6)); rings(im,W_[0],W_[1],[min(25,6+k*4)] if k<6 else [6+(k*1.2)%18])
            line(im,sag(t,(b[0],b[1]-8),46*min(1,k/8))); float_(im,*b)
            if k<7: burst(im,(k+1)/8,16,3,58)
        out.append(im)
    return out
HOLDT=dict(WAIT,hand=(214,229),deg=60,bend=4,far=[(202,196,12),(212,206,12),(224,195,11.5)],fax=-12,ax=28)
def g_bite():
    out=[]
    for f in range(12):
        t_=ease(min(1,max(0,(f-3)/7))); im=BG.copy(); m,t=man(mix(WAIT,REEL2,t_),TAU*f/12); im.alpha_composite(m)
        b=(W_[0]+3*math.sin(f*2.4),W_[1]-6+[0,6,2,9,5,8,4,7,4,6,4,4][f]); rings(im,W_[0],W_[1],[7+(f%5)*4]); line(im,sag(t,(b[0],b[1]-8),46*(1-t_))); float_(im,*b); burst(im,((f%6)+1)/7,12,70+f//6,52); out.append(im)
    return out
def meter(im,hk,fishp,prog):
    d=ImageDraw.Draw(im); x0,y0,k=626,84,1.5; X=lambda v:int(round(x0+(v+6)*k)); Y=lambda v:int(round(y0+(v+24)*k)); w,h=30,186; z=.16
    def D(x,y,w,h,c): d.rectangle((X(x),Y(y),X(x+w)-1,max(Y(y),Y(y+h)-1)),fill=c)
    D(-6,-24,w+40,h+44,'#0a1430'); D(-6,-24,w+40,2,'#f3dfaf'); D(-6,h+18,w+40,2,'#f3dfaf'); D(-6,-24,2,h+44,'#f3dfaf'); D(w+32,-24,2,h+44,'#f3dfaf')
    ptext(im,(X(w/2+12),Y(-18)),'HOLD E',4,(243,223,175),anchor='ma'); D(0,0,w,h,'#123a66')
    for q in range(4,h,12): D(2,q,w-4,1,'#1d5288')
    ins=abs(hk-fishp)<z; zt=(hk-z)*h; zh=2*z*h; D(1,zt,w-2,zh,'#5bc098' if ins else '#347a80'); D(1,zt,w-2,2,'#bfffd6'); D(1,zt+zh-2,w-2,2,'#3fae6e')
    im.alpha_composite(goods.crop((336,0,384,48)).resize((42,42),0),(X(w/2)-21,Y(fishp*h)-21)); D(w+8,0,12,h,'#1a1530'); D(w+9,h-prog*h,10,prog*h,'#7dffb0' if prog>.66 else '#ffd166' if prog>.33 else '#ff7a6b')
def g_reel():
    out=[]; n=48; prog=.3; ks=[(i*8,REEL if i%2 else REEL2) for i in range(7)]
    for f in range(n):
        ph=TAU*f/n; p=dict(track(ks,f)); p['bend']+=4*math.sin(f*2.1); im=BG.copy(); m,t=man(p,4*ph); im.alpha_composite(m)
        b=(W_[0]+22*math.sin(3*ph)+6*math.sin(7*ph),W_[1]-2+3*math.sin(5*ph)); rings(im,W_[0]+(b[0]-W_[0])*.4,W_[1],[7+(f%6)*3]); line(im,[t,(b[0],b[1]-8)]); float_(im,*b)
        burst(im,((f%8)+1)/9,9,40+f//8,46)
        fp=.5+.24*math.sin(2*ph+.4)+.1*math.sin(5*ph); hk=.5+.24*math.sin(2*ph+.05)+.05*math.sin(5*ph-.6); prog=min(1,.3+.7*f/(n-3)); meter(im,hk,fp,prog); out.append(im)
    return out
def fishat(im,x,y,rot): 
    s=FISH.rotate(rot,resample=Image.NEAREST,expand=True); q=math.radians(-rot); mx,my=-42*math.cos(q),-42*math.sin(q)      # mouth, seen from the middle of the icon
    im.alpha_composite(s,(int(round(x-mx-s.width/2)),int(round(y-my-s.height/2))))
def g_land():
    out=[]; ks=[(0,REEL2),(5,REEL),(8,REEL),(13,LAND),(18,LAND),(25,LAND2),(47,LAND2)]
    for f in range(48):
        p=track(ks,f); im=BG.copy(); m,t=man(p,TAU*f/12,round(.5+.5*math.sin(f*.5)) if f>25 else 0); im.alpha_composite(m)
        if f<9:
            b=(W_[0]+8*math.sin(f*1.5),W_[1]-2); rings(im,W_[0],W_[1],[7+(f%4)*4]); line(im,[t,(b[0],b[1]-8)]); float_(im,*b); burst(im,((f%6)+1)/7,8,60,40)
        else:
            u=min(1,(f-9)/12); w=f-21; L=92; sw=(.42*math.cos(w*.55)*math.exp(-w*.07)) if w>=0 else 0
            rest=(t[0]+math.sin(sw)*L,t[1]+math.cos(sw)*L)
            mo=bez((W_[0],W_[1]-6),(W_[0]-10,60),(t[0]+math.sin(.42)*L,t[1]+math.cos(.42)*L),101)[int(ease(u)*100)] if w<0 else rest
            if 9<=f<30: burst(im,min(1,(f-8)/16),34 if f<25 else 0,11,150)
            rings(im,W_[0],W_[1],[min(25,5+(f-9)*2)] if f<20 else [6+((f-20)*.9)%19])
            c_=(((t[0]+mo[0])/2+14*(1-u)),(t[1]+mo[1])/2-20*(1-u)); pts=bez(t,c_,mo); line(im,pts); float_(im,*pts[46])
            fishat(im,mo[0],mo[1],-78+(20*math.sin(f*1.7))*(1 if w<0 else max(.35,math.exp(-w*.05))))
        out.append(im)
    return out
def save(name,fr,ms=80):
    # one shared palette, no dithering, so the pixel art stays flat and does not shimmer
    # every colour counts by the square root of its area, so small shaded parts (pole, gloves) keep their tones
    k=min(16,len(fr)); a=np.concatenate([np.array(fr[int(i*(len(fr)-1)/(k-1))].convert('RGB')).reshape(-1,3) for i in range(k)])
    u,c=np.unique(a,axis=0,return_counts=True); w=np.repeat(u,np.ceil(np.sqrt(c)/4).astype(int),0)
    big=np.repeat(u[np.argsort(-c)[:60]],500,0); wood=np.repeat(np.array(WOOD+CREAM+EMBER),400,0)      # ice, sky and pole colours stay exact
    w=np.concatenate([w,big,wood]+[np.repeat([[int(h[i:i+2],16) for i in(1,3,5)]],300,0) for h in ('#7dffb0','#ffd166','#ff7a6b','#5bc098','#347a80','#3fae6e','#f3dfaf')]).astype(np.uint8)
    pal=Image.fromarray(w[:len(w)//100*100].reshape(-1,100,3),'RGB').quantize(255,method=Image.MEDIANCUT,kmeans=2,dither=0)
    q=[f.convert('RGB').quantize(palette=pal,dither=0) for f in fr]; q[0].save(name,save_all=True,append_images=q[1:],duration=ms,loop=0,disposal=1)
def strip(name,fr,idx,cols=3):
    o=Image.new('RGB',(SW*cols,SH*-(-len(idx)//cols)))
    for i,k in enumerate(idx): o.paste(fr[k].convert('RGB'),((i%cols)*SW,i//cols*SH))
    o.save(name)
if __name__=='__main__':
    import pickle
    from multiprocessing import Pool
    N=['1-holding','2-casting','3-waiting-idle','bite','4-reeling','5-pulling-fish-out']; G=[g_hold,g_cast,g_wait,g_bite,g_reel,g_land]
    def job(i):
        fr=[f.convert('RGB') for f in G[i]()]
        if N[i]!='bite': save(f'/tmp/q/{N[i]}.gif',fr)
        return fr
    F.body(STAND); F.body(STRIDE)      # load the shared frames once, before the workers start
    with Pool(4) as p: A=p.map(job,range(6),chunksize=1)
    save('/tmp/q/fishing-full-sequence.gif',sum(A,[]))
    for n,fr in zip(N+['fishing-full-sequence'],A+[sum(A,[])]):          # GIF against the drawn frames
        if n=='bite': continue
        g=Image.open(f'/tmp/q/{n}.gif'); e=[]
        for k in range(0,g.n_frames,5): g.seek(k); d=np.abs(np.array(g.convert('RGB')).astype(int)-np.array(fr[k])).max(-1); e.append((int((d>40).sum()),int(d.max())))
        print(n,g.n_frames,'worst colour drift (pixels>40, max):',max(e))
