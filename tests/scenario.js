
function report(v){console.log(v);process.exit(v.startsWith('PASS ')?0:1)}
window.onerror=(m,u,l)=>report(m+' line '+l)
let logs=[]
let testing=setInterval(()=>{
 if(!started)return
 clearInterval(testing)
 function click(n){let el=[...panel.querySelectorAll('button')].find(e=>e.title===n||e.textContent===n);if(!el)throw Error('missing '+n);el.click();logs.push(n)}
 function key(k){onkeydown({key:k,preventDefault(){}})}
 function check(v,t){if(!v)throw Error(t)}
 try{
 
 click('New Journey');click('Portrait 3');click('Lavender');click('Begin journey')
 check(reel===0&&s.Seed===0,'intro')
click('Next  ›');click('Next  ›');check(s.scene===2,'page')
activate(0,readSlot(0).data,readSlot(0).raw,false)
check(reel===2,'continue panel')
click('Pause');click('‹ Back');click('Auto play')
while(reel>=0)advanceScene()
check(s.lesson==='pod'&&!shelterReady()&&panel.hidden,'crash')
key('e');click('Recover seeds');check(s.Seed===4,'seeds')
function approach(o){
 check(o,'no target')
 let start=tile(s.x,s.y),end=tile(o.x,o.y),q=[start],prev=new Map([[start,null]])
 for(let v of q){if(v===end)break;for(let j of [1,-1,40,-40])if(!blocks.has(v+j)&&!prev.has(v+j)&&v+j>=0&&v+j<1120){q.push(v+j);prev.set(v+j,v)}}
 check(prev.has(end),'unreachable '+o.i)
 let trail=[]
 for(let v=end;v!=null;v=prev.get(v))trail.unshift(v)
 for(let v of trail){
 for(let axis of ['x','y']){
 let delta=(axis==='x'?cx(v):cy(v))-s[axis],k=axis==='x'?delta>0?'d':'a':delta>0?'s':'w'
 key(k)
 for(let n=0;n<40&&Math.abs(delta)>0.05;n++){
 tick(Math.min(.04,Math.abs(delta)/(storm()?60.18:102)))
 delta=(axis==='x'?cx(v):cy(v))-s[axis]
 }
 onkeyup({key:k});check(Math.abs(delta)<.1,'walk '+v)
 }
 }
 draw();check(near()===o,'interact');key('e')
}
for(let phase of ['habitat','greenhouse']){
 check(s.lesson===phase,'phase')
 for(let j=0;missingMaterials().length&&j<9;j++){approach(lessonTarget());check(panel.hidden,'harvest')}
 check(!missingMaterials().length,'cost')
 approach(lessonTarget());click('Build '+tasks[phase].name)
 click(phase==='habitat'?'Find greenhouse materials':'Start gardening')
 if(phase==='habitat'){
 check(s.Scrap===0&&s.Crystal===0,'hab cost')
 key('e');check(s.inside,'walk inside '+[s.x,s.y,near().i,panel.hidden,s.lesson,msg]);key('e');check(!s.inside,'walk out')
 returnToMenu();click('Continue');click('Resume Journey 1');check(s.lesson==='greenhouse'&&reel<0,'resume')
 }
}
check(!teaching()&&s.built[0]&&s.Seed===4&&s.Ice===0,'greenhouse')
key('e');check(s.plots[2]===-1,'plant')
key('Escape');click('Replay intro');click('End replay');check(s.plots[2]===-1,'replay')
key('Escape');returnToMenu();click('New Journey');click('Begin journey');click('Skip intro');check(s.lesson==='pod','skip')
let legacy=fresh();legacy.Berry=15
let raw=storeSlot(2,null,legacy);activate(2,legacy,raw,false);check(!teaching()&&s.Berry===15&&reel<0,'legacy')



 draw();report('PASS '+logs.join(' '))
 }catch(e){report(logs.join(' ')+' ERROR '+e.stack)}
},200)

