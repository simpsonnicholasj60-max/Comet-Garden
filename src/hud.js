// On-screen HUD over the game view: the resource and day bars (top right, after the workshop art)
// and the hotbar (bottom middle). Icons come from assets/hud.png (tools/tardigrade_art.py) and the inventory art.
// s.hot is the selected hotbar slot. Keys 1-8 select a slot; choosing the selected slot again uses it.
const hotItems=['Berry','Seed','Water','Ice','Scrap','Crystal','Core','Drill'],hudEl=document.querySelector('#hud'),hotEl=document.querySelector('#hotbar'),hudParts={}
document.body.style.setProperty('--hud','url('+images.hud+')')
function hudIcon(n){let i=document.createElement('i');i.className='hi';i.style.backgroundPosition=n*100/6+'% 0';return i}
function itemArt(el,k){
 let j=slots[k],ew=78,eh=j<5?62:49,sx=661+(j%5)*104,sy=252+Math.floor(j/5)*77
 Object.assign(el.style,{backgroundImage:'url('+images.craft+')',backgroundSize:1752/ew*100+'% '+897/eh*100+'%',backgroundPosition:sx/(1752-ew)*100+'% '+sy/(897-eh)*100+'%'})
}
function buildHud(){
 let res=document.createElement('div'),day=document.createElement('div')
 res.className='pill';day.className='pill day'
 for(let [k,n] of [['Seed',0],['Water',1],['Scrap',2],['Crystal',3]]){let b=document.createElement('b');res.append(hudIcon(n),b);hudParts[k]=b}
 hudParts.sky=hudIcon(4);hudParts.day=document.createElement('b');hudParts.time=document.createElement('small')
 day.append(hudParts.sky,hudParts.day,hudParts.time);hudEl.append(res,day)
 hotItems.forEach((k,j)=>{
 let b=document.createElement('button'),art=document.createElement('i'),key=document.createElement('small'),n=document.createElement('b')
 art.className='art';itemArt(art,k);key.textContent=j+1;b.append(art,key,n);b.title=k
 b.onclick=()=>{hotKey(j);b.blur()}
 hotEl.append(b);hudParts['hot'+j]=[b,n]
 })
 hudParts.built=true
}
function clockTime(){let m=Math.floor(((s.t%150)/150*24*60+12*60)%(24*60));return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function hud(){
 if(!hudParts.built)buildHud()
 let night=Math.max(0,-Math.cos(s.t/150*6.28))>.1
 for(let k of ['Seed','Water','Scrap','Crystal'])hudParts[k].textContent=s[k]
 hudParts.sky.style.backgroundPosition=(storm()?6:night?5:4)*100/6+'% 0'
 hudParts.day.textContent='DAY '+(1+Math.floor(s.t/150))
 hudParts.time.textContent=storm()?'BLIZZARD':clockTime()
 hotItems.forEach((k,j)=>{let [b,n]=hudParts['hot'+j];n.textContent=k==='Drill'?(s.Drill?'✓':''):s[k]||'';b.className=(j===(s.hot||0)?'on ':'')+(s[k]?'':'none')})
}
function hotKey(j){
 if(!panel.hidden)return
 if((s.hot||0)!==j){s.hot=j;return say(hotItems[j]+' · '+details[hotItems[j]]+' · press '+(j+1)+' again to use')}
 useHot(hotItems[j])
}
function useHot(k){
 if(!s[k])return say('No '+k.toLowerCase()+' in your pack.')
 if(k==='Berry')return eat()
 if(k==='Ice'){makeRecipe(0,1);return say('Melted 1 ice into water')}
 say(({Seed:'Plant seeds at a greenhouse bed with E.',Water:'Water a planted greenhouse bed with E.',Core:'Bring the core to the Hopper to power it.',Drill:'Drill equipped · everything you gather is doubled.',Scrap:'Scrap builds equipment. Press C to craft.',Crystal:'Crystals power machines. Press C to craft.'})[k])
}
