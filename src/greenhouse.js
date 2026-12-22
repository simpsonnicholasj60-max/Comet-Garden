// Enterable greenhouse. Farming happens on the raised beds in here, styled after the Farming panel art.
// Plot keys reuse the ids of the old outdoor beds (2-7, 30-33) so existing crops carry over, plus 40 and 41.
const ghIds=[2,3,4,5,6,7,30,31,32,33,40,41],ghRows=[140,186,232,278],ghBedX=70,ghBedW=310,ghBedH=26,ghDoor=[505,314]
const ghStages=[[895,141,94,46],[1025,110,100,78],[1170,104,120,83],[1332,104,161,84]]
const ghTools=[['Watering can',79],['Hoe',165],['Shears',243],['Seeds',322],['Berries',401],['Lantern',480]]
let ghArt=null,ghCrops=null,ghSplash=null,ghMark=null,ghMarkUntil=0
// A new greenhouse has one row of grow soil; the workbench's Greenhouse, Botanical dome and Autonomous hydroponics
// upgrades each add a row. A row that already holds a crop (older saves) stays open.
function ghRowCount(){let n=1+!!s.up?.green+!!s.up?.dome+!!s.up?.hydro;for(let i=0;i<ghIds.length;i++)if(s.plots?.[ghIds[i]]!==undefined)n=Math.max(n,Math.floor(i/3)+1);return Math.min(4,n)}
function ghPlots(){let rows=ghRowCount();return ghIds.map((id,n)=>{let row=Math.floor(n/3),j=n%3,w=(ghBedW-8)/3,y=ghRows[row];return {id,n,row,x:ghBedX+4+(j+.5)*w,w,top:y,bottom:y+ghBedH}}).filter(p=>p.row<rows)}
function ghObstacles(){
 return [...ghRows.slice(0,ghRowCount()).map(y=>[ghBedX-9,ghBedX+ghBedW+9,y+4,y+ghBedH+2]),[518,572,150,194],[516,580,240,272],[8,46,182,204],[8,46,272,294]]
}
function greenStand(x,y){
 return x>=16&&x<=584&&y>=124&&y<=326&&!ghObstacles().some(([l,r,t,b])=>x>l-3&&x<r+3&&y>t-3&&y<b+3)
}
function ghGap(x,y,l,r,t,b){return Math.hypot(Math.max(l-x,x-r,0),Math.max(t-y,y-b,0))}
function greenTarget(){
 let x=s.x,y=s.y
 if(y>=306&&Math.abs(x-ghDoor[0])<38)return 'Exit'
 if(ghGap(x,y,516,574,140,194)<18)return 'Tank'
 if(ghGap(x,y,514,582,232,272)<18)return 'Console'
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

// Static layers: steel and glass frame, tiled floor and back planters. Drawn once.
function ghPrepare(){
 ghArt=document.createElement('canvas');ghArt.width=1200;ghArt.height=680
 let keep=g;g=ghArt.getContext('2d');g.scale(2,2)
 let rnd=((n)=>()=>((n=n*16807%2147483647)/2147483647))(7)
 // glass tint and reflections
 D(0,0,600,118,'rgba(160,220,255,.10)')
 for(let i=0;i<7;i++)poly('rgba(255,255,255,.06)',40+i*90,0,62+i*90,0,22+i*90,118,0+i*90,118)
 // arched roof ribs between the mullions
 g.lineWidth=5;g.strokeStyle='#2a3049'
 for(let x=0;x<600;x+=100){g.beginPath();g.moveTo(x,52);g.quadraticCurveTo(x+50,-8,x+100,52);g.stroke()}
 g.lineWidth=2;g.strokeStyle='#7b86a6'
 for(let x=0;x<600;x+=100){g.beginPath();g.moveTo(x+2,50);g.quadraticCurveTo(x+50,-6,x+98,50);g.stroke()}
 D(0,0,600,5,'#262c44');D(0,5,600,1,'#6f7a99')
 for(let x=0;x<=600;x+=50){let w=x%100?3:6;D(x-w/2,0,w,118,'#2a3049');D(x-w/2,0,1,118,'#7884a4')}
 D(0,56,600,3,'#2a3049');D(0,56,600,1,'#7884a4')
 // hanging vines from the roof
 for(let v=0;v<16;v++){let x=8+rnd()*584,n=8+rnd()*26;for(let j=0;j<n;j++){D(x+Math.sin(j*.7+v)*2,6+j*2.4,3,3,j%3?'#3f8f3c':'#5cbf4b');if(j%4===1)D(x+(j%8?3:-3),6+j*2.4,3,2,'#78d35a')}}
 // floor tiles
 D(0,118,600,222,'#5d5874')
 for(let r=0;r*15+120<340;r++)for(let c=-1;c*24<600;c++){
 let x=c*24+(r%2)*12,y=120+r*15,t=rnd()
 D(x+1,y+1,22,13,t<.3?'#77728f':t<.65?'#6f6a87':'#68637f');D(x+1,y+1,22,1,'#8b86a3')
 if(t>.85)D(x+5+t*10,y+6,3,1,'#5a556f')
 }
 // warm pools of lamp light
 for(let x of [150,300,450]){let a=g.createRadialGradient(x,190,4,x,190,120);a.addColorStop(0,'#ffcf7a30');a.addColorStop(1,'#ffcf7a00');D(x-120,70,240,240,a)}
 // back ledge with planters
 D(0,112,600,8,'#3a3450');D(0,112,600,1,'#8c87a6')
 for(let x of [18,96,492,560]){
 D(x-18,96,36,18,'#5b351f');D(x-17,97,34,15,'#9a6236');D(x-17,97,34,2,'#c98b4e');D(x-17,108,34,2,'#6b4026')
 for(let j=0;j<9;j++)oval(x-12+j*3,92-Math.abs(4-j)*1.6-rnd()*4,5,5,j%2?'#3f8f3c':'#5cbf4b')
 if(x>400)for(let j=0;j<3;j++)oval(x-8+j*8,88,2,2,'#ff7a6b')
 }
 // side frame posts
 D(0,118,6,222,'#2a3049');D(594,118,6,222,'#2a3049');D(5,118,1,222,'#7884a4');D(594,118,1,222,'#7884a4')
 // drain grate
 D(430,284,26,16,'#2b2840');for(let j=0;j<5;j++)D(433+j*5,287,2,10,'#151324')
 // doorway with hazard stripes
 D(462,326,86,14,'#232a40')
 g.save();g.beginPath();g.rect(466,329,78,11);g.clip()
 for(let x=440;x<560;x+=12)poly('#f3b43a',x,340,x+6,340,x+16,329,x+10,329)
 g.restore()
 D(456,320,8,20,'#e9dcc0');D(546,320,8,20,'#e9dcc0');D(457,325,6,3,T);D(547,325,6,3,T)
 g=keep
}
function ghSky(){
 let dark=nightLevel()
 g.drawImage(A.home,438,60,803,158,0,0,600,118)
 D(0,0,600,118,'rgba(9,8,67,'+(.38*dark)+')')
 if(storm())D(0,0,600,118,'#cceeff66')
 if(pref.snow)for(let i=0;i<(storm()?150:26);i++)D((i*79+tm*(storm()?111:9))%600,(i*17+tm*(storm()?48:12))%112,storm()?4:1,1,'#e3fbffcc')
}
// The journal art sits on a dark panel; key that colour out so the crops stand in the soil.
function ghCut(){
 ghCrops=ghStages.map(([x,y,w,h])=>{
 let a=document.createElement('canvas');a.width=w;a.height=h;let b=a.getContext('2d');b.drawImage(A.journal,x,y,w,h,0,0,w,h)
 let f=b.getImageData(0,0,w,h),d=f.data
 for(let i=0;i<d.length;i+=4){let gap=Math.hypot(d[i]-2,d[i+1]-29,d[i+2]-34);if(gap<24)d[i+3]=0;else if(gap<48)d[i+3]=Math.round((gap-24)/24*255)}
 b.putImageData(f,0,0);return a})
}
function ghPlant(x,y,stage,scale=1){
 if(!ghCrops)ghCut()
 let w=[16,21,27,30][stage]*scale,[,,cw,ch]=ghStages[stage]
 g.drawImage(ghCrops[stage],x-w/2,y-w*ch/cw+2,w,w*ch/cw)
}
function cropPlant(row,x,y,st){
 let sc=.78;g.imageSmoothingEnabled=false
 g.drawImage(A.cropstages,st*48,row*42,48,42,Math.round(x-24*sc),Math.round(y-36*sc+2),Math.round(48*sc),Math.round(42*sc))
}
// An unbuilt row: bare floor marks where the next bed will go once the workbench upgrade is installed.
function ghEmptyRow(row){
 let y=ghRows[row],x0=ghBedX,w=ghBedW,h=ghBedH
 for(let x=x0;x<x0+w;x+=14)D(x,y+h-6,7,1,'#9aa3b855')
 for(let x=x0;x<x0+w;x+=14)D(x,y+4,7,1,'#9aa3b833')
 D(x0,y+4,1,h-10,'#9aa3b833');D(x0+w-1,y+4,1,h-10,'#9aa3b833')
 if(row===ghRowCount())label(x0+w/2,y+h/2-4,'Workbench upgrade · new bed row')
}
function ghBed(row){
 let y=ghRows[row],x0=ghBedX,w=ghBedW,h=ghBedH
 oval(x0+w/2,y+h+1,w*.52,4,'#1e1a3055')
 D(x0,y,w,h,'#4a2a1c');D(x0+1,y+1,w-2,h-2,'#8a5530');D(x0+1,y+1,w-2,2,'#c4864c')
 for(let p of ghPlots().filter(p=>p.row===row)){
 let v=s.plots[p.id],l=p.x-p.w/2+1
 D(l,y+4,p.w-2,h-10,v>0?'#2c1a13':v===-1?'#6a4429':'#523422')
 for(let a=0;a<9;a++)D(l+4+a*11%(p.w-8),y+6+a*5%11,2,1,v>0?'#4a2f2299':'#3a2216aa')
 if(v===undefined)for(let a=0;a<3;a++)D(l+8,y+8+a*4,p.w-18,1,'#3c2418')
 }
 D(x0,y+h-6,w,6,'#6b3f22');D(x0,y+h-6,w,1,'#b07444');for(let a=1;a<6;a++)D(x0+a*w/6,y+h-5,1,5,'#4a2a1c')
 for(let ex of [x0-8,x0+w-2]){
 D(ex,y-3,10,h+3,'#4c5470');D(ex+1,y-2,8,h+1,'#9aa3b8');D(ex+2,y-1,2,h-1,'#dfe6f0')
 D(ex,y+2,10,3,O);D(ex,y+h-7,10,3,O);D(ex+1,y-5,8,3,'#353b52')
 }
 if(s.Sprinkler){D(x0+2,y+3,w-4,1,'#50f5ed99');for(let j=0;j<6;j++){let r=(j*.37+tm*.8)%1;D(x0+20+j*52+Math.sin(tm*3+j)*6,y+3-r*14,2,2,'rgba(80,245,237,'+(.6*(1-r))+')')}}
 for(let p of ghPlots().filter(p=>p.row===row)){
 let v=s.plots[p.id];if(v===undefined)continue
 let st=v<0?0:v<=s.t?3:(v-s.t)/growth(p.id)<.45?2:1,row=crops[cropOf(p.id)].row
 for(let k of [-1,1])row===undefined?ghPlant(p.x+k*p.w*.24,y+h-7,st,1.15):cropPlant(row,p.x+k*p.w*.24,y+h-7,st)
 if(st===3&&Math.sin(tm*5+p.n)>.6)D(p.x+Math.sin(p.n*3)*20,y-10+Math.cos(tm*2+p.n)*3,2,2,W)
 }
}
function ghTank(){
 let x=545
 oval(x,192,30,5,'#1e1a3055')
 D(519,184,52,10,'#3a3f55');D(519,184,52,1,'#8d96ae')
 D(527,104,36,82,'#3c4763');D(528,104,4,82,'#6f7c9c')
 oval(x,104,18,7,'#5b6684');oval(x,102,13,4,'#8d98b3');D(x-3,90,6,10,'#3c4763');D(x-5,88,10,3,O)
 let glow=.65+Math.sin(tm*2)*.15
 D(533,114,24,62,'#0d2a3d');D(535,116,20,58,'rgba(80,245,237,'+glow*.55+')');D(539,116,4,58,'rgba(220,255,255,.55)')
 for(let j=0;j<4;j++){let r=(tm*.5+j*.25)%1;oval(541+j*4,172-r*54,1.5,1.5,'#e0ffff')}
 D(527,110,36,3,O);D(527,178,36,3,O)
 poly('#b9f7ff',x,124,x-4,131,x+4,131);oval(x,132,4,4,'#b9f7ff');oval(x,132,2,2,'#2aa6c4')
 D(480,170,47,4,'#5d6680');D(480,170,47,1,'#a3acbf');D(470,166,12,12,'#4c5470');D(472,168,8,8,O)
}
function ghConsole(){
 let x=548
 oval(x,272,34,5,'#1e1a3055')
 D(518,236,60,36,'#c97a32');D(520,238,56,32,'#ecdfc2');D(520,264,56,6,'#d3c4a3')
 D(518,236,8,36,O);D(570,236,8,36,O)
 D(527,224,42,22,'#3a3f55');D(529,226,38,18,'#0f3445');D(530,227,36,16,'rgba(80,245,237,'+(.25+Math.sin(tm*3)*.08)+')')
 poly('#7dffb0',x,240,x-6,233,x-1,231);poly('#7dffb0',x,240,x+6,232,x+2,230);D(x-1,236,2,6,'#7dffb0')
 D(527,250,10,6,'#40c87a');D(541,250,10,6,'#f3b43a');D(555,250,10,6,'#ff6b6b')
}
function ghPlanter(y){
 D(10,y-20,36,22,'#5b351f');D(11,y-19,34,19,'#9a6236');D(11,y-19,34,2,'#c98b4e')
 for(let j=0;j<10;j++)oval(14+j*3.2,y-22-Math.abs(4.5-j)*1.8-(j*7%3)*2,5,6,j%2?'#3f8f3c':'#5cbf4b')
 for(let j=0;j<3;j++)D(18+j*9,y-32+j%2*3,3,8,'#2f7a35')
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
 if(!ghArt)ghPrepare()
 let night=nightLevel(),target=greenTarget()
 ghSky();g.drawImage(ghArt,0,0,600,340)
 let things=[...ghRows.map((y,r)=>[y+ghBedH,()=>r<ghRowCount()?ghBed(r):ghEmptyRow(r)]),[192,ghTank],[272,ghConsole],[204,()=>ghPlanter(204)],[294,()=>ghPlanter(294)],[s.y,()=>hero(s.x,s.y)]]
 things.sort((a,b)=>a[0]-b[0]).forEach(t=>t[1]())
 if(ghSplash){
 let p=ghPlots().find(o=>o.id===ghSplash.i),k=(tm-ghSplash.t)/1.1
 if(!p||k>1)ghSplash=null
 else for(let j=0;j<14;j++){let f=(j/14+k*2)%1,sx=s.x+(s.x<p.x?10:-10),sy=s.y-30;D(sx+(p.x-sx)*f,sy+(p.top+8-sy)*f-Math.sin(f*3.14)*16,2,2,j%2?T:'#b9f7ff')}
 }
 D(0,0,600,340,'rgba(19,18,92,'+night*.22+')')
 for(let x of [150,300,450]){
 D(x-1,0,2,20,'#1d2236');D(x-8,20,16,6,'#2a3049');D(x-6,26,12,4,'#ffcf6a');D(x-3,27,6,2,W)
 let a=g.createRadialGradient(x,30,1,x,30,48+night*20);a.addColorStop(0,'#ffcb5a88');a.addColorStop(1,'#ffcb5a00');D(x-70,-40,140,140,a)
 }
 if(target&&typeof target==='object')ghBubble(target)
 if(ghMark!==null&&tm<ghMarkUntil){let p=ghPlots().find(o=>o.id===ghMark);if(p&&p!==target)label(p.x,p.top-24+Math.sin(tm*4)*2,'▼ '+ghVerb(p))}
 if(target&&typeof target!=='object')label(s.x,s.y-58,'E · '+(target==='Exit'?'Exit to Cryvora':target==='Tank'?'Meltwater tank':target==='Console'?'Grow monitor':ghVerb(target)))
 clock.textContent='CRYVORA / GREENHOUSE'
 vitals.textContent='O₂ 100%   FOOD '+Math.ceil(s.food)+'%'
 goal.textContent=goalLine()
 bag.textContent=['Ice','Scrap','Crystal','Seed','Water','Berry'].map(k=>k+' '+s[k]).join('  ')+(s.Drill?'  ⚒':'')
 tip.textContent=tm<until?msg:guideActive()?guideHint():'E · Plant, water and harvest    Q · P.I.P.    Exit at the striped doorway'
}
