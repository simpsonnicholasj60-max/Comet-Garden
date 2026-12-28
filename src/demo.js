// Finishing the demo: restored burrows you can see, the first feast evening, systems that open one at a time,
// the farewell at the Hopper, the star chart recap, and controller support.

// ---------- restored burrows: one clear change in Mossburrow for each
const gardenBeds=[[176,712],[214,712],[252,712],[176,746],[214,746],[252,746]],stall2At={x:520,y:738},guardPost={x:880,y:214}
let stall2Art=null
function secondStall(){
 if(!stall2Art?.width){let [u,v,w,h]=areaSheet.stall,cv=document.createElement('canvas');cv.width=w;cv.height=h;let b=cv.getContext('2d');if(!b)return null;b.imageSmoothingEnabled=false;b.filter='hue-rotate(150deg) saturate(1.2)';b.drawImage(A.areas,u,v,w,h,0,0,w,h);stall2Art=cv}
 return stall2Art
}
function flame(x,y,sc=1){
 let f=Math.sin(tm*11+x)*1.5
 oval(x,y-6*sc,7*sc,9*sc+f,'#ff7a2a');oval(x,y-8*sc,4*sc,6*sc+f*.6,'#ffc04a');oval(x,y-9*sc,2*sc,3*sc,'#fff2b0')
}
function restoreFx(){
 let night=nightLevel()
 if(burDone('spring')){
  // The basin brims: a brighter, wider pool, rising bubbles and a warm glow.
  g.globalAlpha=.55;oval(spring.x,spring.y+8,72,32,'#7ff4ff');g.globalAlpha=1
  oval(spring.x,spring.y+8,58,24,'#5ce0f0');oval(spring.x-12,spring.y+2,26,8,'#b8fbff')
  for(let k=0;k<7;k++){let t=(tm*.8+k/7)%1,x=spring.x-44+k*15+Math.sin(k*3)*4;g.globalAlpha=1-t;oval(x,spring.y+18-t*16,2+t*2,2+t*2,'#e8ffff')}
  g.globalAlpha=1
  for(let k=0;k<5;k++){let t=(tm*.22+k/5)%1;g.globalAlpha=.3*(1-t);oval(spring.x-30+k*15,spring.y-20-t*90,10+t*14,6+t*8,'#ffffff')}
  g.globalAlpha=1
 }
 if(burDone('garden')){
  // A planted garden by the gardener's burrow: two tidy rows of ripe crops in dark soil.
  D(150,696,128,68,'#4a3a3a');D(152,698,124,64,'#6b5246');for(let r=0;r<2;r++)D(154,710+r*34,120,8,'#3f302e')
  gardenBeds.forEach(([x,y],i)=>cropPlant(i%4,x,y,3))
  D(146,694,4,72,'#8a6a4a');D(278,694,4,72,'#8a6a4a')
 }
 if(burDone('market')){
  let art=secondStall()
  oval(stall2At.x,stall2At.y,56,10,'#29305c55')
  if(art)g.drawImage(art,Math.round(stall2At.x-art.width/2),stall2At.y-art.height)
  for(let [k,dx] of [[0,-28],[2,-4],[4,20]])g.drawImage(A.goods,k*48,0,48,48,stall2At.x+dx-12,stall2At.y-54,24,24)
 }
 if(burDone('guard')){
  // A lit guard post: a crystal-topped watch pole between two braziers.
  let {x,y}=guardPost
  oval(x,y+4,62,12,'#29305c44')
  D(x-3,y-78,6,80,'#6b5a4e');D(x-1,y-78,2,80,'#8f7b69');D(x-10,y-84,20,8,'#9d6cf0');D(x-6,y-92,12,8,'#d9b8ff')
  D(x+3,y-72,26,16,'#f58939');D(x+3,y-72,26,3,'#ffd08a');D(x+12,y-68,8,8,'#fff2b0')
  for(let dx of [-38,38]){D(x+dx-9,y-14,18,14,'#4b4058');D(x+dx-11,y-16,22,4,'#7b6a86');flame(x+dx,y-16,1.3)}
  let a=.18+night*.25;g.globalAlpha=a;oval(x,y-10,90,34,'#ffb35a');g.globalAlpha=1
 }
 if(burDone('hall')){
  // The story hall stands open: warm light pours from the doorway, with banners on both sides.
  let x=656,y=300
  g.globalAlpha=.3+night*.3;oval(x,y+10,70,20,'#ffcf7a');g.globalAlpha=1
  for(let dx of [-74,74]){D(x+dx-2,y-96,4,74,'#6b5a4e');D(x+dx-14,y-92,24,40,dx<0?'#50f5ed':'#f58939');D(x+dx-14,y-56,12,8,dx<0?'#50f5ed':'#f58939');D(x+dx-2,y-56,12,8,dx<0?'#50f5ed':'#f58939');D(x+dx-8,y-82,12,12,'#fff6da')}
 }
}
// Restored pieces you can't walk through: the second stall, the guard post and the garden beds.
function restoreShapes(){
 if(s.zone!=='village')return []
 return [...(burDone('market')?[[stall2At.x,stall2At.y-22,56,22]]:[]),...(burDone('guard')?[[guardPost.x,guardPost.y-6,50,12]]:[]),...(burDone('garden')?[[214,730,66,34]]:[])]
}
function restoreLights(){
 if(s.zone!=='village')return []
 let l=[]
 if(burDone('spring'))l.push([spring.x,spring.y])
 if(burDone('guard'))l.push([guardPost.x-38,guardPost.y-20],[guardPost.x+38,guardPost.y-20],[guardPost.x,guardPost.y-70])
 if(burDone('hall'))l.push([656,290],[656,250])
 if(burDone('market'))l.push([stall2At.x,stall2At.y-40])
 if(feastNow())l.push([feastFire.x,feastFire.y],[feastFire.x-60,feastFire.y-40],[feastFire.x+60,feastFire.y-40])
 return l
}

