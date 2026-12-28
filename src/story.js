// Cryvora's main story (Nick, 2026-12-27): the 18 chapters of "Comet Garden: the story"
// (https://claude.ai/artifact/Mvdf9K36Y3E1nuhjH5jbGY) played as the main quest line, with cutscenes.
// Chapter 1 is the intro comic (tutorial.js) and chapter 2 the camp lessons at the pod and the Hopper. From the
// greenhouse on, storySteps drive the objective line, hints and gold marker through the guide plumbing in guide.js
// (s.guide = index of the current step). A step can play a cutscene when it starts (start) and when it is done (end).
// Fishing, requests, letters, friendship and machines stay as side content around the main line.
// State: s.cuts (cutscenes played), s.storyV (save made with this story), s.caveMined, s.ambush ('on'/'done'),
// s.splinterOut, s.heartHP, s.heartOut, s.garden (1 shoot, 2 garden), s.slept/s.sleepBase.
// Who the first traveler was is left open on purpose (an open question for later planets).

// ---------- cutscenes: letterboxed, over the live world, with a portrait and a typed line
let cut=null
const cutWho={pip:'P.I.P.',you:'You',tower:'T.O.W.E.R.',Oolu:'Elder Oolu'}
let cutFaces={}
function cutFace(w){
 if(!w||w==='tower')return ''
 if(w==='you')return faceURL(s.look)
 if(cutFaces[w])return cutFaces[w]
 let cv=document.createElement('canvas'),b=cv.getContext?.('2d');if(!b)return ''
 if(w==='pip'){let a=A.sprites;if(!a?.width)return '';let u=a.width/3,v=a.height/2;cv.width=cv.height=64;b.imageSmoothingEnabled=false;b.drawImage(a,0,v,u,v,0,0,64,64)}
 else{let o=tardis.find(t=>t.name===(cutWho[w]||w));if(!o||!A.tardigrade?.width)return '';cv.width=72;cv.height=52;b.imageSmoothingEnabled=false;b.drawImage(A.tardigrade,4*72,tardiPal[o.pal]*52,72,52,0,0,72,52)}
 return cutFaces[w]=cv.toDataURL?.()||''
}
function cutDom(){
 let el=document.getElementById?.('cut');if(el)return el
 el=document.createElement('div');el.id='cut';el.hidden=true
 el.innerHTML='<i class="cbar ctop"></i><i class="cbar cbot"></i><div class="cfade"></div><div class="ctitle" hidden><small></small><b></b></div><div class="cline" hidden><img alt=""><div><b></b><p></p></div><span class="cnext">E ›</span></div><button class="cskip">Skip scene · Tab</button>'
 document.querySelector('section').append(el)
 el.onclick=e=>{if(e.target?.classList?.contains('cskip'))cutSkip();else cutNext()}
 return el
}
function playCut(id,then){
 let make=cuts[id];if(!make){then?.();return}
 closeView();walk=null;path=[];mark=null;for(let k in keys)keys[k]=false
 cut={id,beats:make().map(b=>Array.isArray(b)?{who:b[0],say:b[1]}:b),i:-1,then,actors:[],cam:null,cx:null,cy:null,text:'',typed:0,wait:0}
 document.body.classList?.add('cutscene')
 let el=cutDom();el.hidden=false;el.className='';el.style.backgroundImage=''
 cutNext()
}
function cutNext(){
 if(!cut)return
 if(cut.typed<cut.text.length){cut.typed=cut.text.length;cutDom().querySelector('.cline p').textContent=cut.text;return}
 cut.i++
 let b=cut.beats[cut.i]
 if(!b)return endCut()
 cutBeat(b)
}
function cutBeat(b){
 b.run?.()
 if(b.cam)cut.cam=typeof b.cam==='function'?b.cam():b.cam
 if(b.actors)cut.actors=b.actors().map(a=>({step:0,face:1,scale:1,walking:false,i:0,...a}))
 if(b.walk)for(let [id,x,y,v] of b.walk){let a=cut.actors.find(a=>a.id===id);if(a){a.to=[x,y];a.v=v||60}}
 if(b.place)for(let [n,x,y,f] of b.place){let o=tardis.find(t=>t.name===n&&inZone(t));if(o){o.x=x;o.y=y;o.cut={x,y,face:f||o.face}}}
 if(b.go)for(let [n,x,y] of b.go){let o=tardis.find(t=>t.name===n&&inZone(t));if(o)o.cut={x,y}}
 if(b.sfx)sfx(b.sfx)
 let el=cutDom()
 if(b.fx==='shake'&&el.classList){document.body.classList.remove('cshake');void el.offsetWidth;document.body.classList.add('cshake');setTimeout(()=>document.body.classList?.remove('cshake'),520)}
 if(b.fx==='flash'){el.classList?.remove('flash');void el.offsetWidth;el.classList?.add('flash')}
 if(b.fx==='black')el.classList?.add('black')
 if(b.fx==='clear')el.classList?.remove('black')
 if(b.bars===false)el.classList?.add('nobars')
 if(b.bg)el.style.backgroundImage='linear-gradient(#050b1cb0,#050b1c60),url('+images[b.bg]+')'
 let tt=el.querySelector('.ctitle'),line=el.querySelector('.cline')
 tt.hidden=!b.title
 if(b.title){tt.querySelector('small').textContent='';tt.querySelector('b').textContent=b.title[1];tt.classList.remove('pop');void tt.offsetWidth;tt.classList.add('pop')}
 cut.text=b.say||'';cut.typed=0
 line.hidden=!b.say
 if(b.say){
  let w=b.who||'',face=cutFace(w),img=line.querySelector('img')
  line.className='cline'+(w?'':' narr')+(w==='tower'?' tower':'')+(w==='you'?' you':'')
  img.hidden=!face;if(face)img.src=face
  line.querySelector('b').textContent=w?(cutWho[w]||w):''
  line.querySelector('p').textContent=''
  if(w&&w!=='you'&&w!=='tower'&&w!=='pip')sfx('chirp')
 }
 cut.wait=b.say?0:(b.wait??(b.title?2.6:1.2))
}
function cutStep(d){
 if(!cut)return
 // paused: a menu is open over the scene, so hide it and hold everything until the menu closes
 let el=cutDom();if(!panel.hidden){el.hidden=true;return}el.hidden=false
 tm+=d;if(!s.inside)tardiTick(d)
 if(cut.typed<cut.text.length){cut.typed=Math.min(cut.text.length,cut.typed+d*52);cutDom().querySelector('.cline p').textContent=cut.text.slice(0,Math.floor(cut.typed))}
 if(cut.wait>0&&(cut.wait-=d)<=0)return cutNext()
 for(let a of cut.actors){
  if(!a.to){a.walking=false;continue}
  let dx=a.to[0]-a.x,dy=a.to[1]-a.y,l=Math.hypot(dx,dy),v=a.v*d
  if(l<=v){a.x=a.to[0];a.y=a.to[1];a.to=null;a.walking=false;continue}
  a.x+=dx/l*v;a.y+=dy/l*v;a.step+=v;a.walking=true;a.peek=false;if(Math.abs(dx)>1)a.face=Math.sign(dx)
 }
 let [tx,ty]=cut.cam||[s.x,s.y]
 if(cut.cx==null){cut.cx=tx;cut.cy=ty}else{let k=Math.min(1,d*2.6);cut.cx+=(tx-cut.cx)*k;cut.cy+=(ty-cut.cy)*k}
}
function endCut(){
 let c=cut;cut=null
 s.cuts??={};s.cuts[c.id]=1
 for(let o of tardis)delete o.cut
 document.body.classList?.remove('cutscene','cshake')
 let el=cutDom();el.hidden=true;el.className='';el.style.backgroundImage=''
 save();c.then?.()
}
function cutAbort(){
 if(!cut)return
 cut=null;for(let o of tardis)delete o.cut
 document.body.classList?.remove('cutscene','cshake')
 let el=cutDom();el.hidden=true;el.className='';el.style.backgroundImage=''
}
function cutSkip(){
 if(!cut)return
 for(let j=cut.i+1;j<cut.beats.length;j++)cut.beats[j].run?.()
 cut.i=cut.beats.length;cut.text='';endCut()
}
function cutKey(k,e){
 e.preventDefault?.();if(e.repeat)return
 if(k==='escape')return pauseGame() // the scene waits behind the pause menu (cutStep)
 if(k==='tab')return cutSkip()
 if(['e',' ','enter','arrowright','f'].includes(k))cutNext()
}
function cutSeen(id){return !!s.cuts?.[id]}
// Actors drawn into the world during a scene (and the story's standing actors, like Oolu waiting at the ruin).
function cutActors(){
 if(s.inside)return []
 let list=cut?cut.actors.filter(a=>(a.z||'')===(s.zone||'')):[]
 return [...list,...storyActors()]
}
function drawCutActor(o){
 if(o.kind)return drawFoe(o)
 if(o.tablet){oval(o.x,o.y+1,10,3,'#27305a66');poly('#6d6688',o.x-8,o.y,o.x+8,o.y,o.x+7,o.y-20,o.x-7,o.y-21);poly('#8f88ad',o.x-8,o.y,o.x-6,o.y,o.x-5,o.y-20,o.x-7,o.y-21);let gl='rgba(197,139,255,'+(.6+Math.sin(tm*3)*.3)+')';for(let [a,b,w,h] of [[-4,-17,3,2],[1,-17,3,2],[-4,-12,7,1],[-3,-8,2,3],[1,-8,3,1]])D(o.x+a,o.y+b,w,h,gl);return}
 drawTardi(o)
}
function tardiLike(n,extra){let o=tardis.find(t=>t.name===n)||{};return {name:n,pal:o.pal||'peach',scale:o.scale||1,elder:o.elder,kid:o.kid,i:o.i||0,...extra}}
const oolu=()=>tardis.find(t=>t.name==='Elder Oolu')
const nearTo=(o,r)=>o&&inZone(o)&&dist(o)<r
const atCamp=()=>!s.zone&&!s.inside
function caveGate(){return nodes.find(o=>o.k==='Trail'&&o.to==='cave')}
// the comet's heart, under the crystal mound deep in Shardback Hollow (where the old hive stood)
const heartNode=zoneNode('cave','Heart',20,6,{label:()=>s.heartOut?(s.garden?'The comet garden':'Where the heart lay'):'Violet crystal',show:()=>heartShown()||s.heartOut,draw:(x,y)=>drawHeart(),act:()=>drillHeart()})
heartNode.x=656;heartNode.y=242 // just in front of the mound (hive, combat.js, is at 656,212)
function heartShown(){return !s.heartOut&&guideActive()&&s.guide>=stepAt('Return to the Hollow')}
function drawHeart(){
 let x=hive.x,y=hive.y
 if(!s.heartOut){
  let p=1+Math.sin(tm*3)*.03;oval(x,y+4,60,12,'#0d0a1888')
  g.save();g.translate(Math.round(x),Math.round(y)+6);g.scale(p,1/p);g.imageSmoothingEnabled=false;g.drawImage(A.foes,168,0,104,96,-52,-96,104,96);g.restore()
  let a=g.createRadialGradient(x,y-40,2,x,y-40,46);a.addColorStop(0,'rgba(150,230,255,'+(.75+Math.sin(tm*4)*.2)+')');a.addColorStop(1,'rgba(120,200,255,0)');D(x-46,y-86,92,92,a)
  let hp=s.heartHP??100;if(hp<100){D(x-33,y-110,66,5,'#120e20');D(x-32,y-109,64*hp/100,3,'#8fe8ff')}
  return
 }
 // light through the hole the comet made, then the garden
 g.globalAlpha=.16;poly('#fff6d8',x-30,y-230,x+30,y-230,x+70,y+16,x-70,y+16);g.globalAlpha=1
 oval(x,y+4,62,16,'#3b2a2a');oval(x,y+2,52,12,'#5a3d33')
 let shoots=s.garden>=2?[[-40,-2],[-24,6],[-8,-4],[8,7],[24,-3],[40,5],[-32,12],[0,14],[32,13],[-16,-8],[16,-9]]:s.garden?[[0,2]]:[]
 shoots.forEach(([a,b],j)=>{let i=s.garden>=2?[2,4,6,8,10][j%5]:0;ghCropAt(i,x+a,y+b)})
}
function ghCropAt(i,x,y){let [sx,w,h]=ghCropArt[i];g.imageSmoothingEnabled=false;g.drawImage(A.gh_crops,sx,0,w,h,x-w/4*.8,y-h/2*.8+3,w/2*.8,h/2*.8)}
function drillHeart(){
 if(s.heartOut)return say(s.garden?'Green shoots in warm, soft soil. A comet garden.':'Warm, soft soil where the heart lay.')
 if(!guideActive()||guideStep().name!=='Drill out the comet’s heart')return say('P.I.P. · Not yet. That crystal is humming.')
 if(!s.Drill)return say('You need the mining drill.')
 if(!useDrill())return
 sfx('drill');s.heartHP=Math.max(0,(s.heartHP??100)-12)
 if(s.overheat&&!cutSeen('snow'))return playCut('snow')
 if(s.heartHP<=0)s.heartOut=true
 else say('The crystal cracks · '+Math.round(100-s.heartHP)+'%')
}
// Standing story actors: Oolu waits at the old ruin in chapter 12.
function storyActors(){
 if(!guideActive())return []
 let n=guideStep().name
 if(n==='Meet Oolu at the old ruin'&&atCamp())return [tardiLike('Elder Oolu',{x:ruin.x-44,y:ruin.y+18,face:1,talk:dist(ruin)<120})]
 return []
}

