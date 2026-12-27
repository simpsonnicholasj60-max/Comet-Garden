// Things to do between quests: the Deep Hollow (cave levels that restock with enemies every day), overnight
// machines at camp, ice fishing on Glimmer Glacier's lake, and surprise events some mornings.

// ---------- the Deep Hollow
// Below Shardback Hollow (zone 'cave'), s.deep 1-5 is the level you are on (0 = the hollow itself). Levels 1-3 open
// once the hive is destroyed; 4-5 need the restored guard post. A cleared level stays empty for the rest of the
// day (s.deepClear[level] = day) and fills up again the next morning. Level 5 has a treasure chest that refills weekly.
const deepMax=()=>DEMO?3:burDone('guard')?5:3   // levels 4 and 5 are held back for the full game
const tunnelAt=[34*32+16,20*32+16],upAt=[20*32+16,21*32+16]
function deepFoes(n){
 if(s.deepClear?.[n]===dayNo())return []
 let out=[],spots=[[11,8],[28,8],[9,14],[31,14],[15,18],[25,18],[20,10],[13,11],[27,11]]
 for(let j=0;j<2+n;j++){let [a,b]=spots[j%spots.length];out.push(shardback(a*32+16,b*32+16))}
 for(let j=0;j<n-1;j++){let [a,b]=spots[(j*3+4)%spots.length];out.push(spitter(a*32+40,b*32+24))}
 for(let j=0;j<n-2;j++){let [a,b]=spots[(j*2+1)%spots.length];out.push(burrower(a*32-8,b*32+40))}
 for(let f of out){f.hp=Math.round(f.hp*(1+.15*(n-1)));f.max=f.hp}
 return out
}
function spitter(x,y){return {kind:'spit',x,y,hx:x,hy:y,hp:24,max:24,face:-1,step:0,cool:2,hit:0,kx:0,ky:0}}
function burrower(x,y){return {kind:'burrow',x,y,hx:x,hy:y,hp:36,max:36,face:-1,step:0,cool:1,hit:0,kx:0,ky:0,up:0}}
const canHit=f=>f.kind!=='burrow'||f.up>0
const dmgMul=()=>s.perk?.whet?1.5:1
let spits=[]
// New foe kinds act here; shardbacks keep their old logic in foeTick.
function deepFoeTick(f,d,calm){
 let dx=s.x-f.x,dy=s.y-f.y,l=Math.hypot(dx,dy)
 if(f.kind==='spit'){
  f.cool-=d;f.step+=d*12;if(Math.abs(dx)>2)f.face=Math.sign(dx)
  let want=l<110?-1:l>200?1:0,v=46*d
  if(want&&l<320){let x=f.x+dx/l*v*want,y=f.y+dy/l*v*want;if(!foeBlocked(x,f.y))f.x=x;if(!foeBlocked(f.x,y))f.y=y}
  if(l<300&&f.cool<=0){f.cool=2.2;spits.push({x:f.x,y:f.y-16,vx:dx/l*170,vy:(dy-6)/l*170,t:2.2});sfx('swing')}
  return true
 }
 if(f.kind==='burrow'){
  f.cool-=d
  if(f.up>0){f.up-=d;f.step+=d*10;if(l<28&&f.cool<=0&&!calm){f.cool=1.4;hurt(12,f)}if(f.up<=0)f.cool=2}
  else if(l<80&&f.cool<=0){f.up=1.6;f.cool=.5;sfx('hit')}
  else if(l<260){let v=36*d,x=f.x+dx/l*v,y=f.y+dy/l*v;if(!foeBlocked(x,f.y))f.x=x;if(!foeBlocked(f.x,y))f.y=y}
  return true
 }
}
function spitTick(d,calm){
 for(let p of spits){p.t-=d;p.x+=p.vx*d;p.y+=p.vy*d;if(Math.hypot(p.x-s.x,p.y-(s.y-12))<14){p.t=0;if(!calm)hurt(7,p)}if(blocked(p.x,p.y+10))p.t=0}
 spits=spits.filter(p=>p.t>0&&s.zone==='cave')
}
function drawDeepFoe(f){
 let a=f.dead>0?f.dead*2:1;g.save();g.globalAlpha=a;g.imageSmoothingEnabled=false
 let fr=f.kind==='spit'?Math.floor(f.step)%3:f.up>0?4+Math.floor(f.step)%2:3
 oval(f.x,f.y+1,f.kind==='burrow'?24:20,5,'#120e2077')
 g.translate(Math.round(f.x),Math.round(f.y)+2);g.scale(f.face||1,1);if(A.foes2?.width)g.drawImage(A.foes2,fr*56,0,56,40,-28,-38,56,40)
 g.restore()
}
function drawSpits(){for(let p of spits){D(p.x-3,p.y-3,6,6,'#bfefff');D(p.x-1,p.y-1,2,2,'#ffffff')}}
function enterDeep(n){
 s.deep=n;resetFoes();spits=[]
 if(n){s.x=upAt[0];s.y=upAt[1]-40}else{s.x=tunnelAt[0];s.y=tunnelAt[1]+30}
 sfx('door');save()
 let left=alive().length
 say(n?'Deep Hollow · level '+n+(left?' · '+left+' enemies':' · cleared today')+(n===5?' · find the treasure room':''):'Shardback Hollow')
}
function deepCleared(){if(s.deep&&!alive().length){s.deepClear??={};if(s.deepClear[s.deep]!==dayNo()){s.deepClear[s.deep]=dayNo();say('Level '+s.deep+' cleared · it fills up again tomorrow')}}}
const downNode=zoneNode('cave','Tunnel',34,20,{label:'Tunnel down',show:()=>s.hive==='done'&&(s.deep||0)<deepMax(),draw:(x,y)=>spotArt('down',x,y,1),act:()=>{
 if(s.deep>=3&&!burDone('guard'))return say('The guards have sealed the deeper tunnels · restore Mossburrow’s guard post')
 enterDeep((s.deep||0)+1)}})
