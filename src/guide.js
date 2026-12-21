// Full tutorial: mission briefing, controls, and guided first steps after the greenhouse is built.
// s.guide is the index of the current step. Missing on old saves, so they skip the guide.
// T.O.W.E.R. repair lives in gear.js, the laboratory in lab.js. Glyph fragments (s.glyphs) wait for the translator system.
nodes.push({i:nodes.length,k:'Ruin',x:34*32+16,y:13*32+16})
const ruin=nodes[nodes.length-1]
const premise=[
 ['SURVIVE','Keep O₂ and food above zero. Shelter in the habitat, grow Frostberries in the greenhouse.'],
 ['EXPLORE','Cryvora is far bigger than our crash site. Salvage, mine and map the ice fields.'],
 ['MEET THE INHABITANTS','We are not alone. Something has been leaving tracks around the pod.'],
 ['REPAIR T.O.W.E.R.','Your wrist translator, the Translingual Operative Word Engine &amp; Recognition, cracked in the crash. Fix it, then feed it alien voices and ancient ruin texts to piece their language together.'],
 ['BUILD A LABORATORY','Analyze Cryvora’s ice, crystals and salvage to unlock new equipment and the way off this planet.'],
 ['MAKE IT HOME','Repair the Hopper, cross from planet to planet, and bring us back to Urath.']
]
const controls=[
 ['W A S D','Move'],['Shift','Run or walk'],['E','Interact · build · enter'],['Q','Ask P.I.P. where to go'],
 ['C','Inventory &amp; crafting'],['G','Equipment · T.O.W.E.R.'],['F','Eat a Frostberry'],['U','Workshop upgrades'],
 ['J','Field journal'],['H','Decorate (inside the habitat)'],['Esc','Pause · field manual']
]
const guideSteps=[
 {name:'Enter the greenhouse',hint:'Walk to the greenhouse door and press E to step inside.',done:()=>s.inside==='greenhouse',find:()=>nodes[2]},
 {name:'Plant a seed',hint:'Stand beside a raised bed and press E to plant a Frostberry seed.',done:()=>Object.keys(s.plots).length>0},
 {name:'Gather blue ice',hint:'Head outside (striped doorway). Press Q and P.I.P. marks the nearest blue ice. E to collect.',done:()=>s.Ice>0||s.Water>0||Object.values(s.plots).some(v=>v>=0),find:()=>closestOf('Ice'),
  intro:['Survival 101','P.I.P. · “The greenhouse is warm, but Cryvora isn’t. Watch the meters at the bottom of the screen.”<br><br><b>O₂</b> drains while you are outdoors, faster in a blizzard. It refills beside the habitat door or inside any building.<br><b>FOOD</b> drains everywhere. Press F to eat a Frostberry, or get soup in the habitat galley.<br><br>If either reaches zero I’ll drag you home, but you’ll drop some scrap on the way.']},
 {name:'Water the bed',hint:'Back in the greenhouse, melt ice at the meltwater tank, then press E at the bed to water it.',done:()=>Object.values(s.plots).some(v=>v>=0),find:()=>nodes[2]},
 {name:'Harvest Frostberries',hint:'Frostberries ripen in about 16 seconds. Press E at the ripe bed to harvest berries and new seeds.',done:()=>s.Berry>0||s.seen?.eat,find:()=>nodes[2]},
 {name:'Eat to stay alive',hint:'Press F to eat a Frostberry. Each one restores 45 food.',done:()=>s.seen?.eat},
 {name:'Open your inventory',hint:'Press C to open your inventory and crafting bench. Ice melts into water there too.',done:()=>s.seen?.craft},
 {name:'Repair T.O.W.E.R.',hint:()=>(hasTowerCost()?'Press G (or Equipment in the inventory) and repair T.O.W.E.R. in the wrist slot.':'Gather '+costLeft()+' (Q to locate), then press G to repair T.O.W.E.R.'),done:()=>s.tower>=1,find:()=>{let m=Object.keys(towerCost).find(k=>s[k]<towerCost[k]);return m&&closestOf(m)},
  intro:['Your translator','P.I.P. · “Remember the gadget on your wrist? That’s <b>T.O.W.E.R.</b>, the Translingual Operative Word Engine &amp; Recognition. The crash cracked it.”<br><br>Gear lives in the <b>Equipment</b> part of your inventory. Press G, or C then Equipment. Repair T.O.W.E.R. for 2 scrap + 1 crystal so it can start recording the inhabitants’ language.']},
 {name:'Build the laboratory',hint:()=>(labCostOk()?'Follow the marker to the lab site and press E to build.':'Gather '+costLeft(labCost)+' (Q to locate), then build at the lab site.'),done:()=>s.lab,find:()=>{let m=Object.keys(labCost).find(k=>s[k]<labCost[k]);return m?closestOf(m):labNode},
  intro:['A place to learn','P.I.P. · “To leave Cryvora we need to understand it. A laboratory lets us study what this planet is made of.”<br><br>Build it at the marked site, south-east of camp. Cost · 4 scrap + 2 crystals.']},
 {name:'Analyze a material',hint:'Enter the lab, stand by the analyzer on the right and press E to scan a sample.',done:()=>Object.keys(s.analyzed||{}).length>0,find:()=>labNode},
 {name:'Use the research station',hint:'Press E at the research station on the left. Analyzed materials unlock new gear and Hopper repairs.',done:()=>s.seen?.research,find:()=>labNode},
 {name:'Investigate the signal',hint:'Follow the gold marker east to the strange signal. Press Q if you lose it. The mini-map shows it in violet.',done:()=>s.glyphs>=1,find:()=>ruin,
  intro:['A strange signal','P.I.P. · “T.O.W.E.R. is already picking something up. A repeating pattern, east of camp, past the crystal fields.”<br><br>Explore Cryvora to find it. Keep an eye on your O₂ out there.']},
 {name:'Follow the tracks',hint:'Take the trail at the east edge of camp and follow the claw prints. Q marks the way.',done:()=>s.seen?.village,find:()=>trailTo('village')||nodes.find(o=>o.k==='Trail'&&o.to==='village'),
  intro:['Fresh tracks','P.I.P. · “Eight stubby legs, tiny hooked claws, and they lead east, off the edge of our map.”<br><br>Follow the trail at the east edge of camp to see who made them. New areas lie north and south of camp too: a glacier and the ridge where our ship came down.']},
 {name:'Repair the Hopper',hint:()=>(s.res?.hull?'Craft a core (C · 5 scrap + 2 crystals) and bring it with 2 Frostberries to the Hopper by the pod.':'Analyze hull scrap and research the Hopper hull study at the lab, then craft a core and bring 2 Frostberries to the Hopper.'),done:()=>s.won,find:()=>!s.res?.hull?(s.analyzed?.Scrap&&s.Scrap>=3?labNode:closestOf('Scrap')):s.Core?nodes[1]:closestOf(s.Scrap<5?'Scrap':'Crystal'),
  intro:['The way home','P.I.P. · “Urath is a long way off. The Hopper can carry us one planet at a time, if we repair it.”<br><br>It needs three things: patch plans from the lab’s <b>Hopper hull study</b>, a power core (C · 5 scrap + 2 crystals) and two Frostberries for the trip.']}
]
function guideActive(){return Number.isInteger(s.guide)&&s.guide<guideSteps.length}
function guideStep(){return guideSteps[s.guide]}
function guideHint(){let h=guideStep().hint;return 'P.I.P. · '+(typeof h==='function'?h():h)}
function guideGoal(){return 'TUTORIAL '+(s.guide+1)+'/'+guideSteps.length+'  ·  '+guideStep().name}
function closestOf(k){return nodes.filter(o=>o.k===k&&ready(o)).sort((a,b)=>dist(a)-dist(b))[0]}
function hasTowerCost(){return Object.entries(towerCost).every(([k,n])=>s[k]>=n)}
function costLeft(){return Object.entries(towerCost).filter(([k,n])=>s[k]<n).map(([k,n])=>(n-s[k])+' '+k.toLowerCase()).join(' and ')}
function guideSeen(k){s.seen??={};s.seen[k]=true}
function startGuide(){s.guide=0;s.seen??={}}
function guideTick(){
 if(!guideActive())return
 let from=s.guide
 while(guideActive()&&guideStep().done())s.guide++
 if(s.guide===from)return
 save()
 // A step can be finished early; still show the first briefing the player skipped past.
 let missed=guideSteps.slice(from+1,s.guide+1).find(st=>st.intro)
 if(missed&&guideActive())return openBox(missed.intro[0],missed.intro[1],[['Got it',()=>guideActive()&&say(guideHint())]])
 if(!guideActive())return openBox('Tutorial complete','P.I.P. · “Hopper online. We survived Cryvora, and we know we aren’t alone.”<br><br>From here, keep exploring. Find more ruins, meet the inhabitants and teach T.O.W.E.R. their words. Keep analyzing at the lab to unlock more gear. Press Esc for the field manual at any time.',[['Keep exploring']])
 let st=guideStep()
 say('✓ Done · Next: '+st.name)
}
function guideScan(){
 if(!guideActive()||s.inside)return false
 let o=guideStep().find?.()
 if(!o)return false
 mark=o
 say('P.I.P. · '+(o===ruin?'Signal':o===labNode?'Laboratory':o.i===2?'Greenhouse':o.i===1?'Hopper':o.k==='Trail'?'Trail':o.k)+' marked. Follow the gold marker.')
 return true
}
function skipGuide(){s.guide=guideSteps.length;save();manual()}

