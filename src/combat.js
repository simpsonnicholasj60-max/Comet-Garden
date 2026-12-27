// Shardbacks: crystal-spined burrowers from Shardback Hollow (the cave north of Mossburrow), and their hive.
// Sprites in assets/foes.png (tools/tardigrade_art.py): three walk frames facing right (56x40), then the hive (104x96).
// Foes live only while their area is shown: resetFoes() rebuilds them from the save (s.raid, s.raidLeft, s.hive).
// The player fights with the Shell spear (s.Spear), lent by the village guard when the raid starts. Space strikes.
let foes=[],swing=0,swingDir=[0,1],hurtAt=-99,foeArea=null
const hive={x:656,y:212}
function shardback(x,y){return {kind:'shard',x,y,hx:x,hy:y,hp:30,max:30,face:-1,step:0,cool:1,hit:0,kx:0,ky:0}}
function resetFoes(){
 foes=[];foeArea=s.zone||''
 if(s.zone==='village'&&s.raid==='on')for(let j=0;j<(s.raidLeft??4);j++)foes.push(shardback(880+j%2*90,170+Math.floor(j/2)*70))
 if(s.zone==='cave'&&s.deep){foes=deepFoes(s.deep);return}
 if(s.zone!=='cave')return
 // Shardback Hollow follows the story: empty until the chapter 7 ambush, then roaming shardbacks; from chapter 14 they
 // circle the comet's heart and do no harm, and once it is out they are calm grey diggers.
 let home=[[14,13],[11,15],[27,13],[30,15],[17,7],[24,7]]
 if(s.heartOut||s.hive==='done')home.slice(0,5).forEach(([a,b],j)=>foes.push({...shardback(a*32+16,b*32+16),tame:'calm',a:j}))
 else if(guideActive()&&s.guide>=stepAt('Return to the Hollow'))for(let j=0;j<6;j++)foes.push({...shardback(hive.x,hive.y),tame:'circle',a:j/6*6.283})
 else if(s.ambush==='on')ambushSpots.forEach(([a,b])=>foes.push(shardback(Math.max(40,Math.min(1240,s.x+a)),Math.max(60,Math.min(860,s.y+b)))))
 else if(s.ambush==='done'||!s.storyV)home.forEach(([a,b])=>foes.push(shardback(a*32+16,b*32+16)))
}
const alive=()=>foes.filter(f=>f.hp>0&&!f.tame)
function tameTick(f,d){
 let x,y
 if(f.tame==='circle'){f.a+=d*.35;x=hive.x+Math.cos(f.a)*120;y=hive.y+20+Math.sin(f.a)*46}
 else{f.a+=d*.2;x=f.hx+Math.cos(f.a*1.3)*40;y=f.hy+Math.sin(f.a)*18}
 let dx=x-f.x;f.step+=Math.hypot(dx,y-f.y);if(Math.abs(dx)>.2)f.face=dx>0?1:-1;f.x=x;f.y=y
}
function foeBlocked(x,y){return blocked(x,y)||Math.hypot((x-hive.x)/56,(y-hive.y)/22)<1&&s.zone==='cave'&&s.hive!=='done'&&!s.deep}
// Keep the explorer out of the hive's body.
function foeBlock(x,y){return s.zone==='cave'&&s.hive!=='done'&&!s.deep&&Math.hypot((x-hive.x)/56,(y-hive.y+4)/24)<1}
function startRaid(){
 s.raid='on';s.raidLeft=4;s.Spear=Math.max(1,s.Spear||0);s.lent=true;onHotbar('Spear')
 if(s.zone==='village')resetFoes()
 openBox('Shardbacks!','A screech rattles down the north trail. Four violet crawlers burst out of the dark, crystal spines clacking, and the little ones dive for their burrows.<br><br>The shell guard thrusts its spear into your gloves. <span class="glyphs">⋔△ ⋔△</span> “Vak! Vak!”<br><br>P.I.P. · “I think it wants us to fight. <b>Space</b> or a <b>left click</b> strikes with the spear, or pick it on your hotbar. Watch your health bar!”',[['Take the spear']])
}
function raidOver(){
 s.raid='done';if(s.storyV)return say('The last shardback flees up the trail.')
 openBox('The raid is over','The last shardback crumbles into glittering shards. One by one the villagers peek out of their burrows and hum.<br><br>The shell guard taps the spear you’re holding, then points it up the north trail. <span class="glyphs">△⊥△ ⌂⊔</span><br><br>P.I.P. · “They come from a hollow past that trail. Their hive is in there. I’ve marked it on the quest stone · Clear the Hollow.”',[['Into the hollow, then']])
}
// What the explorer holds: the selected hotbar item, when it is a tool or weapon. Left click uses it toward the mouse.
const holdable=['Carbine','Spear','Drill']
function heldItem(){let k=hotbar()[s.hot??0];return holdable.includes(k)&&s[k]>0&&!s.inside?k:null}
let aimAt=null
const handAt=(x,y)=>[x+(side?face*5:up?-9:10),y-14]
// The carbine and drill are held in both hands, fixed across the body (a low ready, like Nick's reference photo):
// facing you, slanted across the chest with the muzzle low to the right; from the side, level at the chest;
// from behind, mostly hidden by the body. The spear stands upright in one hand.
// Two-handed holds come from the hold sheets (character.js); these are their cut rows and muzzle points (362px frames).
// holdShift: the walk sheet's body drifts sideways from frame to frame; the hold frame (made from walk frame 4) follows it
const holdShift=[[[13,0],[8,0],[4,0],[0,0]],[[14,0],[8,0],[4,2],[0,0]],[[13,0],[8,0],[4,0],[0,0]]],holdHip=[238,222,238],holdMuzzle={Carbine:[[251,229],[314,211],[87,233]],Drill:[[282,266],[340,265],[90,263]]}
function heldPose(){return side?{x:face*3,y:-15,a:.2,flip:face<0}:up?{x:1,y:-15,a:-.35,flip:true}:{x:1,y:-13,a:.35,flip:false}}
function muzzle(x,y){
 let k=heldItem(),m=holdMuzzle[k]?.[up?2:side?1:0]
 if(m&&A.hold)return [x+(side?face:1)*(m[0]/362*56-28),y+m[1]/362*56-51]
 let p=heldPose();return [x+p.x+(p.flip?-1:1)*14*Math.cos(p.a),y+p.y+14*Math.sin(p.a)]
}
function drawHeld(x,y,back){
 let k=heldItem();if(!k||k==='Spear'&&swing>0||back!==(up&&!side)||A.hold&&k!=='Spear')return
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 if(k==='Spear'){let [hx,hy]=handAt(x,y);g.translate(Math.round(hx),Math.round(hy));g.rotate(-.785+(side?face*.3:0));g.drawImage(A.items,0,0,40,40,-14,-14,28,28)}
 else{let p=heldPose();g.translate(Math.round(x+p.x),Math.round(y+p.y));if(p.flip)g.scale(-1,1);g.rotate(p.a);g.drawImage(A.gear,k==='Carbine'?104:0,26,104,52,-12,-7,26,13)}
 g.restore()
}
c.addEventListener?.('pointermove',e=>{if(started){let [x,y]=canvasPoint(e);aimAt={x:x+X,y:y+Y,t:performance.now()}}})
c.addEventListener?.('pointerdown',e=>{
 if(e.button!==0||!started||fishing?.reel||reel>=0||launch||editing||placing||!panel.hidden||s.inside)return
 let [x,y]=canvasPoint(e);aimAt={x:x+X,y:y+Y,t:performance.now()}
 let k=heldItem();if(!k)return
 if(k==='Drill')return act()
 let dx=aimAt.x-s.x,dy=aimAt.y-(s.y-14),l=Math.hypot(dx,dy)||1
 side=Math.abs(dx)>Math.abs(dy);if(side)face=Math.sign(dx)||face;up=!side&&dy<0
 strike([dx/l,dy/l])
})
function strike(dir){
 if(!panel.hidden||s.inside||teaching())return
 let h=heldItem(),w=h==='Spear'||h==='Carbine'?h:weaponNow()
 if(!w)return say(s.Spear||s.Carbine?'No weapon equipped · drag one into the Weapon slot (I)':alive().length?'You have no weapon! The shell guard in Mossburrow has spears.':'No weapon equipped.')
 if(swing>0||shot)return
 // the carbine runs on power cells; only the spear uses stamina
 if(w==='Carbine'){if(!usePower('Carbine'))return;swingDir=dir||(side?[face,0]:up?[0,-1]:[0,1]);return fireBolt()}
 if((s.sta??100)<10)return say('Too tired · catch your breath')
 tire(10);sfx('swing')
 swingDir=dir||(side?[face,0]:up?[0,-1]:[0,1])
 swing=.3
 let [ux,uy]=swingDir,hits=0
 for(let f of alive().filter(canHit)){
 let dx=f.x-s.x,dy=f.y-(f.kind==='hive'?14:4)-s.y,l=Math.hypot(dx,dy)
 if(l>(f.kind==='hive'?84:50)||(dx*ux+dy*uy)/(l||1)<-.25&&l>20)continue
 f.hp-=(f.kind==='hive'?15:12)*(s.res?.blade?2:1)*dmgMul();f.hit=.25;hits++;sfx('hit')
 if(f.kind!=='hive'){f.kx=dx/(l||1)*140;f.ky=dy/(l||1)*140;f.cool=Math.max(f.cool,.6)}
 if(f.hp<=0)killFoe(f)
 }
 if(!hits&&alive().length)say('Missed · face the shardback and strike (Space)')
}
// P-7 pulse carbine: a straight bolt that hits the first foe in line, up to 190px away.
let shot=null
function fireBolt(){
 let [ux,uy]=swingDir,[x0,y0]=muzzle(s.x,s.y),best=null,far=190
 for(let f of alive().filter(canHit)){
  let dx=f.x-s.x,dy=f.y-(f.kind==='hive'?14:4)-s.y,along=dx*ux+dy*uy,off=Math.abs(dx*uy-dy*ux)
  if(along>0&&along<far&&off<(f.kind==='hive'?32:22)){far=along;best=f}
 }
 shot={x0,y0,x1:s.x+ux*far,y1:s.y-14+uy*far,t:.16,cool:shotCool};sfx('shot')
 if(best){sfx('hit');best.hp-=(best.kind==='hive'?12:10)*dmgMul();best.hit=.25;if(best.kind!=='hive'){best.kx=ux*120;best.ky=uy*120;best.cool=Math.max(best.cool,.5)}if(best.hp<=0)killFoe(best)}
 else if(alive().length)say('Missed · face the shardback and fire (Space)')
}
function killFoe(f){
 f.hp=0;f.dead=.5;sfx('kill')
 if(f.kind==='hive'){
 s.hive='done';s.Shard=(s.Shard||0)+4
 for(let o of foes)if(o.hp>0){o.hp=0;o.dead=.5}
 openBox('The hive cracks open','The hive shudders, splits along its glowing seam and goes dark. The remaining shardbacks scatter into the rock.<br><br>+4 hive shards.<br><br>P.I.P. · “That’s it. Mossburrow is safe. Let’s tell the quest stone.”',[['Back to the village']])
 }else{
 s.kills=(s.kills||0)+1;if(s.req?.kind==='clear'&&s.req.accepted&&s.zone==='cave'&&s.deep)s.req.kills=(s.req.kills||0)+1
 if(f.kind==='burrow'){s.Crystal++;say('Burrower down · +1 crystal')}else if(f.kind==='spit'){s.Ice+=2;say('Spitter down · +2 ice')}else{s.Shard=(s.Shard||0)+1;say('Shardback down · +1 hive shard')}
 if(s.deep&&!alive().length)deepCleared()
 if(s.ambush==='on'&&s.zone==='cave'&&!s.deep&&!alive().length)s.ambush='done'
 if(s.zone==='village'&&s.raid==='on'&&(s.raidLeft=Math.max(0,(s.raidLeft??4)-1))===0)raidOver()
 }
}
// While a menu floats over the game, the creatures keep moving but nothing can hurt the explorer.
function backdropTick(d){tm+=d;tardiTick(d);foeTick(d,true)}
function foeTick(d,calm=false){
 if(foeArea!==(s.zone||''))resetFoes()
 swing=Math.max(0,swing-d);if(shot&&(shot.cool-=d)<=0)shot=null
 for(let f of foes){
 if(f.hp<=0){f.dead-=d;continue}
 f.hit=Math.max(0,f.hit-d)
 if(f.kx||f.ky){if(f.kind!=='shard'){let x=f.x+f.kx*d,y=f.y+f.ky*d;if(!foeBlocked(x,y)){f.x=x;f.y=y}f.kx*=.82;f.ky*=.82;if(Math.hypot(f.kx,f.ky)<8)f.kx=f.ky=0;continue}}
 if(deepFoeTick(f,d,calm))continue
 if(f.tame){tameTick(f,d);continue}
 if(f.kind==='hive'){f.spawn-=d;if(f.spawn<=0){f.spawn=9;if(alive().length<5)foes.push(shardback(f.x+(R()-.5)*80,f.y+44))}continue}
 if(f.kx||f.ky){let x=f.x+f.kx*d,y=f.y+f.ky*d;if(!foeBlocked(x,y)){f.x=x;f.y=y}f.kx*=.82;f.ky*=.82;if(Math.hypot(f.kx,f.ky)<8)f.kx=f.ky=0;continue}
 let dx=s.x-f.x,dy=s.y-f.y,l=Math.hypot(dx,dy),chase=l<(s.zone==='village'?400:190)
 let [tx,ty]=chase?[dx,dy]:[f.hx-f.x,f.hy-f.y],tl=Math.hypot(tx,ty)
 f.cool-=d
 if(chase&&l<24){if(f.cool<=0&&!calm){f.cool=1.2;hurt(9,f)}continue}
 if(tl<4)continue
 let v=(chase?58:30)*d,x=f.x+tx/tl*v,y=f.y+ty/tl*v
 if(!foeBlocked(x,f.y))f.x=x;if(!foeBlocked(f.x,y))f.y=y
 f.step+=v;if(Math.abs(tx)>1)f.face=Math.sign(tx)
 }
 foes=foes.filter(f=>f.hp>0||f.dead>0)
 spitTick(d,calm)
}
function hurt(n,from){
 s.hp=Math.max(0,(s.hp??100)-n);hurtAt=tm;sfx('hurt')
 let dx=s.x-from.x,dy=s.y-from.y,l=Math.hypot(dx,dy)||1,x=s.x+dx/l*14,y=s.y+dy/l*14
 if(!blockedOutside(x,s.y))s.x=x;if(!blockedOutside(s.x,y))s.y=y
}
// Out of health: the tardigrades (or P.I.P.) drag the explorer to safety.
function knockedOut(){
 walk=null;path=[]
 s.deep=0;spits=[]
 if(s.zone==='village'||s.zone==='cave'){
 s.zone='village';s.x=spring.x;s.y=spring.y+56;resetFoes()
 Object.assign(s,{hp:60,air:100,food:Math.max(s.food,40)})
 openBox('Knocked out','You wake up beside the warm spring, wrapped in moss. A tardigrade is humming over you.<br><br>P.I.P. · “They carried you all the way back. Health restored to 60.”',[['Get up']])
 }else{Object.assign(s,{hp:60,air:100,food:65,x:624,y:378,Scrap:Math.max(0,s.Scrap-1)});delete s.zone;resetFoes();say('P.I.P. rescued you • lost up to 1 scrap')}
}
function drawFoe(f){
 if(f.kind==='spit'||f.kind==='burrow'){drawDeepFoe(f);return drawFoeBar(f)}
 let a=f.dead>0?f.dead*2:1
 g.save();g.globalAlpha=a;g.imageSmoothingEnabled=false
 if(f.kind==='hive'){
 let p=1+Math.sin(tm*3)*.03;oval(f.x,f.y+4,60,12,'#0d0a1888')
 g.translate(Math.round(f.x),Math.round(f.y)+6);g.scale(p,1/p);g.drawImage(A.foes,168,0,104,96,-52,-96,104,96)
 }else{
 oval(f.x,f.y+1,22,5,'#120e2077')
 if(f.tame==='calm')g.filter='grayscale(1) brightness(1.1)'
 g.translate(Math.round(f.x),Math.round(f.y)+2);g.scale(f.face,1);g.drawImage(A.foes,(Math.floor(f.step/7)%3)*56,0,56,40,-28,-38,56,40)
 }
 g.restore()
drawFoeBar(f)
}
function drawFoeBar(f){
 if(f.hit>0&&f.hp>0){g.globalAlpha=f.hit*3;oval(f.x,f.y-(f.kind==='hive'?44:16),f.kind==='hive'?44:22,f.kind==='hive'?36:12,'#ffffffaa');g.globalAlpha=1}
 if(f.hp>0&&f.hp<f.max){let w=f.kind==='hive'?64:30,y=f.y-(f.kind==='hive'?104:44);D(f.x-w/2-1,y-1,w+2,5,'#120e20');D(f.x-w/2,y,w*f.hp/f.max,3,'#ff5a7a')}
}
// The spear thrust, drawn over the explorer while a strike lasts.
function drawSwing(){
 if(shot){
  let [ux,uy]=swingDir,a=Math.atan2(uy,ux)
  if(heldItem()!=='Carbine'){let p=heldPose();g.save();g.translate(Math.round(s.x+p.x),Math.round(s.y+p.y));if(p.flip)g.scale(-1,1);g.rotate(p.a);g.imageSmoothingEnabled=true;g.drawImage(A.gear,104,26,104,52,-12,-7,26,13);g.restore()}
  if(shot.t>0){shot.t-=1/60;g.globalAlpha=Math.min(1,shot.t*8);g.strokeStyle='#7ff3ff';g.lineWidth=3;g.beginPath();g.moveTo(shot.x0,shot.y0);g.lineTo(shot.x1,shot.y1);g.stroke();g.strokeStyle='#fff';g.lineWidth=1;g.stroke();oval(shot.x1,shot.y1,6,6,'#b9fbff');g.globalAlpha=1}
 }
 if(!(swing>0))return
 let [ux,uy]=swingDir,t=1-swing/.3,reach=8+Math.sin(t*3.1416)*24,x=s.x+ux*reach,y=s.y-18+uy*reach
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(Math.atan2(uy,ux)+.785);g.imageSmoothingEnabled=true;g.drawImage(A.items,0,0,40,40,-15,-15,30,30);g.restore()
 g.globalAlpha=Math.sin(t*3.1416)*.8;g.strokeStyle='#e9f6ff';g.lineWidth=2;g.beginPath();let c=Math.atan2(uy,ux);g.arc(s.x,s.y-16,36,c-.7,c+.7);g.stroke();g.globalAlpha=1
}
