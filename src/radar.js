// Wrist map (s.Wristmap, wrist slot): M opens and closes the map. Radar pylons (s.Pylon, crafted from 4 scrap,
// 2 crystal and a power cell) are planted with the hotbar; each charts the land within pylonRange and shows the
// resources there. Without pylons the map shows only the ground near you. s.pylons[area] = [[x, y], ...].
const pylonRange=260,nearRange=110
function areaKey(){return s.zone||'camp'}
function pylonsHere(){s.pylons??={};return s.pylons[areaKey()]||[]}
function charted(x,y){return pylonsHere().some(([a,b])=>Math.hypot(x-a,y-b)<pylonRange)}
function plantPylon(){
 if(s.inside||teaching())return say('Plant radar pylons outside.')
 let x=Math.round(s.x),y=Math.round(s.y+4)
 if(wallBlock(x,y)||underStructure(x,y)||blockedOutside(x,y))return say('No room here · find open ground')
 if(pylonsHere().some(([a,b])=>Math.hypot(x-a,y-b)<60))return say('Too close to another pylon')
 s.Pylon--;s.pylons??={};(s.pylons[areaKey()]??=[]).push([x,y]);s.mapOpen=!!s.Wristmap&&!s.mapBroken||s.mapOpen
 sfx('pylon');say('Radar pylon planted · the map now charts this area and its resources (M)');save()
}
function drawPylons(){
 for(let [x,y] of pylonsHere()){
  oval(x,y,10,3,'#29305c66');g.drawImage(A.icons,newIcons.Pylon*96,0,96,96,x-17,y-34,34,34)
  let p=(tm*.8+x*.01)%1;g.globalAlpha=(1-p)*.5;g.strokeStyle='#7ff3ff';g.lineWidth=1;g.beginPath();g.ellipse(x,y-30,4+p*22,2+p*8,0,0,7);g.stroke();g.globalAlpha=1
 }
}
function toggleMap(){
 if(!s.Wristmap)return say('Your wrist map is still in the ship’s cargo hold at Wreck Ridge.')
 if(s.mapBroken)return say('The wrist map’s screen cracked in the crash · repair it in Equipment (G) with 2 scrap + 2 ice.')
 s.mapOpen=!s.mapOpen;say(s.mapOpen?'Wrist map open · M to close'+(pylonsHere().length?'':' · plant radar pylons to chart the area'):'Wrist map closed')
}
