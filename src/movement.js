onblur=()=>{if(editing){cancelGrab();save();return}if(started&&panel.hidden)pauseGame();if(started)save()}
function hero(x,y){
if(!s.inside&&pref.tracks)for(let p of prints){g.globalAlpha=Math.max(0,.37-(tm-p.t)*.09);oval(p.x,p.y,2,1.5,'#445880')}g.globalAlpha=1
oval(px,py,14,4,'#292b5855');oval(x,y,14,4,'#292b5866')
g.save();g.translate(px,py);g.scale(face,1);sprite('sprites',up?5:side?4:3,0,5+Math.sin(tm*4),36,36);g.restore()
g.save();g.translate(x,y);g.scale(side?face:1,1)
let a=A.gait,u=a.width/4,v=a.height/3,f=moving?Math.floor(stride/8)%4:1
g.drawImage(a,u*f,(up?2:side?1:0)*v,u,v,-28,-51+(moving?0:Math.sin(tm*3)*.6),56,56);g.restore()
}
function move(d){
let dx=Number(!!keys.d)-Number(!!keys.a),dy=Number(!!keys.s)-Number(!!keys.w)
if(dx||dy){walk=null;path=[]}
let length=Math.hypot(dx,dy)
running=!!keys.shift!==pref.run
let pace=(running?170:102)*(!s.inside&&storm()?.59:1)*d
if(walk){
let gap=dist(walk)
if(gap<(walk.k?11:1)){let o=walk;walk=path.shift()||null;if(o.k)action(o);moving=false;return}
dx=walk.x-s.x;dy=walk.y-s.y;length=gap;pace=Math.min(pace,gap)}
let x=s.x,y=s.y,r=pace/(length||1)
if(s.inside){
 let xx=Math.max(23,Math.min(577,x+dx*r)),yy=Math.max(150,Math.min(313,y+dy*r))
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
if(Math.floor(stride/16)!==n){prints.push({x:x+(side?0:n%2?4:-4),y:y+(side?n%2?2:-2:0),t:tm});if(prints.length>32)prints.shift()}
}else if(walk&&d>0){walk=null;path=[]}
if(Math.hypot(px-s.x,py-s.y)>80){px=s.x;py=s.y}
let gap=Math.hypot(px-s.x,py-s.y)
if(gap>26){let a=(gap-26)/gap;px+=(s.x-px)*a;py+=(s.y-py)*a}
}
function bed(o,p){
let {x,y}=o
D(x-16,y-17,32,29,'#382237');D(x-15,y-16,30,25,'#b1794e');D(x-14,y-14,28,21,p>0?'#573542':'#895036')
for(let a=0;a<13;a++)D(x-12+a*7%25,y-12+a*5%18,2,1,'#35213988')
D(x-15,y+8,30,2,'#e5a864')
if(p!==undefined){let j=p<0?0:p<=s.t?3:p-s.t<11?2:1
let r=[[895,141,94,46],[1025,110,100,78],[1170,104,120,83],[1332,104,161,84]][j]
let w=[17,22,28,31][j];g.drawImage(A.journal,...r,x-w/2,y-w*.59,w,w*.76)
if(dist(o)<40)label(x,y-26,p<0?'Water':p<=s.t?'Harvest':Math.ceil(p-s.t)+'s')}}
