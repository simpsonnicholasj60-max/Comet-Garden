const slots={Drill:0,Water:2,Core:4,Seed:5,Berry:10,Crystal:13,Scrap:16,Ice:17,Sprinkler:3}
// Items from Mossburrow have their own icons in assets/items.png (40px each).
const extraItems={Spear:0,MossCake:1,Salve:2,Shard:3}
const kitIcons={Battery:0,Pylon:1,Wristmap:2}
// The four new crops and their seed pouches (assets/cropicons.png, tools/crop_art.py).
const cropIcons={Glowcap:0,Snowroot:1,Emberpod:2,Starmelon:3,GlowSeed:4,RootSeed:5,EmberSeed:6,MelonSeed:7}
// Meals, fish, machine goods and quest items (assets/goods.png, 40px each, tools/village_art.py).
const goodsIcons={Stew:0,Broth:1,Roast:2,Tart:3,Jam:4,DriedCap:5,Prism:6,Frostfin:7,Glassfish:8,Auroraeel:9,Rod:10,Chip:11,Chart:12,Trinket:13}
// Nick's painted item pictures (2026-12-27, assets/icons.png, 96px each, tools/item_icons.py) come first.
const newIcons={Seed:0,GlowSeed:1,RootSeed:2,EmberSeed:3,MelonSeed:4,Drill:5,Spear:6,Carbine:7,Battery:8,Rod:9,Core:10,Sprinkler:11,Pylon:12,Prism:13,Shard:14,Chip:15,Chart:16,Trinket:17,Wristmap:18,Berry:19,Glowcap:20,Snowroot:21,Emberpod:22,Starmelon:23,MossCake:24,Salve:25,Stew:26,Broth:27,Roast:28,Tart:29,Jam:30,DriedCap:31,Frostfin:32,Glassfish:33,Auroraeel:34,Water:35,Ice:36,Scrap:37,Crystal:38},newIconN=39
const itemNames={Stew:'Snowroot stew',Broth:'Glowcap broth',Roast:'Roast emberpod',Tart:'Starmelon tart',Jam:'Frostberry jam',DriedCap:'Dried glowcaps',Prism:'Prism',Frostfin:'Frostfin',Glassfish:'Glassfish',Auroraeel:'Aurora eel',Rod:'Bone fishing rod',Chip:'P.I.P.’s memory chip',Chart:'Star chart piece',Trinket:'Villager’s keepsake',Seed:'Frostberry seeds',GlowSeed:'Glowcap spores',RootSeed:'Snowroot seeds',EmberSeed:'Emberpod seeds',MelonSeed:'Starmelon seeds',Battery:'Power cell',Pylon:'Radar pylon',Wristmap:'Wrist map',MossCake:'Moss cake',Salve:'Healing salve',Shard:'Hive shard',Spear:'Shell spear',Drill:'M-1 mining drill',Carbine:'P-7 pulse carbine'}
// Concept-art gear (assets/gear.png, made by tools/gear_sheet.py): 104px icon cells along the top row.
const gearIcons={Drill:0,Carbine:1,TowerBroken:2,TowerPatched:3,Tower:4,Bench:5}
const details={Stew:'Eat · +100 food · Elder Oolu loves it',Broth:'Eat · +35 food and +50 O₂',Roast:'Eat · +25 food, full stamina, warm through blizzards',Tart:'Eat · +70 food and +60 health',Jam:'Eat · +40 food and +20 health · made in the jam jar',DriedCap:'Eat · +15 food and +30 O₂ · made on the drying rack',Prism:'A pressed crystal prism · the crystal carver loves these · trade at the market',Frostfin:'Eat · +30 food · caught ice fishing',Glassfish:'Eat · +45 food and +20 O₂ · bites at night',Auroraeel:'Eat · +60 food and +40 health · bites under the aurora',Rod:'Fish at the hole on Glimmer Glacier’s lake',Chip:'Bring it back to P.I.P.',Chart:'Part of a route off Cryvora',Trinket:'Return it to the villager who lost it',Glowcap:'Eat · +20 food and +35 O₂ · grows in 3 min',Snowroot:'Eat · +60 food · stew it in the galley for a full meal · grows in 4 min',Emberpod:'Eat · +15 food, full stamina, and warm through blizzards for a minute · grows in 2½ min',Starmelon:'Eat · +50 food and +40 health · grows in 6 min',GlowSeed:'Plant in an empty greenhouse bed · grows glowcaps',RootSeed:'Plant in an empty greenhouse bed · grows snowroots',EmberSeed:'Plant in an empty greenhouse bed · grows emberpods',MelonSeed:'Plant in an empty greenhouse bed · grows a starmelon',Battery:'Powers the pulse carbine · 10 shots per cell',Pylon:'Use it (hotbar) to plant a radar pylon · reveals the map and resources around it',Wristmap:'M opens the map',Carbine:'Weapon · Space fires a pulse bolt · reaches far',Drill:'Doubles resource yield',Water:'Waters a planted bed',Core:'Powers the Hopper',Seed:'Plant in an empty bed',Berry:'F restores 45 food',Crystal:'Used in power systems',Scrap:'Build equipment',Ice:'Melt into water',Sprinkler:'Waters every bed',Spear:'Weapon · Space strikes',MossCake:'Eat · restores 35 food',Salve:'Use · restores 50 health',Shard:'Trade at the Mossburrow market'}
const allItems=[...Object.keys(slots).sort((a,b)=>slots[a]-slots[b]),...Object.keys(extraItems),'Carbine','Battery','Pylon',...Object.keys(cropIcons),...Object.keys(goodsIcons)]
function itemArt(el,k){
 if(k in newIcons)return Object.assign(el.style,{backgroundImage:'url('+images.icons+')',backgroundRepeat:'no-repeat',backgroundSize:newIconN*100+'% 100%',backgroundPosition:newIcons[k]*100/(newIconN-1)+'% 0',imageRendering:''})
 if(k in cropIcons)return Object.assign(el.style,{backgroundImage:'url('+images.cropicons+')',backgroundRepeat:'no-repeat',backgroundSize:'800% 100%',backgroundPosition:cropIcons[k]*100/7+'% 0',imageRendering:'pixelated'})
 if(k in goodsIcons)return Object.assign(el.style,{backgroundImage:'url('+images.goods+')',backgroundRepeat:'no-repeat',backgroundSize:'1500% 100%',backgroundPosition:goodsIcons[k]*100/14+'% 0',imageRendering:'pixelated'})
 if(k in kitIcons)return Object.assign(el.style,{backgroundImage:'url('+images.kit+')',backgroundRepeat:'no-repeat',backgroundSize:'400% 100%',backgroundPosition:kitIcons[k]*100/3+'% 0',imageRendering:'pixelated'})
 if(k in gearIcons)return Object.assign(el.style,{backgroundImage:'url('+images.gear+')',backgroundRepeat:'no-repeat',backgroundSize:750/104*100+'% '+338/104*100+'%',backgroundPosition:gearIcons[k]*104/(750-104)*100+'% 0',imageRendering:'pixelated'})
 if(k in extraItems)return Object.assign(el.style,{backgroundImage:'url('+images.items+')',backgroundRepeat:'no-repeat',backgroundSize:'400% 100%',backgroundPosition:extraItems[k]*100/3+'% 0',imageRendering:'pixelated'})
 let j=slots[k],[sx,sy,ew,eh]=k==='Sprinkler'?[1302,309,223,178]:[661+(j%5)*104,252+Math.floor(j/5)*77,78,j<5?62:49]
 Object.assign(el.style,{backgroundImage:'url('+images.craft+')',backgroundRepeat:'no-repeat',backgroundSize:1752/ew*100+'% '+897/eh*100+'%',backgroundPosition:sx/(1752-ew)*100+'% '+sy/(897-eh)*100+'%',imageRendering:''})
}
function tileArt(k,x,y,w,h){
 if(k in newIcons||k in extraItems||k in gearIcons||k in kitIcons||k in cropIcons||k in goodsIcons){let m=Math.min(w,h);x+=(w-m)/2;y+=(h-m)/2;w=h=m}
 let e=box(x,y,w,h,'',null,'crop');itemArt(e,k);e.style.pointerEvents='none';return e
}
// Tools worn in an equipment slot (Tool, Weapon) leave the bag. s.off lists the ones taken off.
const wearSlot={Drill:'Tool',Spear:'Weapon',Carbine:'Weapon'}
// One weapon at a time: s.wield picks it, else the carbine, else the spear.
function weaponNow(){let w=s.wield;if(w&&s[w]>0&&!s.off?.[w])return w;return ['Carbine','Spear'].find(x=>s[x]>0&&!s.off?.[x])||null}
function worn(k){return s[k]>0&&!s.off?.[k]&&(wearSlot[k]!=='Weapon'||weaponNow()===k)}
function wear(k,on,cell){
 s.off=s.off||{};if(on){delete s.off[k];if(wearSlot[k]==='Weapon')s.wield=k}else s.off[k]=1
 let b=bagLayout();if(!on&&cell!=null&&!b[cell]){b[b.indexOf(k)]=null;b[cell]=k}
 equipSel=wearSlot[k];inventoryScreen(equipSel,(itemNames[k]||k)+(on?' equipped':' put in your pack'))
}
let dragGear=null
// The bag: 25 cells in s.bag holding item names. Items you run out of leave the bag; new ones take the first free cell.
function bagLayout(){
 let b=s.bag=Array.isArray(s.bag)&&s.bag.length===25?s.bag:Array(25).fill(null)
 for(let j=0;j<25;j++)if(b[j]&&!(s[b[j]]>0&&!(wearSlot[b[j]]&&worn(b[j]))))b[j]=null
 for(let k of allItems)if(s[k]>0&&!(wearSlot[k]&&worn(k))&&!b.includes(k)){let j=b.indexOf(null);if(j>=0)b[j]=k}
 return b
}
let moveFrom=null,dragFrom=null,dragHot=null
function moveItem(from,to){let b=bagLayout();if(from==null||from===to)return;[b[from],b[to]]=[b[to],b[from]];item=b[to]||item}
function cellClick(j){
 let b=bagLayout()
 if(moveFrom!=null){let k=b[moveFrom];moveItem(moveFrom,j);moveFrom=null;return inventoryScreen(equipSel,(itemNames[k]||k)+' moved')}
 if(b[j]){item=b[j];inventoryScreen()}
}
function setHotbar(n,k){
 let h=hotbar(),was=h.indexOf(k)
 if(h[n]===k){h[n]=null;return inventoryScreen(equipSel,(itemNames[k]||k)+' taken off the hotbar')}
 if(was>=0)h[was]=h[n]
 h[n]=k;inventoryScreen(equipSel,(itemNames[k]||k)+' → hotbar slot '+(n+1))
}
// Inventory (I, G): the character's equipment on the left, items on the right. Crafting (C) is its own screen.
// Both are cut from assets/craft.jpg: inventory shows its left two panels, crafting its right panel.
let equipSel='Helmet'
// Inventory and crafting float over the running game: the panel has no background, only the UI frames cut from the art.
function liveScreen(w,h){screenArt('craft',w,h);panel.style.backgroundImage='none';panel.className='picture live'}
function artPanel(x,y,sx,sy,w,h){
 let e=box(x,y,w,h,'',null,'artpanel')
 Object.assign(e.style,{backgroundImage:'url('+images.craft+')',backgroundSize:1752/w*100+'% '+897/h*100+'%',backgroundPosition:sx/(1752-w)*100+'% '+sy/(897-h)*100+'%'})
 return e
}
const bagTabs=[['All',null],['Garden',['Seed','GlowSeed','RootSeed','EmberSeed','MelonSeed','Water','Sprinkler']],['Tools',['Drill','Spear','Carbine','Battery','Rod']],['Ores',['Ice','Scrap','Crystal','Shard']],['Food',['Berry','Glowcap','Snowroot','Emberpod','Starmelon','MossCake','Salve','Stew','Broth','Roast','Tart','Jam','DriedCap','Frostfin','Glassfish','Auroraeel']],['Machines',['Core','Sprinkler','Pylon','Battery','Prism','Chip','Chart','Trinket']],['Hotbar','hot']]
function inventoryScreen(slot=equipSel,notice=''){
 guideSeen('craft');equipSel=slot
 liveScreen(1185,897);view='inventory'
 artPanel(625,113,625,113,561,751)
 box(1040,21,130,48,'× BACK',back,'close')
 box(830,21,200,48,'⚒ CRAFTING (C)',()=>craftScreen(3),'close')
 equipPanel()
 let o=600
 filter=filter in bagTabs?filter:0
 let tab=bagTabs[filter][1],allowed=!tab?allItems:tab==='hot'?hotbar().filter(Boolean):tab
 if(filter)box(o+51,185,73,49,'▦',null,'untab grid')
 bagTabs.forEach(([n],j)=>hit(o+51+j*74,185,73,49,n,()=>{filter=j;moveFrom=null;inventoryScreen()},filter===j?'active':''))
 let bag=bagLayout(),cells=filter?bag.filter(k=>k&&allowed.includes(k)):bag
 if(!cells.includes(item))item=cells.find(Boolean)
 for(let j=0;j<25;j++){
 let k=cells[j]||null,x=o+54+j%5*104.3,y=247+Math.floor(j/5)*77.1,at=filter?bag.indexOf(k):j
 box(x,y,96,71,'',null,'icell')
 if(k){tileArt(k,x+9,y+3,78,62);box(x+54,y+44,39,25,k in wearSlot?'✓':s[k],null,'num')}
 if(filter&&!k)continue
 let el=hit(x,y,96,71,k?'Inspect '+k:'Empty cell '+(j+1),()=>cellClick(at),(k&&item===k?'active':'')+(moveFrom===at?' moving':''))
 el.draggable=!!k;el.ondragstart=()=>{dragFrom=j};el.ondragover=e=>e.preventDefault()
 el.ondrop=e=>{e.preventDefault();if(dragHot!=null){let f=dragHot,h=hotbar(),k=h[f];dragHot=null;h[f]=null;return inventoryScreen(equipSel,(itemNames[k]||k)+' taken off the hotbar')}if(dragGear){let k=dragGear;dragGear=null;return wear(k,false,k===bag[at]||!bag[at]?at:null)}if(dragFrom!=null){let f=dragFrom;dragFrom=moveFrom=null;moveItem(f,at);inventoryScreen()}}
 el.ondragstart=()=>{dragFrom=at;dragGear=null;dragHot=null}
 }
 box(o+60,669,490,159,'',null,'cover')
 if(item){
 tileArt(item,o+73,694,126,80);box(o+215,680,335,40,(itemNames[item]||item).toUpperCase()+' × '+s[item]);box(o+215,724,335,40,details[item],null,'ink')
 box(o+73,792,126,30,moveFrom!=null?'Pick a cell':'⇄ Move',()=>{moveFrom=moveFrom==null?bag.indexOf(item):null;inventoryScreen()},'ink'+(moveFrom!=null?' active':''),'Move '+item)
 }else box(o+84,703,442,60,bag.some(Boolean)?'Nothing here in '+bagTabs[filter][0]:'Your pack is empty')
 // Hotbar row: drag a bag item onto a slot, drag slots onto each other to swap, drag a slot back to the bag to clear it.
 box(o+215,768,335,14,'HOTBAR · drag items here',null,'tiny')
 hotbar().forEach((k,n)=>{
  let x=o+215+n*42,y=784
  box(x,y,38,38,'',null,'icell')
  if(k&&s[k]>0)tileArt(k,x+3,y+3,32,32)
  box(x+2,y+1,12,12,String(n+1),null,'tiny')
  let el=hit(x,y,38,38,'Hotbar slot '+(n+1)+(k?' · '+(itemNames[k]||k):''),()=>item&&setHotbar(n,item),k&&k===item?'lit':'')
  el.ondragover=e=>e.preventDefault();el.draggable=!!k
  el.ondragstart=()=>{dragHot=n;dragFrom=null;dragGear=null}
  el.ondrop=e=>{e.preventDefault();let h=hotbar(),b=bagLayout()
   if(dragHot!=null){let f=dragHot;dragHot=null;[h[f],h[n]]=[h[n],h[f]];return inventoryScreen(equipSel,'Hotbar slots '+(f+1)+' and '+(n+1)+' swapped')}
   if(dragFrom!=null&&b[dragFrom]){let k2=b[dragFrom],was=h.indexOf(k2);dragFrom=null;if(was>=0)h[was]=h[n];h[n]=k2;inventoryScreen(equipSel,(itemNames[k2]||k2)+' → hotbar slot '+(n+1))}}
 })
 if(notice)box(300,70,580,40,notice,null,'ink')
}
// The explorer and their gear slots, drawn over the art's left panel.
function equipPanel(){
 box(12,114,596,748,'',null,'equipFrame')
 box(170,124,280,46,'⛭  EQUIPMENT',null,'equipTitle')
 box(222,470,176,34,'',null,'pedestal')
 // one frame of the walk sheet, at its own proportions so the explorer isn't squashed
 let a=A.gait,fw=a.width/4,fh=a.height/3,h=290,w=h*fw/fh,fig=box(310-w/2,180,w,h,'',null,'figure')
 try{fig.style.backgroundImage='url('+a.toDataURL()+')'}catch{}
 // Square grid slots, like the bag's cells. Drag the drill or spear in from the bag to equip it; drag it back out to take it off.
 let slotsAt={Helmet:[40,184],Suit:[40,282],Pack:[40,380],Boots:[40,478],Wrist:[484,184],Tool:[484,282],Weapon:[484,380]}
 let glyph={Helmet:'⛑',Suit:'🧥',Pack:'🎒',Boots:'🥾',Wrist:'⌚'},list=gearSlots()
 for(let [slot,name,body,state] of list){
 let [x,y]=slotsAt[slot],k=slot==='Weapon'?weaponNow()||(s.Carbine?'Carbine':'Spear'):slot==='Tool'?'Drill':null,has=k&&worn(k)
 box(x,y,92,92,'',null,'icell gcell')
 if(has)tileArt(k,x+8,y+12,76,60)
 else if(slot==='Wrist'&&s.Wristmap){let e=tileArt('Wristmap',x+8,y+12,76,64);if(s.mapBroken)e.style.filter='grayscale(.8) brightness(.75)'}
 else if(slot==='Helmet'&&s.tower!==undefined)tileArt(s.tower?'Tower':hasTowerCost()?'TowerPatched':'TowerBroken',x+8,y+12,76,64)
 else box(x,y+14,92,52,state==='empty'?'＋':glyph[slot],null,'gglyph'+(state==='empty'?' dim':''))
 let el=hit(x,y,92,92,slot+' · '+name,()=>inventoryScreen(slot),'eslot gslot '+state+(slot===equipSel?' active':''))
 el.innerHTML='<i>'+slot+'</i>'
 if(k){
 el.ondragover=e=>e.preventDefault()
 el.ondrop=e=>{e.preventDefault();let b=bagLayout(),f=dragFrom;dragFrom=null;if(f!=null&&wearSlot[b[f]]===slot)wear(b[f],true);else if(f!=null&&b[f])inventoryScreen(slot,(itemNames[b[f]]||b[f])+' doesn’t fit the '+slot.toLowerCase()+' slot')}
 if(has){el.draggable=true;el.ondragstart=()=>{dragGear=k;dragFrom=null}}
 }
 }
 let [slot,name,body,state]=list.find(r=>r[0]===equipSel)||list[2]
 let info=box(28,574,564,272,'',null,'einfo')
 info.innerHTML='<i>'+slot+'</i><b>'+name+'</b><span>'+body+'</span>'+(slot==='Helmet'&&s.tower?'<small>'+(lexicon()||'Talk to the inhabitants to record their words.')+'</small>':'')
 let k=slot==='Weapon'?weaponNow()||(s.Carbine?'Carbine':'Spear'):slot==='Tool'?'Drill':null
 if(slot==='Wrist'&&s.Wristmap)tileArt('Wristmap',440,586,140,140)
 if(slot==='Helmet'&&s.tower!==undefined)tileArt(s.tower?'Tower':hasTowerCost()?'TowerPatched':'TowerBroken',440,586,140,140)
 if(slot==='Weapon'&&s.Spear&&s.Carbine)box(150,712,320,48,'⇄ Swap to '+(weaponNow()==='Carbine'?'shell spear':'pulse carbine'),()=>wear(weaponNow()==='Carbine'?'Spear':'Carbine',true),'ink')
 if(k&&s[k]>0)box(150,770,320,54,worn(k)?'⇩ Put in pack':'⇧ Equip '+(itemNames[k]||k).toLowerCase(),()=>wear(k,!worn(k)),'ink')
 if(slot==='Wrist'&&state==='broken')box(150,770,320,54,'Repair · '+Object.entries(mapCost).map(([k,n])=>n+' '+k.toLowerCase()).join(' + '),repairMap,canPay(mapCost)?'lit':'ink')
 if(slot==='Helmet'&&state==='broken')box(150,770,320,54,'Repair · '+Object.entries(towerCost).map(([k,n])=>n+' '+k.toLowerCase()).join(' + '),()=>repairTower(true),hasTowerCost()?'lit':'ink')
}
function craftScreen(i=3,notice=''){
 guideSeen('craft')
 selected=i;liveScreen(560,897);view='crafting';panel.style.setProperty('--fs','3.1cqw')
 artPanel(6,113,1198,113,550,751)
 box(400,21,140,48,'× BACK',back,'close')
 box(20,21,230,48,'🎒 INVENTORY (I)',()=>inventoryScreen(),'close')
 let o=-592,[k,q,cost]=recipes[i],built=!multiCraft.includes(k)&&s[k]
 // eight tabs, drawn over the painted tab strip: sprinkler, water, core, drill, power cell, radar pylon, research tree, journal/carbine
 box(o+619,183,518,72,'',null,'cover')
 ;[3,0,1,2,5,6,-1,s.lab?4:-2].forEach((r,j)=>{
 let n=r<0?r===-1?'Research tree':'Field journal':recipes[r][0],x=o+621+j*64
 let fn=r<0?r===-1?()=>s.lab?labResearch():craftScreen(i,'Build the laboratory to open the research tree.'):atlas:()=>{qty=1;craftScreen(r)}
 hit(x,186,62,66,itemNames[n]||n,fn,'ctab'+(r===i?' active':''))
 if(r>=0)tileArt(n,x+11,189,40,38).style.zIndex=4;else box(x,190,62,36,r===-1?'⚗':'📖',null,'ctabicon')
 box(x,229,62,20,r===-1?'Research':r===-2?'Journal':r===5?'Cell':r===6?'Pylon':n,null,'ctablabel')
 })
 if(i!==3){
 box(o+621,258,506,257,'',null,'ink');tileArt(k,o+774,286,202,166)
 box(o+651,536,444,32,(itemNames[k]||k).toUpperCase()+' × '+qty*q,null,'cover')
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
 qty=multiCraft.includes(k)?Math.max(1,Math.min(99,qty+j)):1;craftScreen(i,multiCraft.includes(k)?'':'Single installation')
 })
 if(built)box(o+820,751,283,70,k==='Carbine'?'CRAFTED':'INSTALLED',null,'lit')
 else if(k==='Carbine'&&s.inside!=='lab')box(o+820,751,283,70,'AT THE LAB WORKBENCH',null,'ink')
 else hit(o+820,751,283,70,'Craft',()=>{
 if(!makeRecipe(i,qty))return craftScreen(i,'Gather more materials')
 qty=1;craftScreen(i,k+' crafted')
 })
 if(notice)box(20,74,520,38,notice,null,'ink')
}
// Older entry points.
function workshop(i=3,notice=''){return i===3&&!notice?inventoryScreen():craftScreen(i,notice)}
