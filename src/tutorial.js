// The intro is a three-page comic drawn on a canvas from the six crash paintings (assets/crash.jpg).
// Each beat reveals one panel: [page, polygon (0-1 page units), painting, focus x, y in that painting, zoom, extras].
// Extras: cap = caption box [label, text], say = speech bubble [text, tail x, tail y (0-1 of panel)], sfx = sound effect, lines = speed lines.
const crashArt={A:[7,6,824,286],B:[842,6,824,286],C:[7,304,824,288],D:[842,304,824,288],E:[7,604,824,329],F:[842,604,824,329]}
const comicPages=['THE LONG WAY HOME','COLLISION COURSE','STRANDED']
const story=[
 [0,[[0,0],[.555,0],[.525,.34],[0,.34]],'A',412,143,1,{cap:['EXPLORER’S LOG · URATH','I left Urath with a greenhouse full of seedlings and one passenger.']}],
 [0,[[.57,0],[1,0],[1,.34],[.54,.34]],'F',520,250,2.3,{say:['Passenger? I’m the CREW.',.62,.5],sayAt:[.06,.08]}],
 [0,[[0,.375],[.735,.355],[.735,.695],[0,.72]],'A',660,60,2.1,{sfx:['FWOOOSH!',.62,.62,-8],lines:[.75,.25],cap:['','Then the sky lit up.']}],
 [0,[[.755,.355],[1,.355],[1,1],[.755,1]],'B',380,130,1.7,{say:['Comet on our port side!',.2,1.05],sayAt:[.08,.62]}],
 [0,[[0,.755],[.735,.73],[.735,1],[0,1]],'B',650,150,1.5,{sfx:['WEEOO! WEEOO!',.3,.55,-4],say:['I’ve lost steering. Hold on!',.98,.2],sayAt:[.58,.14]}],
 [1,[[0,0],[.493,0],[.493,.3],[0,.3]],'C',412,150,1,{cap:['EXPLORER’S LOG','The seed case. My tools. Everything from home was strapped down in the cargo hold.']}],
 [1,[[.507,0],[1,0],[1,.3],[.507,.3]],'C',450,120,2.3,{cap:['','No time to reach it.'],capAt:[.55,.7]}],
 [1,[[0,.33],[.512,.33],[.462,.515],[.492,.515],[.432,.7],[0,.7]],'D',700,60,1.5,{sfx:['KRA-KOOM!!',.45,.55,-10],lines:[.85,.2]}],
 [1,[[.528,.33],[1,.33],[1,.7],[.448,.7],[.508,.515],[.478,.515]],'D',220,140,1.3,{cap:['','The comet tore straight through the hull.'],capAt:[.42,.72]}],
 [1,[[0,.73],[.493,.73],[.493,1],[0,1]],'D',633,160,2.2,{say:['Brace! I’m bringing her down on the ice!',.62,.5],sayAt:[.04,.08],lines:[.2,.6]}],
 [1,[[.507,.73],[1,.73],[1,1],[.507,1]],'E',520,215,1.4,{sfx:['SKRRRRSH!',.3,.4,6],cap:['CRYVORA','The farthest planet from Urath’s sun.'],capAt:[.42,.66]}],
 [2,[[0,0],[.4,0],[.225,.3],[0,.3]],'E',220,150,1.2,{cap:['','It slid…']}],
 [2,[[.425,0],[.64,0],[.64,.3],[.25,.3]],'E',538,222,3,{sfx:['THUMP.',.62,.55,-6],cap:['','…until the ice caught it.'],capAt:[.36,.72]}],
 [2,[[0,.33],[.64,.33],[.64,.46],[0,.515]],'E',420,60,1,{cap:['','Then: silence. Cold. Wind.'],capAt:[.6,.1]}],
 [2,[[0,.545],[.64,.49],[.64,.65],[0,.66]],'F',640,90,1.4,{cap:['','The ship was wrecked.'],capAt:[.05,.45]}],
 [2,[[0,.69],[.17,.69],[.17,1],[0,1]],'F',305,60,2.6,{say:['…PIP?',.5,.95],sayAt:[.12,.06]}],
 [2,[[.2,.69],[.635,.69],[.64,.94],[.21,.9]],'F',520,245,2,{say:['You’re breathing. I’m beeping. I’d call that two survivors.',.72,.6],sayAt:[.04,.06]}],
 [2,[[.665,0],[1,0],[1,.3],[.665,.3]],'F',353,268,2.4,{cap:['','And the cargo hold… intact.'],capAt:[.05,.68]}],
 [2,[[.665,.33],[1,.33],[1,1],[.665,1]],'F',420,170,1,{title:['CHAPTER ONE','STRANDED ON CRYVORA']}]
]
let reel=-1,autoStory=true,nextPanel=0,storyReplay=false,comicCv=null,comicAt=0
function showScene(i,replay=false){
 i=Math.max(0,Math.min(story.length-1,i))
 reel=i;storyReplay=replay
 if(!replay){s.scene=i;save()}
 screenArt('crash',1672,941)
 panel.style.backgroundImage='none'
 let host=box(0,0,1672,941,'',null,'comicpage')
 comicCv=document.createElement('canvas');comicCv.width=1672*1.25;comicCv.height=941*1.25
 host.append?.(comicCv)
 comicAt=performance.now();comicAnim()
 box(1380,10,262,44,replay?'End replay':'Skip intro',finishStory,'ink')
 if(i)box(30,880,160,50,'‹ Back',()=>showScene(i-1,replay),'ink')
 box(205,880,190,50,autoStory?'Pause':'Auto play',()=>{autoStory=!autoStory;showScene(i,replay)},'ink')
 box(1370,872,272,62,i<story.length-1?'Next  ›':replay?'Return':'Start survival',advanceScene,'lit')
 box(420,880,920,50,story[i][6].cap?.[1]||story[i][6].say?.[0]||story[i][6].sfx?.[0]||'',null,'comicalt')
 nextPanel=performance.now()+4800
}
function comicAnim(){if(!comicCv||reel<0)return;let a=Math.min(1,(performance.now()-comicAt)/520);drawComic(a);if(a<1)requestAnimationFrame(comicAnim)}
function drawComic(a){
 let cv=comicCv,x=cv.getContext?.('2d');if(!x||!A.crash)return
 let k=cv.width/1672,page=story[reel][0],P=[26,66,1620,796]
 x.setTransform(k,0,0,k,0,0);x.imageSmoothingEnabled=false
 // backdrop: deep space blue with a paper page on it
 x.fillStyle='#0a1430';x.fillRect(0,0,1672,941)
 x.fillStyle='#f4ead2';x.fillRect(P[0]-12,P[1]-12,P[2]+24,P[3]+24)
 halftone(x,P[0]-12,P[1]-12,P[2]+24,P[3]+24,'#d9c9a2',9,1.6)
 x.lineWidth=5;x.strokeStyle='#121212';x.strokeRect(P[0]-12,P[1]-12,P[2]+24,P[3]+24)
 // masthead
 x.fillStyle='#ffd34d';x.font='900 34px Impact,"Arial Black",sans-serif';x.textBaseline='middle';x.textAlign='left'
 inkText(x,'COMET GARDEN',30,33,'#ffd34d',6)
 x.font='bold 22px "Comic Sans MS","Trebuchet MS",sans-serif';inkText(x,'#'+(page+1)+' · '+comicPages[page],320,34,'#9bf4e8',5)
 story.forEach((b,j)=>{if(b[0]!==page)return;comicPanel(x,b,P,j<reel?1:j===reel?a:-1)})
 // page dots
 for(let j=0;j<3;j++){x.fillStyle=j===page?'#ffd34d':'#3a4a70';x.beginPath();x.arc(1236+j*26,33,8,0,7);x.fill()}
}
function comicPoly(x,pts,P){x.beginPath();pts.forEach(([u,v],j)=>x[j?'lineTo':'moveTo'](P[0]+u*P[2],P[1]+v*P[3]));x.closePath()}
function halftone(x,X,Y,W,H,c,step,r){x.fillStyle=c;for(let yy=Y;yy<Y+H;yy+=step)for(let xx=X+((yy-Y)/step%2?step/2:0);xx<X+W;xx+=step){x.beginPath();x.arc(xx,yy,r,0,7);x.fill()}}
function inkText(x,t,X,Y,fill,w){x.lineJoin='round';x.lineWidth=w;x.strokeStyle='#111';x.strokeText(t,X,Y);x.fillStyle=fill;x.fillText(t,X,Y)}
function comicPanel(x,b,P,a){
 let [,pts,src,fx,fy,zoom,ex]=b,xs=pts.map(p=>P[0]+p[0]*P[2]),ys=pts.map(p=>P[1]+p[1]*P[3])
 let L=Math.min(...xs),T=Math.min(...ys),W=Math.max(...xs)-L,H=Math.max(...ys)-T
 x.save();comicPoly(x,pts,P)
 if(a<0){x.fillStyle='#fbf5e6';x.fill();x.clip();halftone(x,L,T,W,H,'#e4d8bb',12,2);x.restore();comicPoly(x,pts,P);x.lineWidth=5;x.strokeStyle='#121212';x.stroke();return}
 x.clip()
 let e=1-Math.pow(1-a,3),[sx,sy,sw,sh]=crashArt[src],z=zoom*(1.12-.12*e)
 // crop of the painting around its focus that covers the panel's box
 let cw=sw/z,ch=cw*H/W;if(ch>sh/z*1.0001&&ch>sh){ch=sh/zoom;cw=ch*W/H}
 if(cw>sw){cw=sw;ch=cw*H/W}if(ch>sh){ch=sh;cw=ch*W/H}
 let cx=Math.max(0,Math.min(sw-cw,fx-cw/2)),cy=Math.max(0,Math.min(sh-ch,fy-ch/2))
 x.globalAlpha=e;x.drawImage(A.crash,sx+cx,sy+cy,cw,ch,L,T,W,H)
 // comic shading: a halftone wash in the lower corner and speed lines for action beats
 x.globalAlpha=.22*e;halftone(x,L+W*.55,T+H*.55,W*.45,H*.45,'#000',10,2.2)
 if(ex.lines){let [ux,uy]=ex.lines,ox=L+ux*W,oy=T+uy*H;x.globalAlpha=.55*e;x.strokeStyle='#fff';for(let j=0;j<46;j++){let an=j/46*6.283+(j%3)*.05,r0=Math.min(W,H)*.32,r1=Math.max(W,H)*1.2;x.lineWidth=1+(j%4);x.beginPath();x.moveTo(ox+Math.cos(an)*r0,oy+Math.sin(an)*r0);x.lineTo(ox+Math.cos(an)*r1,oy+Math.sin(an)*r1);x.stroke()}}
 x.globalAlpha=1
 if(ex.title){x.fillStyle='rgba(8,14,34,.55)';x.fillRect(L,T+H*.74,W,H*.26)
  x.textAlign='center';x.font='900 26px "Comic Sans MS","Trebuchet MS",sans-serif';inkText(x,ex.title[0],L+W/2,T+H*.8,'#9bf4e8',6)
  x.font='900 '+Math.round(Math.min(44,W*1.45/ex.title[1].length))+'px Impact,"Arial Black",sans-serif';inkText(x,ex.title[1],L+W/2,T+H*.9,'#ffd34d',8)}
 x.restore()
 comicPoly(x,pts,P);x.lineWidth=6;x.strokeStyle='#121212';x.stroke()
 if(a<.35)return
 let pop=Math.min(1,(a-.35)/.4)
 if(ex.sfx){let [t,u,v,rot]=ex.sfx;x.save();x.translate(L+u*W,T+v*H);x.rotate(rot*Math.PI/180);x.scale(.6+.4*pop,.6+.4*pop)
  x.font='900 '+Math.round(Math.min(64,W*.62/t.length))+'px Impact,"Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle'
  let tw=x.measureText(t).width;burst(x,tw*.62+24,70,'#fff36b');inkText(x,t,0,0,'#ff7a1a',9);x.restore()}
 if(ex.cap&&ex.cap[1]){let [lab,t]=ex.cap,[u,v]=ex.capAt||[.02,.04];caption(x,L+u*W+6,T+v*H+6,Math.min(W*.6,520),lab,t)}
 if(ex.say){let [t,tu,tv]=ex.say,[u,v]=ex.sayAt||[.05,.06];bubble(x,L+u*W,T+v*H,Math.min(W*.86,430),t,L+tu*W,T+tv*H)}
}
function wrap(x,t,w){let out=[],line='';for(let word of t.split(' ')){let n=line?line+' '+word:word;if(x.measureText(n).width>w&&line){out.push(line);line=word}else line=n}out.push(line);return out}
function caption(x,X,Y,w,lab,t){
 x.font='bold 21px "Comic Sans MS","Trebuchet MS",sans-serif';let ls=wrap(x,t,w-28),h=ls.length*27+(lab?30:0)+18
 w=Math.min(w,Math.max(...ls.map(l=>x.measureText(l).width))+30,w)
 x.fillStyle='#ffe9a8';x.fillRect(X,Y,w,h);x.lineWidth=3;x.strokeStyle='#121212';x.strokeRect(X,Y,w,h)
 x.textAlign='left';x.textBaseline='top';let y=Y+10
 if(lab){x.font='900 15px "Trebuchet MS",sans-serif';x.fillStyle='#8a3d00';x.fillText(lab,X+14,y);y+=26}
 x.font='bold 21px "Comic Sans MS","Trebuchet MS",sans-serif';x.fillStyle='#161616';ls.forEach((l,j)=>x.fillText(l,X+14,y+j*27))
}
function bubble(x,X,Y,w,t,tx,ty){
 x.font='bold 22px "Comic Sans MS","Trebuchet MS",sans-serif';let ls=wrap(x,t,w-50),tw=Math.max(...ls.map(l=>x.measureText(l).width)),bw=tw+56,bh=ls.length*28+34
 let cx=X+bw/2,cy=Y+bh/2
 x.fillStyle='#fff';x.strokeStyle='#121212';x.lineWidth=3.5
 let dx=tx-cx,dy=ty-cy,l=Math.hypot(dx,dy)||1,m=Math.min(1,(bh/2+90)/l);tx=cx+dx*m;ty=cy+dy*m;let nx=-dy/l*14,ny=dx/l*14
 x.beginPath();x.ellipse(cx,cy,bw/2,bh/2,0,0,7);x.fill();x.stroke()
 x.beginPath();x.moveTo(cx+nx,cy+ny);x.lineTo(tx,ty);x.lineTo(cx-nx,cy-ny);x.closePath();x.fill();x.stroke()
 x.beginPath();x.ellipse(cx,cy,bw/2-2,bh/2-2,0,0,7);x.fill()
 x.fillStyle='#161616';x.textAlign='center';x.textBaseline='middle';ls.forEach((l,j)=>x.fillText(l,cx,cy+(j-(ls.length-1)/2)*28))
}
function burst(x,rx,ry,c){x.beginPath();for(let j=0;j<28;j++){let r=j%2?.72:1.08,an=j/28*6.283;x[j?'lineTo':'moveTo'](Math.cos(an)*rx*r,Math.sin(an)*ry*r)}x.closePath();x.fillStyle=c;x.fill();x.lineWidth=4;x.strokeStyle='#121212';x.stroke()}
function advanceScene(){if(reel<0)return;if(reel>=story.length-1)return finishStory();showScene(reel+1,storyReplay)}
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
 hopper:{name:'Damaged Hopper',site:1,cost:{}},
 habitat:{name:'Habitat',site:0,cost:{Scrap:3,Crystal:2}},
 greenhouse:{name:'Greenhouse',site:2,cost:{Scrap:3,Ice:2}}
}
function teaching(){return !!tasks[s.lesson]}
function shelterReady(){return !teaching()||s.lesson==='greenhouse'}
function blockedOutside(x,y){
 return blocked(x,y)||wallBlock(x,y)||tardiBlock(x,y)||foeBlock(x,y)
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
 if(buried(o))return false
 if(s.deep&&o.z==='cave'&&o.k==='Trail')return false
 if(o.k==='Trail'||o.z)return !teaching()||(s.lesson==='pod'?o===cache:o.k==='Trail'&&o.z==='wreck')
 if(o.k==='Ruin')return ruinVisible()
 if(o.k==='Lab')return labNodeVisible()
 if(!teaching())return !o.lesson
 if(o.k==='Greenhouse')return false
 if(o.k==='Hab')return s.lesson==='greenhouse'
 return true
}
function lessonName(o){
 if(!teaching())return o.label?(typeof o.label==='function'?o.label(o):o.label):o.k==='Trail'?'Trail to '+(o.to?zones[o.to].name:'camp'):o.k==='Tardi'?o.name:o.k==='Cache'?'Ship’s cargo hold':o.k==='Market'?'Market stall':o.k==='Board'?'Quest stone':o.k==='Ruin'?(o.id===3?'Carved moss-stone':'Ancient ruin'):o.k==='Lab'?(s.lab?'Laboratory':'Lab site'):o.k==='Shop'?(s.shop?'Workshop':'Workshop · building'):o.k
 if(o.i===1)return 'Damaged Hopper'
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
 if(!missing.length)return s.lesson==='hopper'?nodes[1]:null
 return nodes.filter(o=>ready(o)&&missing.some(([k])=>o.k===k)).sort((a,b)=>dist(a)-dist(b))[0]
}
function closestNode(){
 if(teaching()){
 let target=lessonTarget()
 if(target&&dist(target)<33)return target
 }
 // Standing at a building's door, E opens the door even if a rock or scrap pile is a little closer.
 let list=nodes.filter(ready).sort((a,b)=>dist(a)-dist(b)),door=list.find(o=>['Hab','Greenhouse','Lab','Shop'].includes(o.k)&&dist(o)<reach(o))
 return door||list[0]
}
function lessonHint(){
 if(s.inside)return 'PIP · Exit at the striped doorway to continue construction.'
 if(s.lesson==='pod')return 'PIP · Move with WASD. Press E at the ship’s cargo hold to recover the seeds and tools.'
 if(s.zone)return 'PIP · Follow the gold marker to the trail north. The Hopper came down just past the ridge.'
 if(s.lesson==='hopper')return 'PIP · Follow the gold marker to the damaged Hopper and press E.'
 if(!missingMaterials().length)return 'PIP · Press B to choose where the '+tasks[s.lesson].name.toLowerCase()+' goes, anywhere near the Hopper. Click or press E to build.'
 return 'PIP · WASD to move   ·   E to gather '+(s.lesson==='habitat'?'orange hull scrap and violet crystals':'hull scrap and blue ice')+'   ·   Q to locate'
}
function inspectPod(){
 openBox('The ship’s cargo hold','PIP · “The hold door is buckled, but the straps held. The seed case is here, four packets from home, plus your T.O.W.E.R. translator, the mining drill, three spare power cells and your wrist map, though its screen is cracked.”<br><br>“T.O.W.E.R. took a knock in the crash. We’ll fix it once we have shelter. Our little Hopper broke loose in the crash and came down north of the ridge. That’s our ride home, and where we build camp.”',[['Recover seeds and tools',()=>{
 s.Seed+=4;s.tower=0;s.Drill=Math.max(1,s.Drill||0);s.Battery=(s.Battery||0)+3;s.Wristmap=1;s.mapBroken=true;guideSeen('cache');s.lesson='hopper';say('PIP · Seeds, T.O.W.E.R., drill, power cells and wrist map recovered. Follow the gold marker north to the Hopper.');save()
 }],['Back']])
}
function buildLesson(){
 let phase=s.lesson
 if(phase==='pod')return inspectPod()
 if(phase==='hopper')return inspectHopper()
 if(missingMaterials().length)return say('PIP · Still needed · '+requirements())
 buildMenu()
}
// Called once the habitat or greenhouse has been placed (build.js): pay, move on, explain.
function finishLesson(){
 let phase=s.lesson,task=tasks[phase],hab=phase==='habitat'
 if(!task||missingMaterials().length)return
 for(let [k,n] of Object.entries(task.cost))s[k]-=n
 if(hab){s.lesson='greenhouse';s.air=100}
 else{delete s.lesson;s.air=s.food=100;startGuide()}
 let [x,y]=place(hab?'hab':'green');s.x=x;s.y=y+28
 mark=null;px=s.x+20;py=s.y;save();draw()
 openBox(hab?'Habitat online':'First garden on Cryvora',hab?'PIP · “Heat, oxygen, and a bed! Now for those seeds. Gather 3 more scrap and 2 blue ice. Press B to place the greenhouse wherever you like.”<br><br>Press E at the habitat door to go inside.':'PIP · “A little piece of Urath, all the way out here.”<br><br>Press E at the greenhouse door to step inside, then stand by a raised bed and press E to plant. Melt blue ice at the tank or press C to make water, then press E at the bed to water it. Your first Frostberries ripen in about 15 seconds.<br><br>From here on Cryvora is live. <b>O₂</b> drains outdoors (faster in a blizzard) and refills at the habitat door or inside any building. <b>FOOD</b> drains everywhere. If either runs out I’ll drag you home, minus some scrap.',[[hab?'Find greenhouse materials':'Start gardening',()=>say(hab?lessonHint():guideHint())]])
}
function lessonInteract(o){
 if(o.i===tasks[s.lesson].site&&(s.lesson==='pod'||s.lesson==='hopper')){buildLesson();return true}
 if(s.lesson==='pod'){say(lessonHint());return true}
 if(o.i===1&&!o.z){say('PIP · We’ll keep repairing the Hopper once the greenhouse is up.');return true}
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

