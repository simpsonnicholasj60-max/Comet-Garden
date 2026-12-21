const story=[
 ['EXPLORER’S LOG  /  URATH','I left Urath with a greenhouse full of seedlings and one passenger. PIP insisted he was the crew.'],
 ['PIP  /  COLLISION ALERT','“Comet on our port side! I’ve lost steering. Hold on!”'],
 ['EXPLORER’S LOG  /  IMPACT','The comet tore through the hull. The seed case, my tools, everything from home was strapped down in the cargo hold. There was no time to reach it.'],
 ['PIP  /  CRASH LANDING','“Brace! I’m bringing her down on the ice!” The ship tore open as it skidded across the ridge.'],
 ['CRYVORA  /  OUTER ORBIT','We hit the snow on Cryvora, the farthest planet from Urath’s sun. The ship slid until the ice finally caught it.'],
 ['PIP  /  SIGNAL RESTORED','“You’re breathing. I’m beeping. I’d call that two survivors.” The ship is wrecked, but the cargo hold looks intact.']
]
let reel=-1,autoStory=true,nextPanel=0,storyReplay=false
function showScene(i,replay=false){
 reel=i;storyReplay=replay
 if(!replay){s.scene=i;save()}
 screenArt('crash',1672,941)
 panel.style.backgroundImage='linear-gradient(150deg,#061322,#0c1b38 65%,#152945)'
 let frameArt=box(35,80,1602,560,'',null,'comic')
 let sx= i%2?842:7,sy=[6,304,604][Math.floor(i/2)]
 frameArt.style.backgroundImage='url('+images.crash+')'
 frameArt.style.backgroundSize=(1672/824*100)+'% '+(941/[286,288,329][Math.floor(i/2)]*100)+'%'
 frameArt.style.backgroundPosition=(sx/848*100)+'% '+(sy/(941-[286,288,329][Math.floor(i/2)])*100)+'%'
 if(i>=4){frameArt.style.width='84%';frameArt.style.left='8%'}
 box(39,14,270,52,'COMET GARDEN',null,'storyTag')
 box(578,15,516,50,'✦   CRASH ON CRYVORA   ✦',null,'storyTag')
 box(1380,15,250,48,replay?'End replay':'Skip intro',finishStory,'ink')
 box(50,658,1560,43,story[i][0],null,'speaker')
 box(50,706,1550,95,story[i][1],null,'storyLine')
 if(i)box(52,836,191,65,'‹ Back',()=>showScene(i-1,replay),'ink')
 box(269,836,234,65,autoStory?'Pause':'Auto play',()=>{autoStory=!autoStory;showScene(i,replay)},'ink')
 for(let j=0;j<6;j++)box(614+j*78,864,63,8,'',null,j<=i?'readScene':'unreadScene')
 box(1265,827,340,79,i<5?'Next  ›':replay?'Return':'Start survival',advanceScene,'lit')
 nextPanel=performance.now()+7200
}
function advanceScene(){if(reel<0)return;if(reel===5)return finishStory();showScene(reel+1,storyReplay)}
function finishStory(){
 if(reel<0)return
 reel=-1
 if(storyReplay){storyReplay=false;return pauseGame()}
 delete s.scene;save();briefing(true)
}
function playLog(){autoStory=true;showScene(0,true)}
function introKey(k,e){
 if(!['arrowleft','arrowright','enter',' ','escape'].includes(k))return
 e.preventDefault()
 if(e.repeat)return
 if(k==='escape')return finishStory()
 if(k==='arrowleft'){if(reel>0)showScene(reel-1,storyReplay);return}
 if(k==='enter'&&e.target?.tagName==='BUTTON')return
 advanceScene()
}
const supplies=[['Scrap',16,15],['Scrap',17,12],['Scrap',22,15],['Scrap',17,18],['Crystal',19,15],['Ice',23,16]]
for(let [k,a,b] of supplies)nodes.push({i:nodes.length,k,x:a*32+16,y:b*32+16,lesson:true})
const tasks={
 pod:{name:'Ship’s cargo hold',site:1,cost:{}},
 habitat:{name:'Habitat',site:0,cost:{Scrap:3,Crystal:2}},
 greenhouse:{name:'Greenhouse',site:2,cost:{Scrap:3,Ice:2}}
}
function teaching(){return !!tasks[s.lesson]}
function shelterReady(){return !teaching()||s.lesson==='greenhouse'}
function blockedOutside(x,y){
 let a=Math.floor(x/32),b=Math.floor(y/32)
 if(teaching()&&b>=8&&b<=10&&a>=17&&a<=25&&(!shelterReady()||a>=21))return false
 return blocked(x,y)||tardiBlock(x,y)||foeBlock(x,y)
}
function pipDirection(){
 let o=lessonTarget()
 if(s.inside||!o)return say(lessonHint())
 if(dist(o)<33)return say('PIP · Press E here · '+lessonName(o))
 let east=Math.round((o.x-s.x)/32),south=Math.round((o.y-s.y)/32)
 let legs=[east&&Math.abs(east)+(east>0?' east':' west'),south&&Math.abs(south)+(south>0?' south':' north')].filter(Boolean)
 say('PIP · '+lessonName(o)+' · '+legs.join(' and ')+' tiles')
}
function visibleNode(o){
 if(o.k==='Bed')return false
 if(!inZone(o)||o.show&&!o.show())return false
 if(o.k==='Trail'&&o.to==='cave'&&!s.raid)return false
 if(o.k==='Trail'||o.z)return !teaching()||(s.lesson==='pod'?o===cache:o.k==='Trail'&&o.z==='wreck')
 if(o.k==='Ruin')return ruinVisible()
 if(o.k==='Lab')return labVisible()
 if(!teaching())return !o.lesson
 if(o.k==='Greenhouse')return s.lesson==='greenhouse'
 if(o.k==='Hab')return s.lesson!=='pod'
 return true
}
function lessonName(o){
 if(!teaching())return o.k==='Trail'?'Trail to '+(o.to?zones[o.to].name:'camp'):o.k==='Tardi'?o.name:o.k==='Cache'?'Ship’s cargo hold':o.k==='Market'?'Market stall':o.k==='Board'?'Quest stone':o.k==='Ruin'?(o.id===3?'Carved moss-stone':'Ancient ruin'):o.k==='Lab'?(s.lab?'Laboratory':'Lab site'):o.k
 if(o.i===1)return 'Escape pod'
 if(o.k==='Trail')return 'Trail to camp'
 if(o.i===tasks[s.lesson].site)return tasks[s.lesson].name+(s.lesson==='pod'?'':' site')
 return o.k==='Scrap'?'Hull scrap':o.k
}
function requirements(){
 return Object.entries(tasks[s.lesson].cost).map(([k,n])=>k+' '+Math.min(s[k],n)+'/'+n).join('   ·   ')
}
function missingMaterials(){return Object.entries(tasks[s.lesson].cost).filter(([k,n])=>s[k]<n)}
function lessonTarget(){
 if(s.zone)return s.lesson==='pod'?cache:nodes.find(o=>o.k==='Trail'&&o.z===s.zone)
 let missing=missingMaterials()
 if(!missing.length)return nodes[tasks[s.lesson].site]
 return nodes.filter(o=>ready(o)&&missing.some(([k])=>o.k===k)).sort((a,b)=>dist(a)-dist(b))[0]
}
function closestNode(){
 if(teaching()){
 let target=lessonTarget()
 if(target&&dist(target)<33)return target
 }
 return nodes.filter(ready).sort((a,b)=>dist(a)-dist(b))[0]
}
function lessonHint(){
 if(s.inside)return 'PIP · Exit at the striped doorway to continue construction.'
 if(s.lesson==='pod')return 'PIP · Move with WASD. Press E at the ship’s cargo hold to recover the seeds and tools.'
 if(s.zone)return 'PIP · Follow the gold marker to the trail north. Camp is just past the ridge.'
 if(!missingMaterials().length)return 'PIP · Follow the beacon to the '+tasks[s.lesson].name.toLowerCase()+' site and press E to build.'
 return 'PIP · WASD to move   ·   E to gather '+(s.lesson==='habitat'?'orange hull scrap and violet crystals':'hull scrap and blue ice')+'   ·   Q to locate'
}
function inspectPod(){
 openBox('The ship’s cargo hold','PIP · “The hold door is buckled, but the straps held. The seed case is here, four packets from home, plus your T.O.W.E.R. translator and the mining drill.”<br><br>“T.O.W.E.R. took a knock in the crash. We’ll fix it once we have shelter. The escape pod broke loose in the crash and landed on flat ground north of the ridge. That’s where we build camp.”',[['Recover seeds and tools',()=>{
 s.Seed+=4;s.tower=0;s.Drill=Math.max(1,s.Drill||0);guideSeen('cache');s.lesson='habitat';say('PIP · Seeds, T.O.W.E.R. and drill recovered. Follow the gold marker north to camp.');save()
 }],['Back']])
}
function buildLesson(){
 let phase=s.lesson,task=tasks[phase]
 if(phase==='pod')return inspectPod()
 if(missingMaterials().length)return say('PIP · Still needed here · '+requirements())
 let hab=phase==='habitat'
 openBox('Build '+task.name,requirements()+'<br><br>'+(hab?'Seal the salvaged hull plates and wire the crystals into a heater.':'Fit salvaged ribs around the beds. Melt and filter the ice to supply the growing system.'),[['Build '+task.name,()=>{
 if(s.lesson!==phase||missingMaterials().length)return
 for(let [k,n] of Object.entries(task.cost))s[k]-=n
 if(hab){
 s.lesson='greenhouse';s.air=100
 s.x=624;s.y=398
 }else{
 delete s.lesson;s.built??={};s.built[0]=true;s.air=s.food=100;startGuide()
 s.x=720;s.y=396
 }
 mark=null;px=s.x+20;py=s.y;save();draw()
 openBox(hab?'Habitat online':'First garden on Cryvora',hab?'PIP · “Heat, oxygen, and a bed! Now for those seeds. Gather 3 more scrap and 2 blue ice. I marked a greenhouse site just east of our door.”<br><br>Press E at the habitat door to go inside.':'PIP · “A little piece of Urath, all the way out here.”<br><br>Press E at the greenhouse door to step inside, then stand by a raised bed and press E to plant. Melt blue ice at the tank or press C to make water, then press E at the bed to water it. Your first Frostberries grow in 16 seconds.<br><br>From here on Cryvora is live. <b>O₂</b> drains outdoors (faster in a blizzard) and refills at the habitat door or inside any building. <b>FOOD</b> drains everywhere. If either runs out I’ll drag you home, minus some scrap.',[[hab?'Find greenhouse materials':'Start gardening',()=>say(hab?lessonHint():guideHint())]])
 }],['Back']])
}
function lessonInteract(o){
 if(o.i===tasks[s.lesson].site){buildLesson();return true}
 if(s.lesson==='pod'){say(lessonHint());return true}
 if(o.i===1&&!o.z){say('PIP · We’ll repair the escape pod after the greenhouse.');return true}
 return false
}
function lessonBoard(){
 let t=tasks[s.lesson]
 openBox('PIP  /  '+t.name,lessonHint()+'<br><br>'+requirements(),[['Back to camp',()=>{fromPause=false;if(s.inside)crossDoor(false)}]])
}
function debris(x,y,pod){
 let a=A.debris,w=a.width/2,h=a.height,size=pod?116:42
 oval(x,y-4,size*.42,size*.09,'#27305a66')
 g.drawImage(a,pod?0:w,0,w,h,x-size/2,y-size+6,size,size)
 if(pod)for(let j=0;j<4;j++){
 let t=(tm*.38+j*.25)%1;g.globalAlpha=.42*(1-t);oval(x+25+t*18,y-80-t*46,4+t*8,4+t*6,'#404568')
 }
 g.globalAlpha=1
}
function drawSite(x,y,name){
 oval(x,y,62,15,'#25457666')
 for(let i=-1;i<=1;i+=2){
 D(x+i*54-2,y-21,4,22,N);D(x+i*54-3,y-22,6,6,T)
 }
 for(let i=-50;i<52;i+=10)D(x+i,y,6,2,T)
 label(x,y-28,name)
}
function beacon(o){
 if(!o||dist(o)<33)return
 let x=Math.max(57,Math.min(543,o.x-X)),y=Math.max(36,Math.min(313,o.y-Y-36))+Math.sin(tm*4)*3
 label(x,y-9,lessonName(o))
 poly('#ffcb4d',x-6,y-6,x+6,y-6,x,y+1)
}

