// The workbench, in the laboratory (the old workshop building is gone). It upgrades the camp's buildings and
// machinery on the navy upgrade trees from Nick's workshop art (assets/bench.png, tools/bench_art.py), shown over
// the live game, and it is where the P-7 pulse carbine is crafted. Upgrades live in s.up.
const benchPlans=[
 // key, name, cost, effect, hotspot [x,y,w,h] on bench.png, needs
 ['green','Greenhouse',{Scrap:4,Crystal:2,Glowcap:2},'Grow lamps and a second row of grow soil · every crop ripens 20% faster',[32,321,269,178]],
 ['quarters','Living quarters',{Scrap:6,Ice:4,Stew:1},'Sleeping restores full health and stamina, and indoor O₂ refills twice as fast',[323,321,271,178]],
 ['dome','Botanical dome',{Scrap:8,Crystal:4,Prism:1,Starmelon:1},'A third row of grow soil, and every greenhouse harvest gives twice as much',[62,546,497,207],['green','quarters']],
 ['irrig','Irrigation',{Scrap:3,Ice:3},'A sprinkler waters every planted bed automatically',[658,324,265,176]],
 ['purif','Purifier',{Scrap:4,Crystal:2},'Each ice melts into 4 water instead of 2',[934,324,272,176]],
 ['hydro','Autonomous hydroponics',{Scrap:8,Crystal:4,Core:1},'A fourth row of grow soil, and every crop ripens 35% faster (stacks with grow lamps)',[674,546,522,207],['irrig','purif']]
]
function upBuilt(k){return k==='irrig'?!!(s.up?.irrig||s.Sprinkler):!!s.up?.[k]}
function applyUpgrades(){let w=recipes.find(r=>r[0]==='Water');if(w)w[1]=s.up?.purif?4:2}
function upgradeGrowth(){return (s.up?.green?.8:1)*(s.up?.hydro?.65:1)}
// The workbench screen, in the same framed-panel style as the inventory and crafting screens, over the live game.
// Each upgrade is a card with its picture from Nick's tree art; the panel below shows the selected one's cost.
const benchRoots={green:['Seed shelter','Your habitat · online',[176,122,270,175]],irrig:['Hand pump','The meltwater tank · online',[789,122,270,175]]}
let benchSel='green'
// Nick's art has a label and a badge along the bottom of each picture; the cards show only the building above them.
function benchCrop([x,y,w,h]){return [x,y,w,Math.round(h*.66)]}
// One building picture, fitted inside the given area without stretching.
function benchImg(x,y,mw,mh,rect){
 let [px,py,pw,ph]=benchCrop(rect),k=Math.min(mw/pw,mh/ph),w=pw*k,h=ph*k
 let e=box(x+(mw-w)/2,y+(mh-h)/2,w,h,'',null,'crop');e.style.pointerEvents='none'
 Object.assign(e.style,{backgroundImage:'url('+images.bench+')',backgroundRepeat:'no-repeat',imageRendering:'pixelated',backgroundSize:1239/pw*100+'% '+857/ph*100+'%',backgroundPosition:px/(1239-pw)*100+'% '+py/(857-ph)*100+'%'})
 return e
}
function benchCard(x,y,w,h,rect,label,badge,cls,fn){
 let c=box(x,y,w,h,'',null,'icell bCard '+cls),el=hit(x,y,w,h,label,fn,cls.includes('sel')?'active':'')
 benchImg(x+6,y+6,w-12,h-36,rect)
 box(x,y+h-30,w,28,label,null,'bLabel')
 if(badge)box(x+w-34,y+6,28,28,badge,null,'benchBadge small'+(badge==='✓'?' lit':badge==='🔒'?' locked':''))
 return el
}
function workbench(note=''){
 liveScreen(1185,897);view='bench'
 box(40,92,1105,500,'',null,'jPanel')
 box(392,62,400,58,'⚒  WORKBENCH',null,'bTitle')
 box(830,21,200,48,'⚒ CRAFTING (C)',()=>{qty=1;craftScreen(s.Carbine?3:4,s.Carbine?'':'Workbench · the P-7 pulse carbine is built here')},'close')
 box(1040,21,130,48,'× BACK',closeView,'close')
 for(let [side,ox,title,root,keys] of [[0,64,'🌱  HABITATS','green',['green','quarters','dome']],[1,606,'⚙  MACHINERY','irrig',['irrig','purif','hydro']]]){
  box(ox,132,516,36,title,null,'bHead')
  let [rn,rt,rpic]=benchRoots[root]
  benchCard(ox+183,176,150,112,rpic,rn,'✓','',()=>workbench(rn+' · '+rt))
  let pos=[[ox+40,318,170,118],[ox+306,318,170,118],[ox+143,452,230,122]]
  box(ox+257,288,2,16,'',null,'bLine');box(ox+125,302,268,2,'',null,'bLine');box(ox+125,302,2,16,'',null,'bLine');box(ox+391,302,2,16,'',null,'bLine')
  box(ox+125,436,268,2,'',null,'bLine');box(ox+257,436,2,16,'',null,'bLine')
  keys.forEach((k,i)=>{
   let P=benchPlans.find(q=>q[0]===k),[,name,cost,effect,pic,needs]=P,built=upBuilt(k),locked=needs&&!needs.every(upBuilt),[x,y,w,h]=pos[i]
   benchCard(x,y,w,h,pic,name,built?'✓':locked?'🔒':canPay(cost)?'+':'',benchSel===k?'sel':'',()=>{benchSel=k;workbench()})
  })
 }
 // The detail panel: picture, effect, what it costs against what you carry, and Install.
 let P=benchPlans.find(q=>q[0]===benchSel)||benchPlans[0],[k,name,cost,effect,pic,needs]=P,built=upBuilt(k),locked=needs&&!needs.every(upBuilt),ok=canPay(cost)
 box(40,610,1105,250,'',null,'jPanel')
 let pv=box(70,632,250,200,'',null,'icell');pv.style.pointerEvents='none'
 benchImg(78,640,234,184,pic)
 box(350,630,520,40,name.toUpperCase()+(built?' · ONLINE':locked?' · LOCKED':''),null,'bName')
 box(350,672,770,56,'',null,'bText').innerHTML='<span>'+(note?'<b>'+note+'</b><br>':'')+effect+(locked?'<br><i>Install both upgrades above it first.</i>':'')+'</span>'
 Object.entries(cost).forEach(([a,n],i)=>{let x=350+i*150,have=s[a]||0;box(x,740,140,96,'',null,'icell'+(have>=n?'':' dim'));tileArt(a,x+30,744,80,58);box(x,806,140,28,(itemNames[a]||a)+' '+Math.min(have,n)+'/'+n,null,'bCost'+(have>=n?' ok':''))})
 if(!built&&!locked)box(960,764,170,64,ok?'INSTALL':'NEED MORE',ok?()=>{
  pay(cost);s.up??={};s.up[k]=true
  if(k==='irrig'){s.Sprinkler=1;irrigate()}
  applyUpgrades();sfx('craft');save();workbench(name+' installed')
 }:()=>say('Gather more materials for '+name.toLowerCase()),ok?'bInstall':'bInstall off')
}
// The bench itself: the concept-art workbench (assets/gear.png's workshop interior), standing mid-room in the lab.
function drawLabBench(){
 let a=A.gear;if(!a?.width)return
 let sc=1.5,x=300,y=192,y0=214
 oval(x,y-2,78,7,'#1e1a3055')
 g.save();g.imageSmoothingEnabled=false
 g.drawImage(a,57,y0+37,87,35,x-43.5*sc,y-(112-37)*sc,87*sc,35*sc)   // pegboard with tools and screen
 g.drawImage(a,51,y0+71,100,33,x-50*sc,y-(112-71)*sc,100*sc,33*sc)   // the bench and its drawers
 g.restore()
 if(!panel.hidden&&(view==='crafting'||view==='bench')&&Math.sin(tm*14)>0)for(let k=0;k<4;k++)D(x+30+((tm*60+k*17)%40),y-70-((tm*30+k*9)%20),2,2,'#ffd36b')
}
