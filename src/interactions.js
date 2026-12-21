function action(o){
if(teaching()&&lessonInteract(o))return
if(mark===o)mark=null
let k=o.k,i=o.i
if(k==='Ruin')return readRuin(o)
else if(k==='Trail')return travel(o)
else if(k==='Tardi')return talkTardi(o)
else if(k==='Cache')return openCache()
else if(k==='Market')return openMarket()
else if(k==='Board')return questBoard()
else if(k==='Lab')return labAction()
else if(k==='Hab')return crossDoor(true)
else if(k==='Greenhouse')return enterGreenhouse()
else if(k==='Hopper'){if(s.won)return openBox('✦  Hopper','Fuelled, sealed and ready. P.I.P. is already strapped in.',[['Launch',startLaunch],['Not yet']]);if(!s.res?.hull)return say('Hull breached. Research the Hopper hull study at the laboratory first.');if(!s.Core||s.Berry<2)return say('Requires 1 core and 2 Frostberries. Press C to fabricate.');s.Core--;s.Berry-=2;s.won=true;openBox('✦  Hopper online','P.I.P. • “Two berries aboard. One for you, one for scientific observation.”<br><br>The Hopper is repaired and fuelled. Ready for liftoff?',[['Launch',startLaunch],['Keep gardening']])}
else{s[k]+=1+s.Drill;s.resp[i]=s.t+30;say('+'+(1+s.Drill)+' '+k)}
save()}
function act(){if(panel.hidden){if(s.inside)return s.inside==='greenhouse'?greenAction():s.inside==='lab'?labActionInside():homeAction();let o=near();if(o&&dist(o)<reach(o))action(o);else say('Move closer with WASD.')}}
