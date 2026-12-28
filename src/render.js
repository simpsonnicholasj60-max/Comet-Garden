function draw(){if(s.inside)return s.inside==='greenhouse'?greenDraw():s.inside==='lab'?labDraw():homeDraw();roomOpen.hidden=true;
let camX=cut&&cut.cx!=null?cut.cx:s.x,camY=cut&&cut.cy!=null?cut.cy:s.y;X=Math.max(0,Math.min(680,Math.round(camX-300)));Y=Math.max(0,Math.min(556,Math.round(camY-170)))
g.save();g.translate(-X,-Y);landscape()
if(walk)for(let pt of [walk,...path])oval(pt.x,pt.y,3,2,'#21889c')
let n=near()
for(let o of nodes){let {x,y,k,i}=o;if(!visibleNode(o))continue;if(!ready(o)){oval(x,y,8,2,'#97b1d7');continue}
if(o.draw){o.draw(x,y,o);continue}
if(k==='Tardi'||k==='Trail'||k==='Market'||k==='Board')continue
if(k==='Ruin'){if(o.id===3)drawTotemGlow(x,y);else drawRuin(x,y);continue}
if(k==='Cache'){drawCache(x,y);continue}
if(k==='Lab'){if(s.lab)drawLab(x,y);continue}
if((teaching()||o.z==='wreck')&&k==='Scrap'){debris(x,y,false);continue}if(i<3||k==='Bed')continue;sprite('props',k==='Ice'?3:k==='Scrap'?4:5,x,y+6,34,34)}
let ca=cutActors(),ts=[...tardis.filter(ready),...foes,...fareActors(),...ca].sort((a,b)=>a.y-b.y),actor=o=>ca.includes(o)?drawCutActor(o):o.kind?drawFoe(o):drawTardi(o)
for(let o of ts)if(o.y<=s.y)actor(o)
if(!s.zone)drawWatcher();hero(s.x,s.y);drawInFront()
for(let o of ts)if(o.y>s.y)actor(o)
drawPylons();drawSwing();drawSpits();drawBubbles();drawPlacing()
g.restore()
let night=nightLevel(),cave=s.zone==='cave';D(0,0,600,340,cave?'rgba(10,6,30,.5)':'rgba(19,18,92,'+night*.38+')')
for(let [u,v] of (teaching()?(shelterReady()?[[624,327]]:[]):s.zone?zoneLights():[...lamps,[624,327],[702,287],[768,287]])){let x=u-X,y=v-Y,a=g.createRadialGradient(x,y,1,x,y,55);a.addColorStop(0,cave?'#b58cff66':'#ffbb4477');a.addColorStop(1,cave?'#b58cff00':'#ffbc4400');D(x-55,y-55,110,110,a)}
drawAurora(night,cave);if(cave||s.perk?.lantern&&night>.3){let x=s.x-X,y=s.y-Y-14,a=g.createRadialGradient(x,y,4,x,y,90);a.addColorStop(0,'#fff2d433');a.addColorStop(1,'#fff2d400');D(x-90,y-90,180,180,a)}
if(tm-hurtAt<.35)D(0,0,600,340,'rgba(255,40,70,'+(.35-(tm-hurtAt))+')')
if(storm()&&!cave)D(0,0,600,340,'#eaf6ff55')
for(let i=0;i<(pref.snow&&!cave?(storm()?440:s.wx?.kind==='flurries'?200:64):0);i++)D((i*131+tm*(storm()?240:9))%600,(i*79+tm*33)%340,storm()?6:1,1,W)
if(n&&!cut&&dist(n)<reach(n))label(s.x-X,s.y-Y-59,'E · '+lessonName(n))
if(cut);else if(teaching())beacon(lessonTarget());else if(guideActive()&&!mark&&guideStep().find?.())beacon(routed(guideStep().find()));else if(mark){let m=routed(mark);if(m)label(Math.max(40,Math.min(560,m.x-X)),Math.max(20,Math.min(319,m.y-Y-37)),'▼ '+(m===mark?(m.k==='Tardi'?m.name:m.k):lessonName(m)))}
if(s.mapOpen&&s.Wristmap&&!s.mapBroken)miniMap()
drawFishing()
reticle()
clock.textContent='CRYVORA / '+(s.zone?zones[s.zone].name:'Camp').toUpperCase()+(s.zone==='cave'&&s.deep?' · DEPTH '+s.deep:'')
vitals.textContent='O₂ '+Math.ceil(s.air)+'%   FOOD '+Math.ceil(s.food)+'%'
goal.textContent=goalLine()
bag.textContent=['Ice','Scrap','Crystal','Seed','Water','Berry'].map(k=>k+' '+s[k]).join('  ')+(s.Drill?'  ⚒':'')
tip.textContent=tm<until?msg:teaching()?lessonHint():(s.hp??100)<30?'P.I.P. • Health low! Eat, use a healing salve or get away from the shardbacks.':s.zone==='village'&&s.raid==='on'?'Shardbacks are raiding Mossburrow! Space strikes with the spear · '+s.raidLeft+' left':s.air<35?'P.I.P. • Low oxygen! Return to the Hab door.':s.food<30?'P.I.P. • Eat or use the Hab!':guideActive()?guideHint():s.zone?zones[s.zone].tip:s.won?'Mycelis route ready.':s.Sprinkler&&s.Berry<2?'Sprinkler online • plant and harvest when ready.':s.Berry>=2?'Orange crates hold scrap. Mine purple crystals and craft a core.':'Blue ice → C to make water → plant and water beds in the greenhouse → harvest.'}
function tick(d){if(!panel.hidden)return;tm+=d;if(editing)return;
s.t+=d;dayTick();applyUpgrades();if((tm*2|0)!==((tm-d)*2|0))journalTick();feastTick();unlockTick();syncSpots();syncOutings();if(s.Sprinkler)irrigate();move(d);powerTick(d);guideTick();if(s.inside&&!teaching())s.air=Math.min(100,s.air+d*(s.res?.heater?24:8)*(s.up?.quarters?2:1));if(!panel.hidden||s.inside)return;tardiTick(d);
if(teaching()){s.air=s.food=s.hp=100;return}
s.air=Math.max(0,Math.min(100,s.air+d*(airHere()?24:(storm()&&s.zone!=='cave'&&!s.res?.thermal&&!s.perk?.warm&&!(s.warm>s.t)?-2:-.56)*(s.res?.tank?.5:1))));s.food=Math.max(0,s.food-d*.3*(s.res?.rations?.7:1)*(s.perk?.pack?.75:1));s.hp??=100
// Health drains while out of air or food, and slowly comes back when you're fed, breathing and out of a fight.
if(!s.air||!s.food)s.hp-=d*6;else if(tm-hurtAt>5&&s.air>20&&s.food>20)s.hp=Math.min(100,s.hp+d*1.5)
foeTick(d);fishTick(d)
if(s.hp<=0)knockedOut()
else storyTick()
}
// A frame that throws must not stop the loop (that froze the game): log it, show it, and keep going.
let frameErrors=0
function frame(t){try{soundTick();padTick(Math.min(.05,(t-(frame.at||t))/1000));frame.at=t;step(t)}catch(e){console.error(e);if(frameErrors++<3)say('P.I.P. • Glitch: '+e.message);last=t;requestAnimationFrame(frame)}}
let last=performance.now();function step(t){if(launch){launchStep(Math.min(.05,(t-last)/1000));last=t;requestAnimationFrame(frame);return}if(cut){cutStep(Math.min(.05,(t-last)/1000));last=t;draw();requestAnimationFrame(frame);return}if(reel>=0&&autoStory&&reel<story.length-1&&!document.hidden&&t>=nextPanel)advanceScene();if(panel.className!=='sheet pause'&&reel<0&&started){scanTick(Math.min(.05,(t-last)/1000));if(!panel.hidden)cropsGrow(Math.min(.05,(t-last)/1000))}if(!panel.hidden){if(panel.className==='picture live'&&reel<0){if(!s.inside)backdropTick(Math.min(.05,(t-last)/1000));else tm+=Math.min(.05,(t-last)/1000);draw()}last=t;requestAnimationFrame(frame);return}tick(Math.min(.05,(t-last)/1000));last=t;draw();hud();requestAnimationFrame(frame)}

