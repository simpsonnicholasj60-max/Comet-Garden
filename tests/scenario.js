
function report(v){console.log(v);process.exit(v.startsWith('PASS ')?0:1)}
window.onerror=(m,u,l)=>report(m+' line '+l)
let logs=[]
let testing=setInterval(()=>{
 if(!started)return
 clearInterval(testing)
 function click(n){let el=[...panel.querySelectorAll('button')].find(e=>e.title===n||e.textContent===n);if(!el)throw Error('missing '+n);el.click();logs.push(n)}
 function key(k){onkeydown({key:k,preventDefault(){}})}
 function check(v,t){if(!v)throw Error(t)}
 function watch(){for(let n=0;cut&&n<900;n++){cutNext();cutStep(.05);draw()}check(!cut,'scene ended')}
 const adv=()=>{tick(.01);if(!panel.hidden&&!cut)closeView();tick(.01);watch()}
 try{
 
 click('New Journey');click('Male');click('Mohawk hair');click('Full beard');click('Green eyes');click('Curls hair');click('Teal hair color');click('Alien');click('Axolo · Frilled swimmers');click('Gold Axolo');click('Human');click('Lavender suit');click('Sky scarf');click('Flip view');click('Begin journey')
 check(reel===0&&s.Seed===0,'intro')
click('Next  ›');click('Next  ›');check(s.scene===2,'page')
activate(0,readSlot(0).data,readSlot(0).raw,false)
check(reel===2,'continue panel')
click('Pause');click('‹ Back');click('Auto play')
while(reel>=0)advanceScene()
check(panel.className==='sheet brief','briefing');click('Controls ›');click('Begin survival ›')
 const quiet=()=>{s.seen={...s.seen,open_journal:1,open_lexicon:1,open_machines:1,open_fishing:1,feast:1}};quiet()
check(s.lesson==='pod'&&!shelterReady()&&panel.hidden,'crash')
check(s.zone==='wreck'&&s.Seed===0&&s.tower===undefined&&!visibleNode(trailTo('')),'empty start at wreck')
approach(cache);watch();check(s.Seed===0&&s.tower===0&&s.Drill===1&&s.lesson==='hopper'&&s.cuts.pod,'escape pod')
check(lessonTarget()===trailTo(''),'route to camp');approach(trailTo(''));check(!s.zone,'at camp')
check(lessonTarget()===nodes[1]&&hopDone()===0,'to the hopper');approach(nodes[1]);watch();check(s.lesson==='habitat'&&hopDone()===1,'hopper dug out')
function approach(o){
 check(o,'no target')
 let start=tile(s.x,s.y),end=tile(o.x,o.y),q=[start],prev=new Map([[start,null]])
 for(let v of q){if(v===end)break;for(let j of [1,-1,40,-40])if(!(s.zone?zoneBlocks[s.zone]:blocks).has(v+j)&&(v+j===end||!blockedOutside(cx(v+j),cy(v+j))&&!shapeBlock(cx(v+j),cy(v+j)))&&!prev.has(v+j)&&v+j>=0&&v+j<1120){q.push(v+j);prev.set(v+j,v)}}
 check(prev.has(end),'unreachable '+o.i)
 let trail=[]
 for(let v=end;v!=null;v=prev.get(v))trail.unshift(v)
 for(let v of trail){
 for(let axis of ['x','y']){
 let delta=(axis==='x'?cx(v):cy(v))-s[axis],k=axis==='x'?delta>0?'d':'a':delta>0?'s':'w'
 key(k)
 for(let n=0;n<40&&Math.abs(delta)>0.05;n++){
 tick(Math.min(.04,Math.abs(delta)/(storm()?60.18:102)));if(cut){watch();key(k)}
 delta=(axis==='x'?cx(v):cy(v))-s[axis]
 }
 onkeyup({key:k});check(Math.abs(delta)<.1,'walk '+v+' '+panel.hidden+' '+view+' '+JSON.stringify(s.seen)+' '+JSON.stringify(s.met))
 }
 }
 draw();if(o.k){check(near()===o,'interact');key('e')}
}
for(let phase of ['habitat','greenhouse']){
 check(s.lesson===phase,'phase')
 for(let j=0;missingMaterials().length&&j<9;j++){approach(lessonTarget());check(panel.hidden,'harvest')}
 check(!missingMaterials().length,'cost')
 check(lessonTarget()===null,'no site marker');let spot=placeDefaults[phase==='habitat'?'hab':'green'];s.x=spot[0];s.y=spot[1]+14;draw();key('b');check(placing,'placing');check(placeOk(placing.k,placeSpot()),'spot ok');key('e');check(!placing,'placed')
 if(phase==='habitat')click('Find greenhouse materials');else watch()
 if(phase==='habitat'){
 check(s.Scrap<2&&s.Crystal===0,'hab cost')
 key('e');check(s.inside,'walk inside '+[s.x,s.y,near().i,panel.hidden,s.lesson,msg]);key('e');check(!s.inside,'walk out')
 returnToMenu();click('Continue');click('Resume Journey 1');check(s.lesson==='greenhouse'&&reel<0,'resume')
 }
}
check(!teaching()&&s.Seed===0&&s.Ice===0&&s.guide===0&&s.cuts.greenhouse,'greenhouse');s.Seed=4
approach(nodes[2]);check(s.inside==='greenhouse','enter greenhouse')
tick(.01);watch();check(s.guide===1&&s.cuts.ash,'seed case')
draw();check(greenTarget()==='Exit','greenhouse exit zone')
key('w');for(let n=0;n<60&&s.y>233;n++)tick(.04);onkeyup({key:'w'});check(Math.abs(s.y-232)<4,'aisle '+s.y)
key('a');for(let n=0;n<200&&s.x>92;n++)tick(.04);onkeyup({key:'a'});check(s.x<96&&s.x>80,'walk west '+s.x)
key('w');tick(.01);onkeyup({key:'w'});draw();check(greenTarget()?.id===2,'target bed')
key('e');check(s.plots[2]===-1&&s.Seed===3,'plant');key('e');check(s.plots[2]===-1,'no water yet')
s.Ice=1;s.x=300;s.y=186;draw();check(greenTarget()==='Tank','tank');key('e');click('Melt 1 ice');check(s.Water===2&&s.Ice===0,'melt')
s.x=91;s.y=232;up=true;side=false;key('e');check(s.plots[2]>s.t,'water');s.plots[2]=s.t;key('e');check(s.Berry===3&&s.Seed===5,'harvest')
key('e');check(s.plots[2]===-1,'replant')
delete s.plots[2];s.Seed++;s.GlowSeed=1;s.Water=1;key('e');click('Glowcap ×1 · 3m 00s');check(s.crop?.[2]==='Glowcap'&&s.GlowSeed===0&&s.plots[2]===-1,'plant glowcap')
key('e');check(s.plots[2]>s.t+170,'glowcap grows 3 min');s.plots[2]=s.t;key('e');check(s.Glowcap===3&&s.GlowSeed===2&&!s.crop[2]&&s.plots[2]===undefined,'harvest glowcap')
s.food=40;s.air=50;closeView();eat('Glowcap');check(s.Glowcap===2&&s.food===60&&s.air===85,'eat glowcap');delete s.seen?.eat
key('e');click('Frostberry ×'+s.Seed+' · 1m 30s');check(s.plots[2]===-1&&!s.crop[2],'replant berry');s.Water=1
returnToMenu();click('Continue');click('Resume Journey 1');check(s.inside==='greenhouse'&&greenStand(s.x,s.y),'resume greenhouse')
s.x=300;s.y=312;key('e');check(!s.inside&&near()===nodes[2],'leave greenhouse')
tick(.01);check(s.guide===1&&visibleNode(ruin),'to the ruin '+s.guide)
approach({x:ruin.x,y:ruin.y+40});adv();check(s.guide===2&&s.glyphs>=1&&s.cuts.ruin,'ruin scene '+s.guide)
approach(trailTo('village'));adv();check(s.zone==='village'&&s.guide===3&&s.gifts['Elder Oolu']&&s.cuts.village&&panel.hidden,'village scene '+s.guide)
check(!blocked(s.x,s.y)&&!visibleNode(ruin)&&visibleNode(tardis[0]),'zone nodes')
s.air=50;s.x=spring.x;s.y=spring.y+52;tick(.5);check(s.air>50,'spring air')
for(let n=0;n<200;n++)tick(.05);check(tardis.every(o=>!inZone(o)||!blocked(o.x,o.y)),'tardis stay clear')
let home=tardis.map(o=>[o.x,o.y]);for(let o of tardis)o.x=o.y=5000
approach(trailTo(''));adv();check(!s.zone&&panel.hidden&&s.guide===4&&s.cuts.promise,'chapter 5 '+s.guide);tardis.forEach((o,j)=>[o.x,o.y]=home[j])
tick(.01);check(s.guide===5,'planted '+s.guide);s.plots[2]=s.t+30;tick(.01);check(s.guide===6,'watered')
s.Scrap=0;s.Crystal=0;check(s.tower===0,'tower damaged');key('g');check(view==='inventory'&&!panel.hidden,'equipment');repairTower(false);check(!s.tower,'tower cost')
s.Scrap=2;s.Crystal=1;repairTower(false);check(s.tower===1&&s.Scrap===0,'tower repaired');closeView()
tick(.01);check(s.guide===7&&s.mapBroken,'to the wrist map');s.Scrap=2;s.Ice=2;repairMap();closeView();tick(.01);check(!s.mapBroken&&s.guide===8,'map repaired')
s.Berry=Math.max(1,s.Berry);tick(.01);check(s.guide===9,'harvested');let t0=s.t;playCut('night');check(cut&&s.t===t0,'night falls first');watch();check(s.t>t0&&s.cuts.night,'morning after the fade');adv();check(s.guide===10,'slept')
adv();check(s.guide===11&&s.cuts.tablet,'tablet')
const atOolu=()=>{let o=tardis.find(o=>o.name==='Elder Oolu');Object.assign(s,{zone:'village',inside:false,deep:0,x:o.x,y:o.y+40});foeArea=null}
atOolu();adv();check(s.guide===12&&s.Spear>=1&&hotbar().includes('Spear'),'spear '+s.guide)
Object.assign(s,{zone:'cave',deep:0,x:656,y:740});foeArea=null;adv();check(s.guide===13&&s.cuts.cave&&!alive().length,'cave, empty '+alive().length)
s.caveMined=3;adv();check(s.ambush==='on'&&s.guide===14,'ambush');tick(.01);check(alive().length===5,'ambushers '+alive().length)
for(let f of alive())killFoe(f);check(s.ambush==='done','fought off');adv();check(s.guide===15&&s.cuts.splinter,'splinter')
atOolu();s.Crystal=3;adv();check(s.guide===16&&s.cuts.friend,'friend')
Object.assign(s,{zone:undefined,x:nodes[1].x,y:nodes[1].y+40});adv();check(s.guide===17&&s.cuts.match,'match '+s.guide)
check(!visibleNode(labNode)&&!s.lab&&labVisible(),'lab placeable')
s.Scrap=4;s.Crystal=2;s.x=placeDefaults.lab[0];s.y=placeDefaults.lab[1]+14;draw();key('b');check(placing?.k==='lab'&&placeOk('lab',placeSpot()),'lab spot');key('e');click('Got it');check(s.lab&&s.Scrap===0,'lab built')
tick(.01);check(s.guide===18,'to the lab');key('e');check(s.inside==='lab','enter lab');adv();check(s.guide===19&&s.splinterOut,'lab scene '+s.guide)
s.x=482;s.y=220;draw();check(labTarget()==='Analyzer','analyzer zone');s.Ice=1;key('e');click('Scan 1 blue ice');check(s.scan?.k==='Ice'&&!s.Ice&&!s.analyzed?.Ice,'scan started');scanTick(19);check(!s.analyzed?.Ice,'scan running');scanTick(2);check(s.analyzed.Ice&&!s.scan,'analyze');closeView()
tick(.01);s.x=112;s.y=214;draw();check(labTarget()==='Research','research zone');key('e')
click('Ice cleats');s.Scrap=2;s.Ice=2;click('Research');check(s.res.cleats&&!s.Scrap,'study');click('Thermal lining');check(treeSel==='thermal','tree node');closeView()
tick(.01);check(visibleNode(ruin),'ruin shown')
returnToMenu();click('Continue');click('Resume Journey 1');check(s.inside==='lab'&&labStand(s.x,s.y),'resume lab')
s.x=300;s.y=314;key('e');check(!s.inside&&near()===labNode,'leave lab')
for(let z of ['glacier','wreck']){approach(trailTo(z));check(s.zone===z,z);let o=nodes.find(o=>o.z===z&&o.k!=='Trail'&&o.k!=='Tardi');approach(trailTo(''));check(!s.zone,'from '+z)}
approach(trailTo('wreck'));approach(cache);check(panel.hidden&&s.seen.cache,'hold empty')
let r2=nodes.find(o=>o.k==='Ruin'&&o.id===2);mark=r2;draw();check(routed(mark)===trailTo(''),'route home')
returnToMenu();click('Continue');click('Resume Journey 1');check(s.zone==='wreck','resume in area')
approach(trailTo(''))
s.Core=1;s.Berry=2;s.Scrap=7;s.Crystal=3;s.Ice=1;delete s.res.hull;approach(nodes[1]);check(!s.won&&!panel.hidden&&hopDone()===1,'hull needed');click('Back');s.res.hull=true;key('e')
click(hopSteps[1][0]);check(hopDone()===2&&!hopReady(2),'fin needs a prism');s.Prism=1;s.Battery=2;s.Chart=1;s.Stew=1;s.Broth=1;s.Roast=1;s.bur={spring:true};closeView();key('e')
click(hopSteps[2][0]);check(hopDone()===3&&!hopReady(3)&&!s.won,'story repairs');closeView()
s.Berry=3;atOolu();adv();check(s.guide===20&&s.words.oolu&&s.Berry===0,'neighbors '+s.guide)
s.bur={...s.bur,spring:true};tick(.01);check(s.guide===21,'spring restored')
for(let n=0;n<12;n++)s.words['w'+n]=1;adv();check(s.guide===22&&s.words.vash,'vash')
adv();check(s.raid==='on'&&s.guide===23&&!s.lent,'raid starts');tick(.01);check(alive().length===4,'raiders '+alive().length)
for(let f of alive())killFoe(f);check(s.raid==='done','raid over');adv();check(s.guide===24&&s.cuts.forgive,'forgive')
Object.assign(s,{zone:undefined,x:ruin.x,y:ruin.y+40});draw();check(storyActors().length===1,'oolu at the ruin');adv();check(s.guide===25,'remember')
Object.assign(s,{zone:'glacier',x:marksNode.x,y:marksNode.y+40});check(visibleNode(marksNode),'ship marked');adv();check(s.guide===26&&s.Chart===1,'star chart')
Object.assign(s,{zone:'cave',deep:0,x:heartNode.x,y:heartNode.y+80});foeArea=null;adv();check(s.guide===27,'hollow '+s.guide);tick(.01);check(foes.length===6&&foes.every(f=>f.tame==='circle')&&!alive().length,'circling')
s.heat=90;s.overheat=false;drillHeart();watch();check(s.cuts.snow&&!s.overheat,'snow')
for(let n=0;n<20&&!s.heartOut;n++){s.heat=0;s.overheat=false;drillHeart()}check(s.heartOut,'heart out');adv();check(s.hive==='done'&&s.guide===28&&s.cuts.rebuild,'calm '+s.guide)
foeArea=null;tick(.01);check(foes.length&&foes.every(f=>f.tame==='calm'),'calm diggers')
s.bur={spring:true,garden:true,market:true,guard:true,hall:true};tick(.01);check(s.guide===29,'rebuilt')
atOolu();while(dayFrac()<.6)s.t+=10;s.feastDay=dayNo();adv();check(s.guide===30&&s.cuts.feast,'feast '+s.guide)
s.t+=dayLen;Object.assign(s,{zone:'cave',x:heartNode.x,y:heartNode.y+80});adv();check(s.garden===2&&s.guide===31&&s.cuts.engine,'garden '+s.guide)
Object.assign(s,{zone:undefined,x:nodes[1].x,y:nodes[1].y+40});adv();check(s.won&&s.guide===32&&hopDone()===6,'everybody '+s.guide)
check(guideActive()&&guideStep().name==='Say goodbye','last chapter')
key('Escape');click('Field manual');click('Controls');click('Back');closeView()
key('Escape');click('Replay intro');click('End replay');check(s.plots[2]!=null,'replay')
key('Escape');returnToMenu();click('New Journey');click('Begin journey');click('Skip intro');check(s.lesson==='pod','skip');quiet()
let legacy=fresh();legacy.Berry=15
let raw=storeSlot(2,null,legacy);activate(2,legacy,raw,false);check(!teaching()&&s.Berry===15&&reel<0,'legacy');quiet()
check(s.storyV===1&&s.guide===1,'old save joins the story '+s.guide);s.guide=storySteps.length



 closeView();s.Berry=1;s.food=50;s.hot=0;key('1');check(s.Berry===0&&s.food>50,'hotbar eat')
 s.Ice=1;s.Water=0;key('4');check(s.hot===3&&s.Ice===1,'hotbar select');key('4');check(s.Ice===0&&s.Water===2,'hotbar melt')
 key('i');check(view==='inventory'&&!panel.hidden,'inventory');key('i');check(panel.hidden,'inventory toggle')
 key('c');check(view==='crafting','crafting');click('Craft');key('c');check(panel.hidden,'crafting toggle');hud()
 // Mossburrow: quest stone, raid, borrowed spear, the hollow, market, health and the bag
 for(let o of tardis)o.x=o.y=5000
 Object.assign(s,{tower:1,Ice:3,zone:'village',x:board.x,y:board.y});resetFoes()
 action(board);click('Accept · Ice for the spring');click('Complete · Ice for the spring');check(s.quests.spring==='done'&&s.Salve===1&&s.words['hhsu-ka'],'quest done')
 click('Back to the stone');closeView();check(!s.raid,'no raid from quests')
 s.hp=100;hurt(30,{x:s.x,y:s.y+5});check(s.hp===70,'hurt');s.hp=0;tick(.01);check(s.zone==='village'&&s.hp===60&&!panel.hidden,'knocked out');click('Get up')
 action(board);check(!panel.querySelectorAll('button').some(b=>b.textContent.includes('lost little')),'lost quest locked');click('Back')
 s.Scrap=2;action(market);click('2 scrap → 1 Frostberry seed');check(s.traded===1&&s.Scrap===0,'trade');click('Leave the stall')
 s.hot=0;hotbar()[0]='Salve';s.hp=40;key('1');check(s.hp===90&&s.Salve===0,'salve')
 s.words={a:1,b:2,c:3,d:4,e:5,f:6};s.quests.lost='on';approach(trailTo(''));approach(trailTo('glacier'));let kid=tardis.find(o=>o.name==='Lost little one');check(visibleNode(kid),'lost kid');action(kid);check(s.found,'found');closeView()
 s.Shard=2;key('i');click('Ores');check(['Ice','Scrap','Crystal','Shard'].includes(item),'ores tab '+item);click('All');backdropTick(.05)
 key('i');let bag=bagLayout(),k0=bag[0];cellClick(0);check(item===k0,'select cell');moveFrom=0;cellClick(24);check(bagLayout()[24]===k0&&!bagLayout()[0],'move item')
 hotbar()[2]=null;setHotbar(2,k0);check(hotbar()[2]===k0,'hotbar add');setHotbar(2,k0);check(hotbar()[2]===null,'hotbar remove');closeView();s.hot=2;key('3');hud()
 s.inside=true;s.Ice=2;s.stash={};chest();click('Store Ice');check(s.stash.Ice===2&&!s.Ice,'store');click('Take Ice');check(s.Ice===2&&!s.stash.Ice,'take');closeView();s.inside=false
 s.MossCake=0;hotbar()[3]='MossCake';hud();check(!hotbar().includes('MossCake'),'used up leaves hotbar');s.Salve=0;hud();s.Salve=1;hud();check(hotbar().includes('Salve'),'new item joins hotbar')
 // Days, letters, requests, friendship, burrows, deep hollow, machines, fishing, events
 closeView();Object.assign(s,{zone:undefined,inside:false,seen:{...s.seen,village:1}});s.t=dayLen*3+1;s.dayNo=2;tick(.01)
 check(s.dayNo===3&&s.wx&&s.story?.neighbors==='mail'&&s.req,'new day '+JSON.stringify(s.wx));click('Let’s go')
 key('l');check(panel.querySelectorAll('button').some(b=>b.textContent.includes('Read')),'quest log');click('✉ Read · Eight-legged neighbours');check(s.story.neighbors==='on'&&s.pin==='story:neighbors','letter read');click('Got it')
 hud();check(hudParts.pin&&hudParts.pinText.includes('villagers'),'pinned '+hudParts.pinText)
 let oolu=tardis.find(o=>o.name==='Elder Oolu');s.zone='village';s.Stew=1
 for(let n of ['Elder Oolu','Spring keeper','Shell guard','Crystal carver','Tikka']){talkTardi(tardis.find(o=>o.name===n));closeView()}
 storyTick();check(s.story.neighbors==='done'&&s.GlowSeed>=3,'letter done');closeView()
 talkTardi(oolu);click('Give a gift');click('Snowroot stew ×1');check(fp('Elder Oolu')===100&&!s.Stew,'gift '+fp('Elder Oolu'));closeView()
 s.fr['Elder Oolu']=510;talkTardi(oolu);check(s.seenH['Elder Oolu2']&&s.MelonSeed>0,'heart scene');closeView()
 talkTardi(oolu);check(layout().some(o=>pieces[o.id][0]==='Story screen'&&o.packed),'furniture gift');closeView();s.inside=true;editRoom(false);s.inside=false
 rollRequest(dayNo());s.req.kind='deliver';s.req.item='Glowcap';s.req.n=2;s.req.from='Tikka';s.req.accepted=true;s.Glowcap=2
 check(reqText(s.req).length>5,'req text');talkTardi(tardis.find(o=>o.name==='Tikka'));click('Hand over 2 glowcap');check(s.req.done&&!s.Glowcap,'request done');closeView()
 Object.assign(s,{Ice:10,Emberpod:3,Crystal:5});talkTardi(oolu);click('Restore Mossburrow');click('Give to the spring basin');check(burDone('spring')&&airHere(),'spring basin');closeView()
 s.zone='cave';s.hive='done';enterDeep(1);check(s.deep===1&&foes.length>=3,'deep 1 '+foes.length);for(let f of foes)killFoe(f);check(s.deepClear[1]===dayNo(),'deep cleared');enterDeep(1);check(!alive().length,'stays clear today')
 s.deepClear[1]=-1;enterDeep(3);check(foes.some(f=>f.kind==='spit')&&foes.some(f=>f.kind==='burrow'),'new foes');for(let n=0;n<40;n++)foeTick(.05);enterDeep(0);check(!s.deep,'back up')
 s.zone=undefined;s.x=500;s.y=600;s.Scrap=9;s.Ice=4;buildMachine('jar');check(s.mach?.jar,'jar built');s.Berry=3;useMachine('jar');check(s.mach.jar.load,'jar loaded');s.t=dayLen*5+1;tick(.01);closeView();check(s.mach.jar.ready,'jar ready');useMachine('jar');check(s.Jam===2,'jam')
 s.zone='glacier';s.Rod=1;s.x=holeNode.x-30;s.y=holeNode.y;fish();check(fishFrame()>=1&&fishFrame()<=8&&face===1,'cast pose');fishing.wait=0;fishTick(.01);fish();check(fishing?.reel&&fishFrame()>=13&&fishFrame()<=16,'reeling pose');let rr=fishing.reel,FF=fishKinds[rr.k];fishTick(.1);check(rr.ang>0,'needle sweeps');for(let n=0;n<100;n++){let a2=n/100;if(rr.spots.every(q=>Math.abs(wrap1(a2-q.a+.5)-.5)>FF.width))rr.ang=a2}rr.cool=0;reelTap();check(rr.line<1,'miss strains line');rr.cool=0;rr.pull=.8;rr.ang=wrap1(rr.spots[0].a+rr.spots[0].c);reelTap();check(rr.flash>0||!fishing,'sweet spot hit');check(['Frostfin','Glassfish','Auroraeel'].some(k=>s[k]>0),'caught a fish');check(fishFrame()>=17,'landing pose')
 s.nextEvent=0;let news=[];eventsMorning(9,news,false);check(s.event&&news.length,'event '+s.event?.kind);s.zone=undefined
 s.Snowroot=1;s.inside=true;homeAction();closeView();s.inside=false
 {let keep=s.plots;s.plots={};check(ghPlots().length===3,'greenhouse starts with one row');s.plots={30:-1};check(ghPlots().length===9,'old crops keep their row');s.plots=keep}
 s.inside='lab';s.lab=true;Object.assign(s,{Scrap:20,Crystal:9,Glowcap:2,Ice:9});workbench();check(view==='bench','workbench');click('Greenhouse');click('INSTALL');check(s.up?.green&&growth(ghIds[0])<90,'upgrade');{let keep=s.plots;s.plots={};check(ghPlots().length===6,'greenhouse upgrade adds a row');s.plots=keep}click('Purifier');click('INSTALL');check(recipes[0][1]===4,'purifier')
 s.Scrap=9;s.Shard=3;s.Carbine=0;check(makeRecipe(4,1)&&s.Carbine===1,'carbine at lab bench');closeView();s.inside=false
 s.inside='lab';check(!labStand(300,180)&&labStand(300,206)&&(s.x=300,s.y=204,labTarget()==='Bench'),'bench at back wall');s.inside=false
 atlas();check(view==='journal','field journal');click('🌱 Plants');check(journalTab==='flora','plants page');lexiconScreen();check(journalTab==='lexicon'&&vocab().length>=35,'lexicon '+vocab().length);closeView()
 s.Stew=2;s.Ice=3;s.inside=true;chest('','fridge');click('Store Stew');check(s.fridge.Stew===2&&!s.Stew,'fridge food');check(!panel.querySelectorAll('button').some(b=>(b.title||'')==='Store Ice'),'fridge no ice');closeView();s.inside=false
 startLaunch();check(launch&&s.launched,'launch');for(let n=0;n<330&&launch;n++)launchStep(.05);watch();check(!launch&&view==='starmap'&&!panel.hidden,'star map')
 const txt=()=>[...panel.querySelectorAll('*')].map(e=>e.textContent||'').join(' ');check(txt().includes('YOUR TIME ON CRYVORA'),'recap');click('See the star chart ›');check(txt().includes('Your next stop'),'mycelis teaser')
 click('Ferron');check(txt().includes('forges'),'ferron teaser');click('END OF THE DEMO · WHAT COMES NEXT ›');check(txt().includes('THANK YOU FOR PLAYING'),'last message');click('‹ Star chart')
 click('‹ Back to Cryvora');check(panel.hidden&&!s.zone,'back from star map')
 // Farewell before launch, once
 s.bye=false;closeView();launchOrFarewell();check(farewellOn,'farewell gathers');watch();click('Launch');watch();check(launch&&s.bye&&!farewellOn,'farewell launch');launch=null;closeView()
 // Restored burrows and the feast draw, and the villagers gather
 s.bur={spring:true,garden:true,market:true,guard:true,hall:true};Object.assign(s,{zone:'village',inside:false});s.seen.feast=false;s.feastDay=dayNo();s.t=Math.floor(s.t/dayLen)*dayLen+dayLen*.8;feastTick();check(feastNow()&&panel.hidden,'feast scene '+[feastNow(),panel.hidden,placing,s.inside,s.zone,txt().slice(0,80)]);closeView()
 let vg=tardis.filter(o=>o.z==='village');check(vg.every(o=>Math.hypot(o.x-feastFire.x,o.y-feastFire.y)<130),'feast ring');check(restoreLights().length>=7,'restored lights');s.feastDay=null;s.t=Math.floor(s.t/dayLen)*dayLen+dayLen*.2;draw();check(shapeBlock(stall2At.x,stall2At.y-22),'stall blocks')
 // Systems unlock one at a time
 let sm=s.met;s.met={};s.seen.journal=false;check(!unlocked('journal'),'journal locked');s.met={tardi:1};check(unlocked('journal'),'journal open');s.met=sm
 // Controller: A presses the highlighted button in a menu
 let pressed=0;openBox('Pad test','',[['One',()=>{pressed=1}]]);let btn=[{pressed:false,value:0}];let gp={connected:true,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
 navigator.getGamepads=()=>[gp];padTick(.016);gp.buttons[0].pressed=true;padTick(.016);check(pressed===1,'pad A');gp.buttons[0].pressed=false;padTick(.016);closeView()
 gp.axes[0]=1;padTick(.016);check(keys.d,'pad move');gp.axes[0]=0;padTick(.016);check(!keys.d,'pad stop');navigator.getGamepads=()=>[]
 {let k={zone:s.zone,inside:s.inside,x:s.x,y:s.y,wx:s.wx,clock:s.clock},want=(o,n)=>{Object.assign(s,o);check(trackFor()===n,'track '+n+' got '+trackFor())}
  want({inside:false,zone:undefined,wx:null},'camp');want({zone:'village'},'mossburrow');want({zone:'cave'},'caves');want({zone:undefined,inside:'greenhouse'},'greenhouse');want({inside:'lab'},'lab')
  want({zone:'glacier',inside:false,x:holeNode.x,y:holeNode.y},'fishing');want({zone:'wreck'},'icefields')
  Object.assign(s,k);let a=activeSlot;activeSlot=-1;check(trackFor()==='title','track title');activeSlot=a;logs.push('music')}
 draw();report('PASS '+logs.join(' '))
 }catch(e){report(logs.join(' ')+' ERROR '+e.stack)}
},200)