// ---------- the main story steps
const stepAt=name=>storySteps.findIndex(st=>st.name===name)
const hopperNode=()=>nodes[1],greenNode=()=>nodes[2]
const storySteps=[
 // 3 · The empty greenhouse
 {ch:3,name:'Open the seed case',hint:'Step into the greenhouse and open the seed case from home.',done:()=>s.inside==='greenhouse',find:greenNode,start:'greenhouse',end:'ash'},
 {ch:3,name:'Find what made that noise',hint:'Something scraped outside. Follow the gold marker to the old stones near camp.',done:()=>atCamp()&&dist(ruin)<95,find:()=>ruin,end:'ruin'},
 {ch:3,name:'Follow the tracks east',hint:'The tracks lead into the frozen woods. Follow the gold marker to the trail.',done:()=>s.zone==='village'&&!s.inside,find:oolu,end:'village'},
 // 5 · The first garden
 {ch:5,name:'Head back to camp',hint:'Take the trail back to camp, west of Mossburrow.',done:()=>atCamp(),find:greenNode,end:'promise'},
 {ch:5,name:'Plant the village seeds',hint:'Enter the greenhouse, stand beside the raised bed and press E to plant a Frostberry seed.',done:()=>Object.keys(s.plots).length>0,find:greenNode},
 {ch:5,name:'Water the seeds',hint:()=>s.Ice>0||s.Water>0?'Melt ice at the greenhouse tank, then press E at the bed to water it.':'Gather blue ice outside (Q marks it), melt it at the greenhouse tank, then water the bed.',done:()=>Object.values(s.plots).some(v=>v>=0),find:()=>s.Ice>0||s.Water>0?greenNode():closestOf('Ice')},
 {ch:5,name:'Repair T.O.W.E.R.',hint:()=>(hasTowerCost()?'Press G (or Equipment in the inventory) and repair T.O.W.E.R. in the helmet slot.':'Gather '+costLeft()+' (Q to locate), then press G to repair T.O.W.E.R.'),done:()=>s.tower>=1,find:()=>{let m=Object.keys(towerCost).find(k=>s[k]<towerCost[k]);return m&&closestOf(m)}},
 {ch:5,name:'Repair the wrist map',hint:()=>Object.entries(mapCost).every(([k,n])=>s[k]>=n)?'Press G and repair the wrist map in the wrist slot. Then M opens the map.':'Gather '+costLeft(mapCost)+', then press G to repair the wrist map.',done:()=>!s.mapBroken,find:()=>{let m=Object.keys(mapCost).find(k=>s[k]<mapCost[k]);return m&&closestOf(m)}},
 {ch:5,name:'Harvest your first Frostberries',hint:'Your first Frostberries ripen in about 15 seconds. Press E at the ripe bed, then F to eat one.',done:()=>s.Berry>0||s.seen?.eat,find:greenNode},
 {ch:5,name:'Get some sleep',hint:'It has been a long first day. Go into the habitat and sleep in the bed (E at the bed).',done:()=>(s.slept||0)>(s.sleepBase||0),find:()=>nodes[0],begin:()=>{s.sleepBase=s.slept||0}},
 // 6 · The stone at the door
 {ch:6,name:'Answer the knock at the door',hint:'Something is waiting outside the habitat door. Step outside.',done:()=>atCamp(),find:()=>nodes[0],end:'tablet'},
 {ch:6,name:'Visit Elder Oolu in Mossburrow',hint:'Take the trail east to Mossburrow and find the elder.',done:()=>nearTo(oolu(),110),find:oolu,end:'spear'},
 // 7 · The cave
 {ch:7,name:'Enter the cave',hint:'The cave is up the trail at the top of Mossburrow.',done:()=>s.zone==='cave'&&!s.deep,find:caveGate,end:'cave'},
 {ch:7,name:'Mine 3 crystal veins',hint:()=>'Mine the violet crystal veins in the cave with the drill (E). '+Math.min(3,s.caveMined||0)+'/3',done:()=>(s.caveMined||0)>=3,find:()=>s.zone==='cave'?closestOf('Crystal'):caveGate(),begin:()=>{s.caveMined=0},end:'ambush'},
 {ch:7,name:'Fight off the shardbacks',hint:'Space or left click strikes with the spear. P.I.P. will flash to dazzle them.',done:()=>s.ambush==='done',end:'splinter'},
 // 8 · Friend
 {ch:8,name:'Bring the materials to Oolu',hint:'Take the crystals back down to Elder Oolu in Mossburrow.',done:()=>nearTo(oolu(),110),find:oolu,end:'friend'},
 {ch:8,name:'Check on the Hopper',hint:'Head back to camp. P.I.P. wants a look at the splinter in the Hopper’s hull.',done:()=>atCamp()&&dist(hopperNode())<100,find:hopperNode,end:'match'},
 {ch:8,name:'Build the laboratory',hint:()=>(labCostOk()?'Press B to choose where the lab goes, anywhere near camp. Click or press E to build.':'Gather '+costLeft(labCost)+' (Q to locate), then press B to place the lab.'),done:()=>s.lab,find:()=>{let m=Object.keys(labCost).find(k=>s[k]<labCost[k]);return m?closestOf(m):null}},
 // 9 · The laboratory
 {ch:9,name:'Study the splinters in the lab',hint:'Go inside the laboratory.',done:()=>s.inside==='lab',find:()=>labNode,end:'lab'},
 // 10 · The neighbors
 {ch:10,name:'Share your harvest with Mossburrow',hint:()=>s.Berry>=3?'Bring the Frostberries to Elder Oolu.':'Grow 3 Frostberries ('+Math.min(3,s.Berry)+'/3), then bring them to Elder Oolu.',done:()=>s.Berry>=3&&nearTo(oolu(),110),find:()=>s.Berry>=3?oolu():greenNode(),end:'neighbors'},
 {ch:10,name:'Restore the warm spring',hint:()=>'Talk to Elder Oolu, choose Restore Mossburrow and give the spring basin what it needs · '+burProgress(burrows[0]),done:()=>burDone('spring'),find:oolu},
 {ch:10,name:'Learn 12 words of their language',hint:()=>'Talk to the villagers with T.O.W.E.R. on, give gifts, and finish tasks on the quest stone. Words · '+Math.min(12,wordCount())+'/12 (K opens the lexicon).',done:()=>wordCount()>=12,end:'vash'},
 // 11 · The night the lamps went out
 {ch:11,name:'Show Oolu the splinters',hint:'Bring the two blue splinters to Elder Oolu.',done:()=>nearTo(oolu(),110),find:oolu,end:'lampsout'},
 {ch:11,name:'Defend Mossburrow',hint:()=>'Shardbacks in the village! Space or left click strikes · '+(s.raidLeft??4)+' left',done:()=>s.raid==='done',end:'forgive'},
 // 12 · What the stone remembered
 {ch:12,name:'Meet Oolu at the old ruin',hint:'Oolu is waiting at the old ruin near camp.',done:()=>atCamp()&&dist(ruin)<110,find:()=>ruin,end:'remember'},
 // 13 · The ship under the ice
 {ch:13,name:'Search Glimmer Glacier for the ship',hint:'Head north over Glimmer Glacier. The wrist map will find a straight line under the ice.',done:()=>nearTo(marksNode,90),find:()=>marksNode,end:'ship'},
 // 14 · The Hollow
 {ch:14,name:'Return to the Hollow',hint:'Go back into Shardback Hollow with Oolu and the guards, and follow the light to the far end.',done:()=>s.zone==='cave'&&!s.deep&&dist(heartNode)<190,find:()=>heartNode,end:'hollow'},
 {ch:14,name:'Drill out the comet’s heart',hint:()=>'Hold the drill and press E at the violet crystal. Watch the heat ring · '+Math.round(100-(s.heartHP??100))+'%',done:()=>s.heartOut,find:()=>heartNode,end:'calm'},
 // 15 · The comet garden
 {ch:15,name:'Rebuild Mossburrow',hint:()=>{let open=burrows.filter(b=>!burDone(b.id));return 'Restore all five burrows with Elder Oolu ('+(5-open.length)+'/5).'+(open[0]?' Next · '+open[0].name+' · '+burProgress(open[0]):'')},done:()=>burrows.every(b=>burDone(b.id)),find:oolu,start:'rebuild'},
 {ch:15,name:'Join the feast at sunset',hint:'Mossburrow is lighting every lamp. Be in the village in the evening.',done:()=>s.zone==='village'&&feastNow(),find:oolu,begin:()=>{if(s.feastDay==null||dayNo()>s.feastDay)s.feastDay=dayNo()},end:'feast'},
 {ch:15,name:'Follow Tikka to the Hollow',hint:'A few days later, Tikka has something to show you in Shardback Hollow. Sleep, then go and see.',done:()=>s.zone==='cave'&&!s.deep&&dist(heartNode)<190&&dayNo()>(s.feastDay??0),find:()=>heartNode,end:'garden'},
 // 16 · Everybody's ship
 {ch:16,name:'Patch the Hopper’s hull and fin',hint:()=>'At the Hopper: '+hopSteps.slice(0,3).map(([n],i)=>(hopDone()>i?'✓ ':'')+n).join(' · ')+(hopDone()<3&&!hopReady(hopDone())?' · still needed: '+hopNeeds(hopDone()):''),done:()=>hopDone()>=3,find:hopperNode,start:'engine',end:'everybody'},
 // 17-18 · Vash, and liftoff
 {ch:17,name:'Say goodbye',hint:'When you are ready, open the Hopper and choose Launch.',done:()=>s.bye,find:hopperNode}
]
guideSteps=storySteps
const chapterNames={3:'The empty greenhouse',5:'The first garden',6:'The stone at the door',7:'The cave',8:'Friend',9:'The laboratory',10:'The neighbors',11:'The night the lamps went out',12:'What the stone remembered',13:'The ship under the ice',14:'The Hollow',15:'The comet garden',16:'Everybody’s ship',17:'Vash'}
// Moving on to the next step: play the finished step's closing scene, then the next one's opening scene.
function storyAdvance(){
 let st=guideStep()
 if(st.end&&!cutSeen(st.end))return playCut(st.end,storyAdvance)
 s.guide++;save()
 if(!guideActive())return
 let nx=guideStep();nx.begin?.()
 if(nx.start&&!cutSeen(nx.start))return playCut(nx.start,()=>say('Next · '+nx.name))
 say('✓ Next · '+nx.name);sfx('harvest')
}
// Old journeys (made before the story) pick up at the first step they had not already done in the old game.
const storyPast=[()=>true,()=>s.glyphs>=1,()=>s.seen?.village,()=>s.seen?.village,()=>Object.keys(s.plots||{}).length>0||s.Berry>0||s.seen?.eat,()=>Object.values(s.plots||{}).some(v=>v>=0)||s.seen?.eat,()=>s.tower>=1,()=>!s.mapBroken,()=>s.Berry>0||s.seen?.eat,()=>dayNo()>=1,()=>dayNo()>=1&&s.seen?.village,()=>s.Spear>0,
 ()=>s.raid==='done'||s.hive==='done',()=>s.raid==='done'||s.hive==='done',()=>s.raid==='done'||s.hive==='done',()=>s.raid==='done'||s.hive==='done',()=>s.lab,()=>s.lab,()=>s.lab,
 ()=>wordCount()>=4,()=>burDone('spring'),()=>wordCount()>=12,()=>s.raid==='done',()=>s.raid==='done',()=>s.Chart>0||s.hive==='done',()=>s.Chart>0,()=>s.hive==='done',()=>s.hive==='done',()=>burrows.every(b=>burDone(b.id)),()=>s.feastDay!=null&&s.seen?.feast,()=>false,()=>hopDone()>=3&&s.won,()=>s.bye]