// ---------- the first feast: one evening with the lamps lit and everyone around a fire
const feastFire={x:560,y:600}
function feastNow(){return s.feastDay!=null&&dayNo()===s.feastDay&&dayFrac()>=.55}
let feastPlaced=-1
function feastSpot(o){
 let vill=tardis.filter(t=>t.z==='village'),i=vill.indexOf(o),n=vill.length,a=i/n*6.283+.4
 return {x:feastFire.x+Math.cos(a)*(o.kid?70:112),y:feastFire.y+Math.sin(a)*(o.kid?40:62)}
}
function feastTick(){
 if(!feastNow()||s.zone!=='village'||s.inside)return
 if(feastPlaced!==s.feastDay){feastPlaced=s.feastDay;for(let o of tardis)if(o.z==='village'){let p=feastSpot(o);o.x=p.x;o.y=p.y;o.to=null;o.walking=false}}
 if(!s.seen?.feast&&!s.storyV&&panel.hidden&&!placing){guideSeen('feast');sfx('chirp');openBox('The first feast','Mossburrow has lit every lamp. The villagers sit in a ring around a crackling fire, the little ones tumble in the snow, and the elder hums the long story of the village while someone keeps passing you moss cakes.<br><br>P.I.P. · “Best night on Cryvora so far.”',[['Join them']])}
}
// Villagers stay in their ring around the fire all evening.
function feastHold(o){
 if(!feastNow()||o.z!=='village')return false
 o.walking=false;o.to=null
 if(!o.talk)o.face=Math.sign(feastFire.x-o.x)||1
 return true
}
function feastFx(){
 if(!feastNow()||s.zone!=='village')return
 let {x,y}=feastFire
 oval(x,y+4,34,10,'#2a1d2a88')
 for(let k=0;k<6;k++){let a=k/6*6.283;D(x+Math.cos(a)*20-5,y+Math.sin(a)*7-2,10,6,'#6b5a4e')}
 D(x-16,y-6,32,6,'#7a4a2a');D(x-12,y-10,24,6,'#8a5a32')
 flame(x,y-6,2.2);flame(x-8,y-4,1.3);flame(x+9,y-4,1.2)
 for(let k=0;k<6;k++){let t=(tm*.7+k/6)%1;g.globalAlpha=1-t;D(x-6+Math.sin(tm*3+k)*10,y-30-t*60,2,2,'#ffd08a')}
 g.globalAlpha=.25;oval(x,y,150,80,'#ffb35a');g.globalAlpha=1
 // Every lamp glows brighter, and paper lanterns hang between them.
 for(let [lx,ly] of villageLamps){g.globalAlpha=.5;oval(lx,ly-36,14,14,'#fff0b8');g.globalAlpha=1}
 for(let k=0;k<9;k++){let lx=420+k*34,ly=520+Math.sin(k*.9)*6+Math.sin(tm*1.5+k)*2;D(lx-1,ly-10,2,6,'#3b3a42');D(lx-5,ly-4,10,10,['#f58939','#50f5ed','#ff9ad9'][k%3]);D(lx-3,ly-2,6,6,'#fff2b0')}
}

