function draw(){if(s.inside)return s.inside==='greenhouse'?greenDraw():s.inside==='lab'?labDraw():homeDraw();roomOpen.hidden=true;
X=Math.max(0,Math.min(680,Math.round(s.x-300)));Y=Math.max(0,Math.min(556,Math.round(s.y-170)))
g.save();g.translate(-X,-Y);landscape()
if(walk)for(let pt of [walk,...path])oval(pt.x,pt.y,3,2,'#21889c')
let n=near()
for(let o of nodes){let {x,y,k,i}=o;if(!visibleNode(o))continue;if(!ready(o)){oval(x,y,8,2,'#97b1d7');continue}
if(k==='Tardi'||k==='Trail'||k==='Market'||k==='Board')continue
if(k==='Ruin'){if(o.id===3)drawTotemGlow(x,y);else drawRuin(x,y);continue}
if(k==='Cache'){drawCache(x,y);continue}
if(k==='Lab'){drawLab(x,y);continue}
if((teaching()||o.z==='wreck')&&k==='Scrap'){debris(x,y,false);continue}if(i<3||k==='Bed')continue;sprite('props',k==='Ice'?3:k==='Scrap'?4:5,x,y+6,34,34)}
let ts=[...tardis.filter(ready),...foes].sort((a,b)=>a.y-b.y),actor=o=>o.kind?drawFoe(o):drawTardi(o)
for(let o of ts)if(o.y<=s.y)actor(o)
if(!s.zone)drawWatcher();hero(s.x,s.y)
for(let o of ts)if(o.y>s.y)actor(o)
drawSwing();drawBubbles()
g.restore()
let night=Math.max(0,-Math.cos(s.t/150*6.28)),cave=s.zone==='cave';D(0,0,600,340,cave?'rgba(10,6,30,.5)':'rgba(19,18,92,'+night*.38+')')
for(let [u,v] of (teaching()?(shelterReady()?[[624,327]]:[]):s.zone?zoneLights():[...lamps,[624,327],[702,287],[768,287]])){let x=u-X,y=v-Y,a=g.createRadialGradient(x,y,1,x,y,55);a.addColorStop(0,cave?'#b58cff66':'#ffbb4477');a.addColorStop(1,cave?'#b58cff00':'#ffbc4400');D(x-55,y-55,110,110,a)}
if(cave){let x=s.x-X,y=s.y-Y-14,a=g.createRadialGradient(x,y,4,x,y,90);a.addColorStop(0,'#fff2d433');a.addColorStop(1,'#fff2d400');D(x-90,y-90,180,180,a)}
if(tm-hurtAt<.35)D(0,0,600,340,'rgba(255,40,70,'+(.35-(tm-hurtAt))+')')
if(storm()&&!cave)D(0,0,600,340,'#eaf6ff55')
for(let i=0;i<(pref.snow&&!cave?(storm()?440:64):0);i++)D((i*131+tm*(storm()?240:9))%600,(i*79+tm*33)%340,storm()?6:1,1,W)
if(n&&dist(n)<reach(n))label(s.x-X,s.y-Y-59,'E · '+lessonName(n))
if(teaching())beacon(lessonTarget());else if(guideActive()&&!mark&&guideStep().find?.())beacon(routed(guideStep().find()));else if(mark){let m=routed(mark);if(m)label(Math.max(40,Math.min(560,m.x-X)),Math.max(20,Math.min(319,m.y-Y-37)),'▼ '+(m===mark?(m.k==='Tardi'?m.name:m.k):lessonName(m)))}
if(pref.map){D(502,32,88,64,'#101b39d9')
for(let o of nodes)if(ready(o))D(505+o.x/16,35+o.y/16,o.i<3?5:3,3,zoneMapColor(o)||({Hab:W,Greenhouse:'#79e075',Ice:T,Crystal:'#dd92ff',Scrap:O,Hopper:'#ffd353',Bed:'#79e075',Ruin:'#c58bff',Lab:'#9fe8ff'})[o.k])
D(504+s.x/16,34+s.y/16,5,5,'#ff4662')}
clock.textContent='CRYVORA / '+(s.zone?zones[s.zone].name:'Camp').toUpperCase()
vitals.textContent='O₂ '+Math.ceil(s.air)+'%   FOOD '+Math.ceil(s.food)+'%'
goal.textContent=goalLine()
bag.textContent=['Ice','Scrap','Crystal','Seed','Water','Berry'].map(k=>k+' '+s[k]).join('  ')+(s.Drill?'  ⚒':'')
tip.textContent=tm<until?msg:teaching()?lessonHint():(s.hp??100)<30?'P.I.P. • Health low! Eat, use a healing salve or get away from the shardbacks.':s.zone==='village'&&s.raid==='on'?'Shardbacks are raiding Mossburrow! Space strikes with the spear · '+s.raidLeft+' left':s.air<35?'P.I.P. • Low oxygen! Return to the Hab door.':s.food<30?'P.I.P. • Eat or use the Hab!':guideActive()?guideHint():s.zone?zones[s.zone].tip:s.won?'Mycelis route ready.':s.Sprinkler&&s.Berry<2?'Sprinkler online • plant and harvest when ready.':s.Berry>=2?'Orange crates hold scrap. Mine purple crystals and craft a core.':'Blue ice → C to make water → plant and water beds in the greenhouse → harvest.'}
function tick(d){if(!panel.hidden)return;tm+=d;if(editing)return;
s.t+=d;move(d);guideTick();if(!panel.hidden||s.inside)return;tardiTick(d);
if(teaching()){s.air=s.food=s.hp=100;return}
s.air=Math.max(0,Math.min(100,s.air+d*(airHere()?24:(storm()&&s.zone!=='cave'?-2:-.85)*(s.res?.tank?.5:1))));s.food=Math.max(0,s.food-d*(s.built?.[1]?.27:.54));s.hp??=100
// Health drains while out of air or food, and slowly comes back when you're fed, breathing and out of a fight.
if(!s.air||!s.food)s.hp-=d*6;else if(tm-hurtAt>5&&s.air>20&&s.food>20)s.hp=Math.min(100,s.hp+d*1.5)
foeTick(d)
if(s.hp<=0)knockedOut()
}
let last=performance.now();function frame(t){if(launch){launchStep(Math.min(.05,(t-last)/1000));last=t;requestAnimationFrame(frame);return}if(reel>=0&&autoStory&&reel<5&&!document.hidden&&t>=nextPanel)advanceScene();if(!panel.hidden){if(panel.className==='picture live'&&!s.inside&&reel<0){backdropTick(Math.min(.05,(t-last)/1000));draw()}last=t;requestAnimationFrame(frame);return}tick(Math.min(.05,(t-last)/1000));last=t;draw();hud();requestAnimationFrame(frame)}

function goalLine(){return guideActive()?guideGoal():teaching()?('PIP  /  '+tasks[s.lesson].name+'  ·  '+(requirements()||'Recover the seed case')):s.won?'✓ Free gardening':(s.Core?'✓ Core':'Build core · 5 scrap + 2 crystals')+'  /  '+Math.min(2,s.Berry)+'/2 berries → Hopper'}
