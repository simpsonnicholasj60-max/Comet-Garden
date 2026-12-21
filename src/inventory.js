const slots={Drill:0,Water:2,Core:4,Seed:5,Berry:10,Crystal:13,Scrap:16,Ice:17,Sprinkler:3}
const details={Drill:'Doubles resource yield',Water:'Waters a planted bed',Core:'Powers the Hopper',Seed:'Plant in an empty bed',Berry:'F restores 45 food',Crystal:'Used in power systems',Scrap:'Build equipment',Ice:'Melt into water',Sprinkler:'Waters every bed'}
function crop(x,y,w,h,sx,sy,ew,eh){
 let e=box(x,y,w,h,'',null,'crop')
 e.style.backgroundImage='url('+images.craft+')'
 e.style.backgroundSize=1752/ew*100+'% '+897/eh*100+'%'
 e.style.backgroundPosition=sx/(1752-ew)*100+'% '+sy/(897-eh)*100+'%'
 return e
}
function tileArt(k,x,y,w,h){
 let j=slots[k]
 if(k==='Sprinkler')return crop(x,y,w,h,1302,309,223,178)
 return crop(x,y,w,h,661+(j%5)*104,252+Math.floor(j/5)*77,78,j<5?62:49)
}
// Inventory (I, G): the character's equipment on the left, items on the right. Crafting (C) is its own screen.
// Both are cut from assets/craft.png: inventory shows its left two panels, crafting its right panel.
let equipSel='Wrist'
function inventoryScreen(slot=equipSel,notice=''){
 guideSeen('craft');equipSel=slot
 screenArt('craft',1185,897);view='inventory'
 panel.style.backgroundSize=1752/1185*100+'% 100%';panel.style.backgroundPosition='left center'
 box(1040,21,130,48,'× BACK',back,'close')
 box(830,21,200,48,'⚒ CRAFTING (C)',()=>craftScreen(3),'close')
 equipPanel()
 let o=600,groups=['All','Seeds','Tools','Minerals','Food','Machines','Owned']
 let allowed=[Object.keys(slots),['Seed'],['Drill','Water'],['Ice','Scrap','Crystal'],['Berry'],['Core','Sprinkler'],Object.keys(slots).filter(k=>s[k])][filter]
 groups.forEach((n,j)=>hit(o+51+j*74,185,73,49,n,()=>{filter=j;inventoryScreen()},filter===j&&j?'active':''))
 if(!allowed.includes(item))item=allowed[0]
 for(let j=0;j<25;j++){
 let k=Object.keys(slots).find(a=>slots[a]===j),x=o+54+j%5*104.3,y=247+Math.floor(j/5)*77.1
 if(!allowed.includes(k)){box(x,y,96,71,'',null,'ink').style.borderColor='#837e79';continue}
 if(k==='Sprinkler')tileArt(k,x+3,y+3,90,65)
 box(x+54,y+44,39,25,s[k],null,'num')
 hit(x,y,96,71,"Inspect "+k,()=>{item=k;inventoryScreen()},item===k?'active':'')
 }
 if(item!=='Berry'){
 box(o+60,669,490,159,'',null,'cover')
 if(item){tileArt(item,o+73,690,126,100);box(o+215,692,335,44,item.toUpperCase()+' × '+s[item]);box(o+215,743,335,60,details[item],null,'ink')}
 else box(o+84,703,442,81,'No matching items')
 }else box(o+480,674,70,31,'×'+s.Berry,null,'cover')
 if(notice)box(300,70,580,40,notice,null,'ink')
}
// The explorer and their gear slots, drawn over the art's left panel.
function equipPanel(){
 box(12,114,596,748,'',null,'equipFrame')
 box(170,124,280,46,'⛭  EQUIPMENT',null,'equipTitle')
 box(222,470,176,34,'',null,'pedestal')
 let fig=box(210,186,200,300,'',null,'figure')
 try{fig.style.backgroundImage='url('+A.gait.toDataURL()+')'}catch{}
 let slotsAt={Helmet:[28,196],Suit:[28,316],Pack:[28,436],Wrist:[422,196],Tool:[422,316],Boots:[422,436]}
 let list=gearSlots()
 for(let [slot,name,body,state] of list){
 let [x,y]=slotsAt[slot],el=hit(x,y,170,104,slot+' · '+name,()=>inventoryScreen(slot),'eslot '+state+(slot===equipSel?' active':''))
 el.innerHTML='<i>'+slot+'</i><b>'+name+'</b>'
 }
 let [slot,name,body,state]=list.find(r=>r[0]===equipSel)||list[2]
 let info=box(28,560,564,286,'',null,'einfo')
 info.innerHTML='<i>'+slot+'</i><b>'+name+'</b><span>'+body+'</span>'+(slot==='Wrist'&&s.tower?'<small>'+(lexicon()||'Talk to the inhabitants to record their words.')+'</small>':'')
 if(slot==='Wrist'&&state==='broken')box(150,770,320,54,'Repair · '+Object.entries(towerCost).map(([k,n])=>n+' '+k.toLowerCase()).join(' + '),()=>repairTower(true),hasTowerCost()?'lit':'ink')
}
function craftScreen(i=3,notice=''){
 guideSeen('craft')
 selected=i;screenArt('craft',560,897);view='crafting';panel.style.setProperty('--fs','3.1cqw')
 panel.style.backgroundSize=1752/560*100+'% 100%';panel.style.backgroundPosition='right center'
 box(0,0,8,897,'',null,'cover')
 box(400,21,140,48,'× BACK',back,'close')
 box(20,21,230,48,'🎒 INVENTORY (I)',()=>inventoryScreen(),'close')
 let o=-592,[k,q,cost]=recipes[i],built=k!=='Water'&&s[k]
 if(!i&&s.built?.[4])q=4
 ;[3,0,1,2,-1,-2].forEach((r,j)=>{
 let n=r<0?r===-1?'Upgrades':'Field journal':recipes[r][0]
 let x=o+622+j*85
 if(j){hit(x,186,83,55,n,r<0?r===-1?upgrades.bind(null,'Select an upgrade'):atlas:()=>{qty=1;craftScreen(r)},r===i?'active':'');box(x,232,83,19,r===-1?'Upgrades':r===-2?'Journal':n,null,'cover').style.cssText+=';font-size:2.4cqw;pointer-events:none'}
 else hit(x,185,88,57,n,()=>{qty=1;craftScreen(r)})
 })
 if(i!==3){
 box(o+621,258,506,257,'',null,'ink');tileArt(k,o+774,286,202,166)
 box(o+651,536,444,32,k.toUpperCase()+' × '+qty*q,null,'cover')
 }
 box(o+637,590,477,134,'',null,'cover')
 let costArray=Object.entries(cost)
 costArray.forEach(([a,n],j)=>{
 let x=o+(costArray.length===1?809:698+220*j)
 tileArt(a,x+14,596,103,70)
 box(x-28,669,190,53,a+' '+s[a]+' / '+n*qty,null,s[a]>=n*qty?'lit':'ink')
 })
 if(costArray.length===2)box(o+848,621,52,46,'+')
 box(o+668,766,80,40,qty,null,'cover')
 for(let j of [-1,1])hit(o+(j<0?642:750),759,43,54,j<0?'Less':'More',()=>{
 qty=i===0?Math.max(1,Math.min(99,qty+j)):1;craftScreen(i,i?'Single installation':'')
 })
 if(built)box(o+820,751,283,70,'INSTALLED',null,'lit')
 else hit(o+820,751,283,70,'Craft',()=>{
 if(!makeRecipe(i,qty))return craftScreen(i,'Gather more materials')
 qty=1;craftScreen(i,k+' crafted')
 })
 if(notice)box(20,74,520,38,notice,null,'ink')
}
// Older entry points.
function workshop(i=3,notice=''){return i===3&&!notice?inventoryScreen():craftScreen(i,notice)}
