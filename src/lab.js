// Laboratory: built outside during the tutorial (s.lab), entered like the greenhouse (s.inside==='lab').
// Inside: the analyzer studies Cryvora's materials (s.analyzed) and the research station is the research tree (s.res).
nodes.push({i:nodes.length,k:'Lab',x:28*32+16,y:17*32+16})
const labNode=nodes[nodes.length-1],labTiles=[27,28,29].flatMap(a=>[15,16].map(b=>a+40*b)),labDoor=[300,314],labCost={Scrap:4,Crystal:2}
const samples=[
 ['Ice','Blue ice','Ancient meltwater with air trapped from long before us. It holds its shape at temperatures that should shatter it.','Ice cleats'],
 ['Scrap','Hull scrap','Our pod’s alloy, fatigued by the impact. Mapping the stress lines shows how to patch the Hopper’s hull.','Hopper hull study'],
 ['Crystal','Violet crystal','Stores heat and charge, and releases oxygen when warmed. Perfect for a reserve tank.','O₂ reserve tank'],
 ['Berry','Frostberry','Dense nutrients and antifreeze sugars. Grows faster than anything from Urath.','Field rations (coming soon)']
]
const studies=[
 ['cleats','Ice cleats','Ice','Boots slot · full speed through blizzards',{Scrap:2,Ice:2}],
 ['tank','O₂ reserve tank','Crystal','Pack slot · oxygen drains half as fast outdoors',{Scrap:3,Crystal:2}],
 ['hull','Hopper hull study','Scrap','Patch plans for the Hopper · needed to repair it',{Scrap:3,Crystal:1}]
]
function labVisible(){return !teaching()&&(s.lab||!guideActive()||s.guide>=labStep)}
function labCostOk(){return Object.entries(labCost).every(([k,n])=>s[k]>=n)}
function labAction(){
 if(s.lab)return enterLab()
 let cost=Object.entries(labCost).map(([k,n])=>k+' '+Math.min(s[k],n)+'/'+n).join('   ·   ')
 openBox('Build laboratory',cost+'<br><br>A sealed lab with two stations: an analyzer to study Cryvora’s materials and a research station to turn what you learn into new gear.',[...(labCostOk()?[['Build laboratory',()=>{
 for(let k in labCost)s[k]-=labCost[k];s.lab=true;save()
 openBox('Laboratory online','P.I.P. · “Clean benches, a working scanner and heat. Let’s find out what this planet is made of.”<br><br>Press E at the lab door to step inside.',[['Got it']])
 }]]:[]),['Back',()=>labCostOk()||say('P.I.P. · Still needed · '+costLeft(labCost))]])
}
function enterLab(){
 Object.assign(s,{inside:'lab',x:labDoor[0],y:labDoor[1],air:100})
 px=s.x+23;py=s.y;keys={};prints=[];moving=side=false;up=true;mark=walk=null;path=[]
 say('Laboratory · E at the analyzer or the research station')
 save();draw()
}
function labObstacles(){return [[40,184,140,204],[408,556,140,210],[236,364,222,258]]}
function labStand(x,y){return x>=16&&x<=584&&y>=124&&y<=326&&!labObstacles().some(([l,r,t,b])=>x>l-3&&x<r+3&&y>t-3&&y<b+3)}
function labTarget(){
 let x=s.x,y=s.y
 if(y>=306&&Math.abs(x-labDoor[0])<38)return 'Exit'
 if(ghGap(x,y,40,184,140,204)<20)return 'Research'
 if(ghGap(x,y,408,556,140,210)<20)return 'Analyzer'
 return null
}
function labActionInside(){
 let o=labTarget()
 if(o==='Exit')return crossDoor(false)
 if(o==='Research')return labResearch()
 if(o==='Analyzer')return analyzer()
 say('Move beside the analyzer or the research station.')
}
function analyzer(){
 guideSeen('analyzer')
 page('research','<div class="card"><small>LABORATORY · MATERIALS ANALYZER</small><h2>Analyzer</h2><p class="lead">Each scan uses one sample and unlocks new research</p><div class="tree">'
 +samples.map(([k,name,finding,unlock])=>{
  let done=s.analyzed?.[k]
  return '<div class="node '+(done?'done':s[k]?'open':'locked')+'"><b>'+name+'</b><span>'+(done?finding+'<br>Unlocks · '+unlock:'Have '+s[k]+' · '+(s[k]?'Ready to scan':'Gather a sample first'))+'</span>'+(!done&&s[k]?'<button class="sel" onclick="analyze(\''+k+'\')">Scan 1 '+name.toLowerCase()+'</button>':'')+'</div>'}).join('')
 +(s.glyphs?'<div class="node locked"><b>Glyph fragment</b><span>Not a material. A message. T.O.W.E.R. needs more ruin texts and voices to read it.</span></div>':'')
 +'</div><button onclick="back()">‹ Back</button></div>')
}
function analyze(k){
 if(s.analyzed?.[k]||!s[k])return
 s[k]--;s.analyzed??={};s.analyzed[k]=true;save();analyzer()
}
function labResearch(){
 guideSeen('research')
 let r=s.res||{},a=s.analyzed||{}
 let node=(name,state,body,btn='')=>'<div class="node '+state+'"><b>'+name+'</b><span>'+body+'</span>'+btn+'</div>'
 let study=([id,name,need,effect,cost])=>{
  let c=Object.entries(cost).map(([k,n])=>n+' '+k+' ('+s[k]+')').join(' + '),ok=Object.entries(cost).every(([k,n])=>s[k]>=n)
  if(r[id])return node(name,'done',effect)
  if(!a[need])return node(name,'locked','Analyze '+need.toLowerCase()+' first · '+effect)
  return node(name,'open',effect+' · '+c,'<button '+(ok?'class="sel" ':'')+'onclick="study(\''+id+'\')">Research</button>')
 }
 page('research','<div class="card"><small>LABORATORY · RESEARCH STATION</small><h2>Research tree</h2><p class="lead">Analyze materials to unlock new research</p>'
 +'<h3>Equipment</h3><div class="row">'+study(studies[0])+study(studies[1])+'</div>'
 +'<h3>Leaving Cryvora</h3><div class="row">'+study(studies[2])+node('Star charts','locked','Plot a course to the next planet · coming later')+'</div>'
 +'<h3>T.O.W.E.R. modules</h3><div class="row">'+node('Voice sampler','locked',(s.tower?'':'Repair T.O.W.E.R. first · ')+'Record the inhabitants · words heard '+Object.keys(s.words||{}).length)+node('Glyph lexicon','locked','Decode ruins and ancient texts · fragments '+(s.glyphs||0))+'</div>'
 +'<p id=rnote>'+(Object.keys(a).length?'Materials analyzed · '+Object.keys(a).length+' / '+samples.length:'Scan a sample at the analyzer to unlock research.')+'</p><button onclick="back()">‹ Back</button></div>')
}
function study(id){
 let st=studies.find(o=>o[0]===id),cost=st[4]
 if(s.res?.[id]||!s.analyzed?.[st[2]])return
 if(!Object.entries(cost).every(([k,n])=>s[k]>=n)){let n=document.getElementById?.('rnote');if(n)n.textContent='Gather '+costLeft(cost)+' first';return}
 for(let k in cost)s[k]-=cost[k]
 s.res??={};s.res[id]=true;save();labResearch()
}
function labScan(){say(s.analyzed&&Object.keys(s.analyzed).length?'P.I.P. • Turn findings into gear at the research station.':'P.I.P. • Bring a sample to the analyzer on the right.')}

