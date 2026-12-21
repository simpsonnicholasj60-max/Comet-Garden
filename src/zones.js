// Areas beyond the crash site. s.zone is undefined at camp, else 'glacier', 'wreck' or 'village'.
// Each area is the size of the camp map: the camp terrain mirrored, painted over with its own features (zoneArt).
// Nodes with z belong to that area. Trail nodes walk between camp and an area. The tardigrades live in tardigrades.js.
const zones={
 glacier:{name:'Glimmer Glacier',flip:[0,1],gate:[20,3],exit:[20,24],tip:'Glimmer Glacier · blue ice and crystal grow thick here. Mind your O₂.'},
 wreck:{name:'Wreck Ridge',flip:[1,1],gate:[19,24],exit:[20,3],tip:'Wreck Ridge · our ship’s crash site. Plenty of scrap to salvage.'},
 village:{name:'Mossburrow',flip:[1,0],gate:[36,19],exit:[3,14],tip:'Mossburrow · talk to the tardigrades (E). The warm spring refills O₂.'}
}
const zoneBlocks={},zoneArt={},zoneProps={glacier:[],wreck:[],village:[]}
const zoneNode=(z,k,a,b,more)=>{let o={i:nodes.length,k,z,x:a*32+16,y:b*32+16,...more};nodes.push(o);return o}
for(let [z,o] of Object.entries(zones)){
 zoneNode(undefined,'Trail',...o.gate,{to:z})
 zoneNode(z,'Trail',...o.exit,{to:''})
}
for(let [a,b] of [[8,6],[13,8],[27,5],[31,9],[15,19],[24,21],[34,13]])zoneNode('glacier','Ice',a,b)
for(let [a,b] of [[11,14],[18,11],[29,13],[25,16],[12,22],[9,4]])zoneNode('glacier','Crystal',a,b)
for(let [a,b] of [[10,7],[14,11],[26,5],[28,15],[17,17],[23,20],[12,14],[31,21]])zoneNode('wreck','Scrap',a,b)
for(let [a,b] of [[33,17],[24,13],[7,5]])zoneNode('wreck','Crystal',a,b)
const cache=zoneNode('wreck','Cache',15,8),spring={x:656,y:464}
tasks.pod.site=cache.i
zoneNode('glacier','Ruin',33,5,{id:2});zoneNode('village','Ruin',25,17,{id:3})
// village features: [sprite box, centre x, bottom y, blocked tiles a0,a1,b0,b1]
// Boxes in assets/areas.png, printed by tools/tardigrade_art.py
const areaSheet={hut:[0,0,192,140],small:[194,0,140,104],lamp:[336,0,20,44],totem:[358,0,40,64],spring:[400,0,150,84],moss0:[552,0,112,56],moss1:[666,0,112,56],lake:[0,142,384,196],spire:[386,142,50,76],crater:[438,142,360,168]}
const huts=[['hut',656,300,18,22,5,8],['hut',392,392,9,14,9,11],['small',928,336,27,31,8,9],['small',360,690,9,13,18,20],['small',880,748,26,30,20,22]]
const villageLamps=[[496,304],[816,304],[528,560],[784,432],[304,496],[976,688],[656,624],[176,432]]
function trailTo(z){return nodes.find(o=>o.k==='Trail'&&(o.z||'')===(s.zone||'')&&o.to===(s.zone?'':z))}
// Point a marker at the trail that leads toward a node in another area.
function routed(o){
 if(!o||o.k==='Bed'&&!s.zone)return o
 let here=s.zone||'',there=o.z||''
 if(here===there)return o
 return trailTo(here?'':there)
}
function inZone(o){return (o.z||'')===(s.zone||'')}
function zoneName(){return s.zone?zones[s.zone].name:'Camp'}
function zoneBase(z){
 let [fx,fy]=zones[z].flip,set=new Set
 for(let i=0;i<1120;i++){
 let a=fx?39-i%40:i%40,b=fy?27-Math.floor(i/40):Math.floor(i/40)
 if(a<3||a>36||b<3||b>24||((a-6)/3.3)**2+((b-16.4)/2.6)**2<1||((a-33.4)/3.6)**2+((b-7)/3.2)**2<1)set.add(i)
 }
 return set
}
function blockRect(set,a0,a1,b0,b1){for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++)set.add(a+40*b)}
function zoneGround(){
 for(let z in zones){
 let set=zoneBlocks[z]=zoneBase(z)
 if(z==='village'){for(let h of huts)blockRect(set,...h.slice(3));blockRect(set,18,22,13,15)}
 if(z==='wreck')blockRect(set,17,23,9,12)
 if(z==='glacier')for(let [a,b] of [[6,17],[16,6],[30,18],[22,23]])set.add(a+40*b),zoneProps.glacier.push([a*32+16,b*32+22])
 for(let o of nodes)if(o.z===z&&o.k!=='Tardi')set.delete(tile(o.x,o.y))
 }
 for(let z in zones)zoneArt[z]=paintZone(z)
}
function withCanvas(w,h,f){let c=document.createElement('canvas');c.width=w;c.height=h;let keep=g;g=c.getContext('2d');try{f()}finally{g=keep}return c}
// Speckled patch: small pixel squares scattered in an ellipse, for moss, scorch and frost.
function speckle(x,y,rx,ry,colors,n,size=2){for(let k=0;k<n;k++){let t=roll()*6.283,r=Math.sqrt(roll());D(x+Math.cos(t)*r*rx,y+Math.sin(t)*r*ry,size,size,colors[k%colors.length])}}
function sheetPart(name,x,bottom){let [u,v,w,h]=areaSheet[name];g.drawImage(A.areas,u,v,w,h,Math.round(x-w/2),bottom-h,w,h)}
function paintZone(z){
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
 for(let [x,y,size] of [[960,600,80],[300,330,64],[1040,250,56]])g.drawImage(a,w,0,w,a.height,x-size/2,y-size,size,size)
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
 }
 })
}
function zoneLandscape(){
 g.drawImage(zoneArt[s.zone],0,0)
 if(s.zone==='village'){
 for(let k=0;k<6;k++){let t=(tm*.3+k/6)%1;g.globalAlpha=.35*(1-t);oval(spring.x-40+k*16+Math.sin(tm+k)*6,spring.y-10-t*60,6+t*10,4+t*6,'#f4f6ff')}
 g.globalAlpha=1
 for(let [x,y] of villageLamps){let p=.7+Math.sin(tm*2+x)*.3;D(x-3,y-38,6,6,'rgba(184,255,245,'+p+')')}
 }
 if(s.zone==='glacier')for(let k=0;k<5;k++){let x=470+(k*97+tm*8)%360,y=360+k*26;D(x,y,2,2,'#ffffffaa')}
 for(let o of nodes)if(o.k==='Trail'&&inZone(o))trailSign(o)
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
 let back=to?nodes.find(t=>t.k==='Trail'&&t.z===to):nodes.find(t=>t.k==='Trail'&&!t.z&&t.to===from)
 let a=Math.floor(back.x/32),b=Math.floor(back.y/32)
 s.x=back.x+(a<6?32:a>33?-32:0);s.y=back.y+(b<6?32:b>23?-32:0)
 px=s.x;py=s.y;prints=[];walk=null;path=[];moving=false
 if(mark===o)mark=null
 say(to?'Entering '+zones[to].name:'Back at camp')
 if(to==='village'&&!s.seen?.village)arriveVillage()
 save()
}
function airHere(){return s.zone==='village'?Math.hypot((s.x-spring.x)/1.9,s.y-spring.y)<60:!s.zone&&dist(nodes[0])<35}
function zoneLights(){return s.zone==='village'?[...huts.map(([k,x,y])=>[x,y-12]),...villageLamps.map(([x,y])=>[x,y-36])]:[]}
function zoneMapColor(o){return ({Trail:W,Tardi:'#ffb08a',Cache:O})[o.k]}
function openCache(){
 if(s.seen?.cache)return say('The cargo hold is empty now.')
 openBox('Ship’s cargo hold','The hold door is buckled, but the straps held. Inside · the seed case (4 Frostberry seeds), your T.O.W.E.R. translator, a mining drill and a dented thermos of soup.<br><br>P.I.P. · “Everything from home that matters. Let’s get it back to the greenhouse.”',[['Take it all',()=>{guideSeen('cache');s.Seed+=4;s.Drill=Math.max(1,s.Drill||0);if(s.tower===undefined)s.tower=0;s.food=Math.min(100,s.food+20);say('Seeds, T.O.W.E.R. and drill recovered · the soup is still warm')}]])
}
function fixZone(){if(s.zone&&!zones[s.zone])delete s.zone;if(!s.inside&&s.zone&&zoneBlocks[s.zone]?.has(tile(s.x,s.y))){let t=nodes.find(o=>o.k==='Trail'&&o.z===s.zone);s.x=t.x;s.y=t.y}}
