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
function workbench(note='Select an available upgrade.'){
 screenArt('bench',1239,857);panel.className='picture live';view='bench'
 box(110,10,440,40,'WORKBENCH · UPGRADES',null,'benchTitle')
 box(860,0,180,34,'⚒ CRAFT',()=>{qty=1;craftScreen(s.Carbine?3:4,s.Carbine?'':'Workbench · the P-7 pulse carbine is built here')},'close')
 box(1050,0,180,34,'× BACK',closeView,'close')
 let info=box(74,800,700,40,note.toUpperCase(),null,'benchInfo')
 hit(1108,795,126,48,'Back',closeView)
 hit(176,122,270,175,'Seed shelter',()=>{info.textContent='SEED SHELTER · YOUR HABITAT · ONLINE'})
 hit(789,122,270,175,'Hand pump',()=>{info.textContent='HAND PUMP · THE MELTWATER TANK · ONLINE'})
 for(let [k,name,cost,effect,[x,y,w,h],needs] of benchPlans){
  let built=upBuilt(k),locked=needs&&!needs.every(upBuilt),costText=Object.entries(cost).map(([a,n])=>n+' '+(itemNames[a]||a).toLowerCase()).join(' + ')
  let hint=built?name+' · online · '+effect:locked?name+' · build both upgrades above it first':name+' · '+costText
  box(x+w-53,y+h-79,49,50,built?'✓':locked?'🔒':'+',null,built?'benchBadge lit':locked?'benchBadge locked':'benchBadge')
  let b=hit(x,y,w,h,name,()=>{
   if(built||locked){info.textContent=hint.toUpperCase();return}
   let ok=canPay(cost),have=Object.entries(cost).map(([a,n])=>(itemNames[a]||a)+' '+Math.min(n,s[a]||0)+'/'+n).join(' · ')
   openBox(name,effect+'<br><br>'+have+(ok?'':'<br><br>Gather more materials.'),[...(ok?[['Install',()=>{
    pay(cost);s.up??={};s.up[k]=true
    if(k==='irrig'){s.Sprinkler=1;irrigate()}
    applyUpgrades();sfx('craft');save();workbench(name+' installed')
   }]]:[]),['Back',()=>workbench()]])
  })
  b.onfocus=b.onmouseenter=()=>info.textContent=hint.toUpperCase()
 }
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
