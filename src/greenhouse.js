// Enterable greenhouse. Farming happens on the raised beds in here, styled after the Farming panel art.
// Plot keys reuse the ids of the old outdoor beds (2-7, 30-33) so existing crops carry over, plus 40 and 41.
const ghIds=[2,3,4,5,6,7,30,31,32,33,40,41],ghDoor=[300,312]
// Nick's greenhouse (2026-12-24): his own painted room (concept-art/interiors/habitat-style/nick-painted), dome,
// half wall, four beds in two columns of two. tools/greenhouse_art.py cuts it apart: gh_room (player and beds painted
// out, the rails mark each bed spot), gh_beds (each bed built and empty; sx/sw/sh in the sheet at 2x, x/y its world
// corner), gh_crops (sprout, frostberry, emberpod, glowcap, snowroot, starmelon, ripe; young ones are drawn smaller).
// The player is drawn ghHeroK times larger in here, the size Nick painted them against the room.
// Bed order is the order they are built: back left, back right, front left, front right.
const ghBeds=[{sx:0,sw:454,sh:102,x:40.2,y:170.9},{sx:458,sw:454,sh:102,x:332.1,y:170.9},{sx:916,sw:476,sh:104,x:27.4,y:235.5},{sx:1396,sw:476,sh:104,x:333.8,y:235.5}],ghHeroK=1.5
for(let b of ghBeds){let w=b.sw/2,h=b.sh/2;Object.assign(b,{w,l:b.x+w*.092,r:b.x+w*.917,soil:b.y+h*(b.y<200?.52:.55),top:b.y+12,bottom:b.y+h-6})}
const ghCropArt=[[0,23,17],[27,69,57],[100,55,79],[159,62,75],[225,89,84],[318,56,60]],ghCropIx={Berry:1,Emberpod:2,Glowcap:3,Snowroot:4,Starmelon:5}
const ghTools=[['Watering can',79],['Hoe',165],['Shears',243],['Seeds',322],['Berries',401],['Lantern',480]]
let ghSplash=null,ghMark=null,ghMarkUntil=0
// A new greenhouse has one row of grow soil; the workbench's Greenhouse, Botanical dome and Autonomous hydroponics
// upgrades each add a row. A row that already holds a crop (older saves) stays open.
function ghRowCount(){let n=1+!!s.up?.green+!!s.up?.dome+!!s.up?.hydro;for(let i=0;i<ghIds.length;i++)if(s.plots?.[ghIds[i]]!==undefined)n=Math.max(n,Math.floor(i/3)+1);return Math.min(4,n)}
function ghPlots(){let rows=ghRowCount();return ghIds.map((id,n)=>{let row=Math.floor(n/3),j=n%3,b=ghBeds[row],w=(b.r-b.l)/3;return {id,n,row,x:b.l+(j+.5)*w,w,top:b.top,bottom:b.bottom}}).filter(p=>p.row<rows)}
// Walls kept to the art: beds, the grow console, the tank's bowl and the tank, the front corner ferns.
function ghObstacles(){
 return [...ghBeds.slice(0,ghRowCount()).map(b=>[b.x+6,b.x+b.w-6,b.top,b.bottom]),[172,241,0,162],[232,258,0,180],[268,331,0,177],[0,50,266,320],[549,600,266,320]]
}
function greenStand(x,y){
 return x>=20&&x<=580&&y>=153&&y<=314&&!ghObstacles().some(([l,r,t,b])=>x>l-3&&x<r+3&&y>t-3&&y<b+3)
}
function ghGap(x,y,l,r,t,b){return Math.hypot(Math.max(l-x,x-r,0),Math.max(t-y,y-b,0))}
function greenTarget(){
 let x=s.x,y=s.y
 if(y>=302&&Math.abs(x-ghDoor[0])<42)return 'Exit'
 if(ghGap(x,y,268,331,150,177)<16)return 'Tank'
 if(ghGap(x,y,172,241,150,162)<16)return 'Console'
 let best=22,hit=null
 for(let p of ghPlots()){
 let d=ghGap(x,y,p.x-p.w/2,p.x+p.w/2,p.top,p.bottom)
 if(!side&&(up?p.bottom<=y:p.top>=y))d-=7
 if(d<best){best=d;hit=p}
 }
 return hit
}
// Crops: Frostberry plus four Cryvora crops (art: tools/crop_art.py). Seeds are items; s.crop[bed] names the crop
// growing in a bed (Frostberry when unset). grow = seconds from watering to ripe; a Cryvora day is dayLen seconds.
const crops={
 Berry:{name:'Frostberry',seed:'Seed',grow:90,yield:3},
 Emberpod:{name:'Emberpod',seed:'EmberSeed',grow:150,yield:3,row:2},
 Glowcap:{name:'Glowcap',seed:'GlowSeed',grow:180,yield:3,row:0},
 Snowroot:{name:'Snowroot',seed:'RootSeed',grow:240,yield:2,row:1},
 Starmelon:{name:'Starmelon',seed:'MelonSeed',grow:360,yield:1,row:3}}
