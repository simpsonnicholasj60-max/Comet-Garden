// Full tutorial: mission briefing, controls, and guided first steps after the greenhouse is built.
// s.guide is the index of the current step. Missing on old saves, so they skip the guide.
// T.O.W.E.R. (s.tower) and glyph fragments (s.glyphs) are placeholders for the translator system to come.
nodes.push({i:nodes.length,k:'Ruin',x:34*32+16,y:13*32+16})
const ruin=nodes[nodes.length-1]
const premise=[
 ['SURVIVE','Keep O₂ and food above zero. Shelter in the habitat, grow Frostberries in the greenhouse.'],
 ['EXPLORE','Cryvora is far bigger than our crash site. Salvage, mine and map the ice fields.'],
 ['MEET THE INHABITANTS','We are not alone. Something has been leaving tracks around the pod.'],
 ['BUILD T.O.W.E.R.','The Translingual Operative Word Engine &amp; Recognition. Research it, then feed it alien voices and ancient ruin texts to piece their language together.'],
 ['MAKE IT HOME','Repair the Hopper, cross from planet to planet, and bring us back to Urath.']
]
const controls=[
 ['W A S D','Move'],['Shift','Run or walk'],['E','Interact · build · enter'],['Q','Ask P.I.P. where to go'],
 ['C','Inventory &amp; crafting'],['F','Eat a Frostberry'],['R','Research tree'],['U','Workshop upgrades'],
 ['J','Field journal'],['H','Decorate (inside the habitat)'],['Esc','Pause · field manual']
]
const towerCost={Scrap:2,Crystal:1}
const guideSteps=[
 {name:'Enter the greenhouse',hint:'Walk to the greenhouse door and press E to step inside.',done:()=>s.inside==='greenhouse',find:()=>nodes[2]},
 {name:'Plant a seed',hint:'Stand beside a raised bed and press E to plant a Frostberry seed.',done:()=>Object.keys(s.plots).length>0},
 {name:'Gather blue ice',hint:'Head outside (striped doorway). Press Q and P.I.P. marks the nearest blue ice. E to collect.',done:()=>s.Ice>0||s.Water>0||Object.values(s.plots).some(v=>v>=0),find:()=>closestOf('Ice'),
  intro:['Survival 101','P.I.P. · “The greenhouse is warm, but Cryvora isn’t. Watch the meters at the bottom of the screen.”<br><br><b>O₂</b> drains while you are outdoors, faster in a blizzard. It refills beside the habitat door or inside any building.<br><b>FOOD</b> drains everywhere. Press F to eat a Frostberry, or get soup in the habitat galley.<br><br>If either reaches zero I’ll drag you home, but you’ll drop some scrap on the way.']},
 {name:'Water the bed',hint:'Back in the greenhouse, melt ice at the meltwater tank, then press E at the bed to water it.',done:()=>Object.values(s.plots).some(v=>v>=0),find:()=>nodes[2]},
 {name:'Harvest Frostberries',hint:'Frostberries ripen in about 16 seconds. Press E at the ripe bed to harvest berries and new seeds.',done:()=>s.Berry>0||s.seen?.eat,find:()=>nodes[2]},
 {name:'Eat to stay alive',hint:'Press F to eat a Frostberry. Each one restores 45 food.',done:()=>s.seen?.eat},
 {name:'Open crafting',hint:'Press C to open your inventory and crafting bench. Ice melts into water there too.',done:()=>s.seen?.craft},
 {name:'Research T.O.W.E.R.',hint:()=>(hasTowerCost()?'Press R to open the research tree and build the T.O.W.E.R. core.':'Gather '+costLeft()+' (Q to locate), then press R to research T.O.W.E.R.'),done:()=>s.tower>=1,find:()=>{let m=Object.keys(towerCost).find(k=>s[k]<towerCost[k]);return m&&closestOf(m)},
  intro:['The research tree','P.I.P. · “We can’t get home alone, and someone out here might help. But first we have to understand them.”<br><br>Your research tree starts with <b>T.O.W.E.R.</b>, the Translingual Operative Word Engine &amp; Recognition. Building its core lets us record what we find.<br><br>Cost · 2 scrap + 1 crystal. Press R to open the research tree.']},
 {name:'Investigate the signal',hint:'Follow the gold marker east to the strange signal. Press Q if you lose it. The mini-map shows it in violet.',done:()=>s.glyphs>=1,find:()=>ruin,
  intro:['A strange signal','P.I.P. · “The T.O.W.E.R. core is already picking something up. A repeating pattern, east of camp, past the crystal fields.”<br><br>Explore Cryvora to find it. Keep an eye on your O₂ out there.']},
 {name:'Repair the Hopper',hint:'Craft a core (C · 5 scrap + 2 crystals) and bring it with 2 Frostberries to the Hopper by the pod. Press E there.',done:()=>s.won,find:()=>s.Core?nodes[1]:closestOf(s.Scrap<5?'Scrap':'Crystal'),
  intro:['The way home','P.I.P. · “Urath is a long way off. The Hopper can carry us one planet at a time, if we repair it.”<br><br>It needs a power core and two Frostberries for the trip. Press C to craft the core from 5 scrap and 2 crystals.']}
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
 if(!guideActive())return openBox('Tutorial complete','P.I.P. · “Hopper online. We survived Cryvora, and we know we aren’t alone.”<br><br>From here, keep exploring. Find more ruins, meet the inhabitants and teach T.O.W.E.R. their words. Press Esc for the field manual at any time.',[['Keep exploring']])
 let st=guideStep()
 say('✓ Done · Next: '+st.name)
}
function guideScan(){
 if(!guideActive()||s.inside)return false
 let o=guideStep().find?.()
 if(!o)return false
 mark=o
 say('P.I.P. · '+(o===ruin?'Signal':o.i===2?'Greenhouse':o.i===1?'Hopper':o.k)+' marked. Follow the gold marker.')
 return true
}
function skipGuide(){s.guide=guideSteps.length;s.tower=Math.max(s.tower||0,1);save();manual()}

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
 page('brief','<div class="card"><small>P.I.P. · FIELD MANUAL</small><h2>Current objective</h2><p class="lead">'+now+'</p><p>'+(teaching()?lessonHint():guideActive()?guideHint():'Find ruins, meet the inhabitants and grow your T.O.W.E.R. lexicon.')+'</p><button onclick="briefing(false)">Mission briefing</button><button onclick="controlsCard(false)">Controls</button>'+(guideActive()?'<button onclick="skipGuide()">Skip tutorial steps</button>':'')+'<button class="sel" onclick="pauseGame()">‹ Back</button></div>')
}