function storyMigrate(){
 if(s.storyV)return
 s.storyV=1
 if(teaching())return
 if(s.raid==='warned'||s.raid==='due')delete s.raid
 if(s.hive==='done'){s.heartOut=true;s.ambush='done'}
 if(s.raid==='done')s.ambush??='done'
 let i=0;while(i<storySteps.length&&storyPast[i]?.())i++
 s.guide=i;s.cuts??={}
 for(let j=0;j<i;j++){let st=storySteps[j];if(st.start)s.cuts[st.start]=1;if(st.end)s.cuts[st.end]=1}
 if(s.won&&!s.bye)s.cuts.everybody=1
}
function storyGoal(){return 'MAIN  ·  '+guideStep().name}
// The cave ambush (chapter 7) and the raid (chapter 11) start from their scenes.
const ambushSpots=[[-90,-40],[90,-40],[-110,40],[110,40],[0,-90]]
function startAmbush(){s.ambush='on';foeArea=null}
function startStoryRaid(){s.raid='on';s.raidLeft=4;s.Spear=Math.max(1,s.Spear||0);onHotbar('Spear');foeArea=null}

// ---------- the scenes, one per story beat. Lines are [who, text]; who '' is narration.
const camOn=o=>()=>o?[o.x,o.y]:null
const cuts={
 pod:()=>[
  {title:['CHAPTER 2','Two survivors']},
  ['','Silence. Then snow, ticking against the hull.'],
  ['','You check your fingers, your toes and your air. Beside you, P.I.P.’s lights come back on one at a time.'],
  ['you','Status?'],
  ['pip','You’re breathing and I’m beeping. That makes two survivors.'],
  ['','You dig what you can out of the wreckage of the escape pod.'],
  ['pip','The mining drill still works. The wrist map has a cracked screen. And the T.O.W.E.R., the translator in your helmet…'],
  ['tower','Ksssssshhhhhhhhh.'],
  ['pip','…gives a long hiss and nothing else. The seed case made it out too. It’s sealed. Let’s open it somewhere warm.'],
  ['pip','Wait. I’m catching a weak signal to the north. It’s the Hopper!'],
  ['you','Our landing ship.'],
  ['pip','And the only thing on Cryvora that could ever leave it. Follow me.']
 ],
 hopper:()=>[
  {cam:()=>[hopperNode().x,hopperNode().y-40],say:'One fin sticks out of a snowdrift. You dig until your arms shake.',who:'',fx:'shake'},
  ['pip','The engine is cold. The canopy is cracked. Three holes in the hull.'],
  ['','Buried deep in the hull is a splinter of the comet, still glowing blue.'],
  ['pip','I don’t know what that is.'],
  ['','P.I.P. does not say that often.'],
  ['you','Can we fix her?'],
  ['pip','Yes. But not today, and not if we freeze first. Let’s build a shelter right here.']
 ],
 greenhouse:()=>[
  {title:['CHAPTER 3','The empty greenhouse']},
  ['pip','A habitat with a door that shuts, and a heater that mostly works. And now a greenhouse.'],
  ['pip','The pod carried nine days of rations. A greenhouse could feed us for as long as it takes.'],
  ['you','Then it’s time to open the seed case.']
 ],
 ash:()=>[
  ['','You open the seed case from home.'],
  ['','Every packet has burned. Years of seeds from Urath run through your glove as ash.'],
  ['','You sit down between the empty beds. Shelter, water and light, and nothing to grow.'],
  ['','For the first time since the crash, P.I.P. has no joke to make.'],
  {who:'',say:'Something scrapes outside.',sfx:'hit'},
  ['pip','Did you see that? Something small just skittered past the glass, toward those old stones.']
 ],
 ruin:()=>[
  {cam:()=>[ruin.x+40,ruin.y],actors:()=>[tardiLike('The watcher',{id:'w',x:ruin.x+46,y:ruin.y-4,scale:.9,face:-1,peek:true})],say:'A small round shape peeks out from behind the boulder.',who:''},
  {walk:[['w',ruin.x+420,ruin.y+30,150]],wait:1.3},
  ['','When you reach it, the shape is gone. And the boulder is not a boulder.'],
  ['pip','It’s a wall. Worn down by centuries of wind, and covered in carved symbols.'],
  ['tower','Kssshh. Unknown script. Kssssh.'],
  ['pip','Whatever was hiding here was fast, but the snow kept its tracks. They lead east, into the trees.'],
  {who:'pip',say:'Eight legs. I’d like it noted that I counted them, and that I still think we should follow it.',run:()=>{s.read??={};s.read[1]=true;s.glyphs=Object.keys(s.read).length;guideSeen('alien');guideSeen('watcher')}}
 ],
 village:()=>{let o=oolu();return [
  {title:['CHAPTER 4','The village']},
  {cam:camOn(o),say:'The woods are frozen solid. The branches ring like glass when the wind moves. At the far edge, there is a village.',who:''},
  ['','Its round homes are split open, the roofs caved in, the lamps dark. You know that look. You crawled out of a wreck just like it.'],
  {cam:()=>[s.x,s.y],place:[['Tikka',s.x-26,s.y+4,1]],sfx:'chirp',say:'Something chirps right behind you.',who:''},
  {who:'you',say:'Aaah!',fx:'shake'},
  ['','A little critter peers down at you, thinks about it, and does a perfect copy of the yelp.'],
  {go:[['Tikka',o.x-60,o.y+40]],say:'Then it puts its head against your back and pushes you toward the village.',who:''},
  {cam:camOn(o),say:'More critters come out of the ruins to look. The biggest walks to the front, and the others go quiet.',who:''},
  ['Oolu','Hmmmmmmmmmmmmmm.'],
  ['tower','Ksssh… wel… kssh… help… kssssh… traveler.'],
  ['pip','I’ve got three words. Welcome. Help. Traveler.'],
  ['you','Are they offering help, or asking for it?'],
  ['pip','I think that part is up to us.'],
  ['','You have six days of food left and a ship that cannot fly. You point at the nearest fallen roof. Then you point at yourself.'],
  ['pip','Traveler… help.'],
  {who:'',say:'P.I.P. plays the chief’s own words back. For a moment nobody moves. Then the whole village begins to hum.',sfx:'chirp'},
  {who:'',say:'They bring food wrapped in moss, and set a small pouch in your glove. Inside are seeds.',run:()=>{s.MossCake=(s.MossCake||0)+3;s.Seed+=4;s.GlowSeed=(s.GlowSeed||0)+2;s.gifts??={};s.gifts['Elder Oolu']=true;guideSeen('village');onHotbar('Seed')}},
  ['','You have no word for that in any language. You put a hand to your heart and bow. The chief, very carefully, copies you with four legs at once.'],
  ['pip','Three moss cakes, four Frostberry seeds and two glowcap spores. Let’s get them in the ground.']
 ]},
 promise:()=>[
  {title:['CHAPTER 5','The first garden']},
  ['','You make it back to camp just ahead of the dark.'],
  ['pip','We just promised to rebuild a village. We haven’t managed to rebuild a ship.'],
  ['you','They gave us seeds, P.I.P.'],
  ['pip','I know. I’m saying we’d better get good at this.'],
  ['pip','I have a list. Plant the seeds. Repair the T.O.W.E.R., so we can learn their language. Repair the wrist map, so we can chart this planet.'],
  ['pip','And find out what happened to those homes. It wasn’t the weather. Weather doesn’t leave claw marks.']
 ],
 // Going to bed: fade to black, the night's story line if there is one, then the new morning brightens in.
 night:()=>[
  {fx:'black',bars:false,wait:1.2},
  ...(guideActive()&&guideStep().name==='Get some sleep'?[{who:'',say:'You fall asleep thinking about one short row of seeds. It is the only soil you have seen on the whole white planet.'}]:[]),
  {run:()=>sleepTilMorning(),wait:.5},
  {fx:'clear',wait:1.4}
 ],
 tablet:()=>{let [hx,hy]=place('hab');return [
  {title:['CHAPTER 6','The stone at the door']},
  {cam:[hx,hy],actors:()=>[{tablet:true,x:hx+44,y:hy+30},tardiLike('Tikka',{id:'t',x:hx+72,y:hy+34,face:-1,talk:true})],say:'In the morning, a stone tablet leans against the habitat door. The little critter sits beside it.',who:''},
  ['','It taps the first carving and chirps. It taps the second and chirps again.'],
  ['tower','Matching sounds to symbols… First line read.'],
  ['tower','“Traveler… help.”'],
  ['pip','That’s what we said to them. They wrote it down.'],
  {walk:[['t',hx+380,hy+40,110]],say:'The little critter hops twice and scurries off toward the trees, looking back to see if you follow.',who:''},
  ['pip','I think we’re invited.']
 ]},
 spear:()=>{let o=oolu(),gate=caveGate();return [
  {cam:camOn(o),say:'The chief is waiting. It touches a broken wall, then points a claw at a cave in the hillside.',who:''},
  {cam:()=>gate?[gate.x,gate.y+60]:[o.x,o.y],wait:1.6},
  ['tower','“Materials. Rock. Danger.”'],
  ['pip','I liked the first two.'],
  {cam:camOn(o),say:'Two guards lie by the path, their legs bandaged in moss. They already tried.',who:''},
  ['','The chief lifts a spear of wood and bone, its grip worn smooth by other hands, and holds it out.'],
  {who:'',say:'You are an explorer, not a soldier. You take it anyway.',run:()=>{s.Spear=Math.max(1,s.Spear||0);s.lent=false;onHotbar('Spear')}},
  ['pip','Space or a left click strikes with the spear. I’d rather we didn’t need it.']
 ]},
 cave:()=>[
  {title:['CHAPTER 7','The cave']},
  ['','P.I.P.’s screen is the only light. It slides over wet stone, then over thick veins of ore.'],
  ['pip','Crystal. This is what the village needs.']
 ],
 ambush:()=>[
  ['','The drill’s noise fills the cave and rolls away into the dark. Vein by vein, your pack grows heavy. At last you switch it off.'],
  {who:'',say:'The scraping carries on.',sfx:'hit'},
  ['you','P.I.P., is that the drill?'],
  ['pip','The drill is off.'],
  {fx:'flash',run:startAmbush,who:'',say:'P.I.P. turns its screen to full white. The light comes back from a hundred edges.'},
  ['','Crystalline creatures cling to the walls and the ceiling, and they fill the way out.'],
  ['pip','Danger. I can confirm the translation.'],
  ['pip','I’ll flash, you swing!']
 ],
 splinter:()=>[
  ['','One of them has split open at your feet. Inside it, a splinter glows blue.'],
  ['','You have seen that blue before. It is buried in the side of the Hopper.'],
  {who:'',say:'Far below, something bigger begins to scrape.',sfx:'hit',fx:'shake'},
  ['pip','Take it. Grab the crystals. Run!']
 ],
 friend:()=>{let o=oolu();return [
  {title:['CHAPTER 8','Friend']},
  {cam:camOn(o),say:'You hear the village before you see it. Every critter is out in the snow, humming and hopping from foot to foot to foot.',who:''},
  ['Oolu','Hmm-oo. Hmmm.'],
  ['tower','“Traveler. Friend. Safe.”'],
  ['','This time the T.O.W.E.R. does not crackle at all.'],
  ['pip','They dropped “help”.'],
  {who:'',say:'You hand over the crystals and stay to lift the first stone into place.',run:()=>{s.Crystal=Math.max(0,s.Crystal-3);addFr('Elder Oolu',60)}},
  {fx:'black',who:'',say:'By sunset one wall is standing. The little critter is asleep on your boot.'},
  {fx:'clear',wait:.6}
 ]},
 match:()=>{let h=hopperNode();return [
  {cam:[h.x,h.y-30],say:'Back at camp, a single green shoot has come up in the greenhouse.',who:''},
  ['','P.I.P. holds the splinter from the cave close to the one in the hull. The nearer they come, the brighter they both glow.'],
  ['pip','They match. The comet that hit us is inside those creatures.'],
  ['you','Then whatever happened to us happened to them.'],
  ['pip','Maybe. I don’t like maybe. I’d like a laboratory.'],
  ['pip','One more thing. I need to correct the survivor count. I had us down as two.'],
  ['you','And now?'],
  ['','Across the snow, for the first time since the comet, a lamp comes on in the village.'],
  ['pip','I’m still counting.']
 ]},
 lab:()=>[
  {title:['CHAPTER 9','The laboratory']},
  ['','The lab leans a little to the left.'],
  ['pip','That’s for the wind.'],
  {who:'',say:'You pry the splinter out of the Hopper’s hull and set it at one end of the bench. The splinter from the cave goes at the other end.',run:()=>{s.splinterOut=1;hopArt={}}},
  ['','P.I.P. dims the lights. Slowly, with nobody touching them, the two pieces slide toward each other.'],
  ['pip','They’re calling to each other.'],
  ['you','And the creature?'],
  ['pip','That’s the part I don’t like. Look at this scrap of its shell. It’s layered like the rings of a tree.'],
  ['pip','Dull grey stone, laid down over many quiet years. Only the outermost ring is sharp and violet, and it’s a few days old.'],
  ['pip','They were just diggers. Then a piece of that comet came down in their cave. Now they can’t rest.'],
  ['you','There’s more of it down there, isn’t there?'],
  ['pip','A lot more. These two are crumbs.'],
  ['pip','A new list, for the Hopper. Hull. Fin. Canopy. Engine core. A route home.'],
  ['pip','The first three we can build. The core is cracked right through, and without a route we’d be launching blind into whatever that comet left behind.'],
  ['you','So, two impossible things.'],
  ['pip','Only two! On the first day I had it at five.']
 ],
 neighbors:()=>{let o=oolu();return [
  {title:['CHAPTER 10','The neighbors']},
  {cam:camOn(o),who:'',say:'You carry half the harvest to the village.',run:()=>{s.Berry=Math.max(0,s.Berry-3);addFr('Elder Oolu',80)}},
  ['','The chief touches its own chest.'],
  {who:'Oolu',say:'Oolu.',run:()=>addWord(['oolu','elder, the old one'])},
  ['','It sweeps a leg around the broken homes.'],
  ['Oolu','Mossburrow.'],
  {place:[['Tikka',o.x-40,o.y+30,1]],who:'Tikka',say:'Tikka! Tikka! Tikka!'},
  ['','It says it eleven more times, in case you missed it.'],
  ['pip','P.I.P. Beep.'],
  ['Tikka','Beep!'],
  ['pip','Rude.'],
  ['pip','If we’re going to live next door, let’s help put this place back together. The warm spring first. It’s nearly dry.']
 ]},
 vash:()=>[
  ['','You put roofs back on. You clear the rubble from the warm spring until the steam rises again.'],
  ['','The guards’ legs heal, and the older one spends an afternoon teaching you which end of the spear to worry about.'],
  ['','Only one word gives the T.O.W.E.R. any trouble. The villagers hum it when a roof goes on, when soup is passed around, and when the little ones come in from the snow.'],
  {who:'tower',say:'“Vash.” Home? Together? Home? Together?',run:()=>addWord(['vash','home, together'])},
  ['you','Pick one.'],
  ['pip','I can’t. They only have the one word. I don’t think anyone ever told them those were two different things.']
 ],
 lampsout:()=>{let o=oolu();return [
  {title:['CHAPTER 11','The night the lamps went out']},
  {cam:camOn(o),who:'',say:'Most of the lamps in Mossburrow are lit now. You bring the two blue splinters to show Oolu what you have learned.'},
  ['','Oolu sees the glow and goes completely still.'],
  {who:'',say:'Then the ground begins to drum.',fx:'shake',sfx:'hit'},
  {who:'',say:'Creatures burst up through the snow in the middle of the village.',run:startStoryRaid,cam:()=>[900,220],fx:'shake'},
  ['Shell guard','Grak! Grak!'],
  ['tower','“Shardbacks!”'],
  ['pip','They’re running past the food. Past the guards. They’re coming straight for us!']
 ]},
 forgive:()=>{let o=oolu();return [
  ['','More keep coming, straight for you.'],
  ['pip','It’s the splinters! They’re following the splinters!'],
  ['','You run for the edge of the village and throw both pieces up the trail, as far as your arm will go. The shardbacks pour after them, back toward the cave.'],
  {fx:'black',who:'',say:'It lasted less than a minute. The lamps are out. The first wall, the one you started with your own hands, lies in the snow.'},
  {fx:'clear',cam:camOn(o),place:[['Tikka',s.x+18,s.y+4,-1]],who:'',say:'Tikka is shaking in the crook of your arm.'},
  ['you','I brought them here.'],
  ['','The T.O.W.E.R. puts it into Mossburrow’s language, and nobody answers.'],
  ['','You set Tikka down, lay the spear beside the fallen wall, and turn for camp. If trouble is following you, it can follow you somewhere else.'],
  {place:[['Elder Oolu',s.x+50,s.y,-1]],who:'',say:'Oolu steps into your path. The old chief picks the first stone out of the snow and puts it back into your arms.'},
  ['Oolu','Vash.'],
  ['tower','Home. Together.'],
  ['','The T.O.W.E.R. shows both meanings, and leaves them there.']
 ]},
 remember:()=>[
  {title:['CHAPTER 12','What the stone remembered']},
  {cam:camOn(ruin),who:'',say:'Oolu brushes the snow away from the old ruin with one slow leg.'},
  ['','On the first day you could not read a single symbol. Now the T.O.W.E.R. knows enough words to try.'],
  ['tower','“Blue fire fell from the sky.”'],
  ['tower','“The diggers forgot themselves. Our homes were broken.”'],
  ['tower','“A traveler came, and helped.”'],
  ['tower','“The traveler carried the fire away north, to a ship.”'],
  ['tower','“We kept the lamps lit.”'],
  ['you','How long ago?'],
  ['Oolu','Hmmm… hmm-hmm.'],
  ['pip','Four hundred winters. I checked it twice.'],
  ['you','That’s why they had a word for us.'],
  ['pip','“Traveler” isn’t a name. It’s a job. And I think we already said yes to it.'],
  ['','You read the last line again. It does not say that the traveler came home.'],
  ['pip','North, to a ship. That’s Glimmer Glacier.']
 ],
 ship:()=>[
  {title:['CHAPTER 13','The ship under the ice']},
  {actors:()=>[tardiLike('Tikka',{z:'glacier',x:s.x-24,y:s.y+6,face:1,talk:true})],who:'',say:'Out on the glacier, the wind tries to push you back. Then your backpack sneezes.'},
  ['Tikka','Tchoo!'],
  ['pip','Tikka came too. Of course Tikka came too.'],
  {cam:camOn(marksNode),who:'',say:'The wrist map finds it first: a hard, straight line under the ice where no straight line should be.'},
  {who:'',say:'You drill until you reach a hatch with a faded emblem that P.I.P. does not recognize.',sfx:'drill'},
  ['pip','I’d like to withdraw something I said. About us being first.'],
  {fx:'black',who:'',say:'The ship is hardly bigger than the Hopper. Its engine core is made of the same blue stone, but the stone went dark centuries ago.'},
  ['','The hull is half patched. The work is careful and neat, and it simply stops.'],
  ['','On the pilot’s seat lies a small pouch woven from moss. You have one just like it. This one is empty.'],
  {who:'',say:'Under the seat, wrapped in foil, is a star chart.',run:()=>{s.Chart=1}},
  ['pip','The comet’s on here. It isn’t a stranger. It comes back every four hundred years.'],
  ['pip','And here’s a safe way through its trail. In toward the sun, one planet at a time, all the way to Urath.'],
  ['you','Home.'],
  ['pip','They had a core. They had a map. They had food. Why didn’t they make it?'],
  ['','One set of tools, worn down to the handles. One pair of boots by the door.'],
  ['you','They came out here alone, so nobody else would get hurt. And then they never asked for help.'],
  ['','Tikka climbs onto the empty seat and leaves a scrap of glowing lichen there, so that it will not be dark.'],
  {fx:'clear',who:'pip',say:'We have a route home. Now we need an engine. And I think I know where one is.'}
 ],
 hollow:()=>{let x=hive.x,y=hive.y;return [
  {title:['CHAPTER 14','The Hollow']},
  {actors:()=>[tardiLike('Elder Oolu',{z:'cave',x:s.x-40,y:s.y+10,face:1,talk:true}),tardiLike('Shell guard',{z:'cave',x:s.x+40,y:s.y+12,face:-1}),tardiLike('Shell guard',{z:'cave',x:s.x+70,y:s.y-6,face:-1,pal:'moss'})],who:'',say:'The first time, you went into the cave alone. This time you had to persuade half the village to stay home.'},
  ['','Both guards came. So did Oolu, who would not discuss it.'],
  {cam:[x,y-20],who:'',say:'Far below the ore, past the last of P.I.P.’s light, there is a light that is not yours.'},
  ['','The heart of the comet has smashed through the roof and buried itself in the floor. Violet crystal has grown up around it like a closed fist.'],
  ['','Around it, in a slow and endless circle, walk the shardbacks.'],
  ['pip','They aren’t guarding it. They can’t get away from it.'],
  {who:'',say:'You hand the spear to a guard and pick up the drill.',run:()=>{s.Drill=Math.max(1,s.Drill||0);onHotbar('Drill');let h=hotbar();s.hot=h.indexOf('Drill');s.heartHP??=100}},
  ['pip','Hold the drill and press E at the crystal. Mind the heat ring.']
 ]},
 snow:()=>[
  ['','The noise turns every head in the cavern. The guards lock their shells together and hold the line.'],
  ['pip','It’s overheated!'],
  {who:'',say:'Oolu scoops up a great armful of snow from under the broken roof and drops it on the drill, on you, and on most of P.I.P.',run:()=>{s.heat=0;s.overheat=false}},
  ['','The drill hisses, coughs and spins.']
 ],
 calm:()=>[
  ['','The fist splits open. You drag out a stone the size of your helmet, burning blue and heavier than it has any right to be.'],
  ['','P.I.P. has a box ready, built from the thickest plates of your old ship. In goes the heart. Down comes the lid.'],
  {fx:'flash',who:'',say:'The blue light goes out.',run:()=>{s.hive='done';foeArea=null}},
  ['','All through the cavern, shardbacks freeze mid-step. The violet fades out of their spines and leaves plain grey stone.'],
  ['','The nearest one looks up at you. It sniffs your boot. Then it turns around and, with great contentment, begins to dig.'],
  ['pip','Oh. Now I feel terrible about the stabbing.'],
  ['pip','Smaller splinters are still loose in the deep tunnels below, so mind yourself down there. But the Hollow is quiet.']
 ],
 rebuild:()=>[
  {title:['CHAPTER 15','The comet garden']},
  ['','You rebuild the wall. You rebuild all of it, and this time it stays up.'],
  ['pip','Five burrows to put right: the spring, the garden, the market, the guard post and the story hall. Elder Oolu keeps the list.']
 ],
 feast:()=>[
  ['','On the night the last lamp is lit, Mossburrow holds a feast.'],
  ['','There is snowroot stew, glowcap broth, and a starmelon tart that P.I.P. is not able to taste but rates highly.'],
  ['pip','Nine out of ten. I’m taking one off for not having a mouth.'],
  {who:'',say:'In the story hall, Oolu carves a new line under the old ones, and lets Tikka do the last mark. It comes out crooked. Nobody fixes it.',run:()=>{guideSeen('feast');for(let n of friendNames)addFr(n,100);s.MelonSeed=(s.MelonSeed||0)+2}}
 ],
 garden:()=>{let x=hive.x,y=hive.y;return [
  {cam:[x,y],actors:()=>[tardiLike('Tikka',{z:'cave',x:x-50,y:y+44,face:1,talk:true})],who:'',say:'Tikka has been pulling at your sleeve all morning. Now you see why.'},
  ['','Daylight falls through the hole the comet made. The ground where the heart landed is still warm, and the diggers have turned it soft.'],
  {who:'',say:'In the middle of it stands one green shoot. Tikka dropped a seed there.',run:()=>{s.garden=1}},
  ['pip','On a planet that’s ice from pole to pole, something is growing without a greenhouse.'],
  {fx:'black',who:'',say:'By the end of the week the whole village is planting. The shardbacks dig the rows, whether or not anyone asks them to.',run:()=>{s.garden=2}},
  {fx:'clear',who:'Gardener',say:'Lumm… lumm?'},
  ['tower','“What is a place like this called?”'],
  ['','You think of the blue light in the dark, and everything it broke, and everything that came after.'],
  ['you','A comet garden.']
 ]},
 engine:()=>[
  {title:['CHAPTER 16','Everybody’s ship']},
  ['pip','Two things on my list were impossible. The route is pinned to the wall. The other one is humming in a box under the bench.'],
  ['you','It knocked us out of the sky. Could it put us back?'],
  ['pip','It would be the best engine I have ever been afraid of.'],
  ['pip','The Hopper’s hull and fin come first. The lab’s hull study, then scrap and a prism.']
 ],
 everybody:()=>{let h=hopperNode(),v=(n,dx,dy,f,o={})=>tardiLike(n,{x:h.x+dx,y:h.y+dy,face:f,...o});return [
  {cam:[h.x,h.y-20],actors:()=>[v('Crystal carver',-80,30,1),v('Shell guard',70,-10,-1),v('Spring keeper',-50,60,1),v('Gardener',60,50,-1),v('Tikka',10,70,-1,{talk:true}),v('Elder Oolu',-110,70,1)],who:'',say:'Next morning, before you have asked anyone, Mossburrow comes up the trail.'},
  ['','The crystal carver brings a new canopy, clear as water and shaped in the heat of the spring.'],
  ['','The guards straighten the fin by sitting on it.'],
  ['','The spring keeper holds hull plates steady with four legs, passes rivets with two, and stands on the rest.'],
  ['','The gardener packs enough meals for a ship three times the size.'],
  ['','Tikka brings its treasure: three pebbles, a bent bolt and a tiny scorched chip.'],
  ['pip','That’s mine. I lost it in the crash. I didn’t want to worry you.'],
  ['','You click it into place.'],
  ['pip','It’s launch day. There’s a crowd. Someone asks you if I’m the cargo. And you say, “No. That’s my crew.”'],
  {who:'',say:'By sunset the Hopper stands on her own legs, patched in six colors, with a soft blue glow in her engine.',run:()=>{s.hop=hopSteps.length;s.won=true;hopArt={};hopFx=tm}},
  ['','She is ready to fly. For three days, nobody mentions it.'],
  ['pip','Whenever you’re ready, open the Hopper and choose Launch.']
 ]},
 farewell:()=>{let h=hopperNode();return [
  {title:['CHAPTER 17','Vash']},
  {fx:'black',who:'',say:'On the third night you sit on the habitat steps and watch the lamps.'},
  ['pip','I ran the numbers on staying. Food. Heat. Friends. They’re very good numbers.'],
  ['you','I know.'],
  ['pip','So?'],
  ['you','You had us down as two survivors. Somebody on Urath has us down as none.'],
  ['pip','Then we’d better go and correct them.'],
  {fx:'clear',cam:[h.x,h.y+30],run:()=>{farewellOn=true},who:'',say:'In the morning, all of Mossburrow is waiting at the Hopper.'},
  ['','The guards give back the spear of wood and bone, with your own mark carved beside the older ones.'],
  {who:'',say:'The gardener opens the burned seed case. It has been scrubbed clean and filled to the top, and every packet has a small picture on it, so you will know what you are growing.',run:()=>{s.Seed+=5;s.GlowSeed=(s.GlowSeed||0)+3}},
  ['','You give Tikka the key to the greenhouse. Tikka tries to eat it, and then understands, and holds it very carefully in both front claws.'],
  ['','Oolu comes last, carrying the stone tablet from your doorstep. The old words are still there, but a line has been cut through “help”, and there is new carving underneath.'],
  ['tower','“Traveler. Friend. Vash.”'],
  ['Oolu','The last traveler went alone. You do not. We will keep the lamps lit.'],
  ['','The T.O.W.E.R. does not miss a single word.'],
  ['','Once you stood in front of this village with no word for what you felt. You have one now.'],
  ['you','Vash.']
 ]},
 countdown:()=>[
  {title:['CHAPTER 18','Liftoff']},
  ['you','Strapped in?'],
  ['pip','I have been strapped in since breakfast.'],
  ['','P.I.P. counts down in two languages. Outside, forty voices join in for the second one, slightly out of time.']
 ],
 space:()=>[
  {bg:'starmap',who:'',say:'The ice falls away beneath you. The camp becomes a toy, and then a dot. Out of the north, the glacier flashes once in the sun.'},
  ['','Far below, in broad daylight, every lamp in Mossburrow is burning. And beside them, on a world of endless white, is one small square of green.'],
  ['','Then the sky goes black, and there are the stars. The comet’s trail lies across them, glittering and full of teeth.'],
  ['','P.I.P. reads the old chart aloud, and you steer by it: left, and up, and gently through. The last shard slides by without a sound.'],
  ['','Ahead lies a long chain of worlds. At the far end is a tiny, warm light. That is Urath. The Hopper will never reach it in one jump. But the chart never asked her to.'],
  ['you','Status?'],
  ['pip','You’re breathing and I’m beeping. And everyone we met down there is still humming. I’ve finished the count.'],
  ['you','And?'],
  ['pip','Everybody.'],
  ['','The first world on the chart is growing in the window, green and violet and softly glowing. P.I.P. has labeled it Mycelis.'],
  ['','Next to it, in faded ink four hundred years old, the traveler drew a little sprouting seed, with a check mark beside it.'],
  ['pip','Good news. We’re about to be second.']
 ]
}
