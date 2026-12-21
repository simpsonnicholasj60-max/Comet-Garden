const plans=[
 ['Greenhouse',{Scrap:3,Ice:2},'Crops mature in 16 seconds'],
 ['Living quarters',{Scrap:4,Crystal:1},'Halves hunger drain'],
 ['Botanical dome',{Scrap:6,Crystal:3},'Harvest twice as many berries'],
 ['Irrigation',{Scrap:3,Ice:2},'Automatic watering'],
 ['Purifier',{Scrap:2,Crystal:1},'Each ice yields four water'],
 ['Hydroponics',{Scrap:6,Crystal:3},'Crops mature in eight seconds']]
function upgrades(note='Select an available upgrade.'){if(teaching())return lessonBoard();
 screenArt('tree',1672,941)
 s.built??={};if(s.Sprinkler)s.built[3]=true
 ;['Base','Garden','Workshop','Explore','Log','Options'].forEach((n,i)=>hit(10,134+i*56,194,56,n,[pauseGame,closeView,()=>craftScreen(3),expedition,atlas,()=>settings(false)][i]))
 ;[s.Seed,s.Water,s.Scrap,s.Crystal,1+Math.floor(s.t/150)].forEach((n,i)=>box([1088,1198,1309,1408,1613][i],17,[64,62,51,46,42][i],31,n,null,'note').style.fontSize='1.55cqw')
 let info=box(510,886,679,32,note.toUpperCase(),null,'note')
 hit(1536,877,124,48,'Back',back)
 hit(602,206,270,175,'Seed shelter',()=>{info.textContent='SEED SHELTER · ONLINE'})
 hit(1215,206,270,175,'Hand pump',()=>{info.textContent='HAND PUMP · ONLINE'})
 ;[[458,405,269,178],[749,405,271,178],[488,630,497,207],[1084,408,265,176],[1360,408,272,176],[1100,630,522,207]].forEach(([x,y,w,h],i)=>{
 let [name,cost,effect]=plans[i],built=s.built[i],locked=i%3===2&&!(s.built[i-1]&&s.built[i-2])
 let costText=Object.entries(cost).map(([k,n])=>n+' '+k).join(' + ')
 let hint=built?name+' online · '+effect:locked?'Build both upgrades above first':name+' · '+costText
 if(built||i%3===2&&!locked)box(x+w-53,y+h-79,49,50,built?'✓':'+',null,built?'lit':'ink')
 let b=hit(x,y,w,h,name,()=>{
 if(built||locked){info.textContent=hint;return}
 let ok=Object.keys(cost).every(k=>s[k]>=cost[k])
 openBox(name,effect+'<br><br>'+costText+(ok?'':' · Gather more materials.'),[...(ok?[['Install',()=>{
 for(let k in cost)s[k]-=cost[k];s.built[i]=true
 if(i===3){s.Sprinkler=1;irrigate()}
 save();upgrades(name+' installed')
 }]]:[]),['Back',()=>upgrades()]])
 })
 b.onfocus=b.onmouseenter=()=>info.textContent=hint
 })
}
function growth(){return (s.built?.[5]?8:s.built?.[0]?16:24)*(s.res?.growth?.6:1)}
// Crops grow on the game clock (s.t). These keep them growing while a menu is open and while the game is closed.
function cropsGrow(d){for(let i in s.plots)if(s.plots[i]>s.t)s.plots[i]=Math.max(s.t,s.plots[i]-d);if(s.Sprinkler)irrigate()}
function cropsCatchUp(at){if(Number.isFinite(at)&&at<Date.now())cropsGrow(Math.min(7200,(Date.now()-at)/1000))}
function irrigate(){for(let i in s.plots)if(s.plots[i]===-1)s.plots[i]=s.t+growth()}