const upNode=zoneNode('cave','Tunnel',20,21,{label:'Climb up',show:()=>s.deep>0,draw:(x,y)=>spotArt('up',x,y,1),act:()=>enterDeep(s.deep-1)})
const chestNode=zoneNode('cave','Chest',20,7,{label:'Treasure chest',show:()=>s.deep===deepMax(),draw:(x,y)=>spotArt(s.chestWeek===Math.floor(dayNo()/7)?'chestOpen':'chest',x,y,1),act:()=>{
 let wk=Math.floor(dayNo()/7);if(s.chestWeek===wk)return say('Empty · the Hollow refills it each week')
 if(alive().length)return say('Clear the level first')
 s.chestWeek=wk;s.Core++;s.Crystal+=6;s.Battery+=2;s.MelonSeed+=2;sfx('harvest')
 openBox('Treasure room','Under a crust of old crystal: a sky-metal core, 6 crystals, 2 power cells and 2 starmelon seeds.<br><br>P.I.P. · “The Hollow grows new treasure every week. Come back!”',[['Great']])}})

// ---------- overnight machines at camp (one of each; built from B once you have visited Mossburrow)
const machineKinds={
 jar:{name:'Jam jar',cost:{Scrap:3,Ice:2},in:{Berry:3},out:['Jam',2],art:'jar'},
 rack:{name:'Drying rack',cost:{Scrap:4},in:{Glowcap:3},out:['DriedCap',3],art:'rack'},
 press:{name:'Crystal press',cost:{Scrap:5,Crystal:2},in:{Crystal:2,Emberpod:1},out:['Prism',1],art:'press'}
}
function machineAt(k){return s.mach?.[k]}
const machNodes=Object.keys(machineKinds).map(k=>{let o={i:nodes.length,k:'Machine',x:0,y:0,label:machineKinds[k].name,mk:k,show:()=>!!machineAt(k)&&!s.zone,
 draw:(x,y)=>{let m=machineAt(k);spotArt(machineKinds[k].art+(m?.ready?'Ready':''),x,y,.9);if(m?.load&&!m.ready){D(x-8,y-48,16,3,'#120e20');D(x-8,y-48,16*Math.min(1,(dayNo()-m.day+.0001)),3,'#7dffb0')}},
 act:()=>useMachine(k)};nodes.push(o);return o})
