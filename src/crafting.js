function closeView(){fromPause=false;panel.style.backgroundImage='';panel.className='';panel.innerHTML='';panel.hidden=true;save()}











let selected=3,qty=1
function icon(k){
let coords={Water:[903,282],Ice:[910,509],Berry:[699,431],Crystal:[1015,431],Core:[1118,282],Scrap:[805,508],Seed:[700,355],Drill:[704,280],Sprinkler:[1260,211]}
let [x,y]=coords[k];return '<span class="icon" style="background-position:'+((x-27)/1698*100)+'% '+((y-27)/843*100)+'%"></span>'}
function craft(){if(panel.hidden){qty=1;craftScreen(3)}}
function inv(){if(panel.hidden){qty=1;inventoryScreen()}}
const multiCraft=['Water','Battery','Pylon']
function makeRecipe(i,n){
let [k,q,cost]=recipes[i]
if(k==='Carbine'&&s.inside!=='shop')return false
if(!Number.isInteger(n)||n<1||n>99||!multiCraft.includes(k)&&(s[k]||n!==1)||Object.entries(cost).some(([a,b])=>s[a]<b*n))return false
for(let a in cost)s[a]-=cost[a]*n
if(k==='Carbine'){s.wield='Carbine';onHotbar('Carbine')}
s[k]+=(i===0&&s.built?.[4]?4:q)*n
if(k==='Sprinkler')for(let i in s.plots)if(s.plots[i]===-1)s.plots[i]=s.t+growth()
save();return true}


