// Research tree. T.O.W.E.R. core is buildable now; the rest frames systems still to come.
function research(){
 if(teaching())return say('P.I.P. · Finish the '+tasks[s.lesson].name.toLowerCase()+' first. The research desk needs power.')
 let t=s.tower||0,frag=s.glyphs||0
 let node=(name,state,body,btn='')=>'<div class="node '+state+'"><b>'+name+'</b><span>'+body+'</span>'+btn+'</div>'
 let cost=Object.entries(towerCost).map(([k,n])=>n+' '+k+' ('+s[k]+')').join(' + ')
 page('research','<div class="card"><small>RESEARCH TREE · CRYVORA OUTPOST</small><h2>T.O.W.E.R.</h2><p class="lead">Translingual Operative Word Engine &amp; Recognition</p>'
 +'<div class="tree">'
 +node('T.O.W.E.R. core',t?'done':'open',t?'Online · logging signals and glyphs':'Assemble the translator from pod salvage · '+cost,t?'':'<button '+(hasTowerCost()?'class="sel" ':'')+'onclick="buildTower()">Build core</button>')
 +'<div class="row">'+node('Voice sampler','locked','Record the inhabitants when you meet them · Words heard 0')+node('Glyph lexicon','locked','Decode ruins and ancient texts · Fragments '+frag)+'</div>'
 +node('Live translation','locked','Talk with Cryvora’s inhabitants · Needs voice sampler and glyph lexicon')
 +'</div><h3>Voyage home</h3><div class="row">'
 +node('Hopper repair',s.won?'done':'open',s.won?'Online · Mycelis route plotted':'1 core + 2 Frostberries at the Hopper')
 +node('Star charts','locked','Plot a course to the next planet')+'</div>'
 +'<p id=rnote>'+(t?'Language understood · '+Math.min(100,frag*2)+'%':'Build the core to begin decoding.')+'</p><button onclick="back()">‹ Back</button></div>')
}
function buildTower(){
 if(s.tower)return
 if(!hasTowerCost()){let n=document.getElementById?.('rnote');if(n)n.textContent='Gather '+costLeft()+' first · Q to locate';return}
 for(let k in towerCost)s[k]-=towerCost[k]
 s.tower=1;save();research()
}

// The ancient ruin: a glowing monolith east of camp, watched by one of Cryvora's inhabitants.
const ruinStep=guideSteps.findIndex(st=>st.name==='Investigate the signal')
function ruinVisible(){return !teaching()&&(!guideActive()||s.guide>=ruinStep)}
function readRuin(){
 let carved='<span class="glyphs">⊓◇∴ ⊥⋔△ ⌂⊔◇ ∴⋈⊥</span>'
 if(s.glyphs)return openBox('Ancient ruin',carved+'<br>Fragment logged. T.O.W.E.R. needs more ruin texts and the inhabitants’ voices to read it.',[['Back']])
 openBox('Ancient ruin',carved+'<br>P.I.P. · “These shapes repeat, like words in a sentence. Someone was writing here long before we crashed.”<br><br>'+(s.tower?'T.O.W.E.R. can’t read it yet, but it can remember it.':'Build the T.O.W.E.R. core (R) to record it properly. I’ll keep a rough copy for now.'),[['Log glyph fragment',()=>{
 s.glyphs=1;guideSeen('alien')
 openBox('Glyph fragment 1','P.I.P. · “Logged. And look at the snow. Long, three-toed tracks, still fresh. Whoever carved this is still here.”<br><br>Find more ruins and the inhabitants themselves to teach T.O.W.E.R. their language.',[['Onward']])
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
function drawWatcher(){
 if(!ruinVisible()||s.glyphs)return
 let d=dist(ruin),a=Math.max(0,Math.min(1,(d-110)/90))
 if(a<=0){if(!s.seen?.watcher){guideSeen('watcher');say('P.I.P. · Did you see that? Something tall just ran behind the ruin!')}return}
 let x=ruin.x+48,y=ruin.y-6+Math.sin(tm*1.6)*1.5
 g.globalAlpha=a
 oval(x,y+2,8,2,'#1d2340')
 D(x-3,y-26,6,26,'#2b3d5e');D(x-2,y-26,2,24,'#3f5884')
 D(x-6,y-36,12,11,'#2b3d5e');D(x-5,y-35,4,9,'#3f5884')
 D(x-4,y-32,2,2,'#9bff6b');D(x+2,y-32,2,2,'#9bff6b')
 D(x-5,y-44,2,8,'#2b3d5e');D(x+3,y-42,2,6,'#2b3d5e');D(x-6,y-46,3,3,T);D(x+3,y-44,3,3,T)
 D(x-8,y-22,4,14,'#2b3d5e');D(x+4,y-22,4,14,'#2b3d5e')
 g.globalAlpha=1
}
