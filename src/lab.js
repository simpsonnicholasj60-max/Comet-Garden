// Laboratory: built outside during the tutorial (s.lab), entered like the greenhouse (s.inside==='lab').
// Inside: the analyzer studies Cryvora's materials (s.analyzed) and the research station is the research tree (s.res).
nodes.push({i:nodes.length,k:'Lab',x:28*32+16,y:17*32+16})
const labNode=nodes[nodes.length-1],labTiles=[27,28,29].flatMap(a=>[15,16].map(b=>a+40*b)),labDoor=[300,314],labCost={Scrap:4,Crystal:2}
const samples=[
 ['Ice','Blue ice','Ancient meltwater with air trapped from long before us. It holds its shape at temperatures that should shatter it.','Ice cleats',20],
 ['Scrap','Hull scrap','Our pod’s alloy, fatigued by the impact. Mapping the stress lines shows how to patch the Hopper’s hull.','Hopper hull study',30],
 ['Crystal','Violet crystal','Stores heat and charge, and releases oxygen when warmed. Perfect for a reserve tank.','O₂ reserve tank',40],
 ['Berry','Frostberry','Dense nutrients and antifreeze sugars. Grows faster than anything from Urath.','Field rations',25],
 ['Shard','Shardback shard','Grown, not mined. Harder than our drill bits and sharp along every edge.','Shard-edged spear',45]
]
// The research tree: [id, name, branch, parent, analyzed sample needed, cost, effect, icon, x, y] (x, y in the 1600x900 screen).
// Effects are read from s.res elsewhere: cleats (gear), tank (gear/air), hull (Hopper), rations (food), growth (greenhouse),
// thermal (storm air), heater (indoor air), bit (drill), blade (spear). Nodes with no cost are placeholders for later systems.
const branches={botany:['Botany','#ffd353'],survival:['Survival','#79e075'],oxygen:['Oxygen','#50f5ed'],hopper:['Leaving Cryvora','#ff9a3c'],mining:['Mining & arms','#ff6b6b'],language:['T.O.W.E.R.','#c58bff']}
const researchTree=[
 ['lab','Field laboratory','root',null,null,{},'Where every discovery on Cryvora starts.','⚗',560,790],
 ['rations','Field rations','botany','lab','Berry',{Berry:2,Ice:1},'Food drains 30% slower','✿',400,770],
 ['growth','Rapid growth','botany','rations','Berry',{Berry:2,Water:2,Crystal:1},'Greenhouse crops ripen 40% faster','❀',250,720],
 ['orchard','Frost orchard','botany','growth',null,null,'Outdoor crops that survive the cold · coming later','♣',110,640],
 ['dome','Botanical dome','botany','growth','Berry',{Scrap:6,Crystal:3},'Every greenhouse harvest gives twice as much','❁',140,790],
 ['cleats','Ice cleats','survival','lab','Ice',{Scrap:2,Ice:2},'Boots slot · full speed through blizzards','❄',380,610],
 ['thermal','Thermal lining','survival','cleats','Ice',{Scrap:3,Ice:3,Crystal:1},'Blizzards no longer drain extra oxygen','☀',240,500],
 ['skiff','Snow skiff','survival','thermal',null,null,'Fast travel across the ice fields · coming later','⛷',140,370],
 ['tank','O₂ reserve tank','oxygen','lab','Crystal',{Scrap:3,Crystal:2},'Pack slot · oxygen drains half as fast outdoors','◍',470,500],
 ['heater','Crystal heater','oxygen','tank','Crystal',{Crystal:3,Scrap:2},'Buildings refill your oxygen three times faster','♨',400,360],
 ['deepsuit','Deep-dive suit','oxygen','heater',null,null,'Explore the frozen depths · coming later','◉',350,220],
 ['hull','Hopper hull study','hopper','lab','Scrap',{Scrap:3,Crystal:1},'Patch plans for the Hopper · needed to repair it','✈',580,560],
 ['charts','Star charts','hopper','hull',null,null,'Plot a course to the next planet · coming later','✶',590,380],
 ['drive','Jump drive','hopper','charts',null,null,'Reach planets beyond Cryvora · coming later','☄',600,200],
 ['bit','Crystal drill bit','mining','lab','Crystal',{Crystal:2,Scrap:3},'The drill gathers one extra item every time','⛏',700,600],
 ['blade','Shard-edged spear','mining','bit','Shard',{Shard:2,Scrap:2},'Your spear hits twice as hard','⚔',820,480],
 ['armor','Shard armor','mining','blade',null,null,'Take less damage from shardbacks · coming later','⛨',900,340],
 ['sampler','Voice sampler','language','lab',null,null,'Record the inhabitants’ voices · coming later','♪',740,760],
 ['lexicon','Glyph lexicon','language','sampler',null,null,'Decode ruins and ancient texts · coming later','✎',900,700],
 ['translator','Translator','language','lexicon',null,null,'Talk with the inhabitants · coming later','☊',1000,600]
]
function labVisible(){return !teaching()&&(s.lab||!guideActive()||s.guide>=labStep)}
function labNodeVisible(){return !!s.lab}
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
 Object.assign(s,{inside:'lab',x:labDoor[0],y:labDoor[1]});sfx('door')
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
// Analyzer: one sample at a time, timed in seconds of play (s.scan = {k, left}). It floats over the running lab.
function scanItems(){return samples.filter(([k])=>k!=='Shard'||s.Shard||s.analyzed?.Shard)}
function analyzer(){
 guideSeen('analyzer')
 liveScreen(1600,900);view='analyzer'
 let f=box(250,70,1100,770,'',null,'labframe')
 box(275,88,600,60,'⚗  MATERIALS ANALYZER',null,'labtitle')
 box(1200,90,130,48,'× BACK',back,'close')
 box(290,150,1020,40,s.scan?'Scanning… the analyzer works while you play.':'Each scan uses one sample and unlocks new research.',null,'labsub')
 scanItems().forEach(([k,name,finding,unlock,secs],i)=>{
  let x=290+(i%3)*345,y=200+Math.floor(i/3)*320,done=s.analyzed?.[k],busy=s.scan?.k===k
  let c=box(x,y,325,300,'',null,'scard '+(done?'done':busy?'busy':s[k]?'open':'locked'))
  let pic=box(x+18,y+18,96,96,'',null,'spic');itemArt(pic,k);if(!done&&!busy&&!s[k])pic.style.filter='grayscale(1) brightness(.6)'
  box(x+128,y+18,185,56,name,null,'sname')
  box(x+128,y+76,185,40,done?'Analyzed':busy?'Scanning…':'Have '+s[k]+' · scan takes '+secs+'s',null,'sstate')
  if(done)box(x+18,y+126,290,160,finding+' Unlocks · '+unlock,null,'sfind')
  else if(busy){box(x+18,y+140,290,26,'',null,'sbar').innerHTML='<i id=scanbar></i>';box(x+18,y+176,290,40,'',null,'stime').id='scantime';box(x+18,y+226,290,54,'Unlocks · '+unlock,null,'sfind');scanShow()}
  else {box(x+18,y+132,290,60,'Unlocks · '+unlock,null,'sfind');if(s[k]&&!s.scan)box(x+18,y+222,290,58,'Scan 1 '+name.toLowerCase(),()=>analyze(k),'scanbtn')}
 })
 if(s.glyphs)box(290,780,1020,44,'Glyph fragment · not a material. A message. T.O.W.E.R. needs more voices and ruin texts to read it.',null,'labsub')
}
function analyze(k){
 if(s.analyzed?.[k]||!s[k]||s.scan)return
 s[k]--;s.scan={k,left:samples.find(o=>o[0]===k)[4]};save();say('Analyzer · scanning '+k.toLowerCase());analyzer()
}
function scanShow(){
 let sc=s.scan,b=document.getElementById?.('scanbar'),l=document.getElementById?.('scantime')
 if(!sc||!b||!l)return
 let total=samples.find(o=>o[0]===sc.k)[4]
 b.style.width=(100*(1-sc.left/total))+'%';l.textContent=Math.ceil(sc.left)+'s left'
}
// Runs every frame unless the game is paused, so a scan carries on while you explore.
function scanTick(d){
 if(!s.scan)return
 s.scan.left-=d
 if(view==='analyzer'&&!panel.hidden)scanShow()
 if(s.scan.left>0)return
 let k=s.scan.k;delete s.scan;s.analyzed??={};s.analyzed[k]=true;save()
 say('Analyzer · '+samples.find(o=>o[0]===k)[1]+' analyzed! New research is open.')
 if(view==='analyzer'&&!panel.hidden)analyzer()
}
// Research tree: nodes join their parent; a node opens once its parent is researched and its sample is analyzed.
let treeSel='lab'
function nodeState(n){
 let [id,,,parent,need,cost]=n,r=s.res||{}
 if(id==='lab'||r[id])return 'done'
 if(!cost)return 'later'
 if(parent!=='lab'&&!r[parent])return 'locked'
 if(need&&!s.analyzed?.[need])return 'locked'
 return 'open'
}
function nodeNeeds(n){
 let [,,,parent,need,cost]=n,out=[]
 if(!cost)return ['Arrives in a later update']
 if(parent!=='lab'){let p=researchTree.find(o=>o[0]===parent);out.push([(s.res?.[parent]?'✓ ':'✗ ')+'Research '+p[1]])}
 if(need)out.push([(s.analyzed?.[need]?'✓ ':'✗ ')+'Analyze '+samples.find(o=>o[0]===need)[1].toLowerCase()])
 Object.entries(cost).forEach(([k,v])=>out.push([(s[k]>=v?'✓ ':'✗ ')+v+' '+k+'  (have '+(s[k]||0)+')']))
 return out
}
function labResearch(){
 guideSeen('research')
 liveScreen(1600,900);view='research'
 box(20,60,1080,800,'',null,'labframe')
 box(40,74,520,56,'✦  RESEARCH TREE',null,'labtitle')
 box(1440,22,130,48,'× BACK',back,'close')
 let lines=researchTree.filter(n=>n[3]).map(n=>{let p=researchTree.find(o=>o[0]===n[3]),c=branches[n[2]][1],st=nodeState(n)
  return '<line x1="'+p[8]+'" y1="'+p[9]+'" x2="'+n[8]+'" y2="'+n[9]+'" stroke="'+(st==='done'||st==='open'?c:'#55607a')+'" stroke-width="'+(st==='done'?7:4)+'" stroke-opacity="'+(st==='done'?1:st==='open'?.75:.45)+'"'+(st==='later'?' stroke-dasharray="10 9"':'')+'/>'}).join('')
 let svg=box(0,0,1600,900,'',null,'treelines');svg.innerHTML='<svg viewBox="0 0 1600 900" preserveAspectRatio="none" width="100%" height="100%">'+lines+'</svg>'
 Object.entries(branches).forEach(([b,[name,c]])=>{let last=researchTree.filter(n=>n[2]===b).pop(),below=b==='botany'||b==='language';let e=box(last[8]-110,last[9]+(below?50:-82),220,30,name,null,'bname');e.style.color=c})
 researchTree.forEach(n=>{
  let [id,name,branch,,,,,icon,x,y]=n,st=nodeState(n),c=branch==='root'?'#ffe1a3':branches[branch][1],r=id==='lab'?56:40
  let e=box(x-r,y-r,2*r,2*r,icon,()=>{treeSel=id;labResearch()},'rnode '+st+(treeSel===id?' sel':''),name)
  e.style.setProperty('--c',c)
 })
 let n=researchTree.find(o=>o[0]===treeSel)||researchTree[0],st=nodeState(n),c=n[2]==='root'?'#ffe1a3':branches[n[2]][1]
 let d=box(1120,90,460,770,'',null,'rdetail');d.style.setProperty('--c',c)
 let done=Object.keys(s.res||{}).length
 d.innerHTML='<small>'+(n[2]==='root'?'LABORATORY':branches[n[2]][0].toUpperCase())+'</small><div class="rbig">'+n[7]+(st==='locked'||st==='later'?'<i>🔒</i>':'')+'</div><h3>'+n[1]+'</h3><p>'+n[6]+'</p>'
  +(n[0]==='lab'?'<p class="rreq">Pick a glowing node to research it. Analyze samples at the analyzer to open new branches.<br><br>Researched · '+done+' / '+researchTree.filter(o=>o[5]&&o[0]!=='lab').length+'<br>Analyzed · '+Object.keys(s.analyzed||{}).length+' / '+samples.length+'</p>'
  :'<p class="rstate">'+{done:'✓ RESEARCHED',open:'READY TO RESEARCH',locked:'LOCKED',later:'COMING LATER'}[st]+'</p><div class="rreq">'+(st==='done'?'':'<b>Requirements</b>'+nodeNeeds(n).map(l=>'<div>'+l+'</div>').join(''))+'</div>')
  +'<p id=rnote></p>'
 if(st==='open'){let ok=Object.entries(n[5]).every(([k,v])=>s[k]>=v);box(1150,770,400,64,'Research',()=>study(n[0]),'scanbtn'+(ok?'':' dim'))}
}
function study(id){
 let st=researchTree.find(o=>o[0]===id),cost=st?.[5]
 if(!st||nodeState(st)!=='open')return
 if(!Object.entries(cost).every(([k,n])=>s[k]>=n)){let n=document.getElementById?.('rnote');if(n)n.textContent='Gather '+costLeft(cost)+' first';return}
 for(let k in cost)s[k]-=cost[k]
 s.res??={};s.res[id]=true;save();say('Research complete · '+st[1]);labResearch()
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
 let night=Math.max(0,-Math.cos(s.t/dayLen*6.28)),target=labTarget()
 D(0,0,600,340,'#10172f');g.drawImage(labArt,0,0,600,340)
 let things=[[204,labStations],[s.y,()=>hero(s.x,s.y)]]
 things.sort((a,b)=>a[0]-b[0]).forEach(t=>t[1]())
 D(0,0,600,340,'rgba(19,18,92,'+night*.15+')')
 if(target)label(s.x,s.y-58,'E · '+(target==='Exit'?'Exit to Cryvora':target==='Research'?'Research station':'Materials analyzer'))
 label(112,128,'RESEARCH');label(482,120,'ANALYZER')
 clock.textContent='CRYVORA / LABORATORY'
 vitals.textContent='O₂ 100%   FOOD '+Math.ceil(s.food)+'%'
 goal.textContent=goalLine()
 bag.textContent=['Ice','Scrap','Crystal','Seed','Water','Berry'].map(k=>k+' '+s[k]).join('  ')+(s.Drill?'  ⚒':'')
 tip.textContent=tm<until?msg:guideActive()?guideHint():'E · Analyzer or research station    Exit at the striped doorway'
}
