const pieces=[
 // name, home x/y, width/height, sprite crop, floor depth, action
 ['Bed',65,185,80,110,[45,10,225,303],58,'Bed'],
 ['Storage chest',60,250,76,53,[319,71,296,215],30,'Storage'],
 ['Research desk',300,180,104,106,[631,10,307,303],34,'Research desk'],
 ['Grow shelves',540,255,78,88,[963,8,270,304],30,'Terrarium'],
 ['Counter',395,175,76,54,[3,380,305,218],29,'Kitchen'],
 ['Stove',465,175,61,77,[347,315,241,297],30,'Kitchen'],
 ['Fridge',535,175,60,92,[687,317,194,293],32,'Fridge'],
 ['Dining table',425,250,92,62,[943,383,310,215],34,'Kitchen'],
 ['Armchair',165,255,59,58,[15,646,279,273],32],
 ['Fern',55,310,43,44,[319,636,296,296],16],
 ['Lantern',125,175,33,62,[688,629,170,298],13],
 ['Comet rug',300,275,180,88,[943,674,310,218],0],
 ['Bookshelf',185,175,72,82,[15,939,287,314],23],
 ['Radio',550,310,46,43,[332,968,272,260],18],
 ['Berry planter',440,310,74,53,[624,973,312,259],20],
 ['Sprout plush',170,310,32,38,[973,956,238,297],15],
 // Furniture gifts from Mossburrow (assets/gifts.png, tools/gift_art.py): never in a fresh room, given stored.
 ['Moss pouf',300,300,52,40,[36, 108, 188, 140],22,null,'gifts'],
 ['Lichen lamp',300,300,38,60,[300, 36, 172, 220],14,null,'gifts'],
 ['Shell stool',300,300,40,40,[556, 116, 172, 140],20,null,'gifts'],
 ['Crystal sculpture',300,300,36,60,[828, 20, 140, 228],16,null,'gifts'],
 ['Spring basin',300,300,54,44,[1052, 52, 204, 196],22,null,'gifts'],
 ['Story screen',300,300,50,62,[1308, 20, 200, 228],14,null,'gifts'],
]
// Nick 2026-12-27: the room reads smaller around the explorer. Furniture is drawn at homeK of its old size and the
// explorer at ghHeroK (as in the greenhouse). Only the bed, chest, stove and fridge stand in a fresh room; the rest
// start packed and come out through decorating (H). Older rooms are packed the same way once (s.roomV).
const homeK=.75,homeKeep=['Bed','Storage chest','Stove','Fridge']
for(let p of pieces){p[3]*=homeK;p[4]*=homeK;p[6]*=homeK}
const finishes=['Original','Jade','Ocean','Lilac','Rose','Amber','Silver']
const shaders=['none','hue-rotate(108deg)','hue-rotate(189deg)','hue-rotate(245deg)','hue-rotate(310deg)','sepia(.58) saturate(1.55)','grayscale(.9)']
let editing=false,selection=0,pointer=null,historyHome=[],hintHome='',hintTime=0
const freshRoom=()=>pieces.filter(p=>p[8]!=='gifts').map(([name,x,y],id)=>({id,x,y,finish:0,flip:false,packed:!homeKeep.includes(name)}))
function layout(){
 if(s.room&&!s.roomV)for(let o of s.room)if(pieces[o.id][8]!=='gifts'&&!homeKeep.includes(pieces[o.id][0]))o.packed=true
 s.roomV=2;return s.room??=freshRoom()
}
function selectedPiece(){return layout()[selection]}
function solids(){return layout().filter(o=>!o.packed&&o.id!==11)}
function bounds(o){
 let [,,,w,,,depth]=pieces[o.id]
 return [o.x-w*.45,o.x+w*.45,o.y-depth,o.y]
}
function insideFoot(x,y,o,pad=0){
 let [l,r,t,b]=bounds(o)
 return x>l-pad&&x<r+pad&&y>t-pad&&y<b+pad
}
function canStand(x,y){return s.inside==='lab'?labStand(x,y):s.inside==='greenhouse'?greenStand(x,y):!solids().some(o=>insideFoot(x,y,o,6))}
function nearestPart(x,y,o){
 let [l,r,t,b]=bounds(o)
 return Math.hypot(Math.max(l-x,x-r,0),Math.max(t-y,y-b,0))
}
function targetHome(x,y,list=solids()){
 if(y>=281&&Math.abs(x-300)<54)return 'Airlock'
 let best=31,obj
 for(let o of list){
 if(!pieces[o.id][7])continue
 let d=nearestPart(x,y,o)
 if(d<best){best=d;obj=o}
 }
 return obj
}
function furnished(){
 let o=targetHome(s.x,s.y)
 return o==='Airlock'?o:o&&pieces[o.id][7]
}
function legalRoom(){
 let list=solids()
 for(let a of list){
 let [l,r,t,b]=bounds(a)
 if(b>260&&r>238&&l<362)return false
 for(let o of list)if(o.id<a.id){
 let [L,R,T,B]=bounds(o)
 if(l<R+1&&r>L-1&&t<B+1&&b>T-1)return false
 }
 }
 // Flood from the airlock and require a usable interaction point for every station.
 let q=[[300,300]],seen=new Set(),need=new Set(list.filter(o=>pieces[o.id][7]))
 let rects=list.map(bounds)
 for(let i=0;i<q.length&&need.size;i++){
 let [x,y]=q[i],n=y*600+x
 if(x<25||x>575||y<150||y>310||seen.has(n))continue
 seen.add(n)
 if(rects.some(([l,r,t,b])=>x>l-9&&x<r+9&&y>t-9&&y<b+9))continue
 need.delete(targetHome(x,y,list))
 q.push([x+10,y],[x-10,y],[x,y+10],[x,y-10])
 }
 return !need.size
}
function roomNote(t){hintHome=t;hintTime=tm+3}
function redrawControls(){
 roomList.innerHTML=layout().map(o=>'<option value="'+o.id+'">'+pieces[o.id][0]+(o.packed?' • stored':'')+'</option>').join('')
 roomList.value=selection
 roomPaint.textContent='Color · '+finishes[selectedPiece().finish]
 roomPack.textContent=selectedPiece().packed?'Place':'Store'
 roomUndo.disabled=!historyHome.length
}
function recordHome(previous){
 if(previous!==JSON.stringify(layout())){
 historyHome.push(previous);if(historyHome.length>50)historyHome.shift();save()
 }
 redrawControls()
}
function editRoom(on){
 if(s.inside!==true||!panel.hidden)return
 cancelGrab();editing=on;keys={};moving=false
 roomBar.hidden=!on;gameBar.hidden=on;c.style.cursor=on?'grab':'default'
 if(on){historyHome=[];hintTime=0;redrawControls()}
 else{
 s.x=300;s.y=293;px=323;py=293
 save();say('Layout applied · H to decorate')
 }
 draw()
}
function locate(o,x,y){
 let w=pieces[o.id][3]/2
 o.x=Math.max(Math.ceil((w+16)/5)*5,Math.min(Math.floor((584-w)/5)*5,Math.round(x/5)*5))
 o.y=Math.max(o.id===11?235:165,Math.min(310,Math.round(y/5)*5))
}
function roomCommand(cmd){
 if(!editing)return
 cancelGrab()
 let o=selectedPiece(),before=JSON.stringify(layout())
 if(cmd==='undo'){if(historyHome.length){s.room=JSON.parse(historyHome.pop());save();redrawControls()}return}
 if(cmd==='reset')s.room=freshRoom()
 if(cmd==='flip')o.flip=!o.flip
 if(cmd==='paint')o.finish=(o.finish+1)%finishes.length
 if(cmd==='pack'){
 o.packed=!o.packed
 if(!o.packed&&!legalRoom()){
 let ok=false
 for(let y=170;y<=310&&!ok;y+=10)for(let x=35;x<=570;x+=10){
 locate(o,x,y);if(legalRoom()){ok=true;break}
 }
 if(!ok){s.room=JSON.parse(before);return roomNote('Free some floor space first.')}
 }
 }
 recordHome(before)
}
function commitDrop(before){
 if(!legalRoom()){s.room=JSON.parse(before);roomNote('Keep furniture apart and leave the door and stations reachable.')}
 else recordHome(before)
}
function canvasPoint(e){
 // the canvas covers the window (object-fit: cover), so undo that scale and crop
 let b=c.getBoundingClientRect(),k=Math.max(b.width/600,b.height/340)
 return [(e.clientX-b.left-(b.width-600*k)/2)/k,(e.clientY-b.top-(b.height-340*k)/2)/k]
}
function cancelGrab(){
 if(pointer){s.room=JSON.parse(pointer.before);pointer=null;c.style.cursor='grab'}
}
c.onpointerdown=e=>{
 if(!editing||pointer||e.button!==0)return
 let [x,y]=canvasPoint(e)
 let obj=drawOrder().reverse().find(o=>Math.abs(x-o.x)<=pieces[o.id][3]/2&&y<=o.y&&y>=o.y-pieces[o.id][4])
 if(!obj)return
 selection=obj.id;redrawControls()
 pointer={id:e.pointerId,dx:x-obj.x,dy:y-obj.y,before:JSON.stringify(layout())}
 c.setPointerCapture(e.pointerId);c.style.cursor='grabbing'
}
c.onpointermove=e=>{
 if(!pointer||pointer.id!==e.pointerId)return
 let [x,y]=canvasPoint(e);locate(selectedPiece(),x-pointer.dx,y-pointer.dy)
}
c.onpointerup=e=>{
 if(pointer&&pointer.id===e.pointerId){
 c.onpointermove(e);let old=pointer.before;pointer=null;commitDrop(old);c.style.cursor='grab'
 }
}
c.onpointercancel=c.onlostpointercapture=cancelGrab
function editKey(e,k){
 if(e.target===roomList&&k!=='escape'&&k!=='h')return
 if(k==='escape'||k==='h'){if(!e.repeat)editRoom(false);return}
 if(pointer)return
 if(k==='z'&&!e.repeat)return roomCommand('undo')
 let dir={arrowleft:[-5,0],arrowright:[5,0],arrowup:[0,-5],arrowdown:[0,5]}[k]
 if(!dir||selectedPiece().packed)return
 e.preventDefault()
 let old=JSON.stringify(layout()),o=selectedPiece()
 locate(o,o.x+dir[0],o.y+dir[1]);commitDrop(old)
}
function drawOrder(){return layout().filter(o=>!o.packed).sort((a,b)=>(a.id===11?0:a.y)-(b.id===11?0:b.y))}
function paintPiece(o){
 let [,,,w,h,crop]=pieces[o.id]
 if(o.id!==11)oval(o.x,o.y-2,w*.52,5,'#16152c66')
 if(o.id===10||pieces[o.id][0]==='Lichen lamp'){
 let light=g.createRadialGradient(o.x,o.y-40,1,o.x,o.y-40,56)
 light.addColorStop(0,'#ffc557aa');light.addColorStop(1,'#ffad3500')
 D(o.x-56,o.y-96,112,112,light)
 }
 g.save();g.translate(o.x,o.y);if(o.flip)g.scale(-1,1)
 g.filter=shaders[o.finish]
 g.drawImage(A[pieces[o.id][8]||'furniture'],...crop,-w/2,-h,w,h);g.restore()
}
function cryvoraWindow(){
 let dark=nightLevel()
 g.save();g.beginPath();g.roundRect(155,17,290,75,31);g.clip()
 D(154,15,292,80,'rgba(139,213,255,'+(.18*(1-dark))+')')
 D(154,15,292,80,'rgba(9,8,67,'+(.32*dark)+')')
 if(storm())D(154,15,292,80,'#cceeff66')
 if(pref.snow)for(let i=0;i<(storm()?135:21);i++){
 let x=155+((i*79+tm*(storm()?111:9))%290),y=17+((i*17+tm*(storm()?48:12))%75)
 D(x,y,storm()?4:1,1,'#e3fbffcc')
 }
 g.restore()
}
function homeDraw(){
 roomOpen.hidden=false
 g.drawImage(A.home,0,0,600,340);cryvoraWindow()
 if(editing){
 for(let x=20;x<=580;x+=10)for(let y=150;y<=310;y+=10)D(x,y,1,1,'#fffa')
 D(238,261,124,52,'#041b2e66');label(300,299,'EXIT')
 }
 let player=!editing,me=()=>{g.save();g.translate(s.x,s.y);g.scale(ghHeroK,ghHeroK);g.translate(-s.x,-s.y);hero(s.x,s.y);g.restore()}
 for(let o of drawOrder()){
 if(player&&o.id!==11&&o.y>s.y){me();player=false}
 paintPiece(o)
 }
 if(player)me()
 let station=furnished()
 if(editing){
 let o=selectedPiece(),[name,,,w,h]=pieces[o.id]
 if(!o.packed){
 g.save();g.strokeStyle='#ffe682';g.lineWidth=1.5;g.setLineDash([4,2]);g.strokeRect(o.x-w/2-2,o.y-h-2,w+4,h+4);g.restore()
 label(Math.max(55,Math.min(545,o.x)),o.y-h-7,name)
 }
 tip.textContent=tm<hintTime?hintHome:o.packed?'Select Place to return this item to the cabin.':'Drag a piece or nudge it with arrow keys · Z undo · H done'
 }else{
 if(station)label(s.x,s.y-84,'E · '+(station==='Airlock'?'Exit to Cryvora':station==='Terrarium'?'Grow shelves':station))
 tip.textContent=tm<until?msg:guideActive()?guideHint():'H · Decorate    E · Use furniture    Exit at the striped doorway'
 }
 clock.textContent='CRYVORA / HABITAT'
 vitals.textContent='O2 100%   FOOD '+Math.ceil(s.food)+'%'
 if(teaching()&&!editing)goal.textContent='Greenhouse · '+requirements()+' · Exit below to gather'
 else if(!editing)goal.textContent=goalLine()
 bag.textContent=['Ice','Scrap','Crystal','Seed','Water','Berry'].map(k=>k+' '+s[k]).join('  ')
}

