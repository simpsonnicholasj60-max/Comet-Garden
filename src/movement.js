onblur=()=>{if(editing){cancelGrab();save();return}if(started&&panel.hidden)pauseGame();if(started)save()}
function hero(x,y){
if(!s.inside&&pref.tracks)for(let p of prints){g.globalAlpha=Math.max(0,.37-(tm-p.t)*.09);oval(p.x,p.y,2,1.5,'#445880')}g.globalAlpha=1
oval(px,py,14,4,'#292b5855');oval(x,y,14,4,'#292b5866')
g.save();g.translate(px,py);g.scale(face,1);sprite('sprites',up?5:side?4:3,0,5+Math.sin(tm*4),36,36);g.restore()
drawHeld(x,y,true)
let fishN=typeof fishFrame==="function"?fishFrame():-1;if(fishN>=0){side=true;up=false;face=holeNode.x>=s.x?1:-1}
g.save();g.translate(x,y);g.scale(side?face:1,1)
if(fishN>=0&&fishPose(x,y,fishN)){g.restore();drawHeld(x,y,false);return}
let a=A.gaitBody||A.gait,u=a.width/4,v=a.height/3,f=moving?Math.floor(stride/8)%4:1,row=up?2:side?1:0,by=-51+(moving?0:Math.sin(tm*3)*.6),k=heldItem()
if(s.inside&&A.bare){let b=A.bare,bu=b.width/4,bv=b.height/3;g.drawImage(b,bu*f,row*bv,bu,bv,-28,by-bareTop*56/362,56,56*bv/362)}
else if(A.hold&&(k==='Carbine'||k==='Drill')){
 // two-handed hold: one posed frame per walk frame (legs and hips from the walk). The body above the hips
 // bobs with the step: down on the planted frames, up as the legs pass.
 let h=A.holdBody||A.hold,hu=h.width/12,hv=h.height/2,sx=-28+holdShift[row][f][0]*56/362,sy=by+holdShift[row][f][1]*56/362,hy=holdHip[row]+12,col=row*4+f,ry=(k==='Carbine'?0:1)*hv
 let bob=moving?[3,-3,3,-3][f]*56/362:0
 g.drawImage(h,col*hu,ry+hy,hu,hv-hy,sx,sy+hy*56/362,56,56-hy*56/362)
 g.drawImage(h,col*hu,ry,hu,hy+6,sx,sy+bob,56,(hy+6)*56/362)
 if(A.holdScarf)scarfStrips(A.holdScarf,col*hu,ry,hu,hv,sx,sy+bob)
}else{g.drawImage(a,u*f,row*v,u,v,-28,by,56,56);if(A.gaitScarf)scarfStrips(A.gaitScarf,u*f,row*v,u,v,-28,by)}
g.restore()
drawHeld(x,y,false)
}
// The scarf flutters while you walk: drawn in thin bands that ripple sideways, more toward its tail (the lower bands).
function scarfStrips(sc,sx,sy,sw,sh,dx,dy){
 let k=56/362,top=120,bot=262
// Standing still it sways gently instead: a slow drift with a breath of wind, swinging most at the tail.
 for(let y=top;y<bot;y+=8){let t=(y-top)/(bot-top),ox=moving?Math.sin(tm*11-y*.09)*(.4+t*1.4)-(side?.6:0)*t:(Math.sin(tm*1.6-y*.035)*.55+Math.sin(tm*2.7+1)*.2)*t*t*2.2;g.drawImage(sc,sx,sy+y,sw,8,dx+ox,dy+y*k,56,8*k)}
}
// Stamina (s.sta, 0-100): running and attacks spend it; it refills after a short rest, slower when hungry.
// Run dry and you can't run again until it is back to 30.
function tire(n){s.sta=Math.max(0,(s.sta??100)-n);s.staWait=.9;if(s.sta<=0&&!s.tired){s.tired=true;say('Out of breath · walk until your stamina recovers')}}
function stamina(d,sprinting){
 s.sta??=100
 if(sprinting&&d>0)return tire(18*d)
 if((s.staWait=(s.staWait||0)-d)>0)return
 s.sta=Math.min(100,s.sta+((s.food??100)<20?7:15)*(s.perk?.ember?2:1)*d)
 if(s.tired&&s.sta>=30)s.tired=false
}
function move(d){
if(fishing?.reel){keys.w=keys.a=keys.s=keys.d=false;walk=null}
let dx=Number(!!keys.d)-Number(!!keys.a),dy=Number(!!keys.s)-Number(!!keys.w)
if(dx||dy){walk=null;path=[]}
let length=Math.hypot(dx,dy)
running=!!keys.shift!==pref.run&&!s.tired
let pace=(running?170:102)*(!s.inside&&storm()&&!s.res?.cleats&&!s.perk?.boots?.59:1)*d
if(walk){
let gap=dist(walk)
if(gap<(walk.k?11:1)){let o=walk;walk=path.shift()||null;if(o.k)action(o);moving=false;return}
dx=walk.x-s.x;dy=walk.y-s.y;length=gap;pace=Math.min(pace,gap)}
let x=s.x,y=s.y,r=pace/(length||1)
if(s.inside){
 let [l,rr,t,b]=s.inside==='greenhouse'||s.inside==='lab'?[16,584,124,326]:[23,577,150,313],xx=Math.max(l,Math.min(rr,x+dx*r)),yy=Math.max(t,Math.min(b,y+dy*r))
 if(canStand(xx,y))s.x=xx
 if(canStand(s.x,yy))s.y=yy
}else{
 if(!blockedOutside(x+dx*r,y))s.x+=dx*r
 if(!blockedOutside(s.x,y+dy*r))s.y+=dy*r
}
let delta=Math.hypot(s.x-x,s.y-y);moving=delta>.0001
if(moving){
side=Math.abs(dx)>Math.abs(dy)*.95;up=!side&&dy<0;if(dx)face=Math.sign(dx)
let n=Math.floor(stride/16);stride+=delta
if(Math.floor(stride/16)!==n){prints.push({x:x+(side?0:n%2?4:-4),y:y+(side?n%2?2:-2:0),t:tm});sfx('step');if(prints.length>32)prints.shift()}
}else if(walk&&d>0){walk=null;path=[]}
stamina(d,running&&moving&&!walk)
if(Math.hypot(px-s.x,py-s.y)>80){px=s.x;py=s.y}
let gap=Math.hypot(px-s.x,py-s.y)
if(gap>26){let a=(gap-26)/gap;px+=(s.x-px)*a;py+=(s.y-py)*a}
}