const seedCrop=Object.fromEntries(Object.entries(crops).map(([k,c])=>[c.seed,k]))
function cropOf(i){return s.crop?.[i]||'Berry'}
function seedsHeld(){return Object.keys(crops).filter(k=>s[crops[k].seed]>0)}
function timeLeft(n){n=Math.ceil(n);return n<60?n+'s':Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s'}
function ghVerb(p){
 let v=s.plots[p.id],n=crops[cropOf(p.id)].name
 return v===undefined?'Plant seed':v===-1?'Water '+n:v>s.t?n+' · '+timeLeft(v-s.t):'Harvest '+n
}
function enterGreenhouse(){
 Object.assign(s,{inside:'greenhouse',x:ghDoor[0],y:ghDoor[1]});sfx('door')
 if(s.Sprinkler)irrigate()
 px=s.x+23;py=s.y;keys={};prints=[];moving=side=false;up=true;mark=walk=null;path=[]
 say('Greenhouse · E beside a bed to plant, water and harvest')
 save();draw()
}
function plantCrop(i,k){
 let c=crops[k];if(!(s[c.seed]>0))return say('No '+c.name.toLowerCase()+' seeds left.')
 s[c.seed]--;s.crop??={};if(k==='Berry')delete s.crop[i];else s.crop[i]=k
 s.plots[i]=s.Sprinkler?s.t+growth(i):-1;sfx('plant')
 say(c.name+' planted'+(s.Sprinkler?' and irrigated · ripe in '+timeLeft(growth(i)):'! Press E again to water.'))
 if(ghMark===i)ghMark=null
 save()
}
function tend(i){
 let p=s.plots[i]
 if(p===undefined){
  let have=seedsHeld(),held=seedCrop[hotbar()[s.hot??0]]
  if(!have.length)return say('No seeds · harvest a ripe bed or trade at the Mossburrow market.')
  if(have.includes(held)||have.length===1)return plantCrop(i,have.includes(held)?held:have[0])
  return openBox('Plant a seed','Which crop goes in this bed?<br><small>Tip · select a seed on the hotbar to plant it straight away.</small>',[...have.map(k=>[crops[k].name+' ×'+s[crops[k].seed]+' · '+timeLeft(crops[k].grow*(s.res?.growth?.6:1)),()=>plantCrop(i,k)]),['Back']])
 }
 else if(p===-1){if(!s.Water)return say('No water · melt blue ice at the tank or press C.');s.Water--;s.plots[i]=s.t+growth(i);ghSplash={i,t:tm};sfx('water');say('Watered • ripe in '+timeLeft(growth(i))+'.')}
 else if(p>s.t)return say(crops[cropOf(i)].name+' growing • '+timeLeft(p-s.t)+' left')
 else{
  let k=cropOf(i),c=crops[k],n=c.yield*(s.res?.dome||s.up?.dome?2:1)
  delete s.plots[i];if(s.crop)delete s.crop[i]
  s[k]+=n;s[c.seed]+=2;sfx('harvest')
  say('Harvest • '+n+' '+(itemNames[k]||c.name).toLowerCase()+' and +2 seeds')
 }
 if(ghMark===i)ghMark=null
 save()
}
function greenAction(){
 let o=greenTarget()
 if(o==='Exit')return crossDoor(false)
 if(o==='Tank'){
 let per=recipes[0][1]
 if(!s.Ice)return openBox('Meltwater tank','Water '+s.Water+'<br><br>No blue ice to melt. Gather it outside on Cryvora.',[['Back']])
 return openBox('Meltwater tank','Each blue ice melts into '+per+' water.<br><br>Ice '+s.Ice+'   ·   Water '+s.Water,[['Melt 1 ice',()=>{makeRecipe(0,1);say('+'+per+' water')}],...(s.Ice>1?[['Melt all '+s.Ice+' ice',()=>{let n=s.Ice;makeRecipe(0,n);say('+'+n*per+' water')}]]:[]),['Back']])
 }
 if(o==='Console'){
 let v=ghPlots().map(p=>s.plots[p.id])
 return openBox('Grow monitor','Greenhouse beds · '+ghRowCount()+' of 4 rows'+(ghRowCount()<4?' (the lab workbench adds more)':'')+'<br>Ready to harvest · '+v.filter(p=>p!==undefined&&p>=0&&p<=s.t).length+'<br>Growing · '+v.filter(p=>p>s.t).length+'<br>Need water · '+v.filter(p=>p===-1).length+'<br>Empty · '+v.filter(p=>p===undefined).length+'<br><br>Seeds '+s.Seed+'   ·   Water '+s.Water+'   ·   Frostberries '+s.Berry,[['Field journal',atlas],['Upgrades',()=>upgrades()],['Back']])
 }
 if(o)return tend(o.id)
 say('Move beside a bed, the tank or the console.')
}
function greenScan(){
 let list=ghPlots(),v=p=>s.plots[p.id]
 let pick=list.find(p=>v(p)!==undefined&&v(p)>=0&&v(p)<=s.t)||(s.Water&&list.find(p=>v(p)===-1))||(seedsHeld().length&&list.find(p=>v(p)===undefined))
 if(pick){ghMark=pick.id;ghMarkUntil=tm+6;return say('P.I.P. • '+ghVerb(pick)+' here. Follow the gold marker.')}
 if(list.some(p=>v(p)===-1))return say('P.I.P. • Thirsty beds! Melt blue ice at the tank.')
 let next=list.map(v).filter(p=>p>s.t).sort((a,b)=>a-b)[0]
 say(next?'P.I.P. • Everything is growing. Next harvest in '+Math.ceil(next-s.t)+'s.':'P.I.P. • No seeds left. Harvest beds to collect more.')
}

// Keep species silhouettes and growth cues legible at plot scale.
function cropPlant(row,x,y,stage){
 g.save();g.translate(x,y)
 let size=[.35,.57,.8,1][stage]
 g.scale(size,size)
 oval(0,0,18,3,'#24152588')
 if(stage===3&&row===undefined){
  g.drawImage(A.furniture,994,94,203,68,-21,-17,42,17)
  g.drawImage(A.furniture,1045,93,104,66,-12,-28,24,16)
 }else if(stage===3&&row===0){
  g.drawImage(A.furniture,995,201,203,61,-22,-17,44,17)
  g.drawImage(A.furniture,1020,205,70,54,-10,-29,20,16)
 }else{
  D(-1,-21,2,21,'#92b84c')
  for(let i=0;i<5;i++){
   g.save();g.translate(0,-4-i*3);g.rotate((i%2?1:-1)*(1.1-i*.16))
   oval(0,-7,6,10,'#172a26');oval(0,-7,5,9,row===1?'#56c6af':'#619024')
   oval(-1,-10,3,5,row===1?'#bbffff':'#acdb45');D(0,-12,1,12,'#33542c')
   g.restore()
  }
  if(stage===3){
   let [body,light]=[['#387fc9',T],['#9250bc','#f0baff'],['#df4319','#ffc240'],['#3d3a9a','#908aff']][row]
   for(let i of (row===3?[0]:[-9,6])){
    let r=row===3?12:7,b=i>0?-14:-9
    oval(i,b,r+1,r+1,N);oval(i,b,r,r,body);oval(i-2,b-2,r*.65,r*.7,light)
    oval(i-3,b-4,2,1,W)
    if(row===3)for(let j of [-6,0,6])D(j,b-8,1,16,'#babaff')
   }
  }
 }
 g.restore()
}
// The next bed spot (its floor markers are in the room art) gets a note once the rest are built.
function ghEmptyRow(row){
 if(row===ghRowCount()){let b=ghBeds[row];label(b.x+b.w/2,b.soil-6,'Workbench upgrade · new bed')}
}
function ghCrop(i,x,y,k=1){let [sx,w,h]=ghCropArt[i];g.drawImage(A.gh_crops,sx,0,w,h,x-w/4*k,y-h/2*k+3,w/2*k,h/2*k)}
function ghBed(row){
 let b=ghBeds[row]
 g.drawImage(A.gh_beds,b.sx,0,b.sw,b.sh,b.x,b.y,b.w,b.sh/2)
 for(let p of ghPlots().filter(p=>p.row===row)){
  let v=s.plots[p.id];if(v===undefined)continue
  if(v>0){g.fillStyle='rgba(22,10,6,.32)';g.fillRect(p.x-p.w/2+2,b.soil-6,p.w-4,12)}
  let st=v<0?0:v<=s.t?3:(v-s.t)/growth(p.id)<.45?2:1,i=ghCropIx[cropOf(p.id)]??1
  for(let k of [-1,1]){let x=p.x+k*p.w*.24,y=b.soil+(k<0?-1:1)
   if(st<2)ghCrop(0,x,y,st?1.4:1);else ghCrop(i,x,y,st===2?.62:1)}
  if(st===3&&Math.sin(tm*5+p.n)>.6)D(p.x+Math.sin(p.n*3)*20,b.soil-34+Math.cos(tm*2+p.n)*3,2,2,W)
 }
 if(s.Sprinkler)for(let j=0;j<6;j++){let r=(j*.37+tm*.8)%1;D(b.l+10+j*(b.r-b.l-20)/5+Math.sin(tm*3+j)*4,b.soil-4-r*14,2,2,'rgba(80,245,237,'+(.6*(1-r))+')')}
}
function ghBubble(p){
 let v=s.plots[p.id],wet=v===undefined?0:v===-1?0:4
 let grow=v===undefined?0:v===-1?1:v<=s.t?4:1+Math.min(2,Math.floor(3*(1-(v-s.t)/growth(p.id))))
 let x=Math.round(p.x),y=p.top<s.y?p.top-36:p.bottom+3
 D(x-34,y,68,14,'#0d1630');D(x-33,y+1,66,12,'#18264a');D(x-34,y,68,1,'#c9b48a');D(x-34,y+13,68,1,'#c9b48a')
 if(p.top<s.y)poly('#0d1630',x-4,y+14,x+4,y+14,x,y+18);else poly('#0d1630',x-4,y,x+4,y,x,y-4)
 poly('#62d4ff',x-28,y+3,x-31,y+8,x-25,y+8);oval(x-28,y+8,3,3,'#62d4ff')
 for(let j=0;j<4;j++)D(x-22+j*6,y+4,5,6,j<wet?'#3fb6ff':v===-1&&Math.sin(tm*6)>0?'#7a2f3a':'#33405e')
 D(x+4,y+6,2,6,'#7dffb0');poly('#7dffb0',x+5,y+7,x+1,y+3,x+4,y+3);poly('#7dffb0',x+5,y+7,x+9,y+3,x+6,y+3)
 for(let j=0;j<4;j++)D(x+12+j*6,y+4,5,6,j<grow?(grow===4?'#9bff6b':'#46c75a'):'#33405e')
 label(x,p.top<s.y?y-3:y+29,'E · '+ghVerb(p))
}
function ghHotbar(target){
 let active=target&&typeof target==='object'?({'Plant seed':3,'Water':0,'Harvest':2})[ghVerb(target)]:target==='Tank'?0:-1
 let x0=209,y0=307
 D(x0-4,y0-4,190,34,'#0b1229e6');D(x0-4,y0-4,190,1,'#c9b48a');D(x0-4,y0+29,190,1,'#c9b48a')
 ghTools.forEach(([name,sx],k)=>{
 let x=x0+k*31
 D(x,y0,28,26,k===active?'#ffd36b':'#8f8166');D(x+1,y0+1,26,24,'#131c38')
 g.drawImage(A.craft,sx+11,778,57,52,x+2,y0+2,24,22)
 let n=[s.Water,null,null,s.Seed,s.Berry,null][k]
 if(n!==null){D(x+15,y0+16,13,10,'#0b1229');g.font='bold 8px monospace';g.textAlign='right';g.fillStyle=n?W:'#8b93ad';g.fillText(n,x+27,y0+24)}
 if(k===active){D(x-1,y0-1,30,1,'#ffe9a8');D(x-1,y0+26,30,1,'#ffe9a8')}
 })
}
function greenDraw(){
 roomOpen.hidden=true
 let night=nightLevel(),target=greenTarget()
 D(0,0,600,340,'#141a33');g.drawImage(A.gh_room,0,0,600,337.5)
 for(let r=0;r<4;r++)if(r>=ghRowCount())ghEmptyRow(r)
 let things=[...ghBeds.map((b,r)=>[b.bottom,()=>{if(r<ghRowCount())ghBed(r)}]),[s.y,()=>{g.save();g.translate(s.x,s.y);g.scale(ghHeroK,ghHeroK);g.translate(-s.x,-s.y);hero(s.x,s.y);g.restore()}]]
 things.sort((a,b)=>a[0]-b[0]).forEach(t=>t[1]())
 if(ghSplash){
 let p=ghPlots().find(o=>o.id===ghSplash.i),k=(tm-ghSplash.t)/1.1
 if(!p||k>1)ghSplash=null
 else for(let j=0;j<14;j++){let f=(j/14+k*2)%1,sx=s.x+(s.x<p.x?10:-10),sy=s.y-30;D(sx+(p.x-sx)*f,sy+(p.top+8-sy)*f-Math.sin(f*3.14)*16,2,2,j%2?T:'#b9f7ff')}
 }
 D(0,0,600,340,'rgba(19,18,92,'+night*.22+')')
 if(target&&typeof target==='object')ghBubble(target)
 if(ghMark!==null&&tm<ghMarkUntil){let p=ghPlots().find(o=>o.id===ghMark);if(p&&p!==target)label(p.x,p.top-24+Math.sin(tm*4)*2,'▼ '+ghVerb(p))}
 if(target&&typeof target!=='object')label(s.x,s.y-58,'E · '+(target==='Exit'?'Exit to Cryvora':target==='Tank'?'Meltwater tank':target==='Console'?'Grow monitor':ghVerb(target)))
 clock.textContent='CRYVORA / GREENHOUSE'
 vitals.textContent='O₂ 100%   FOOD '+Math.ceil(s.food)+'%'
 goal.textContent=goalLine()
 bag.textContent=['Ice','Scrap','Crystal','Seed','Water','Berry'].map(k=>k+' '+s[k]).join('  ')+(s.Drill?'  ⚒':'')
 tip.textContent=tm<until?msg:guideActive()?guideHint():'E · Plant, water and harvest    Q · P.I.P.    Exit at the striped doorway'
}