function crossDoor(inside){
 Object.assign(s,inside?{inside:true,x:300,y:293}:s.inside==='greenhouse'?{inside:false,x:place('green')[0],y:place('green')[1]+28}:s.inside==='lab'?{inside:false,x:labNode.x,y:labNode.y+12}:s.inside==='shop'?{inside:false,x:place('hab')[0],y:place('hab')[1]+28}:{inside:false,x:place('hab')[0],y:place('hab')[1]+28})
 px=s.x+23;py=s.y;keys={};prints=[];moving=side=false;up=inside;mark=walk=null;path=[];sfx('door')
 say(inside?'Welcome home · H to decorate · E to interact':'Back on Cryvora.')
 save();draw()
}
// Storage chest: a 25-cell grid beside the bag, over the running room. Click a stack to move all of it across.
const stashable=k=>!['Drill','Spear','Sprinkler'].includes(k)
// The storage chest holds anything but tools; the fridge (same grid) holds only food.
function chest(notice='',kind='chest'){
 let fridge=kind==='fridge',store=fridge?(s.fridge??={}):(s.stash??={}),fits=k=>stashable(k)&&(!fridge||k in foods)
 liveScreen(1185,897);view='storage'
 box(1040,21,130,48,'× DONE',closeView,'close')
 box(12,114,596,748,'',null,'equipFrame')
 box(150,124,320,46,fridge?'❄  FRIDGE':'▣  STORAGE CHEST',null,'equipTitle')
 artPanel(625,113,625,113,561,751)
 let grid=(ox,keys,count,move,label)=>{for(let j=0;j<25;j++){
 let k=keys[j],x=ox+j%5*104.3,y=247+Math.floor(j/5)*77.1
 box(x,y,96,71,'',null,'icell')
 if(!k)continue
 tileArt(k,x+9,y+3,78,62);box(x+54,y+44,39,25,count(k),null,'num')
 hit(x,y,96,71,label+' '+k,()=>{move(k);chest((itemNames[k]||k)+(label==='Store'?' stored':' taken'),kind)})
 }}
 let stored=allItems.filter(k=>store[k]>0)
 grid(50,stored,k=>store[k],k=>{s[k]+=store[k];store[k]=0},'Take')
 grid(654,bagLayout().map(k=>k&&fits(k)?k:null),k=>s[k],k=>{store[k]=(store[k]||0)+s[k];s[k]=0},'Store')
 box(50,650,516,170,fridge?'Click a stack in the fridge to take it.\nClick food in your bag to store it.\nOnly food keeps in the fridge.':'Click a stack in the chest to take it.\nClick a stack in your bag to store it.\nTools stay with you.',null,'einfo').style.whiteSpace='pre-line'
 box(660,669,490,159,'',null,'cover')
 box(684,700,442,90,stored.length?stored.length+' kind'+(stored.length>1?'s':'')+' of '+(fridge?'food in the fridge':'item in the chest'):fridge?'The fridge is empty':'The chest is empty',null,'ink')
 if(notice)box(300,70,580,40,notice,null,'ink')
}
function homeAction(){
 switch(furnished()){
 case 'Airlock':return crossDoor(false)
 case 'Storage':return chest()
 case 'Fridge':return chest('','fridge')
 case 'Bed':return openBox('Sleeping nook','Sleep until the next morning. Watered crops keep growing while you rest.',[['Sleep',()=>playCut('night',()=>say('Good morning, gardener!'))],['Stay up']])
 case 'Kitchen':{let meals=Object.entries(cooked).filter(([k])=>s[k]>0)
 return openBox('Galley',meals.length?'Cook a harvest into a meal to carry. Meals fill you up more than raw crops, and villagers love them as gifts.':'The pantry is empty. Snowroots, glowcaps, emberpods and starmelons can be cooked.',[...meals.map(([k,m])=>['Cook '+foods[m][0].toLowerCase()+' (1 '+foods[k][0].toLowerCase()+') · +'+foods[m][1]+' food',()=>{s[k]--;s[m]=(s[m]||0)+1;guideSeen('cook');sfx('craft');say(foods[m][0]+' cooked · it’s in your pack')}]),['Back']])}
 case 'Research desk':return openBox('Research desk','Cryvora outpost · Sol '+(1+Math.floor(s.t/dayLen)),[['Inventory',inv],['Crafting',craft],['Field journal',atlas],['Back']])
 case 'Terrarium':{
 let crops=Object.values(s.plots)
 return openBox('Frostberry monitor','Greenhouse beds<br>Ready to harvest · '+crops.filter(v=>v>=0&&v<=s.t).length+'<br>Growing · '+crops.filter(v=>v>s.t).length+'<br>Need water · '+crops.filter(v=>v===-1).length,[['Field journal',atlas],['Back']])}
 default:say('Move beside furniture or the striped airlock.')
 }
}

// Called from the night scene (story.js) while the screen is black.
function sleepTilMorning(){s.slept=(s.slept||0)+1;s.t=(Math.floor(s.t/dayLen)+1)*dayLen;s.air=100;if(s.up?.quarters){s.hp=100;s.sta=100}}
