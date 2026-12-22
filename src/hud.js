// On-screen HUD over the game view: the resource and day bars (top right, after the workshop art)
// and the hotbar (bottom middle). Icons come from assets/hud.png (tools/tardigrade_art.py) and the inventory art.
// s.hotbar holds the item in each of the 8 slots (set from the inventory); s.hot is the selected slot (-1: none).
// Choosing a tool or weapon slot equips it (held in hand); choosing it again puts it away. Other items: again = use.
// Keys 1-8 select a slot; choosing the selected slot again uses it. The vitals bars (O₂, food, health) sit top left.
const hotItems=['Berry','Seed','Water','Ice','Scrap','Crystal','Core','Drill'],hudEl=document.querySelector('#hud'),hotEl=document.querySelector('#hotbar'),vitEl=document.querySelector('#vitbar'),hudParts={}
function hotbar(){if(!Array.isArray(s.hotbar)||s.hotbar.length!==8)s.hotbar=[...hotItems];return s.hotbar}
// Put an item on the hotbar if it isn't there yet: in an empty slot, else over an item you have none of, else slot 8.
function onHotbar(k){let h=hotbar();if(h.includes(k))return;let j=h.indexOf(null);if(j<0)j=h.findIndex(x=>!s[x]);h[j<0?7:j]=k}
document.body.style.setProperty('--hud','url('+images.hud+')')
function hudIcon(n){let i=document.createElement('i');i.className='hi';i.style.backgroundPosition=n*100/9+'% 0';return i}
function buildHud(){
 let res=document.createElement('div'),day=document.createElement('div')
 res.className='pill loc';day.className='pill day'
 hudParts.planet=document.createElement('small');hudParts.area=document.createElement('b');res.append(hudParts.planet,hudParts.area);hudParts.locEl=res
 hudParts.sky=hudIcon(4);hudParts.day=document.createElement('b');hudParts.time=document.createElement('small')
 day.append(hudParts.sky,hudParts.day,hudParts.time);hudEl.append(res,day)
 for(let [k,n,name] of [['air',7,'Oxygen'],['food',8,'Food'],['hp',9,'Health'],['sta',-1,'Stamina']]){
 let row=document.createElement('div'),track=document.createElement('span'),fill=document.createElement('i'),num=document.createElement('b')
 row.className='vit '+k;row.title=name;track.className='track';fill.className='fill';track.append(fill);row.append(n<0?Object.assign(document.createElement('i'),{className:'hi bolt',textContent:'⚡'}):hudIcon(n),track,num);vitEl.append(row);hudParts[k]=[row,fill,num]
 }
 hotItems.forEach((k,j)=>{
 let b=document.createElement('button'),art=document.createElement('i'),key=document.createElement('small'),n=document.createElement('b')
 art.className='art';key.textContent=j+1;b.append(art,key,n);hudParts['art'+j]=art
 b.onclick=()=>{hotKey(j);b.blur()}
 hotEl.append(b);hudParts['hot'+j]=[b,n]
 })
 hudParts.built=true
}
function clockTime(){let m=Math.floor(((s.t%dayLen)/dayLen*24*60+12*60)%(24*60));return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
// Used-up items leave the hotbar; an item you get again (or for the first time) takes the first empty slot.
function syncHotbar(){
 let h=hotbar(),seen=hudParts.had
 h.forEach((k,j)=>{if(k&&!(s[k]>0))h[j]=null})
 if(seen&&seen.slot===activeSlot)for(let k of allItems)if(s[k]>0&&!seen[k]&&!h.includes(k)){let j=h.indexOf(null);if(j>=0)h[j]=k}
 hudParts.had={slot:activeSlot};for(let k of allItems)hudParts.had[k]=s[k]>0
}
function hud(){
 if(!hudParts.built)buildHud()
 syncHotbar()
 for(let k of ['air','food','hp','sta']){let [row,fill,num]=hudParts[k],v=Math.max(0,Math.ceil(s[k]??100));fill.style.width=v+'%';num.textContent=v+'/100';row.className='vit '+k+(v<30&&k!=='sta'||k==='sta'&&s.tired?' low':'')+(k==='hp'&&tm-hurtAt<.4?' hit':'')}
 let h=hotbar(),sig=h.join()
 if(hudParts.sig!==sig){hudParts.sig=sig;h.forEach((k,j)=>{let a=hudParts['art'+j];a.style.backgroundImage='';if(k)itemArt(a,k);hudParts['hot'+j][0].title=k?itemNames[k]||k:'Empty slot'})}
 let night=Math.max(0,-Math.cos(s.t/dayLen*6.28))>.1
 // planet and area, flashing when it changes
 let where=launch?'':(s.inside===true?'Habitat':s.inside==='greenhouse'?'Greenhouse':s.inside==='lab'?'Laboratory':s.inside==='shop'?'Workshop':zoneName())
 if(hudParts.where!==where){hudParts.where=where;hudParts.planet.textContent='CRYVORA';hudParts.area.textContent=where.toUpperCase();hudParts.locEl.className='pill loc';void hudParts.locEl.offsetWidth;hudParts.locEl.className='pill loc flash'}
 hudParts.sky.style.backgroundPosition=(storm()&&s.zone!=='cave'?6:night?5:4)*100/9+'% 0'
 hudParts.day.textContent='DAY '+(1+Math.floor(s.t/dayLen))
 hudParts.time.textContent=storm()?'BLIZZARD':clockTime()
 h.forEach((k,j)=>{let [b,n]=hudParts['hot'+j];n.textContent=!k?'':k in wearSlot?(s[k]?'✓':''):s[k]||'';b.className=(j===(s.hot??0)?'on ':'')+(k&&s[k]?'':'none')})
}
function hotKey(j){
 if(!panel.hidden)return
 let k=hotbar()[j]
 let tool=holdable.includes(k)&&s[k]>0
 if((s.hot??0)!==j){
  s.hot=j
  if(tool){s.off??={};delete s.off[k];if(wearSlot[k]==='Weapon')s.wield=k;return say((itemNames[k]||k)+' equipped · '+(k==='Drill'?'left click or E to drill':'left click toward a target to '+(k==='Carbine'?'fire':'strike'))+' · press '+(j+1)+' again to put it away')}
  return say(k?(itemNames[k]||k)+' · '+details[k]+' · press '+(j+1)+' again to use':'Empty slot · add items from the inventory (I)')
 }
 if(tool){s.hot=-1;s.off??={};s.off[k]=1;return say((itemNames[k]||k)+' put away')}
 if(k)useHot(k)
}
function useHot(k){
 if(!s[k])return say('No '+(itemNames[k]||k).toLowerCase()+' in your pack.')
 if(k==='Berry')return eat()
 if(k==='Pylon')return plantPylon()
 if(k==='Spear'||k==='Carbine')return strike()
 if(k in foods)return eat(k)
 if(k==='Salve'){if((s.hp??100)>=100)return say('Health is already full.');s.Salve--;s.hp=Math.min(100,(s.hp??100)+50);return say('Healing salve · +50 health')}
 if(k==='Ice'){makeRecipe(0,1);return say('Melted 1 ice into water')}
 if(seedCrop[k])return say('Plant '+crops[seedCrop[k]].name.toLowerCase()+' at an empty greenhouse bed with E while it is selected.')
 say(({Water:'Water a planted greenhouse bed with E.',Core:'Bring the core to the Hopper to power it.',Drill:'Drill equipped · everything you gather is doubled.',Scrap:'Scrap builds equipment. Press C to craft.',Shard:'Hive shards trade at the Mossburrow market.',Sprinkler:'Built into the greenhouse · waters every bed.',Crystal:'Crystals power machines. Press C to craft.'})[k])
}
