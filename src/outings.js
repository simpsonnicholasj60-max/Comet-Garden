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
const holeNode=zoneNode('glacier','Hole',18,15,{label:'Ice-fishing hole',show:()=>true,draw:(x,y)=>{spotArt('hole',x,y,.8);if(fishing){let bob=fishing.bite?Math.sin(tm*30)*2:Math.sin(tm*3);D(x-2,y-14+bob,4,4,fishing.bite?'#ff5a7a':'#ffffff')}},act:()=>fish()})
// Cast with E, wait for the bite, press E again to hook it, then reel: hold E (or Space, or the mouse button) to
// lift the green catch bar and let go to let it sink. Keep the fish inside the bar until the line meter fills.
let fishing=null,reelHold=false,fishLand=null
const fishKinds={Frostfin:{speed:.55,time:1.1,zone:.16,gain:.34},Glassfish:{speed:.85,time:.8,zone:.13,gain:.3},Auroraeel:{speed:1.25,time:.55,zone:.11,gain:.26}}
function fish(){
 if(!s.Rod)return say('A hole in the ice. You need something to fish with · the ice grazer might help')
 if(fishing?.reel)return
 if(!fishing){fishing={wait:3+R()*4,bite:0,cast:tm};face=holeNode.x>=s.x?1:-1;side=true;up=false;fishLand=null;sfx('swing');return say('Line in the water · press E when it bites')}
 if(fishing.bite>0){
  let k=s.wx?.kind==='aurora'&&R()<.6?'Auroraeel':nightLevel()>.4&&R()<.6?'Glassfish':'Frostfin'
  fishing={reel:{k,hook:.6,hv:0,fish:.5,goal:.5,timer:.4,prog:.3}};reelHold=false;walk=null;path=[];for(let q in keys)keys[q]=false;sfx('hit')
  return say('Hooked! Hold E to lift the bar · keep the fish inside it')
 }
 fishing=null;say('Too early · the fish got away')
}
function fishTick(d){
 if(!fishing)return
 if(s.zone!=='glacier'||Math.hypot(s.x-holeNode.x,s.y-holeNode.y)>70){fishing=null;return}
 let r=fishing.reel
 if(r){
  let F=fishKinds[r.k]
  r.hv+=(reelHold?-3.4:2.6)*d;r.hv=Math.max(-1.3,Math.min(1.3,r.hv));r.hook+=r.hv*d
  if(r.hook<F.zone){r.hook=F.zone;r.hv=Math.max(0,r.hv)}if(r.hook>1-F.zone){r.hook=1-F.zone;r.hv=Math.min(0,r.hv)*-.3}
  r.timer-=d;if(r.timer<=0){r.goal=.06+R()*.88;r.timer=F.time*(.5+R())}
  let dx=r.goal-r.fish;r.fish+=Math.sign(dx)*Math.min(Math.abs(dx),F.speed*d)
  let inside=Math.abs(r.fish-r.hook)<F.zone
  r.prog=Math.max(0,Math.min(1,r.prog+(inside?F.gain:-.22)*d));r.inside=inside
  if(r.prog>=1){let k=r.k;s[k]=(s[k]||0)+1;fishing=null;fishLand={t:tm,k};sfx('harvest');learnItem(k);save();return say('Caught a '+(itemNames[k]||k).toLowerCase()+'!')}
  if(r.prog<=0){fishing=null;sfx('hurt');return say('The line went slack · it got away')}
  return
 }
 if(fishing.bite>0){fishing.bite-=d;if(fishing.bite<=0){fishing=null;say('It got away · try again')}return}
 fishing.wait-=d;if(fishing.wait<=0){fishing.bite=.8;sfx('chirp');say('Bite! Press E!')}
}
// The reel meter, drawn on screen (view space 600x340) beside the explorer.
function drawFishing(){
 let r=fishing?.reel;if(!r)return
 let F=fishKinds[r.k],x=492,y=74,h=186,w=30
 D(x-6,y-24,w+40,h+44,'#0a1430ee');D(x-6,y-24,w+40,2,'#f3dfaf');D(x-6,y+h+18,w+40,2,'#f3dfaf');D(x-6,y-24,2,h+44,'#f3dfaf');D(x+w+32,y-24,2,h+44,'#f3dfaf')
 g.fillStyle='#f3dfaf';g.font='bold 9px monospace';g.textAlign='center';g.fillText('HOLD E',x+w/2+12,y-11)
 D(x,y,w,h,'#123a66');for(let k=0;k<h;k+=12)D(x+2,y+k+((tm*20)%12),w-4,1,'#1d5288')
 let zt=y+(r.hook-F.zone)*h,zh=F.zone*2*h
 D(x+1,zt,w-2,zh,r.inside?'#7dffb0aa':'#7dffb055');D(x+1,zt,w-2,2,'#bfffd6');D(x+1,zt+zh-2,w-2,2,'#3fae6e')
 let fy=y+r.fish*h,i=goodsIcons[r.k]
 if(A.goods?.width){g.imageSmoothingEnabled=false;g.drawImage(A.goods,i*48,0,48,48,x+w/2-14+Math.sin(tm*12)*1.5,fy-14,28,28)}
 D(x+w+8,y,12,h,'#1a1530');let ph=r.prog*h;D(x+w+9,y+h-ph,10,ph,r.prog>.66?'#7dffb0':r.prog>.33?'#ffd166':'#ff7a6b')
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
 let lx=-28+tx*k,ly=by+ty*k,hx=(holeNode.x-x)*face,hy=holeNode.y-y-14
 g.strokeStyle='#dcecfa';g.lineWidth=.7;g.beginPath();g.moveTo(lx,ly)
 if(ph==='land'||fishLand&&n===0){
  let u=Math.min(1,(tm-fishLand.t)/1.3),fx=lx+(hx-lx)*(1-u)+6*u,fy=ly+(hy-ly)*(1-u)+11*u+Math.sin(tm*9)*2*u
  g.quadraticCurveTo((lx+fx)/2+4,(ly+fy)/2-6*(1-u),fx,fy);g.stroke()
  let i=goodsIcons[fishLand.k];if(A.goods?.width){g.save();g.translate(fx,fy+5);g.rotate(1.2+Math.sin(tm*14)*.3);g.drawImage(A.goods,i*48,0,48,48,-7,-7,14,14);g.restore()}
 }else if(n>=6){let sag=ph==='reel'?0:8;g.quadraticCurveTo((lx+hx)/2,Math.max(ly,hy)+sag,hx,hy);g.stroke()}
 else if(n===0){g.lineTo(lx,ly+12);g.stroke();D(lx-1,ly+7,2,2,'#ff7a5a')}
 return true
}