// Outside: the lab module, or a fenced site before it is built.
function drawLab(x,y){
 if(!s.lab)return drawSite(x,y-14,'Lab site')
 oval(x,y-8,58,12,'#33407166')
 D(x-50,y-64,100,58,'#d9d2c2');D(x-50,y-64,100,4,'#fff6e6');D(x-50,y-12,100,6,'#9c968a')
 D(x-50,y-64,6,58,O);D(x+44,y-64,6,58,O)
 g.fillStyle='#8fd8ff';g.beginPath();g.ellipse(x,y-64,34,22,0,Math.PI,0);g.fill()
 g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(x-10,y-70,10,8,0,Math.PI,0);g.fill()
 D(x-36,y-64,72,3,'#4c5470')
 for(let w of [-36,22])D(x+w,y-50,14,12,'#0f3445'),D(x+w+1,y-49,12,10,'rgba(80,245,237,'+(.35+Math.sin(tm*2+w)*.1)+')')
 D(x-12,y-36,24,30,'#3a3f55');D(x-10,y-34,20,28,'#5d6680');D(x-1,y-34,2,28,'#3a3f55');D(x-12,y-40,24,3,T)
 D(x+30,y-88,2,24,'#4c5470');D(x+26,y-90,10,3,'#ff6b6b')
 label(x,y-96,'LAB')
}