// ---------- systems open one at a time, each with a short note from P.I.P.
const unlockNotes={
 journal:['Field journal','P.I.P. · “That’s our first living, breathing alien! I’ve started a <b>field journal</b>. Press <b>J</b> any time.”<br><br>The journal is your hub: creatures, plants, and links to the lexicon, quest log, inventory and research.'],
 lexicon:['Lexicon','P.I.P. · “T.O.W.E.R. caught its first word! Every word it learns goes in the <b>lexicon</b>, inside the field journal (J).”'],
 machines:['Machines','P.I.P. · “You cooked a real meal! With spare crops we can make jam, dried snacks and crystal dust overnight. Press <b>B</b> at camp to build a machine.”'],
 fishing:['Fishing','P.I.P. · “A bone rod! There’s an ice hole on Glimmer Glacier’s lake, north of camp. Stand at it and press E.”']
}
function unlocked(k){
 if(k==='journal')return species.some(sp=>s.met?.[sp[0]])||!!s.seen?.journal
 if(k==='lexicon')return s.tower>=1&&Object.keys(s.words||{}).length>0
 if(k==='machines')return !!s.seen?.cook||Object.keys(s.mach||{}).length>0
 if(k==='fishing')return !!s.Rod
 return true
}
function unlockTick(){
 if(!panel.hidden||teaching()||placing||launch)return
 for(let k in unlockNotes){
  if(s.seen?.['open_'+k]||!unlocked(k))continue
  guideSeen('open_'+k);let [t,html]=unlockNotes[k];sfx('craft');return openBox('New · '+t,html,[['Got it']])
 }
}
function lockedSay(k){
 return say({journal:'P.I.P. · Meet a creature first and I’ll start the field journal.',lexicon:'P.I.P. · The lexicon opens once T.O.W.E.R. is repaired and hears its first word.'}[k])
}

// ---------- furniture gifts: at 3 hearts each friend brings you something for the habitat (the garden gives a moss pouf)
const furnByFriend={
 'Elder Oolu':['Story screen','The elder has woven the story of Mossburrow into a screen, with your Hopper in the last row.'],
 'Spring keeper':['Spring basin','A little stone basin, filled from the warm spring. It still steams.'],
 'Shell guard':['Shell stool','An old guard shell, polished smooth and turned into a stool. “Sit. Rest. Watch the door.”'],
 'Crystal carver':['Crystal sculpture','Three violet crystals, carved to look like the Hopper taking off.'],
 'Tikka':['Lichen lamp','A glowing mushroom lamp, a little lopsided. Tikka grew it all by itself.']
}
function giveFurniture(name){
 let id=pieces.findIndex(p=>p[0]===name);if(id<0||layout().some(o=>o.id===id))return false
 layout().push({id,x:pieces[id][1],y:pieces[id][2],finish:0,flip:false,packed:true});return true
}
function furnitureScene(o){
 let f=furnByFriend[o.name];if(!f||hearts(o.name)<3)return false
 let id=pieces.findIndex(p=>p[0]===f[0]);if(layout().some(q=>q.id===id))return false
 giveFurniture(f[0]);sfx('harvest');save()
 openBox('A gift · '+f[0],portrait(o.name)+'<br>'+speech()+'<br>'+f[1]+'<br><br><b>'+f[0]+'</b> is in your habitat’s storage. Inside the habitat, press <b>H</b> to decorate and place it.',[['Thank them']])
 return true
}