// Mission briefing after the crash intro, and the field manual in the pause menu.
function briefing(next){
 page('brief','<div class="card"><small>P.I.P. · MISSION BRIEFING</small><h2>Stranded on Cryvora</h2><p class="lead">“The ship is gone, but we’re alive. Here is how we get home.”</p><ol>'+premise.map(([t,d])=>'<li><b>'+t+'</b><span>'+d+'</span></li>').join('')+'</ol><button class="sel" onclick="controlsCard('+(next?'true':'false')+')">Controls ›</button></div>')
}
function controlsCard(next){
 page('brief','<div class="card"><small>P.I.P. · FIELD MANUAL</small><h2>Controls</h2><dl>'+controls.map(([k,d])=>'<dt>'+k+'</dt><dd>'+d+'</dd>').join('')+'</dl><p>P.I.P. explains each step as you go. Gold markers show where to walk.</p>'+(next?'<button class="sel" onclick="closeView();say(lessonHint())">Begin survival ›</button>':'<button onclick="briefing(false)">‹ Mission</button><button class="sel" onclick="back()">Back</button>')+'</div>')
}
function manual(){
 fromPause=true
 let now=teaching()?'Survival camp · '+tasks[s.lesson].name:guideActive()?guideGoal():s.won?'Free exploration':'Repair the Hopper'
 page('brief','<div class="card"><small>P.I.P. · FIELD MANUAL</small><h2>Current objective</h2><p class="lead">'+now+'</p><p>'+(teaching()?lessonHint():guideActive()?guideHint():'Find ruins, meet the inhabitants, grow your T.O.W.E.R. lexicon and analyze new materials at the lab.')+'</p><button onclick="briefing(false)">Mission briefing</button><button onclick="controlsCard(false)">Controls</button>'+(guideActive()?'<button onclick="skipGuide()">Skip tutorial steps</button>':'')+'<button class="sel" onclick="pauseGame()">‹ Back</button></div>')
}

