// Equipment: the part of the inventory where gear is attached to the explorer.
// T.O.W.E.R. sits in the wrist slot. It comes out of the crash damaged (s.tower 0) and is repaired here (s.tower 1).
// Other slots fill from lab research (s.res). The Drill from crafting fills the tool slot.
const towerCost={Scrap:2,Crystal:1}
function hasTowerCost(){return Object.entries(towerCost).every(([k,n])=>s[k]>=n)}
function costLeft(cost=towerCost){return Object.entries(cost).filter(([k,n])=>s[k]<n).map(([k,n])=>(n-s[k])+' '+k.toLowerCase()).join(' and ')}
function gearSlots(){
 let r=s.res||{},t=s.tower||0
 return [
 ['Helmet','Explorer helmet','Standard issue · lamp and comms','on'],
 ['Suit','Thermal suit','Standard issue · keeps the cold out','on'],
 s.tower===undefined?['Wrist','Empty','T.O.W.E.R. is still in the ship’s cargo hold at Wreck Ridge','empty']:['Wrist',t?'T.O.W.E.R.':'T.O.W.E.R. · damaged',t?'Translingual Operative Word Engine & Recognition · online, logging voices and glyphs':'Cracked in the crash. Repair it to start recording the inhabitants’ language.',t?'on':'broken'],
 ['Tool',worn('Drill')?'M-1 mining drill':'Empty',worn('Drill')?'Doubles what you gather':s.Drill?'Your drill is in your pack · drag it here to equip it':'Craft a drill at the bench (C)',worn('Drill')?'on':'empty'],
 (w=>w==='Carbine'?['Weapon','P-7 pulse carbine','Built at the workbench · Space fires a pulse bolt that reaches far','on']:w?['Weapon','Shell spear',s.lent?'Lent by Mossburrow’s shell guard · Space strikes':'A gift from Mossburrow · Space strikes','on']:['Weapon','Empty',s.Spear||s.Carbine?'Your weapon is in your pack · drag it here to equip it':'Nothing to fight with yet','empty'])(weaponNow()),
 ['Boots',r.cleats?'Ice cleats':'Empty',r.cleats?'Full speed through blizzards':'Research at the laboratory',r.cleats?'on':'empty'],
 ['Pack',r.tank?'O₂ reserve tank':'Empty',r.tank?'Oxygen drains half as fast outdoors':'Research at the laboratory',r.tank?'on':'empty']
 ]
}
function equipment(){guideSeen('gear');qty=1;inventoryScreen('Wrist')}
function repairTower(fromInv){
 if(s.tower!==0)return
 if(!hasTowerCost())return inventoryScreen('Wrist','Gather '+costLeft()+' first · Q to locate')
 for(let k in towerCost)s[k]-=towerCost[k]
 s.tower=1;save();inventoryScreen('Wrist','T.O.W.E.R. repaired')
}