function useMachine(k){
 let M=machineKinds[k],m=machineAt(k),inTxt=Object.entries(M.in).map(([a,n])=>n+' '+(itemNames[a]||a).toLowerCase()).join(' + ')
 if(m.ready){s[M.out[0]]=(s[M.out[0]]||0)+M.out[1];m.ready=false;m.load=false;learnItem(M.out[0]);sfx('harvest');save();return say(M.name+' · collected '+M.out[1]+' '+(itemNames[M.out[0]]||M.out[0]).toLowerCase())}
 if(m.load)return say(M.name+' · working · ready tomorrow morning')
 if(!canPay(M.in))return say(M.name+' · needs '+inTxt)
 pay(M.in);m.load=true;m.day=dayNo();sfx('craft');save();say(M.name+' · loaded '+inTxt+' · ready tomorrow morning')
}
function buildMachine(k){
 let M=machineKinds[k]
 if(!canPay(M.cost))return say(M.name+' · needs '+Object.entries(M.cost).map(([a,n])=>n+' '+a.toLowerCase()).join(' + '))
 let x=Math.round(s.x+(side?face*36:0)),y=Math.round(s.y+(side?0:up?-30:34))
 if(blocked(x,y)||wallBlock(x,y)||Object.values(s.mach||{}).some(m=>Math.hypot(m.x-x,m.y-y)<40))return say('No room here · stand somewhere open')
 pay(M.cost);s.mach??={};s.mach[k]={x,y};syncMachines();sfx('craft');save();say(M.name+' built · load it with '+Object.entries(M.in).map(([a,n])=>n+' '+(itemNames[a]||a).toLowerCase()).join(' + '))
}
function machineMenuRows(){return s.seen?.village&&unlocked('machines')?Object.entries(machineKinds).filter(([k])=>!machineAt(k)).map(([k,M])=>['Build '+M.name.toLowerCase()+' here · '+Object.entries(M.cost).map(([a,n])=>n+' '+a.toLowerCase()).join(' + '),()=>{closeView?.();buildMachine(k)}]):[]}
function syncMachines(){for(let o of machNodes){let m=machineAt(o.mk);if(m){o.x=m.x;o.y=m.y}}}
function machinesMorning(d,news){
 let done=[];for(let [k,m] of Object.entries(s.mach||{}))if(m.load&&!m.ready&&d>m.day){m.ready=true;done.push(machineKinds[k].name.toLowerCase())}
 if(done.length)news.push('Overnight, your '+done.join(' and ')+' finished. Collect at camp.')
}
function machineBlock(x,y){return !s.zone&&Object.values(s.mach||{}).some(m=>Math.hypot((x-m.x)/16,(y-m.y+6)/9)<1)}