// ---------- farewell: the five friends gather at the Hopper before launch
const farewellLines=[
 ['Elder Oolu','oolu-mo vesh kaa','Every story in Mossburrow will have you in it now. Go and find your home, little star-walker.'],
 ['Spring keeper','skaa rin tuu','The spring will stay warm for you. Come back when your sky is tired.'],
 ['Shell guard','krrt ash nevo','You fought beside us. The guard post keeps a spear in your name.'],
 ['Crystal carver','tikk ora lumm','I carved our path into this stone, so you carry Mossburrow with you.'],
 ['Tikka','pip-pip! moo-tikka','Don’t forget us! Wave from the sky!']
]
const farewellSpots=[[356,452],[400,474],[441,486],[482,474],[526,452]]
let farewellOn=false,farewellBoxes=null
function fareActors(){
 if(!farewellOn||s.zone||s.inside)return []
 return farewellLines.map(([n],i)=>{let o=tardis.find(t=>t.name===n);if(!o)return null;let [x,y]=farewellSpots[i];return {...o,x,y,walking:false,talk:true,to:null}}).filter(Boolean)
}
function launchOrFarewell(){
 closeView?.()
 if(s.bye)return s.storyV?playCut('countdown',startLaunch):startLaunch()
 farewellOn=true;s.x=441;s.y=430;face=1;side=false;up=true
 // the story's chapter 17 goodbye; saves from before the story keep the five friends' lines below
 if(s.storyV)return playCut('farewell',()=>openBox('Time to go','The whole village hums one long, low note.',[['Launch',()=>{s.bye=true;farewellOn=false;save();playCut('countdown',startLaunch)}],['Stay a little longer',()=>{farewellOn=false}]]))
 let step=i=>{
  if(i>=farewellLines.length){openBox('Time to go','The villagers press close around the Hopper, chirping softly. P.I.P. · “Every word, understood. I’m going to miss them.”',[['Launch',()=>{s.bye=true;farewellOn=false;save();startLaunch()}],['Stay a little longer',()=>{farewellOn=false}]]);return}
  let [n,glyph,line]=farewellLines[i]
  sfx('chirp')
  openBox(n,portrait(n)+'<br><small>'+glyph+'</small><br>“'+line+'”<br><br><small>T.O.W.E.R. · every word translated</small>',[['›',()=>step(i+1)]])
 }
 // The friends gather in view first; the goodbyes start a moment later.
 say('Five familiar shapes come up the trail from Mossburrow…')
 farewellBoxes=()=>{farewellBoxes=null;if(farewellOn)openBox('Farewell','Before you can climb aboard, the five friends gather around the Hopper. They’ve come to say goodbye.',[['›',()=>step(0)]])}
 setTimeout(()=>farewellBoxes?.(),2400)
}

