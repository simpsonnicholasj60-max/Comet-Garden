// Depth: buildings and big structures stand in front of the explorer when the explorer is behind them (feet above
// the structure's base line), so walking up behind one hides you instead of drawing you on top.
// Each occluder: {y: base line, r: [left, top, right, bottom] of its art, draw()}.
const zoneOcc={},flatParts=['lake','crater','moss0','moss1','spring']
let paintingZone=null
function noteOcc(z,o){(zoneOcc[z]??=[]).push(o)}
function campOcc(){
 let out=[]
 for(let k of ['hab','green','lab'])if(buildingBuilt(k)){
  let [l,t,r,b]=buildingRect(k),art=bldgBox(place(k))
  out.push({y:(t+b)/2,r:art,draw:()=>drawBuilding(k)})
 }
 let [hx,hy,w]=hopperAt
 out.push({y:hy-40,r:[hx-w/2,hy-w,hx+w/2,hy],draw:drawHopper})
 return out
}
function occluders(){return s.zone?zoneOcc[s.zone]||[]:campOcc()}
function drawInFront(){
 let x=s.x,y=s.y,me=[x-14,y-52,x+14,y+2]
 for(let o of occluders()){let r=o.r;if(y<o.y&&me[2]>r[0]&&me[0]<r[2]&&me[3]>r[1]&&me[1]<r[3])o.draw()}
}
// Items never appear on or inside a building or big structure.
function underStructure(x,y){
 if(s.zone){let z=zoneOcc[s.zone]||[];return z.some(o=>x>o.r[0]+4&&x<o.r[2]-4&&y>o.r[1]+4&&y<o.r[3]+4)}
 return campOcc().some(o=>x>o.r[0]-4&&x<o.r[2]+4&&y>o.r[1]-4&&y<o.r[3]+8)
}