// ---------- ice fishing (Glimmer Glacier; the ice grazer gives you the bone rod)
const holeNode=zoneNode('glacier','Hole',18,15,{label:'Ice-fishing hole',show:()=>true,draw:(x,y)=>{spotArt('hole',x,y,.8);if(fishing){let bob=fishing.reel?2+Math.sin(tm*22):fishing.bite?Math.sin(tm*30)*2:Math.sin(tm*3);g.save();g.globalAlpha=.7;D(x,y-8,1,4,'#dcecfa');hookArt(x,y-4);g.restore();bobberArt(x,y-12+bob,fishing.bite||fishing.reel)}},act:()=>fish()})
// Cast with E, wait for the bite, press E again to hook it. Then the reel dial: a needle sweeps around a ring with
// green sweet spots. Tap E (Space, a click or the controller's A) as it passes over one to pull the fish closer.
// A miss strains the line; the small gold critical zone in a spot either stuns the fish or brings up bonus treasure.
// Each fish has its own tempo: frostfin are slow and steady, glassfish shift their spots, aurora eels change direction.
let fishing=null,reelHold=false,fishLand=null
const fishKinds={
 Frostfin:{tempo:.42,spots:3,width:.12,crit:.03,gain:.26,drift:0,flip:0},
 Glassfish:{tempo:.62,spots:3,width:.09,crit:.024,gain:.23,drift:.06,flip:0},
 Auroraeel:{tempo:.82,spots:2,width:.08,crit:.02,gain:.21,drift:.03,flip:1}
}
const fishTreasure=[['Crystal',2,'2 crystals'],['Scrap',3,'3 scrap'],['Battery',1,'a power cell'],['GlowSeed',2,'2 glowcap spores'],['Shard',1,'a hive shard']]
function wrap1(a){return (a%1+1)%1}
function newSpot(r,F){
 for(let n=0;n<20;n++){let a=R(),far=r.spots.every(q=>Math.abs(wrap1(q.a-a+.5)-.5)>F.width*1.4)&&Math.abs(wrap1(r.ang-a+.5)-.5)>.12;if(far)return {a,c:(R()-.5)*F.width*.5}}
 return {a:R(),c:0}
}
function fish(){
 if(!s.Rod)return say('A hole in the ice. You need something to fish with · the ice grazer might help')
 if(fishing?.reel)return reelTap()
 if(!fishing){fishing={wait:3+R()*4,bite:0,cast:tm};face=holeNode.x>=s.x?1:-1;side=true;up=false;fishLand=null;sfx('swing');return say('Line in the water · press E when it bites')}
 if(fishing.bite>0){
  let k=s.wx?.kind==='aurora'&&R()<.6?'Auroraeel':nightLevel()>.4&&R()<.6?'Glassfish':'Frostfin',F=fishKinds[k]
  let r={k,ang:0,dir:1,spots:[],line:1,pull:.15,stun:0,cool:0,flipT:1.5+R(),loot:[],flash:0,miss:0}
  for(let i=0;i<F.spots;i++)r.spots.push(newSpot(r,F))
  fishing={reel:r};reelHold=false;walk=null;path=[];for(let q in keys)keys[q]=false;sfx('hit')
  return say('Hooked! Tap E as the needle crosses a green spot · gold is a critical hit')
 }
 fishing=null;say('Too early · the fish got away')
}
// One tap on the dial.
function reelTap(){
 let r=fishing?.reel;if(!r||r.cool>0)return
 let F=fishKinds[r.k];r.cool=.14
 let hit=r.spots.findIndex(q=>Math.abs(wrap1(r.ang-q.a+.5)-.5)<F.width/2)
 if(hit<0){r.line-=.26;r.miss=.35;sfx('hurt');if(r.line<=0){fishing=null;say('Snap! The line broke · the fish got away')}return}
 let q=r.spots[hit],crit=Math.abs(wrap1(r.ang-(q.a+q.c)+.5)-.5)<F.crit/2
 r.pull=Math.min(1,r.pull+F.gain*(crit?1.6:1));r.flash=.3;r.crit=crit?.6:0
 if(crit){if(R()<.5){r.stun=1.4;say('Critical! The fish is stunned')}else{let tr=fishTreasure[Math.floor(R()*fishTreasure.length)];r.loot.push(tr);say('Critical! Something shiny came up with the line')}}
 sfx(crit?'harvest':'gather')
 r.spots[hit]=newSpot(r,F)
 if(r.pull>=1){
  let k=r.k;s[k]=(s[k]||0)+1;for(let [it,n] of r.loot)s[it]=(s[it]||0)+n
  let bonus=r.loot.length?' · bonus: '+r.loot.map(x=>x[2]).join(', '):''
  fishing=null;fishLand={t:tm,k};sfx('harvest');learnItem(k);save();say('Caught a '+(itemNames[k]||k).toLowerCase()+'!'+bonus)
 }
}
function fishTick(d){
 if(!fishing)return
 if(s.zone!=='glacier'||Math.hypot(s.x-holeNode.x,s.y-holeNode.y)>70){fishing=null;return}
 let r=fishing.reel
 if(r){
  let F=fishKinds[r.k],slow=r.stun>0?.3:1
  r.cool-=d;r.stun-=d;r.flash-=d;r.miss-=d;r.crit-=d
  r.ang=wrap1(r.ang+r.dir*F.tempo*slow*d)
  if(F.drift)for(let q of r.spots)q.a=wrap1(q.a+F.drift*slow*d*(q.c>0?1:-1))
  if(F.flip&&r.stun<=0){r.flipT-=d;if(r.flipT<=0){r.dir*=-1;r.flipT=1.2+R()*1.6}}
  // The fish fights back slowly, unless it is stunned.
  if(r.stun<=0)r.pull=Math.max(0,r.pull-.035*d)
  return
 }
 if(fishing.bite>0){fishing.bite-=d;if(fishing.bite<=0){fishing=null;say('It got away · try again')}return}
 fishing.wait-=d;if(fishing.wait<=0){fishing.bite=.8;sfx('chirp');say('Bite! Press E!')}
}
// The reel dial, drawn on screen (view space 600x340) beside the explorer.
function arc(cx,cy,rad,a0,a1,w,col){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(cx,cy,rad,a0*6.2832-1.5708,a1*6.2832-1.5708);g.stroke()}
function drawFishing(){
 let r=fishing?.reel;if(!r)return
 let F=fishKinds[r.k],cx=430,cy=128,rad=46,x=cx-64,y=cy-74,w=128,h=184
 D(x,y,w,h,'#0a1430ee');for(let [a,b,c,e] of [[x,y,w,2],[x,y+h-2,w,2],[x,y,2,h],[x+w-2,y,2,h]])D(a,b,c,e,'#f3dfaf')
 g.fillStyle='#f3dfaf';g.font='bold 9px monospace';g.textAlign='center';g.fillText(pad.on?'TAP A':'TAP E',cx,y+13)
 if(r.crit>0){g.fillStyle='#ffd166';g.font='bold 9px monospace';g.fillText('CRITICAL!',cx,y+24)}else{g.fillStyle='#9bf4e8';g.font='8px monospace';g.fillText((itemNames[r.k]||r.k).toUpperCase(),cx,y+24)}
 arc(cx,cy,rad,0,1,9,r.miss>0?'#5a2030':'#123a66')
 for(let q of r.spots){arc(cx,cy,rad,q.a-F.width/2,q.a+F.width/2,9,r.flash>0?'#bfffd6':'#5fe39a');arc(cx,cy,rad,q.a+q.c-F.crit/2,q.a+q.c+F.crit/2,9,'#ffd166')}
 let a=r.ang*6.2832-1.5708
 g.strokeStyle=r.stun>0?'#9bf4e8':'#fff6da';g.lineWidth=3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(rad+8),cy+Math.sin(a)*(rad+8));g.stroke()
 oval(cx,cy,5,5,'#f58939')
 let i=goodsIcons[r.k],sh=r.stun>0?0:Math.sin(tm*12)*1.5
 if(A.icons?.width){g.imageSmoothingEnabled=true;g.globalAlpha=r.stun>0?.6:1;g.drawImage(A.icons,newIcons[r.k]*96,0,96,96,cx-14+sh,cy-30,28,28);g.globalAlpha=1}
 if(r.stun>0){g.fillStyle='#9bf4e8';g.font='bold 8px monospace';g.fillText('STUNNED',cx,cy+22)}
 // Catch progress and line strength.
 let by=cy+rad+16
 g.textAlign='left';g.fillStyle='#f3dfaf';g.font='8px monospace';g.fillText('CATCH',x+8,by+6);g.fillText('LINE',x+8,by+20)
 D(x+40,by,w-48,8,'#1a1530');D(x+40,by,(w-48)*r.pull,8,'#7dffb0')
 D(x+40,by+14,w-48,8,'#1a1530');D(x+40,by+14,(w-48)*Math.max(0,r.line),8,r.line>.5?'#9bf4e8':r.line>.25?'#ffd166':'#ff7a6b')
 if(r.loot.length){g.fillStyle='#ffd166';g.fillText('+'+r.loot.length+' treasure',x+8,by+34)}
 g.textAlign='left'
}