// ---------- the star chart that ends the demo: a recap, a teaser for each planet, and what the full game adds
const FOLLOW='' // where players can follow the game, e.g. 'Wishlist Comet Garden on Steam · cometgarden.example'. Left empty, the last screen says news is coming.
const planetTeasers={
 Mycelis:'A glowing fungal jungle where the spores sing at night. Your next stop.',
 Ferron:'Rust deserts and abandoned mining rigs. Something is still running the forges.',
 Viridune:'A world-tree taller than mountains, with waterfalls pouring off its branches.',
 Cindral:'Crystal canyons that ring like bells whenever the wind blows.',
 Urath:'Home. Every route on this chart brings you a little closer.',
 Ignara:'Rivers of lava, and gardens that only bloom in the heat.',
 Tempestra:'Endless storms, and a people who run everything on lightning.',
 Thalassia:'An ocean world of floating islands and reef cities.'
}
function recapStats(){
 let words=Object.keys(s.words||{}).length,total=vocab().length,fr=friendNames.filter(n=>hearts(n)>=1).length,hs=friendNames.reduce((a,n)=>a+hearts(n),0),bur=burrows.filter(b=>burDone(b.id)).length
 return [['Days on Cryvora',dayNo()+1],['Words learned',words+' of '+total],['Friends',fr+' of 5 · '+hs+' ♥'],['Burrows restored',bur+' of 5']]
}
function starRecap(){
 box(436,170,800,560,'',null,'recap')
 box(436,190,800,60,'YOUR TIME ON CRYVORA',null,'recapTitle')
 recapStats().forEach(([k,v],i)=>{box(500,280+i*80,420,64,k,null,'recapKey');box(920,280+i*80,260,64,String(v),null,'recapVal')})
 box(616,630,440,64,'See the star chart ›',()=>starMap(true),'recapBtn')
}
function starMap(chart){
 screenArt('starmap',1672,941);view='starmap'
 if(!chart)return starRecap()
 for(let [name,x,y,r] of [['Mycelis',700,215,104],['Ferron',1000,210,100],['Viridune',1300,205,100],['Cindral',280,458,94],['Urath',558,460,94],['Ignara',843,465,94],['Tempestra',1118,460,94],['Thalassia',1390,460,94]]){
  let next=name==='Mycelis'
  if(!next){box(x-r,y-r,r*2,r*2,'',null,'lockedPlanet');box(x-30,y-34,60,60,'🔒',null,'lockIcon')}
  else box(x-80,y+r-6,160,34,'NEXT STOP',null,'nextTag')
  hit(x-r,y-r,r*2,r*2,name,()=>pickPlanet(name))
 }
 box(335,330,150,32,'YOU ARE HERE',null,'hereTag')
 pickPlanet('Mycelis')
 box(560,876,552,50,'',null,'demoEnd')
 box(560,876,552,50,'END OF THE DEMO · WHAT COMES NEXT ›',lastMessage,'demoText go')
 box(40,876,260,50,'‹ Back to Cryvora',()=>{closeView();s.x=470;s.y=430;say('Back on Cryvora. Keep exploring!')},'close')
 box(1372,876,260,50,'Title screen',()=>{closeView();returnToMenu()},'close')
}
function pickPlanet(name){
 for(let e of panel.querySelectorAll?.('.pickInfo')||[])e.remove?.()
 let next=name==='Mycelis'
 if(!next)box(482,716,328,152,'',null,'lockedPlanet square pickInfo')
 box(842,712,270,48,name.toUpperCase(),null,'cover pickInfo')
 box(1185,772,266,68,next?'ROUTE PLOTTED':'🔒  LOCKED',()=>lastMessage(),(next?'readyBtn':'lockedBtn')+' pickInfo')
 starMapNote(name+' · '+planetTeasers[name])
}
function lastMessage(){
 for(let e of panel.querySelectorAll?.('.pickInfo,.mapNote')||[])e.remove?.()
 box(386,120,900,700,'',null,'recap pickInfo')
 box(386,140,900,60,'THANK YOU FOR PLAYING THE DEMO',null,'recapTitle pickInfo')
 box(436,214,800,440,'',null,'recapText pickInfo').innerHTML='<span>You got the Hopper off Cryvora. In the full game, the journey continues:<br><br>· <b>Seven more planets</b>, each with its own people, language, crops and weather<br>· <b>The translator</b>, built from the words you learn on every world<br>· <b>The Hopper</b>, upgraded between planets into a real starship<br>· Mossburrow’s <b>deepest tunnels</b> and its <b>weekly village jobs</b><br>· And the long way <b>home to Urath</b><br><br>'+(FOLLOW?'<b>'+FOLLOW+'</b>':'More news about Comet Garden is coming soon.')+'</span>'
 box(436,690,380,64,'‹ Star chart',()=>starMap(true),'recapBtn pickInfo')
 box(856,690,380,64,'Title screen',()=>{closeView();returnToMenu()},'recapBtn pickInfo')
}

