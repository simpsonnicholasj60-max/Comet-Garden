function action(o){
if(teaching()&&lessonInteract(o))return
if(mark===o)mark=null
let k=o.k,i=o.i
if(o.act)return o.act(o)
if(k==='Ruin')return readRuin(o)
else if(k==='Trail')return travel(o)
else if(k==='Tardi')return talkTardi(o)
else if(k==='Cache')return openCache()
else if(k==='Market')return openMarket()
else if(k==='Board')return questBoard()
else if(k==='Lab')return labAction()
else if(k==='Hab')return crossDoor(true)
else if(k==='Greenhouse')return enterGreenhouse()
else if(k==='Hopper')hopperMenu()
else if(k==='Shop')return shopAction()
else{let d=worn('Drill')&&useDrill()?1:0,n=1+d+(d&&s.res?.bit?1:0);s[k]+=n;s.resp[i]=s.t+30;sfx(d?'drill':'gather');say('+'+n+' '+k+(worn('Drill')&&!d?' (by hand)':''))}
save()}
function act(){if(panel.hidden){if(s.inside)return s.inside==='greenhouse'?greenAction():s.inside==='lab'?labActionInside():s.inside==='shop'?shopActionInside():homeAction();let o=near();if(o&&dist(o)<reach(o))action(o);else say('Move closer with WASD.')}}
