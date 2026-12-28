let fresh=()=>({x:624,y:432,t:0,air:100,food:100,hp:100,Ice:0,Scrap:0,Crystal:0,Water:0,Berry:0,Seed:4,Core:0,Sprinkler:0,Drill:0,Spear:0,Carbine:0,sta:100,MossCake:0,Salve:0,Shard:0,Glowcap:0,Snowroot:0,Emberpod:0,Starmelon:0,GlowSeed:0,RootSeed:0,EmberSeed:0,MelonSeed:0,Stew:0,Broth:0,Roast:0,Tart:0,Jam:0,DriedCap:0,Prism:0,Frostfin:0,Glassfish:0,Auroraeel:0,Rod:0,Chip:0,Chart:0,Trinket:0,Battery:0,Pylon:0,plots:{},resp:{},won:false}),s=fresh()
const slotKeys=Array.from({length:5},(_,i)=>i?key+'-slot-'+(i+1):key)
let activeSlot=-1,activeRaw=null,requestedSlot=-1,pickingReplacement=false
function readSlot(i){
 let raw
 try{raw=localStorage.getItem(slotKeys[i])}catch{return {blocked:true}}
 if(raw===null)return {empty:true,raw}
 try{
 let data=JSON.parse(raw)
 if(!data||![data.x,data.y,data.t,data.air,data.food].every(Number.isFinite)||!data.plots||!data.resp)throw Error()
 if(data.look&&(!Array.isArray(data.look)||data.look.length<5||data.look.length>13||!data.look.every(Number.isInteger)))throw Error()
 if(data.room&&(!Array.isArray(data.room)||data.room.length!==16||data.room.some((o,j)=>o?.id!==j||!Number.isFinite(o.x)||!Number.isFinite(o.y))))throw Error()
 return {data,raw}
 }catch{return {broken:true,raw}}
}
function allSlots(){return slotKeys.map((_,i)=>readSlot(i))}
function storeSlot(i,previous,data){
 try{
 if(localStorage.getItem(slotKeys[i])!==previous)return null
 let raw=JSON.stringify({...data,lastSaved:Date.now()})
 localStorage.setItem(slotKeys[i],raw)
 return raw
 }catch{return null}
}
function save(){
 if(activeSlot<0||pointer)return false
 let raw=storeSlot(activeSlot,activeRaw,s)
 if(!raw){saveLabel.textContent='Not saved · Check local storage or another open tab';return false}
 activeRaw=raw
 saveLabel.textContent='Slot '+(activeSlot+1)+' / 5 · Saved locally'
 return true
}
function returnToMenu(){
 if(save())return titleScreen()
 openBox('Could not save','Storage is unavailable or this slot changed in another tab. Leaving now discards unsaved changes.',[['Keep playing'],['Leave without saving',titleScreen]])
}
function activate(i,data,raw,isNew){
 activeSlot=i;activeRaw=raw;s={...fresh(),...data}
 if(s.inside==='lab'){if(!labStand(s.x,s.y)){s.x=labDoor[0];s.y=labDoor[1]}}
 if(s.inside==='shop')Object.assign(s,{inside:false,x:place('hab')[0],y:place('hab')[1]+28})   // the workshop is gone: its workbench is in the lab now
 if(s.res?.dome){s.up??={};s.up.dome=true}   // the botanical dome moved from the lab tree to the workbench upgrades
 else if(s.inside==='greenhouse'){if(!canStand(s.x,s.y)){s.x=ghDoor[0];s.y=ghDoor[1]}}
 else if(s.inside&&(!s.room||!canStand(s.x,s.y))){s.x=300;s.y=293}
 if(s.Wristmap===undefined&&s.tower!==undefined){s.Wristmap=1;s.Battery=(s.Battery||0)+3}   // older journeys: the wrist map and spare cells came with the cargo
 if(s.built){let r=s.res??={};if(s.built[1])r.rations=true;if(s.built[2])r.dome=true;if(s.built[5])r.growth=true;delete s.built}   // the old upgrade board's upgrades live on in the lab tree
 cropsCatchUp(data.lastSaved);if(s.won)s.hop=hopSteps.length;else if(s.hop===undefined&&s.lesson!=='pod'&&s.lesson!=='hopper')s.hop=1;cutAbort();applyPlaces();hopArt={};fixZone();storyMigrate();foeArea=null;moveFrom=null
 fromTitle=fromPause=editing=false;historyHome=[];selection=filter=0;item='Berry';qty=1
 prints=[];px=s.x+22;py=s.y;mark=walk=null;path=[];moving=side=up=false;face=1;stride=0;keys={}
 roomBar.hidden=true;gameBar.hidden=false;dress();closeView()
 if(Number.isInteger(s.scene)&&s.scene>=0&&s.scene<story.length){autoStory=true;return showScene(s.scene)}
 say(isNew?'Journey '+(i+1)+' · WASD to move · E to interact':'Welcome back · Journey '+(i+1))
 draw()
}
function titleScreen(){
 activeSlot=-1;activeRaw=null;requestedSlot=-1;pickingReplacement=false
 fromPause=false;fromTitle=true;document.body.style.setProperty('--sky','url('+images.sky+')');document.body.style.setProperty('--menu','url('+images.sky+')')
 screenArt('menu',1672,941)
 let files=allSlots()
 if(files.some(f=>f.data))hit(51,395,372,74,'Continue',()=>slotPicker(false))
 else{
 // Continue is printed in the original menu artwork. Cover its entire glow as well.
 box(24,377,417,105,'',null,'menuSpace')
 }
 hit(51,488,372,74,'New Journey',()=>newJourney(),files.some(f=>f.data)?'':'active')
 hit(51,581,372,74,'Settings',()=>settings(true))
 hit(51,674,372,74,'Quit',()=>openBox('Comet Garden','You can close this tab safely.',[['Return',titleScreen]]))
 box(51,890,640,36,'Build '+buildTag,null,'ink').style.cssText+=';font-size:1.5cqw;white-space:nowrap;opacity:.8;pointer-events:none'
 if(files.some(f=>f.blocked))box(540,855,1040,55,'Local storage unavailable · Enable storage to save journeys.',null,'ink')
}
function newJourney(i=-1){requestedSlot=i;draft=[...defaults];locker()}
function confirmSlot(i,file,erase){
 let n=i+1
 function cancel(){slotPicker(!erase)}
 function proceed(){
 if(erase){
 try{
 if(localStorage.getItem(slotKeys[i])!==file.raw)throw Error()
 localStorage.removeItem(slotKeys[i])
 }catch{return openBox('Could not delete','This slot changed or storage is unavailable.',[['Back',cancel]])}
 if(allSlots().some(f=>f.data))slotPicker(false);else titleScreen()
 }else createSlot(i,file.raw)
 }
 openBox((erase?'Delete':'Replace')+' Journey '+n+'?',(file.data?'Cryvora · Sol '+(1+Math.floor(file.data.t/dayLen)):'Unreadable save')+'<br>All progress in this slot will be permanently lost. Other journeys will stay intact.',[['Cancel',cancel],[erase?'Delete journey':'Replace journey',proceed]])
}
function slotPicker(replace=false){
 pickingReplacement=replace
 screenArt('sky',1672,941);view='saves'
 let files=allSlots(),total=files.filter(f=>!f.empty).length
 box(0,0,1672,941,'',null,'slotShade')
 box(276,49,1120,840,'',null,'slotFrame')
 box(330,84,1012,65,replace?'Choose a slot to replace':'Your journeys',null,'slotHeading')
 box(325,158,1022,35,replace?'Your character is ready · Select a slot to continue':total+' / 5 slots used · Saved in this browser',null,'slotSub')
 files.forEach((f,i)=>{
 let y=219+i*112,n=i+1,d=f.data
 let caption=d?'Journey '+n+'    ·    Cryvora    ·    Sol '+(1+Math.floor(d.t/dayLen)):f.empty?'Slot '+n+'    ·    Empty':'Slot '+n+'    ·    Unreadable'
 let action=()=>{
 if(f.blocked)return
 if(f.empty){if(replace)createSlot(i,null);else newJourney(i);return}
 if(replace)return confirmSlot(i,f,false)
 if(!d)return
 let current=readSlot(i)
 if(current.raw!==f.raw)return slotPicker(false)
 activate(i,d,f.raw,false)
 }
 let b=box(332,y,862,98,'',!replace&&f.broken?null:action,'saveRow'+(d?'':' vacant'),d?(replace?'Replace ':'Resume ')+'Journey '+n:'New Journey '+n)
 let detail=d?(d.inside==='greenhouse'?'Greenhouse':d.inside==='lab'?'Laboratory':d.inside?'Habitat':'Outdoors')+'   ·   '+(Number.isFinite(d.lastSaved)?new Date(d.lastSaved).toLocaleString():'Original save'):''
 b.innerHTML='<span>'+caption+'</span><small>'+detail+'</small><b>'+(f.empty?'+ New':replace?'Replace':d?'Play ›':'')+'</b>'
 if(d){
 let portrait=box(344,y+10,78,78,'',null,'slotFace')
 portrait.style.background='url('+faceURL(d.look)+') center/cover,#1a2444'
 }
 if(!replace&&!f.empty&&!f.blocked)box(1214,y+15,130,68,'Delete',()=>confirmSlot(i,f,true),'slotDelete')
 })
 box(333,797,1010,58,replace?'‹ Back to Suit Locker':'‹ Back to title',replace?locker:titleScreen,'ink')
}
function createSlot(i,previous){
 let data={...fresh(),x:528,y:336,zone:"wreck",Seed:0,scene:0,lesson:"pod",storyV:1,cuts:{},look:draft.slice()}
 let raw=storeSlot(i,previous,data)
 if(!raw)return openBox('Journey could not be saved','Check available browser storage and close other copies of the game. Existing journeys were left intact.',[['Back to Suit Locker',locker],['Title',titleScreen]])
 activate(i,data,raw,true)
}
function begin(){
 let files=allSlots()
 if(files.some(f=>f.blocked))return openBox('Storage unavailable','Enable local storage in your browser to start a saved journey.',[['Back',locker],['Title',titleScreen]])
 let i=requestedSlot>=0&&files[requestedSlot].empty?requestedSlot:files.findIndex(f=>f.empty)
 if(i<0)return slotPicker(true)
 createSlot(i,null)
}


