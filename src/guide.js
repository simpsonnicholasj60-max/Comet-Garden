// Mission briefing, controls, the field manual and the ruin. The guided steps after the greenhouse are the main
// story's (story.js); s.guide is the index of the current step.
// T.O.W.E.R. repair lives in gear.js, the laboratory in lab.js. Glyph fragments (s.glyphs) wait for the translator system.
nodes.push({i:nodes.length,k:'Ruin',x:34*32+16,y:13*32+16})
const ruin=nodes[nodes.length-1]
const premise=[
 ['SURVIVE','Keep O₂ and food above zero. Build a habitat beside the Hopper, then a greenhouse.'],
 ['FIND SEEDS','The seed case from home came down with us. We’ll open it once the greenhouse is up.'],
 ['MEET THE INHABITANTS','We may not be alone. Something has been leaving tracks in the snow.'],
 ['REPAIR T.O.W.E.R.','Your helmet translator, the Translingual Operative Word Engine &amp; Recognition, cracked in the crash. Fix it, then feed it voices and ancient carvings to piece a language together.'],
 ['SOLVE THE COMET','A blue splinter of the comet is buried in the Hopper’s hull. P.I.P. has never seen anything like it.'],
 ['MAKE IT HOME','Repair the Hopper, find a route through the comet’s trail, and get us back to Urath.']
]
const controls=[
 ['W A S D','Move'],['Shift','Run or walk'],['E','Interact · build · enter · talk'],['Left click','Use the held tool or weapon toward the mouse'],['1-8','Hotbar · press twice to use'],
 ['J','Field journal · your hub for creatures, plants, the lexicon, quest log, inventory and research'],['Esc','Pause · field manual'],
 ['Controller','Stick moves · A acts · X strikes · Y inventory · LB/RB hotbar · RT uses the held tool · Start pauses · View opens the map'],
 ['Optional shortcuts','I inventory · C crafting · G equipment · K lexicon · L quest log · M wrist map · B build · F eat · Q ask P.I.P. · Space strike · H decorate the habitat']
]
// The steps are the main story's (story.js sets guideSteps=storySteps).
let guideSteps=[]
function guideActive(){return Number.isInteger(s.guide)&&s.guide<guideSteps.length}
function guideStep(){return guideSteps[s.guide]}
function guideHint(){let h=guideStep().hint;return 'P.I.P. · '+(typeof h==='function'?h():h)}
function guideGoal(){return storyGoal()}
function closestOf(k){return nodes.filter(o=>o.k===k&&ready(o)).sort((a,b)=>dist(a)-dist(b))[0]}
function hasTowerCost(){return Object.entries(towerCost).every(([k,n])=>s[k]>=n)}
function costLeft(cost=towerCost){return Object.entries(cost).filter(([k,n])=>s[k]<n).map(([k,n])=>(n-s[k])+' '+k.toLowerCase()).join(' and ')}
function guideSeen(k){s.seen??={};s.seen[k]=true}
function startGuide(){s.guide=0;s.seen??={};s.storyV=1;guideStep().begin?.();playCut(guideStep().start)}
function guideTick(){
 if(!guideActive()||cut||!panel.hidden)return
 if(guideStep().done())storyAdvance()
}
function guideScan(){
 if(!guideActive()||s.inside)return false
 let o=guideStep().find?.()
 if(!o)return false
 mark=o
 say('P.I.P. · '+(o===ruin?'Signal':o===labNode?'Laboratory':o.i===2?'Greenhouse':o.i===1?'Hopper':o.k==='Trail'?'Trail':o===cache?'Pod salvage':o.k)+' marked. Follow the gold marker.')
 return true
}

// Mission briefing after the crash intro, and the field manual in the pause menu.
function briefing(next){
 page('brief','<div class="card"><small>P.I.P. · MISSION BRIEFING</small><h2>Stranded on Cryvora</h2><p class="lead">“The ship is gone, but we’re alive. You’re breathing and I’m beeping. Here is how we get home.”</p><ol>'+premise.map(([t,d])=>'<li><b>'+t+'</b><span>'+d+'</span></li>').join('')+'</ol><button class="sel" onclick="controlsCard('+(next?'true':'false')+')">Controls ›</button></div>')
}
function controlsCard(next,fromSettings=false){
 page('brief','<div class="card"><small>P.I.P. · FIELD MANUAL</small><h2>Controls</h2><dl>'+controls.map(([k,d])=>'<dt>'+k+'</dt><dd>'+d+'</dd>').join('')+'</dl><p>P.I.P. explains each step as you go. Gold markers show where to walk.</p>'+(next?'<button class="sel" onclick="closeView();say(lessonHint())">Begin survival ›</button>':fromSettings?'<button class="sel" onclick="settings(fromTitle)">‹ Settings</button>':'<button onclick="briefing(false)">‹ Mission</button><button class="sel" onclick="back()">Back</button>')+'</div>')
}
function manual(){
 fromPause=true
 let now=teaching()?'Survival camp · '+tasks[s.lesson].name:guideActive()?guideGoal():s.won?'Free exploration':'Repair the Hopper'
 page('brief','<div class="card"><small>P.I.P. · FIELD MANUAL</small><h2>Current objective</h2><p class="lead">'+now+'</p><p>'+(teaching()?lessonHint():guideActive()?guideHint():'Find ruins, meet the inhabitants, grow your T.O.W.E.R. lexicon and analyze new materials at the lab.')+'</p><button onclick="briefing(false)">Mission briefing</button><button onclick="controlsCard(false)">Controls</button>'+'<button class="sel" onclick="pauseGame()">‹ Back</button></div>')
}

// The ancient ruin: a glowing monolith east of camp, watched by one of Cryvora's inhabitants.
function ruinVisible(){return !teaching()}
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
 if(a<=0)return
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