// The ancient ruin: a glowing monolith east of camp, watched by one of Cryvora's inhabitants.
const ruinStep=guideSteps.findIndex(st=>st.name==='Investigate the signal'),labStep=guideSteps.findIndex(st=>st.name==='Build the laboratory')
function ruinVisible(){return !teaching()&&(!guideActive()||s.guide>=ruinStep)}
const ruinTexts={
 1:['Ancient ruin','⊓◇∴ ⊥⋔△ ⌂⊔◇ ∴⋈⊥','P.I.P. · “These shapes repeat, like words in a sentence. Someone was writing here long before we crashed.”'],
 2:['Ancient ruin','⋔△⊓ ◎ ∴⊥◇ ⌂⋈','P.I.P. · “Half-buried in glacier ice, and the same hand as the stone at camp. This one has a new sign: a circle with eight short lines. Eight legs?”'],
 3:['Carved moss-stone','◎⌂ ⊓◇∴ ⋈⋔ ◎⊥','P.I.P. · “The village keeps its own copy of the ruin writing, and the carvings are fresh. The tardigrades still write this language.”']
}
function readRuin(o=ruin){
 s.read??=(s.glyphs?{1:true}:{})
 let id=o.id||1,[title,marks,first]=ruinTexts[id],carved='<span class="glyphs">'+marks+'</span>'
 if(s.read[id])return openBox(title,carved+'<br>Fragment logged. T.O.W.E.R. needs more ruin texts and the inhabitants’ voices to read it.',[['Back']])
 openBox(title,carved+'<br>'+first+'<br><br>'+(s.tower?'T.O.W.E.R. can’t read it yet, but it can remember it.':'Repair T.O.W.E.R. (G) to record it properly. I’ll keep a rough copy for now.'),[['Log glyph fragment',()=>{
 s.read[id]=true;s.glyphs=Object.keys(s.read).length;guideSeen('alien')
 openBox('Glyph fragment '+s.glyphs,id===1?'P.I.P. · “Logged. And look at the snow. Rows of little hooked claw prints, eight legs’ worth, still fresh. Whoever carved this is still here.”<br><br>The tracks lead east, off the edge of camp.':'P.I.P. · “Logged. '+s.glyphs+' fragments so far. Every text and every voice makes the next one easier.”',[['Onward']])
 }]])
}
function drawRuin(x,y){
 oval(x,y+2,22,5,'#27305a66')
 // weathered standing stone, tapering with a broken crown
 poly('#3b3552',x-14,y+2,x+14,y+2,x+11,y-34,x+4,y-42,x-2,y-37,x-11,y-40)
 poly('#5a5478',x-14,y+2,x-9,y+2,x-7,y-38,x-11,y-40)
 poly('#2a2540',x+9,y+2,x+14,y+2,x+11,y-34,x+8,y-36)
 poly('#eef8ff',x-11,y-40,x-2,y-37,x+4,y-42,x+6,y-39,x-2,y-34,x-10,y-37)
 let glow='rgba(197,139,255,'+(.55+Math.sin(tm*2.4)*.3)+')'
 for(let [a,b,w,h] of [[-6,-30,3,6],[-1,-30,6,2],[-1,-27,2,4],[-6,-20,6,2],[2,-21,3,5],[-5,-13,2,6],[0,-12,6,2],[3,-9,2,3]])D(x+a,y+b,w,h,glow)
 D(x-20,y-4,8,6,'#4a4466');D(x-19,y-4,6,1,'#eef8ff');D(x+13,y-3,7,5,'#3b3552')
}
// The watcher: a tardigrade peeking out behind the ruin, who slips away when you come close.
function drawWatcher(){
 if(!ruinVisible()||s.glyphs)return
 let d=dist(ruin),a=Math.max(0,Math.min(1,(d-110)/90))
 if(a<=0){if(!s.seen?.watcher){guideSeen('watcher');say('P.I.P. · Did you see that? Something round just scuttled behind the ruin!')}return}
 drawTardi({x:ruin.x+46,y:ruin.y-4,i:0,scale:.9,pal:'frost',face:-1,walking:false,peek:true},a)
}
function drawTotemGlow(x,y){
 let glow='rgba(197,139,255,'+(.5+Math.sin(tm*2.1)*.3)+')'
 for(let [a,b,w,h] of [[-5,-46,3,5],[0,-45,5,2],[-4,-36,6,2],[2,-37,2,5],[-3,-28,2,5],[1,-26,5,2]])D(x+a,y+b,w,h,glow)
}
function drawCache(x,y){
 oval(x,y+2,20,5,'#27305a66');sprite('props',4,x,y+8,44,44)
 if(!s.seen?.cache)D(x-2,y-30+Math.sin(tm*3)*2,4,4,'rgba(255,190,80,'+(.6+Math.sin(tm*3)*.4)+')')
}

