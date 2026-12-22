// Depth: buildings and big structures stand in front of the explorer when the explorer is behind them (feet above
// the structure's base line), so walking up behind one hides you instead of drawing you on top.
// Each occluder: {y: base line, r: [left, top, right, bottom] of its art, draw()}.
const zoneOcc={},flatParts=['lake','crater','moss0','moss1','spring']
let paintingZone=null
function noteOcc(z,o){(zoneOcc[z]??=[]).push(o)}
function campOcc(){
 let out=[]
 for(let k of ['hab','green','lab','shop'])if(buildingBuilt(k)){
  let [, ,w,[ox,oy]]=placeInfo[k],at=place(k),[l,t,r,b]=buildingRect(k),x=at[0]+ox,y=at[1]+oy
  let art=k==='lab'?[at[0]-56,at[1]-96,at[0]+56,at[1]]:k==='shop'?[at[0]-75,at[1]-104,at[0]+75,at[1]+6]:[x-w/2,y-w,x+w/2,y]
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