function goalLine(){return guideActive()?guideGoal():teaching()?('PIP  /  '+tasks[s.lesson].name+'  ·  '+(requirements()||'Recover the seed case')):s.won?'✓ Free gardening':(s.Core?'✓ Core':'Build core · 5 scrap + 2 crystals')+'  /  '+Math.min(2,s.Berry)+'/2 berries → Hopper'}

// Mini-map: the area's own ground art in a framed window, with round markers, the camera's view and a pulsing you-are-here.
let fogCanvas=null
function miniMap(){
 // the canvas is cropped to fill the window, so keep the map inside the visible part
 let iw=window.innerWidth||600,ih=window.innerHeight||340,crop=Math.max(0,(600-iw/Math.max(iw/600,ih/340))/2)
 let x0=Math.round(600-crop-104),y0=32,w=98,h=69,k=w/1280,dot=(x,y,r,c)=>{oval(x0+x*k,y0+y*k,r+1,r+1,'#0a1020');oval(x0+x*k,y0+y*k,r,r,c)}
 D(x0-3,y0-3,w+6,h+6,'#0a1020');D(x0-2,y0-2,w+4,h+4,'#e9d6a6');D(x0-1,y0-1,w+2,h+2,'#0a1020')
 g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();g.imageSmoothingEnabled=true
 g.drawImage(s.zone?zoneArt[s.zone]:A.terrain,x0,y0,w,h)
 if(!s.zone)for(let [i,x,y,sz] of [[0,596,358,151],[1,740,357,171],[2,441,385,124]])if(!teaching()||i<2&&shelterReady())g.drawImage(A.props,i%3*A.props.width/3,0,A.props.width/3,A.props.height/2,x0+(x-sz/2)*k,y0+(y-sz)*k,sz*k,sz*k)
 D(x0,y0,w,h,'rgba(10,16,40,.18)')
 // uncharted ground stays dark: only what radar pylons (and your own eyes, close by) have seen is shown
 fogCanvas??=document.createElement('canvas');fogCanvas.width=w;fogCanvas.height=h
 let fc=fogCanvas.getContext('2d');fc.globalCompositeOperation='source-over';fc.fillStyle='rgba(8,12,30,.88)';fc.fillRect(0,0,w,h);fc.globalCompositeOperation='destination-out'
 for(let [a,b,r] of [...pylonsHere().map(([a,b])=>[a,b,pylonRange]),[s.x,s.y,nearRange]]){let q=fc.createRadialGradient(a*k,b*k,r*k*.7,a*k,b*k,r*k);q.addColorStop(0,'#000');q.addColorStop(1,'rgba(0,0,0,0)');fc.fillStyle=q;fc.beginPath();fc.arc(a*k,b*k,r*k,0,7);fc.fill()}
 g.drawImage(fogCanvas,x0,y0)
 for(let [a,b] of pylonsHere())dot(a,b,1.8,'#7ff3ff')
 for(let o of nodes)if(ready(o)&&o.k!=='Bed'&&o.k!=='Tardi'){if(['Ice','Scrap','Crystal'].includes(o.k)&&!charted(o.x,o.y)&&Math.hypot(o.x-s.x,o.y-s.y)>nearRange)continue;let c=zoneMapColor(o)||({Hab:W,Greenhouse:'#79e075',Ice:T,Crystal:'#dd92ff',Scrap:O,Hopper:'#ffd353',Ruin:'#c58bff',Lab:'#9fe8ff'})[o.k];if(c)dot(o.x,o.y,o.k==='Trail'?2:1.5,c)}
 for(let o of tardis)if(ready(o))dot(o.x,o.y,1.4,'#ffb08a')
 for(let f of foes)if(f.hp>0&&!f.tame)dot(f.x,f.y,f.kind==='hive'?2.4:1.4,'#ff4f7b')
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;g.strokeRect(x0+X*k+.5,y0+Y*k+.5,600*k,340*k)
 let p=(tm*1.5)%1;g.globalAlpha=1-p;g.strokeStyle='#ff4662';g.beginPath();g.arc(x0+s.x*k,y0+s.y*k,2+p*5,0,7);g.stroke();g.globalAlpha=1
 dot(s.x,s.y,2.2,'#ff4662');oval(x0+s.x*k,y0+s.y*k,1,1,W)
 g.restore()
}
