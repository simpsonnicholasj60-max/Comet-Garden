// Power cells (s.Battery): the P-7 carbine and the M-1 drill each run on a loaded cell (s.pow.Carbine / s.pow.Drill,
// 0-100). A carbine shot uses 10, a drill use 8; when the loaded cell is flat a fresh one is loaded from your pack.
// Neither uses stamina. Recipe: 2 scrap + 1 crystal (crafting, C).
// Drill heat (s.heat, 0-100): each use adds 22 and it cools 14 a second; at 100 the drill overheats and won't run
// until it has cooled below 35. The reticle's ring shows it, white through yellow and orange to red.
const powerCost={Carbine:10,Drill:8},shotCool=.42
function power(k){s.pow??={Carbine:100,Drill:100};return s.pow[k]??=100}
function usePower(k){
 let c=powerCost[k];power(k)
 if(s.pow[k]<c){
  if((s.Battery||0)>0){s.Battery--;s.pow[k]+=100;say('Fresh power cell loaded · '+s.Battery+' left')}
  else return say((k==='Carbine'?'Carbine':'Drill')+' out of power · craft power cells (C) from 2 scrap + 1 crystal'),false
 }
 s.pow[k]-=c;return true
}
function useDrill(){
 if(s.overheat)return say('Drill overheated · let it cool'),false
 if(!usePower('Drill'))return false
 s.heat=Math.min(100,(s.heat||0)+22)
 if(s.heat>=100){s.overheat=true;say('Drill overheated! It needs a moment to cool.')}
 return true
}
function powerTick(d){
 if(s.heat){s.heat=Math.max(0,s.heat-d*14);if(s.overheat&&s.heat<35){s.overheat=false;say('Drill cooled down')}}
}
// Reticle at the mouse while the carbine or drill is in your hands. Carbine: crosshair, and a ring that fills as the
// next shot gets ready. Drill: a ring showing the heat. Both show the loaded cell's charge as a small bar.
function heatColor(h){return h<.4?'#ffffff':h<.65?'#ffe066':h<.85?'#ff9a3c':'#ff4040'}
function reticle(){
 let k=heldItem(),on=(k==='Carbine'||k==='Drill')&&aimAt&&panel.hidden&&!placing
 c.style.cursor=on?'none':''
 if(!on)return
 let x=Math.round(aimAt.x-X)+.5,y=Math.round(aimAt.y-Y)+.5,r=8,ring=(f,col,w=2)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+f*Math.PI*2);g.stroke()}
 ring(1,'rgba(10,16,32,.55)',4)
 if(k==='Carbine'){
  let ready=shot?1-Math.max(0,shot.cool)/shotCool:1
  ring(ready,ready>=1?'#7ff3ff':'#c8f4ff')
  g.strokeStyle=ready>=1?'#ffffff':'#9ab';g.lineWidth=1.4
  for(let [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){g.beginPath();g.moveTo(x+a*3,y+b*3);g.lineTo(x+a*6,y+b*6);g.stroke()}
 }else{
  let h=(s.heat||0)/100
  ring(Math.max(.02,h),s.overheat&&tm%.4<.2?'#ffffff':heatColor(h),2.4)
  g.fillStyle=heatColor(h);g.fillRect(x-1,y-1,2,2)
  if(s.overheat){g.fillStyle='#ff6050';g.font='bold 7px monospace';g.textAlign='center';g.fillText('OVERHEAT',x,y-13)}
 }
 let p=power(k)/100,n=s.Battery||0
 g.fillStyle='rgba(10,16,32,.7)';g.fillRect(x+11,y-6,4,12);g.fillStyle=p>.25?'#5fe0d4':'#ff6a5a';g.fillRect(x+12,y+5-Math.round(10*p),2,Math.round(10*p))
 g.fillStyle='#e9d6a6';g.font='6px monospace';g.textAlign='left';g.fillText('×'+n,x+17,y+3)
}