// ---------- surprise events, some mornings (every 3 or 4 days)
const traderNode={i:nodes.length,k:'Trader',x:560,y:470,label:'Traveling trader',show:()=>s.event?.kind==='trader'&&s.event.day===dayNo()&&!s.zone,draw:(x,y)=>{if(A.tardigrade?.width){g.imageSmoothingEnabled=false;g.drawImage(A.tardigrade,4*72,3*52,72,52,x-36,y-46,72,52)}spotArt('chest',x+30,y+4,.6)},act:()=>trader()};nodes.push(traderNode)
const meteorNode={i:nodes.length,k:'Meteor',x:0,y:0,label:'Fallen meteor',show:()=>s.event?.kind==='meteor'&&!s.event.got&&s.zone===s.event.z,draw:(x,y)=>spotArt('meteor',x,y,1),act:()=>{
 s.event.got=true;s.Crystal+=4;s.Shard=(s.Shard||0)+2;let core=R()<.35;if(core)s.Core++;sfx('gather');save()
 openBox('Meteor','Still warm. You chip out 4 crystals and 2 strange shards'+(core?', and a whole sky-metal core!':'.'),[['Nice']])}};nodes.push(meteorNode)
const cacheNode={i:nodes.length,k:'Cache',x:0,y:0,label:'Fresh dig',show:()=>s.event?.kind==='tracks'&&!s.event.got&&s.zone===s.event.z,draw:(x,y)=>spotArt('mound',x,y,.9),act:()=>{
 s.event.got=true;let k=['GlowSeed','RootSeed','EmberSeed','MelonSeed'][Math.floor(R()*4)];s[k]+=3;s.Scrap+=3;sfx('gather');save()
 openBox('A tardigrade’s stash','The tracks end at a little dig. Inside: 3 '+(itemNames[k]||k).toLowerCase()+' and 3 scrap. Somebody will be cross.',[['Take it']])}};nodes.push(cacheNode)