// ---------- controller support (any standard gamepad)
// Stick or d-pad moves, A acts or presses the highlighted button, B backs out, X strikes, Y opens the inventory,
// LB/RB cycle the hotbar, RT uses the held tool, Start pauses, Back/View opens the map. In menus the stick moves the highlight.
let pad={prev:[],held:{},focus:0,rep:0,on:false}
function padKey(k,down,code){
 let ev={key:k,code:code||(/^[a-z]$/.test(k)?'Key'+k.toUpperCase():k),preventDefault(){},repeat:false}
 if(down)onkeydown(ev);else onkeyup(ev)
}
function padButtons(){return [...(panel.querySelectorAll?.('button')||[])].filter(b=>b.offsetParent!==null&&!b.disabled)}
function padFocus(list,i){
 for(let b of list)b.classList?.remove('padFocus')
 if(!list.length)return
 pad.focus=(i+list.length)%list.length;list[pad.focus].classList?.add('padFocus');list[pad.focus].scrollIntoView?.({block:'nearest'})
}
function padTick(d){
 let gp=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected)
 if(!gp){if(pad.on){for(let k in pad.held)if(pad.held[k])padKey(k,false);pad.held={};pad.on=false}return}
 pad.on=true
 let b=i=>!!(gp.buttons[i]&&(gp.buttons[i].pressed||gp.buttons[i].value>.5)),edge=i=>b(i)&&!pad.prev[i]
 let ax=gp.axes[0]||0,ay=gp.axes[1]||0,L=ax<-.45||b(14),Rt=ax>.45||b(15),U=ay<-.45||b(12),Dn=ay>.45||b(13)
 if(cut&&panel.hidden){if(edge(0))cutNext();if(edge(1))cutSkip();if(edge(9))pauseGame();pad.prev=gp.buttons.map((x,i)=>b(i));return}
 let menu=!panel.hidden||reel>=0
 if(menu){
  for(let k of ['w','a','s','d'])if(pad.held[k]){padKey(k,false);pad.held[k]=false}
  if(reel>=0){if(edge(0)||edge(15))padKey('arrowright',true,'ArrowRight');if(edge(14))padKey('arrowleft',true,'ArrowLeft');if(edge(1)||edge(9))padKey('escape',true,'Escape')}
  else{
   let list=padButtons()
   pad.rep-=d
   let dir=(L||U)?-1:(Rt||Dn)?1:0
   if(dir&&pad.rep<=0){padFocus(list,pad.focus+dir);pad.rep=pad.moved?.12:.32;pad.moved=true}
   if(!dir){pad.rep=0;pad.moved=false}
   if(list.length&&!list.some(x=>x.classList?.contains('padFocus')))padFocus(list,0)
   if(edge(0)&&list[pad.focus]){let el=list[pad.focus];el.click?.()}
   if(edge(1))padKey('escape',true,'Escape')
   if(edge(9))padKey('escape',true,'Escape')
  }
 }else{
  for(let [k,on] of [['a',L],['d',Rt],['w',U],['s',Dn]])if(on!==!!pad.held[k]){padKey(k,on);pad.held[k]=on}
  let run=b(10)||b(6);if(run!==!!pad.held.shift){padKey('shift',run,'ShiftLeft');pad.held.shift=run}
  if(fishing?.reel){if(edge(0))reelTap()}else if(edge(0))padKey('e',true)
  if(edge(1)&&placing)padKey('escape',true,'Escape')
  if(edge(2))padKey(' ',true,'Space')
  if(edge(3))padKey('i',true)
  if(edge(9))padKey('escape',true,'Escape')
  if(edge(8))padKey('m',true)
  if(edge(4)||edge(5)){let h=hotbar(),n=8,i=(s.hot??0);i=(i+(edge(5)?1:-1)+n)%n;hotKey(i)}
  if(edge(7)){let k=heldItem();if(k==='Drill')act();else if(k){let dir=side?[face,0]:[0,up?-1:1];strike(dir)}}
 }
 pad.prev=gp.buttons.map((x,i)=>b(i))
}

