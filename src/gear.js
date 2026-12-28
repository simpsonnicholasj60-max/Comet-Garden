// Equipment: the part of the inventory where gear is attached to the explorer.
// T.O.W.E.R. is mounted on the helmet (helmet slot); the wrist holds the map tool (M opens the map). It comes out of the crash damaged (s.tower 0) and is repaired here (s.tower 1).
// Other slots fill from lab research (s.res). The Drill from crafting fills the tool slot.
const towerCost={Scrap:2,Crystal:1}
// The wrist map's screen cracks in the crash too (s.mapBroken); it is repaired here before M opens the map.
const mapCost={Scrap:2,Ice:2}
function hasTowerCost(){return Object.entries(towerCost).every(([k,n])=>s[k]>=n)}
function costLeft(cost=towerCost){return Object.entries(cost).filter(([k,n])=>s[k]<n).map(([k,n])=>(n-s[k])+' '+k.toLowerCase()).join(' and ')}
function gearSlots(){
 let r=s.res||{},t=s.tower||0
 return [
 s.tower===undefined?['Helmet','Explorer helmet','Standard issue · T.O.W.E.R. mounts here once you recover it from the cargo hold at Wreck Ridge','on']:['Helmet',t?'T.O.W.E.R.':'T.O.W.E.R. · damaged',t?'Helmet-mounted · Translingual Operative Word Engine & Recognition, online, logging voices and glyphs':'Helmet-mounted · cracked in the crash. Repair it to start recording the inhabitants’ language.',t?'on':'broken'],
 ['Suit','Thermal suit','Standard issue · keeps the cold out','on'],
 s.Wristmap&&s.mapBroken?['Wrist','Wrist map · cracked','The screen cracked in the crash · repair it to open the map with M','broken']:s.Wristmap?['Wrist','Wrist map','M opens the map · plant radar pylons to chart the land and its resources','on']:['Wrist','Empty','Your wrist map is in the ship’s cargo hold at Wreck Ridge','empty'],
 ['Tool',worn('Drill')?'M-1 mining drill':'Empty',worn('Drill')?'Doubles what you gather':s.Drill?'Your drill is in your pack · drag it here to equip it':'Craft a drill at the bench (C)',worn('Drill')?'on':'empty'],
 (w=>w==='Carbine'?['Weapon','P-7 pulse carbine','Built at the workbench · Space fires a pulse bolt that reaches far','on']:w?['Weapon','Shell spear',s.lent?'Lent by Mossburrow’s shell guard · Space strikes':'A gift from Mossburrow · Space strikes','on']:['Weapon','Empty',s.Spear||s.Carbine?'Your weapon is in your pack · drag it here to equip it':'Nothing to fight with yet','empty'])(weaponNow()),
 ['Boots',r.cleats?'Ice cleats':'Empty',r.cleats?'Full speed through blizzards':'Research at the laboratory',r.cleats?'on':'empty'],
 ['Pack',r.tank?'O₂ reserve tank':'Empty',r.tank?'Oxygen drains half as fast outdoors':'Research at the laboratory',r.tank?'on':'empty']
 ]
}
function equipment(){guideSeen('gear');qty=1;inventoryScreen('Helmet')}
function repairMap(){
 if(!s.mapBroken)return
 if(!canPay(mapCost))return inventoryScreen('Wrist','Gather '+costLeft(mapCost)+' first')
 pay(mapCost);delete s.mapBroken;sfx('craft');save();inventoryScreen('Wrist','Wrist map repaired · M opens it')
}
function repairTower(fromInv){
 if(s.tower!==0)return
 if(!hasTowerCost())return inventoryScreen('Helmet','Gather '+costLeft()+' first · Q to locate')
 for(let k in towerCost)s[k]-=towerCost[k]
 s.tower=1;save();inventoryScreen('Helmet','T.O.W.E.R. repaired')
}
