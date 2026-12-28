// Free building placement at camp (the Hopper's map). s.place holds the door point of each building; the art,
// the walls, the door you press E at and the exit spot all follow it. Press B to place a building you can afford
// (or move one you've built); a ghost follows the mouse, or stands just north of you, and turns red where it won't fit.
const placeDefaults={hab:[600,372],green:[792,372],lab:[912,580]}
// Nick's building art (assets/bldg.png, 512x480 cells: habitat, greenhouse, lab), all drawn bldgW wide. The door point
// (s.place) is the foot of the front steps; bldgDoor is that spot in the art's cell.
const bldgW=168,bldgK=bldgW/512,bldgDoor=[283,452]
const placeInfo={hab:['Habitat',0,bldgW,[0,0],[-80,-50,60,-14]],green:['Greenhouse',1,bldgW,[0,0],[-80,-50,60,-14]],lab:['Laboratory',2,bldgW,[0,0],[-80,-50,60,-14]]}
// The art's whole box in the world (for drawing in front of the explorer).
function bldgBox(at){let x=at[0]-bldgDoor[0]*bldgK,y=at[1]-bldgDoor[1]*bldgK;return [x,y,x+bldgW,y+480*bldgK]}
function bldgArt(i,at){let [x,y]=bldgBox(at);oval(at[0]-12,at[1]-10,bldgW*.43,13,'#33407166');g.drawImage(A.bldg,i*512,0,512,480,x,y,bldgW,480*bldgK)}
function place(k){s.place??={};return s.place[k]||placeDefaults[k]}
function applyPlaces(){
 ;[[nodes[0],'hab'],[nodes[2],'green'],[labNode,'lab']].forEach(([o,k])=>{let [x,y]=place(k);o.x=x;o.y=y})
}
function buildingBuilt(k){return k==='hab'?shelterReady():k==='green'?!teaching():k==='shop'?false:!!s.lab}
// Where you stand after leaving a building: just south of its door.
function exitSpot(k,at=place(k)){return [at[0],at[1]+12]}
// Walls kept close to each building's art: [left, top, right, bottom] in world pixels.
function buildingRect(k,at=place(k)){let r=placeInfo[k][4];return [at[0]+r[0],at[1]+r[1],at[0]+r[2],at[1]+r[3]]}
function campWalls(){
 if(s.zone)return []
 let out=['hab','green','lab'].filter(buildingBuilt).filter(k=>placing?.k!==k).map(k=>buildingRect(k))
 return [...out,...hopperRects()]
}
function inRect(x,y,[l,t,r,b]){return x>l&&x<r&&y>t&&y<b}
function buried(o){return ['Ice','Scrap','Crystal'].includes(o.k)&&(!o.z&&campWalls().some(q=>inRect(o.x,o.y,[q[0]-6,q[1]-6,q[2]+6,q[3]+6]))||underStructure(o.x,o.y))}
function wallBlock(x,y){return campWalls().some(q=>inRect(x,y,q))}
function drawBuilding(k,at=place(k),ghost=null){
 let i=placeInfo[k][1]
 if(ghost!==null){g.globalAlpha=.6}
 bldgArt(i,at)
 g.globalAlpha=1
 if(ghost!==null){let [l,t,r,b]=buildingRect(k,at);g.strokeStyle=ghost?'#7dffb0':'#ff5d6c';g.lineWidth=2;g.setLineDash?.([5,4]);g.strokeRect(l,t,r-l,b-t);g.setLineDash?.([]);D(at[0]-3,at[1]-3,6,6,ghost?'#7dffb0':'#ff5d6c')}
}
// Placement mode
let placing=null,mouseAt=null
function placeSpot(){
 if(mouseAt&&performance.now()-mouseAt.t<4000)return [Math.round(mouseAt.x+X),Math.round(mouseAt.y+Y)]
 return [Math.round(s.x),Math.round(s.y-14)]
}
function placeOk(k,at){
 let [l,t,r,b]=buildingRect(k,at)
 if(l<104||r>1176||t<100||b>780)return false
 for(let x=l;x<=r;x+=12)for(let y=t;y<=b;y+=12)if(blocks.has(tile(x,y)))return false
 let pad=([a,b2,c2,d2])=>[a-4,b2-4,c2+4,d2+4],me=[l,t,r,b]
 let hit=(p,q)=>p[0]<q[2]&&p[2]>q[0]&&p[1]<q[3]&&p[3]>q[1]
 if(campWalls().some(q=>hit(pad(q),me)))return false
 if(inRect(s.x,s.y,[l-4,t-4,r+4,b+4]))return false
 // Keep doorways clear both ways: this building's exit can't land in a wall, the lake or another building,
 // and it can't cover the exit of a building already standing.
 let [ex,ey]=exitSpot(k,at),near=([a,b2,c2,d2])=>[a-12,b2-10,c2+12,d2+12]
 if(ey>800||blocks.has(tile(ex,ey))||blocks.has(tile(ex,ey+10))||campWalls().some(q=>inRect(ex,ey,near(q))))return false
 for(let o of ['hab','green','lab'].filter(buildingBuilt).filter(o=>o!==k)){let [qx,qy]=exitSpot(o);if(inRect(qx,qy,near(me)))return false}
 // Ice, scrap and crystal under a new building are simply built over (see buried()); signs, trails and the like must stay reachable.
 return !nodes.some(o=>visibleNode(o)&&!['Hab','Greenhouse','Lab','Hopper','Shop','Ice','Scrap','Crystal'].includes(o.k)&&inRect(o.x,o.y,pad(me)))
}
function startPlacing(k,done){
 if(s.zone||s.inside)return say('Buildings go at camp, beside the Hopper.')
 closeView();placing={k,done};mouseAt=null
 say('Place the '+placeInfo[k][0].toLowerCase()+' · move the mouse or walk · click or E to build · Esc to cancel')
}
function confirmPlace(){
 if(!placing)return
 let at=placeSpot(),{k,done}=placing
 if(!placeOk(k,at))return say('It won’t fit there · find open, flat snow away from the lake and other buildings.')
 placing=null;s.place??={};s.place[k]=at;applyPlaces();done?.(k);save()
}
function cancelPlace(){if(placing){placing=null;say('Placement cancelled')}}
function drawPlacing(){if(placing&&!s.zone&&!s.inside){let at=placeSpot();drawBuilding(placing.k,at,placeOk(placing.k,at))}}
// B: build what the tutorial or guide is waiting for, otherwise move a building.
function buildMenu(){
 if(s.zone||s.inside)return say('Buildings go at camp, beside the Hopper.')
 if(s.lesson==='habitat'||s.lesson==='greenhouse'){
  if(missingMaterials().length)return say('PIP · Still needed · '+requirements())
  return startPlacing(s.lesson==='habitat'?'hab':'green',()=>finishLesson())
 }
 if(teaching())return say('PIP · '+lessonHint().replace(/^PIP · /,''))
 if(!s.lab&&labVisible()){
  if(!labCostOk())return say('Laboratory · still needed · '+costLeft(labCost))
  return startPlacing('lab',()=>{for(let k in labCost)s[k]-=labCost[k];s.lab=true;openBox('Laboratory online','P.I.P. · “Clean benches, a working scanner and heat. Let’s find out what this planet is made of.”<br><br>Press E at the lab door to step inside.',[['Got it']])})
 }
 let list=['hab','green','lab'].filter(buildingBuilt)
 let extra=machineMenuRows()
 openBox(extra.length?'Build or move':'Move a building',(machineMenuRows().length?'<b>Machines</b> are built where you stand and work overnight. ':'')+'Pick a building to move. Everything inside it comes along.',[...extra,...list.map(k=>['Move '+placeInfo[k][0].toLowerCase(),()=>startPlacing(k,()=>say(placeInfo[k][0]+' moved'))]),['Back']])
}
// The mouse steers the ghost while placing; a click builds.
c.addEventListener?.('pointermove',e=>{if(placing&&!editing){let [x,y]=canvasPoint(e);mouseAt={x,y,t:performance.now()}}})
c.addEventListener?.('pointerdown',e=>{if(placing&&!editing&&e.button===0&&panel.hidden){let [x,y]=canvasPoint(e);mouseAt={x,y,t:performance.now()};confirmPlace()}})