function trader(){
 let d=dayNo(),pool=[['3 scrap → 1 starmelon seed',{Scrap:3},()=>s.MelonSeed++],['2 crystals → 1 sky-metal core piece (2 make a core)',{Crystal:2},()=>{s.corePart=(s.corePart||0)+1;if(s.corePart>=2){s.corePart=0;s.Core++}}],['1 frostfin → 2 power cells',{Frostfin:1},()=>s.Battery+=2],['4 ice → 2 healing salves',{Ice:4},()=>s.Salve+=2],['2 emberpods → 1 radar pylon',{Emberpod:2},()=>s.Pylon++],['1 prism → 8 crystals',{Prism:1},()=>s.Crystal+=8]]
 let offers=[0,1,2].map(k=>pool[(d+k*2)%pool.length])
 openBox('Traveling trader',speech()+'<br>A grey, dusty tardigrade with a pack of oddments. It is only here today.',[...offers.map(([n,cost,give])=>[(canPay(cost)?'':'✕ ')+n,()=>{if(!canPay(cost))return say('Not enough for that');pay(cost);give();sfx('craft');save();trader()},tradeSpec(n,cost,give)]),['Back']])
}
function eventsMorning(d,news,first){
 if(first||d<3||d<(s.nextEvent??3))return
 s.nextEvent=d+3+Math.floor(R()*2)
 let kinds=['trader','meteor','tracks'],kind=kinds[Math.floor(R()*3)],z=['glacier','wreck',undefined][Math.floor(R()*3)]
 let spot=nodes.filter(o=>['Ice','Scrap','Crystal'].includes(o.k)&&o.z===z&&!o.lesson)[Math.floor(R()*5)]||{x:500,y:500}
 s.event={kind,day:d,z,x:spot.x+30,y:spot.y+20}
 news.push(kind==='trader'?'A traveling trader has set up at camp, just for today.':kind==='meteor'?'P.I.P. · “Something fell from the sky last night, over '+(z?zones[z].name:'camp')+'.”':'Strange tracks in the snow at '+(z?zones[z].name:'camp')+'. Somebody buried something.')
}
function syncOutings(){
 syncMachines()
 if(s.event){meteorNode.x=cacheNode.x=s.event.x;meteorNode.y=cacheNode.y=s.event.y;meteorNode.z=cacheNode.z=s.event.z}
}
// ---------- the explorer's fishing poses (Nick-approved v3 art, tools/holds/build_fish.py -> assets/fish_*):
// side view only; one 470x362 cell per frame. [phase, rod tip x, rod tip y] in cell pixels.
const fishFrames=[["hold",304,79],["cast",278,59],["cast",181,27],["cast",127,35],["cast",191,17],["cast",368,72],["cast",406,136],["cast",409,149],["cast",389,137],["wait",349,123],["wait",349,124],["wait",349,123],["wait",349,122],["reel",368,162],["reel",352,160],["reel",368,158],["reel",351,157],["land",351,156],["land",349,148],["land",321,83],["land",316,75],["land",316,74],["land",317,71]]
function fishFrame(){
 let near=s.zone==='glacier'&&!s.inside&&Math.hypot(s.x-holeNode.x,s.y-holeNode.y)<=70
 if(fishLand&&(tm-fishLand.t>3.2||!near))fishLand=null
 if(fishLand){let u=tm-fishLand.t;return u<1.3?17+Math.min(5,Math.floor(u/1.3*6)):u<2.6?22:0}
 if(fishing?.reel)return 13+Math.floor(tm*8)%4
 if(fishing){let u=tm-(fishing.cast??-9);if(u<.88)return 1+Math.floor(u/.11);return fishing.bite>0?9+Math.floor(tm*14)%4:9+Math.floor(tm*2.5)%4}
 if(near&&!moving&&s.Rod&&hotbar()[s.hot??0]==='Rod')return 0
 return -1
}
function fishPose(x,y,n){
 let a=A.fish;if(n<0||!a?.width||n===0&&!side)return false
 let k=56/362,cw=a.width/fishFrames.length,by=-51,[ph,tx,ty]=fishFrames[n]
 g.drawImage(a,n*cw,0,cw,a.height,-28,by,cw*k,a.height*k)
 // the line: from the rod tip to the bobber in the hole, or to the fish being pulled out
 let lx=-28+tx*k,ly=by+ty*k,hx=(holeNode.x-x)*face,hy=holeNode.y-y-18
 g.strokeStyle='#dcecfa';g.lineWidth=.7;g.beginPath();g.moveTo(lx,ly)
 if(ph==='land'||fishLand&&n===0){
  let u=Math.min(1,(tm-fishLand.t)/1.3),fx=lx+(hx-lx)*(1-u)+6*u,fy=ly+(hy-ly)*(1-u)+11*u+Math.sin(tm*9)*2*u
  let bx=fx+(lx-fx)*.2,bY=fy+(ly-fy)*.2
  g.quadraticCurveTo((lx+bx)/2+4,(ly+bY)/2-6*(1-u),bx,bY);g.lineTo(fx,fy);g.stroke();bobberArt(bx,bY+3,false);hookArt(fx,fy-2)
  let i=newIcons[fishLand.k];if(A.icons?.width){g.save();g.translate(fx,fy+5);g.rotate(1.2+Math.sin(tm*14)*.3);g.drawImage(A.icons,i*96,0,96,96,-8,-8,16,16);g.restore()}
 }else if(n>=6){let sag=ph==='reel'?0:8;g.quadraticCurveTo((lx+hx)/2,Math.max(ly,hy)+sag,hx,hy);g.stroke()}
 else if(n===0){let sw=Math.sin(tm*2.2)*1.2;g.lineTo(lx+sw*.5,ly+5);g.stroke();bobberArt(lx+sw*.5,ly+8,false);D(lx+sw,ly+12,1,3,'#dcecfa');hookArt(lx+sw,ly+15)}
 return true
}

// The float and hook on the end of the line: a red-and-white bobber with a little antenna, and a silver J hook.
function bobberArt(x,y,dip){
 let r=3.4;D(x-.5,y-r-3,1,3,'#f4f1e6')
 g.fillStyle='#172541';g.beginPath();g.arc(x,y,r+1,0,7);g.fill()
 g.fillStyle='#f4f1e6';g.beginPath();g.arc(x,y,r,0,Math.PI);g.fill()
 g.fillStyle=dip?'#ff3d6a':'#e8453c';g.beginPath();g.arc(x,y,r,Math.PI,7);g.fill()
 g.fillStyle='#172541';g.fillRect(x-r,y-.4,r*2,.8)
 g.fillStyle='#ffc2ac';g.beginPath();g.arc(x-1.2,y-1.4,.9,0,7);g.fill()
}
function hookArt(x,y){
 let s='#d6e0ee',d='#6b7690';D(x-1,y-1,3,1,d);D(x,y,1,5,s);D(x+1,y+1,1,4,d);D(x-2,y+5,3,1,s);D(x-1,y+6,1,1,d);D(x-3,y+3,1,2,s);D(x-2,y+3,1,1,s)
}