// Inside: static room drawn once, stations animated each frame.
let labArt=null
function labPrepare(){
 labArt=document.createElement('canvas');labArt.width=1200;labArt.height=680
 let keep=g;g=labArt.getContext('2d');g.scale(2,2)
 D(0,0,600,118,'#2b3352')
 for(let x=0;x<600;x+=60){D(x,0,2,118,'#232a44');D(x+2,0,1,118,'#3f4a6e')}
 for(let x of [90,270,450]){D(x-40,18,80,46,'#1d2236');D(x-37,21,74,40,'#09123a');for(let j=0;j<9;j++)D(x-34+j*37%70,24+j*13%34,1,1,W)}
 for(let x of [180,360]){D(x-36,72,72,4,'#4c5470');for(let j=0;j<5;j++){let c=['#50f5ed','#c58bff','#f58939','#79e075','#ffd353'][j];D(x-30+j*13,60,8,12,'#c9d4e6');D(x-29+j*13,64,6,7,c)}}
 D(0,112,600,8,'#1d2236');D(0,112,600,1,'#6f7a99')
 D(0,118,600,222,'#4a5472')
 for(let r=0;r*20+120<340;r++)for(let c=0;c*30<600;c++){D(c*30+1,120+r*20+1,28,18,(r+c)%2?'#56617f':'#515b79');D(c*30+3,120+r*20+3,2,2,'#7a85a3');D(c*30+25,120+r*20+15,2,2,'#7a85a3')}
 D(0,118,6,222,'#2a3049');D(594,118,6,222,'#2a3049')
 D(262,326,76,14,'#232a40')
 g.save();g.beginPath();g.rect(266,329,68,11);g.clip()
 for(let x=240;x<350;x+=12)poly('#f3b43a',x,340,x+6,340,x+16,329,x+10,329)
 g.restore()
 D(256,320,8,20,'#e9dcc0');D(336,320,8,20,'#e9dcc0');D(257,325,6,3,T);D(337,325,6,3,T)
 // centre bench with microscope and sample jars
 oval(300,258,64,6,'#1e1a3055')
 D(236,226,128,28,'#c97a32');D(238,222,124,8,'#ecdfc2');D(238,228,124,22,'#8a5530')
 D(262,204,6,18,'#3a3f55');D(258,200,14,6,'#5d6680');D(266,196,4,8,'#3a3f55');D(256,220,18,3,'#3a3f55')
 for(let j=0;j<4;j++){D(300+j*14,208,9,14,'#c9d4e6');D(301+j*14,213,7,8,['#50f5ed','#c58bff','#79e075','#f58939'][j])}
 g=keep
}
function labStations(){
 // research station: desk with a holographic tree
 oval(112,206,76,6,'#1e1a3055')
 D(40,176,144,28,'#3a3f55');D(42,172,140,8,'#8d96ae');D(42,180,140,22,'#4c5470')
 D(56,140,112,36,'#1d2236');D(58,142,108,32,'rgba(80,245,237,'+(.18+Math.sin(tm*2)*.05)+')')
 let pts=[[112,150],[86,162],[138,162],[72,170],[100,170],[126,170],[152,170]]
 g.strokeStyle='#50f5ed';g.lineWidth=1;g.beginPath();for(let [a,b] of [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]]){g.moveTo(...pts[a]);g.lineTo(...pts[b])}g.stroke()
 pts.forEach(([x,y],j)=>D(x-2,y-2,4,4,j<3+Math.floor(tm)%2?'#9bff6b':'#50f5ed'))
 // analyzer: scanning chamber with a sweeping beam
 oval(482,212,80,7,'#1e1a3055')
 D(408,188,148,20,'#c97a32');D(410,184,144,8,'#ecdfc2');D(410,192,144,14,'#8a5530')
 D(424,128,56,58,'#3c4763');D(426,130,52,54,'#0d2a3d');D(428,132,48,50,'rgba(197,139,255,.25)')
 let b=132+(Math.sin(tm*2.2)*.5+.5)*44;D(428,b,48,2,'#e3c8ff');D(428,b-2,48,6,'rgba(197,139,255,.35)')
 poly('#9fe8ff',452,170,446,178,458,178);oval(452,176,6,3,'#5bc6e8')
 D(492,144,52,40,'#2a3049');D(494,146,48,26,'#0f3445')
 for(let j=0;j<6;j++)D(497+j*7,168-((j*5+Math.floor(tm*4))%7)*3,5,((j*5+Math.floor(tm*4))%7)*3+2,'#7dffb0')
 D(496,176,10,5,'#40c87a');D(510,176,10,5,'#f3b43a');D(524,176,10,5,'#ff6b6b')
}
function labDraw(){
 roomOpen.hidden=true
 if(!labArt)labPrepare()
 let night=Math.max(0,-Math.cos(s.t/150*6.28)),target=labTarget()
 D(0,0,600,340,'#10172f');g.drawImage(labArt,0,0,600,340)
 let things=[[204,labStations],[s.y,()=>hero(s.x,s.y)]]
 things.sort((a,b)=>a[0]-b[0]).forEach(t=>t[1]())
 D(0,0,600,340,'rgba(19,18,92,'+night*.15+')')
 if(target)label(s.x,s.y-58,'E · '+(target==='Exit'?'Exit to Cryvora':target==='Research'?'Research station':'Materials analyzer'))
 label(112,128,'RESEARCH');label(482,120,'ANALYZER')
 clock.textContent='CRYVORA / SOL '+(1+Math.floor(s.t/150))+' · LABORATORY'
 vitals.textContent='O₂ 100%   FOOD '+Math.ceil(s.food)+'%'
 goal.textContent=goalLine()
 bag.textContent=['Ice','Scrap','Crystal','Seed','Water','Berry'].map(k=>k+' '+s[k]).join('  ')+(s.Drill?'  ⚒':'')
 tip.textContent=tm<until?msg:guideActive()?guideHint():'E · Analyzer or research station    Exit at the striped doorway'
}
