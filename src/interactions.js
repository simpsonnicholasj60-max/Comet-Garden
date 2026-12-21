function action(o){
if(teaching()&&lessonInteract(o))return
if(mark===o)mark=null
let k=o.k,i=o.i,p=s.plots[i]
if(k==='Hab')return crossDoor(true)
else if(k==='Hopper'){if(s.won)return say('Route plotted. Free gardening mode.');if(!s.Core||s.Berry<2)return say('Requires 1 core and 2 Frostberries. Press C to fabricate.');s.Core--;s.Berry-=2;s.won=true;openBox('✦  Hopper online','P.I.P. • “Two berries aboard. One for you, one for scientific observation.”<br><br>Mycelis route plotted. Cryvora mission complete! This prototype ends before departure.',[['Keep gardening']])}
else if(k==='Bed'){if(p===undefined){if(!s.Seed)return say('Harvest a planted bed for more seeds.');s.Seed--;s.plots[i]=s.Sprinkler?s.t+growth():-1;say(s.Sprinkler?'Planted and irrigated!':'Planted! Interact again to water.')}
else if(p===-1){if(!s.Water)return say('Gather blue ice, then craft water with C.');s.Water--;s.plots[i]=s.t+growth();say('Watered • ripe when ready.')}
else if(p>s.t)say('Growing • '+Math.ceil(p-s.t)+'s left')
else{delete s.plots[i];s.Berry+=s.built?.[2]?6:3;s.Seed+=2;say('Harvest • berries and +2 seeds')}}
else{s[k]+=1+s.Drill;s.resp[i]=s.t+30;say('+'+(1+s.Drill)+' '+k)}
save()}
function act(){if(panel.hidden){if(s.inside)return homeAction();let o=near();if(o&&dist(o)<33)action(o);else say('Move closer with WASD.')}}
