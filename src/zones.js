// Areas beyond the crash site. s.zone is undefined at camp, else 'glacier', 'wreck', 'village' or 'cave'.
// An area with a parent (the cave) is reached from that area instead of from camp.
// Each area is the size of the camp map: the camp terrain mirrored, painted over with its own features (zoneArt).
// Nodes with z belong to that area. Trail nodes walk between camp and an area. The tardigrades live in tardigrades.js.
const zones={
 glacier:{name:'Glimmer Glacier',flip:[0,1],gate:[20,3],exit:[20,24],tip:'Glimmer Glacier · blue ice and crystal grow thick here. Mind your O₂.'},
 wreck:{name:'Wreck Ridge',flip:[1,1],gate:[19,24],exit:[20,3],tip:'Wreck Ridge · our ship’s crash site. Plenty of scrap to salvage.'},
 village:{name:'Mossburrow',flip:[1,0],gate:[36,19],exit:[3,14],tip:'Mossburrow · talk to the tardigrades (E). The warm spring refills O₂.'},
 cave:{name:'Shardback Hollow',parent:'village',gate:[30,3],exit:[20,24],tip:'Shardback Hollow · Space strikes with the spear. Destroy the hive.'}
}
const zoneBlocks={},zoneArt={},zoneProps={glacier:[],wreck:[],village:[]}
const zoneNode=(z,k,a,b,more)=>{let o={i:nodes.length,k,z,x:a*32+16,y:b*32+16,...more};nodes.push(o);return o}
for(let [z,o] of Object.entries(zones)){
 zoneNode(o.parent,'Trail',...o.gate,{to:z})
 zoneNode(z,'Trail',...o.exit,{to:o.parent||''})
}
// Cave chambers, in tiles: centre and radii. Everything outside them is rock.
const caveRooms=[[20,21,8,4.5],[14,14,7,4.5],[27,14,7,4.5],[20,7,9,4.5]]
const caveFloor=(a,b)=>caveRooms.some(([x,y,rx,ry])=>((a-x)/rx)**2+((b-y)/ry)**2<1)
// A point (in tiles) on a chamber's wall that isn't open floor of another chamber.
const onRim=(a,b)=>!caveRooms.some(([x,y,rx,ry])=>((a-x)/rx)**2+((b-y)/ry)**2<.92)
const caveCrystals=caveRooms.flatMap(([x,y,rx,ry])=>[3.75,4.3,5.1,5.65].map(t=>[x+Math.cos(t)*rx*.97,y+Math.sin(t)*ry*.97])).filter(([a,b])=>onRim(a,b))
for(let [a,b] of [[11,15],[30,15],[16,22],[25,8]])zoneNode('cave','Crystal',a,b)
for(let [a,b] of [[8,6],[13,8],[27,5],[31,9],[15,19],[24,21],[34,13]])zoneNode('glacier','Ice',a,b)
for(let [a,b] of [[11,14],[18,11],[29,13],[25,16],[12,22],[9,4]])zoneNode('glacier','Crystal',a,b)
for(let [a,b] of [[10,7],[14,11],[26,5],[28,15],[17,17],[23,20],[12,14],[31,21]])zoneNode('wreck','Scrap',a,b)
for(let [a,b] of [[33,17],[24,13],[7,5]])zoneNode('wreck','Crystal',a,b)
const cache=zoneNode('wreck','Cache',15,8),spring={x:656,y:464},market=zoneNode('village','Market',20,23),board=zoneNode('village','Board',32,12)
tasks.pod.site=cache.i
zoneNode('glacier','Ruin',33,5,{id:2});zoneNode('village','Ruin',25,17,{id:3})
// village features: [sprite box, centre x, bottom y, blocked tiles a0,a1,b0,b1]
// Boxes in assets/areas.png, printed by tools/tardigrade_art.py
const areaSheet={hut:[0,0,192,140],small:[194,0,140,104],lamp:[336,0,20,44],totem:[358,0,40,64],spring:[400,0,150,84],moss0:[552,0,112,56],moss1:[666,0,112,56],lake:[0,142,384,196],spire:[386,142,50,76],crater:[438,142,360,168],stall:[800,142,124,100],board:[926,142,70,80],cave:[0,340,160,104]}
const huts=[['hut',656,300,18,22,5,8],['hut',392,392,9,14,9,11],['small',928,336,27,31,8,9],['small',360,690,9,13,18,20],['small',880,748,26,30,20,22]]
const villageLamps=[[496,304],[816,304],[528,560],[784,432],[304,496],[976,688],[656,624],[176,432]]
function trailTo(z){return nodes.find(o=>o.k==='Trail'&&inZone(o)&&(o.to||'')===(z||''))}
// The next area on the way from one area to another ('' is camp).
function nextArea(here,there){
 let chain=[there];while(chain.at(-1))chain.push(zones[chain.at(-1)].parent||'')
 let j=chain.indexOf(here)
 return j>0?chain[j-1]:zones[here]?.parent||''
}
// Point a marker at the trail that leads toward a node in another area.
function routed(o){
 if(!o||o.k==='Bed'&&!s.zone)return o
 let here=s.zone||'',there=o.z||''
 if(here===there)return o
 return trailTo(nextArea(here,there))
}
function inZone(o){return (o.z||'')===(s.zone||'')}
function zoneName(){return s.zone?zones[s.zone].name+(s.zone==='cave'&&s.deep?' · Depth '+s.deep:''):'Camp'}
function zoneBase(z){
 let set=new Set
 if(z==='cave'){for(let i=0;i<1120;i++)if(!caveFloor(i%40,Math.floor(i/40)))set.add(i);return set}
 let [fx,fy]=zones[z].flip
 for(let i=0;i<1120;i++){
 let a=fx?39-i%40:i%40,b=fy?27-Math.floor(i/40):Math.floor(i/40)
 if(a<3||a>36||b<3||b>24||((a-6)/3.3)**2+((b-16.4)/2.6)**2<1||((a-33.4)/3.6)**2+((b-7)/3.2)**2<1)set.add(i)
 }
 return set
}
// Solid footprints that follow the art: ellipses [cx,cy,rx,ry] in world pixels, tested at the feet.
function hutShape([k,x,y]){let [,,w,h]=areaSheet[k];return [x,y-h*.3,w*.44,h*.27]}
const zoneShapes={village:[...huts.map(hutShape),[656,470,68,30],[670,716,56,22],[1040,374,28,12]],wreck:[[652,362,112,52],[742,318,44,40]]}
function shapeBlock(x,y){return [...(zoneShapes[s.zone]||[]),...restoreShapes()].some(([a,b,rx,ry])=>((x-a)/rx)**2+((y-b)/ry)**2<1)}
function blockRect(set,a0,a1,b0,b1){for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++)set.add(a+40*b)}
function zoneGround(){
 for(let z in zones){
 let set=zoneBlocks[z]=zoneBase(z)
  if(z==='glacier')for(let [a,b] of [[6,17],[16,6],[30,18],[22,23]])set.add(a+40*b),zoneProps.glacier.push([a*32+16,b*32+22])
 for(let o of nodes)if(o.z===z&&o.k!=='Tardi')set.delete(tile(o.x,o.y))
 }
 for(let z in zones)zoneArt[z]=paintZone(z)
}
function withCanvas(w,h,f){let c=document.createElement('canvas');c.width=w;c.height=h;let keep=g;g=c.getContext('2d');try{f()}finally{g=keep}return c}
// Speckled patch: small pixel squares scattered in an ellipse, for moss, scorch and frost.
function speckle(x,y,rx,ry,colors,n,size=2){for(let k=0;k<n;k++){let t=roll()*6.283,r=Math.sqrt(roll());D(x+Math.cos(t)*r*rx,y+Math.sin(t)*r*ry,size,size,colors[k%colors.length])}}
// Paint both the cached landscape and the foreground pass from the same design.
function mossHome(x,y,scale){
 g.save();g.translate(x,y);g.scale(scale,scale)
 // Recessed round timber doorway set into the existing living roof.
 for(let [r,c] of [[37,'#302439'],[34,'#a75926'],[31,'#ffb946'],[29,'#54283a'],[25,'#ff9e32']]){
  g.fillStyle=c;g.beginPath();g.arc(0,-6,r,Math.PI,2*Math.PI);g.fill()
 }
 g.save();g.beginPath();g.arc(0,-6,25,Math.PI,2*Math.PI);g.clip()
 for(let i=-24;i<25;i+=8)D(i,-31,2,25,'#a24e25')
 portGlow(0,-12,23,'#fff5a4')
 g.restore()
 enamel(-30,-8,60,6,3,'#ac7245')
 for(let side of [-1,1]){
  let a=side*55
  oval(a,-27,15,14,'#292236');oval(a,-27,13,12,'#cd7025')
  oval(a,-27,10,10,'#742e22');oval(a,-27,9,9,'#ffac25')
  portGlow(a,-27,16,'#fff2a6')
  D(a-1,-36,2,18,'#814526');D(a-9,-28,18,2,'#814526')
  oval(a-3,-30,2,2,W)
  habDetail(10,side*37-8,-34,16,30)
  g.drawImage(A.furniture,333,645,265,140,a-17,-19,34,17)
  for(let j=0;j<4;j++)oval(side*(12+j*6),-6-Math.sqrt(33**2-(12+j*6)**2),1.4,1.4,W)
 }
 g.drawImage(A.furniture,1012,961,176,80,-15,-53,30,14)
 g.restore()
}
function mossStall(x,y){
 g.save();g.translate(x,y)
 for(let a of [-54,48])enamel(a,-78,7,75,2,'#995129')
 enamel(-56,-39,112,34,4,'#814429')
 for(let a=-52;a<52;a+=13)enamel(a,-35,12,27,2,'#b16b39')
 g.drawImage(A.furniture,948,390,292,89,-61,-44,122,15)
 for(let j=0;j<3;j++){
  let a=-51+35*j
  enamel(a,-52,32,13,3,'#bc702e')
  let [u,v]=[[633,1020],[1003,199],[1003,88]][j]
  g.drawImage(A.furniture,u,v,157,70,a,-62,32,15)
 }
 for(let a of [-54,54])habDetail(10,a-7,-73,14,26)
 for(let j=0;j<10;j++){
  let a=-60+j*12
  enamel(a,-91,12,25,4,j%2?'#29867a':'#f6d395')
  D(a+1,-74,10,2,j%2?'#68c6aa':W)
 }
 enamel(-60,-94,120,6,3,'#9a5628')
 enamel(-16,-27,32,18,5,'#f7d59c')
 g.drawImage(A.furniture,1012,961,176,80,-11,-24,22,12)
 g.restore()
}
function sheetPart(name,x,bottom){
 let [u,v,w,h]=areaSheet[name],l=Math.round(x-w/2)
 const paint=()=>{
  if(name==='stall')return mossStall(x,bottom)
  g.drawImage(A.areas,u,v,w,h,l,bottom-h,w,h)
  if(name==='hut'||name==='small')mossHome(x,bottom,w/192)
 }
 paint()
 if(paintingZone&&!flatParts.includes(name))noteOcc(paintingZone,{y:bottom-Math.min(18,h*.22),r:[l,bottom-h,l+w,bottom],draw:paint})
}
function paintZone(z){
 if(z==='cave')return paintCave()
 paintingZone=z;zoneOcc[z]=[]
 try{return paintZoneArt(z)}finally{paintingZone=null}
}
function paintZoneArt(z){
 return withCanvas(1280,896,()=>{
 let [fx,fy]=zones[z].flip
 g.save();g.translate(fx?1280:0,fy?896:0);g.scale(fx?-1:1,fy?-1:1);g.drawImage(A.terrain,0,0,1280,896);g.restore()
 g.imageSmoothingEnabled=false;seed=811+z.length*97
 if(z==='glacier'){
 D(0,0,1280,896,'rgba(120,190,255,.13)')
 sheetPart('lake',656,518)
 for(let [x,y] of zoneProps.glacier){oval(x,y-3,22,6,'#5571a055');sheetPart('spire',x,y+4)}
 }
 if(z==='wreck'){
 D(0,0,1280,896,'rgba(60,40,70,.10)')
 sheetPart('crater',656,500)
 let a=A.debris,w=a.width/2
 g.imageSmoothingEnabled=true
 g.drawImage(a,0,0,w,a.height,656-125,420-232,250,250)
 noteOcc(z,{y:350,r:[531,188,781,438],draw:()=>{g.imageSmoothingEnabled=true;g.drawImage(a,0,0,w,a.height,531,188,250,250);g.imageSmoothingEnabled=false}})
 for(let [x,y,size] of [[960,600,80],[300,330,64],[1040,250,56]]){g.drawImage(a,w,0,w,a.height,x-size/2,y-size,size,size)
  noteOcc(z,{y:y-size*.2,r:[x-size/2,y-size,x+size/2,y],draw:()=>{g.imageSmoothingEnabled=true;g.drawImage(a,w,0,w,a.height,x-size/2,y-size,size,size);g.imageSmoothingEnabled=false}})}
 g.imageSmoothingEnabled=false
 }
 if(z==='village'){
 for(let [x0,y0,x1,y1] of [[112,464,656,520],[656,520,656,316],[656,520,400,396],[656,520,912,336],[656,520,368,688],[656,520,880,756],[656,520,816,576]])
  for(let t=0;t<=1;t+=.03)oval(x0+(x1-x0)*t,y0+(y1-y0)*t,15,7,'#cfd2f4aa')
 for(let [x,y,k] of [[520,640,0],[760,340,1],[240,600,1],[1040,480,0],[880,190,0],[300,210,1],[560,780,1],[1080,790,0],[180,330,0],[1000,600,1]])sheetPart('moss'+k,x,y)
 sheetPart('spring',spring.x,506)
 for(let [k,x,y] of huts)sheetPart(k,x,y)
 sheetPart('totem',816,568)
 for(let [x,y] of villageLamps){oval(x,y,7,3,'#29305c66');sheetPart('lamp',x,y+2)}
 for(let [a,b] of [[0,1],[7,4],[2,6]])bunting(...villageLamps[a],...villageLamps[b])
 oval(market.x,market.y-14,66,12,'#29305c55');sheetPart('stall',market.x+14,market.y-14)
 oval(board.x,board.y-20,30,7,'#29305c55');sheetPart('board',board.x,board.y-18)
 sheetPart('cave',976,122)
 }
 })
}
// A string of little flags between two lichen lamps.
function bunting(x0,y0,x1,y1){
 y0-=40;y1-=40;g.strokeStyle='#5b4a3e';g.lineWidth=1;g.beginPath()
 let at=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t+Math.sin(t*3.1416)*18]
 for(let t=0;t<=1;t+=.05)g.lineTo(...at(t).map(Math.round));g.stroke()
 for(let k=1;k<12;k++){let [x,y]=at(k/12),c=['#ff9a6b','#9fe8ff','#b6e36d','#ffd56b','#d9a3ff'][k%5];g.fillStyle=c;g.beginPath();g.moveTo(x-4,y);g.lineTo(x+4,y);g.lineTo(x,y+8);g.fill()}
}
function paintCave(){
 return withCanvas(1280,896,()=>{
 g.imageSmoothingEnabled=false;seed=4242
 D(0,0,1280,896,'#191529')
 for(let k=0;k<900;k++)D(Math.floor(roll()*320)*4,Math.floor(roll()*224)*4,4,4,['#221c36','#15111f','#2a2240'][k%3])
 let px=([x,y,rx,ry],m=1,dy=0)=>[x*32+16,y*32+16+dy,rx*32*m,ry*32*m]
 for(let r of caveRooms)oval(...px(r,1.08,6),'#0f0c1a')
 for(let r of caveRooms)oval(...px(r,1.02),'#3a3352')
 for(let r of caveRooms)oval(...px(r,.94,4),'#4a4266')
 for(let r of caveRooms)speckle(r[0]*32+16,r[1]*32+20,r[2]*28,r[3]*28,['#5a5178','#3d3658','#6a5f8c','#2f2946'],260,3)
 // stalactites along each chamber's top edge
 for(let [x,y,rx,ry] of caveRooms)for(let k=0;k<14;k++){let t=3.6+k/13*2.2,u=(x*32+16)+Math.cos(t)*rx*32*.98,v=(y*32+16)+Math.sin(t)*ry*32*.98,h=8+roll()*16;if(!onRim((u-16)/32,(v-16)/32))continue;g.fillStyle='#231d36';g.beginPath();g.moveTo(u-5,v);g.lineTo(u+5,v);g.lineTo(u,v+h);g.fill()}
 for(let [a,b] of caveCrystals){let x=a*32+16,y=b*32+24;oval(x,y+2,14,4,'#0d0a1866');for(let [dx,h,w] of [[-7,18,5],[0,28,6],[7,14,5]]){D(x+dx-w/2,y-h,w,h,'#9d6cf0');D(x+dx-w/2,y-h,2,h,'#d9b8ff');D(x+dx-1,y-h-3,2,3,'#f3e6ff')}}
 for(let k=0;k<26;k++){let r=caveRooms[k%4],t=roll()*6.283,q=.3+roll()*.55,x=(r[0]*32+16)+Math.cos(t)*r[2]*32*q,y=(r[1]*32+16)+Math.sin(t)*r[3]*32*q;D(x,y,2,5,'#d8d0e8');D(x-2,y-3,6,3,k%2?'#7df0c8':'#ff9ad9')}
 })
}
function zoneLandscape(){
 g.drawImage(zoneArt[s.zone],0,0)
 if(s.zone==='village'){villageLife();restoreFx();feastFx()}
 if(s.zone==='village'){
 for(let k=0;k<6;k++){let t=(tm*.3+k/6)%1;g.globalAlpha=.35*(1-t);oval(spring.x-40+k*16+Math.sin(tm+k)*6,spring.y-10-t*60,6+t*10,4+t*6,'#f4f6ff')}
 g.globalAlpha=1
 for(let [x,y] of villageLamps){let p=.7+Math.sin(tm*2+x)*.3;D(x-3,y-38,6,6,'rgba(184,255,245,'+p+')')}
 }
 if(s.zone==='glacier')for(let k=0;k<5;k++){let x=470+(k*97+tm*8)%360,y=360+k*26;D(x,y,2,2,'#ffffffaa')}
 for(let o of nodes)if(o.k==='Trail'&&inZone(o)&&!(s.deep&&o.z==='cave'))trailSign(o)
}
// A trodden path leading off the edge of the map, with a signpost.
function trailSign(o){
 let a=Math.floor(o.x/32),b=Math.floor(o.y/32),dx=a<6?-1:a>33?1:0,dy=dx?0:b<6?-1:1
 if(!s.zone)for(let j=0;j<9;j++){let u=o.x+dx*j*15,v=o.y+dy*j*15;oval(u,v,dy?15:18,dy?13:9,'#cfd2f4aa');oval(u-2,v-1,dy?10:12,dy?8:5,'#eef0ffaa');oval(u+dy*4,v+dx*3+(j%2?2:-2),2,1.5,'#6b77a8aa')}
 let x=o.x+(dy?28:0),y=o.y+(dx?-26:0)
 oval(x,y+1,6,2,'#29305c66');D(x-2,y-24,4,25,'#6b4a3a');D(x-1,y-24,1,25,'#9a6e52')
 D(x-15,y-26,30,10,'#8a5d44');D(x-15,y-26,30,2,'#b98563');D(x-15,y-17,30,1,'#4a3026')
 g.fillStyle=W;g.font='bold 8px monospace';g.textAlign='center';g.fillText(dx>0?'→':dx<0?'←':dy<0?'↑':'↓',x,y-18)
 label(x,y-31,(o.to?zones[o.to].name:'Camp').toUpperCase())
}
function travel(o){
 let to=o.to||undefined,from=s.zone
 s.zone=to
 let back=nodes.find(t=>t.k==='Trail'&&(t.z||'')===(to||'')&&(t.to||'')===(from||''))
 let a=Math.floor(back.x/32),b=Math.floor(back.y/32)
 s.x=back.x+(a<6?32:a>33?-32:0);s.y=back.y+(b<6?32:b>23?-32:0)
 px=s.x;py=s.y;prints=[];walk=null;path=[];moving=false
 if(mark===o)mark=null
 say(to?'Entering '+zones[to].name:'Back at camp');resetFoes()
 if(to==='village'&&!s.seen?.village)arriveVillage()
 save()
}
function airHere(){return s.zone==='village'?burDone('spring')||Math.hypot((s.x-spring.x)/1.9,s.y-spring.y)<60:!s.zone&&dist(nodes[0])<35}
function zoneLights(){return s.zone==='village'?[...restoreLights(),...huts.map(([k,x,y])=>[x,y-12]),...villageLamps.map(([x,y])=>[x,y-36])]:s.zone==='cave'?caveCrystals.map(([a,b])=>[a*32+16,b*32+10]):[]}
function zoneMapColor(o){return ({Trail:W,Tardi:'#ffb08a',Cache:O,Market:'#ffd56b',Board:'#9fe8ff'})[o.k]}
function openCache(){
 if(s.seen?.cache)return say('The cargo hold is empty now.')
 openBox('Ship’s cargo hold','The hold door is buckled, but the straps held. Inside · the seed case (4 Frostberry seeds), your T.O.W.E.R. translator, a mining drill and a few power cells.<br><br>P.I.P. · “Everything from home that matters. Let’s get it back to the greenhouse.”',[['Take it all',()=>{guideSeen('cache');s.Seed+=4;s.Drill=Math.max(1,s.Drill||0);if(s.tower===undefined)s.tower=0;say('Seeds, T.O.W.E.R. and drill recovered')}]])
}
function fixZone(){if(s.zone&&!zones[s.zone])delete s.zone;if(!s.inside&&s.zone&&zoneBlocks[s.zone]?.has(tile(s.x,s.y))){let t=nodes.find(o=>o.k==='Trail'&&o.z===s.zone);s.x=t.x;s.y=t.y}}
