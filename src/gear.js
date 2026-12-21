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
 ['Tool',s.Drill?'Drill':'Empty',s.Drill?'Doubles what you gather':'Craft a drill at the bench (C)',s.Drill?'on':'empty'],
 ['Boots',r.cleats?'Ice cleats':'Empty',r.cleats?'Full speed through blizzards':'Research at the laboratory',r.cleats?'on':'empty'],
 ['Pack',r.tank?'O₂ reserve tank':'Empty',r.tank?'Oxygen drains half as fast outdoors':'Research at the laboratory',r.tank?'on':'empty']
 ]
}
function equipment(fromInv=false){
 guideSeen('gear')
 let cost=Object.entries(towerCost).map(([k,n])=>n+' '+k+' ('+s[k]+')').join(' + ')
 page('gear','<div class="card"><small>INVENTORY · EQUIPMENT</small><h2>Equipment</h2><p class="lead">Gear attached to your suit</p><div class="slots">'
 +gearSlots().map(([slot,name,body,state])=>'<div class="slot '+state+'"><i>'+slot+'</i><b>'+name+'</b><span>'+body+'</span>'
  +(slot==='Wrist'&&state==='broken'?'<button '+(hasTowerCost()?'class="sel" ':'')+'onclick="repairTower('+fromInv+')">Repair · '+cost+'</button>':'')+'</div>').join('')
 +'</div><p id=gnote>'+(s.tower?(lexicon()||'Talk to the inhabitants to record their words.'):'Repair T.O.W.E.R. to begin learning the inhabitants’ language.')+'</p>'
 +(fromInv?'<button onclick="workshop(3)">‹ Inventory</button>':'<button onclick="back()">‹ Back</button>')+'</div>')
}
function repairTower(fromInv){
 if(s.tower!==0)return
 if(!hasTowerCost()){let n=document.getElementById?.('gnote');if(n)n.textContent='Gather '+costLeft()+' first · Q to locate';return}
 for(let k in towerCost)s[k]-=towerCost[k]
 s.tower=1;save();equipment(fromInv)
}
