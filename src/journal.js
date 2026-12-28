// Field journal (J) and T.O.W.E.R. lexicon (K). Navy panels over the live game, laid out after Nick's
// "Botanical Field Journal" reference: a menu card on the left and a table with a picture in every row.
// Creatures and plants are logged once the player has met them (s.met); unknown ones show as silhouettes.
let journalTab='fauna'
// [key, name, where, picture, food, language]; picture = [sheet, sheetW, sheetH, sx, sy, sw, sh] or an item key
const species=[
 ['tardi','Mossburrow tardigrade','Mossburrow, east of camp',['tardigrade',432,208,0,0,72,52],
  'Moss cakes, glowcaps and the warm spring’s water. They share food with anyone who brings some.',
  'Clicks, hums and carved glyphs. Each tardigrade teaches T.O.W.E.R. its own word.'],
 ['grazer','Frost tardigrade','Glimmer Glacier and the ruins',['tardigrade',432,208,0,156,72,52],
  'Lichen scraped off the lake ice, and frostberries when it can get them.',
  'The same tongue as Mossburrow, spoken slowly. The ruin watcher reads the old carvings.'],
 ['shard','Shardback','Shardback Hollow, north of Mossburrow',['foes',272,96,0,0,56,40],
  'Crystal grit. Its shell is grey stone laid down in rings over many quiet years, with only a thin new violet layer.',
  'No language. It used to just dig, until the comet’s splinters got into it.'],
 ['hive','The comet’s heart','Deep inside Shardback Hollow',['foes',272,96,168,0,104,96],
  'Violet crystal grown like a fist around a burning blue stone from the comet.',
  'It hums. Every splinter of it calls to the others.'],
 ['spit','Ice spitter','Deep Hollow, levels 1 to 5',['foes2',336,40,0,0,56,40],
  'Frost moths and meltwater, sucked from the cave walls.',
  'No language. It hisses before it spits ice.'],
 ['burrow','Burrower','Deep Hollow, levels 2 and 3',['foes2',336,40,224,0,56,40],
  'Anything that walks over its tunnel.',
  'No language. You hear it scratching under the snow.'],
 ['Frostfin','Frostfin','The fishing hole on Glimmer Glacier',['icons',3744,96,3072,0,96,96],
  'Ice algae under the lake. Bites in daylight.',
  'None. The tardigrades call it “plish”.'],
 ['Glassfish','Glassfish','The glacier fishing hole, at night',['icons',3744,96,3168,0,96,96],
  'Glowing plankton that rise after dark.',
  'None. The tardigrades call it “plish-vexa”, crystal fish.'],
 ['Auroraeel','Aurora eel','The glacier fishing hole, during an aurora',['icons',3744,96,3264,0,96,96],
  'Nobody knows. It only bites when the sky lights up.',
  'None. The tardigrades call it “plish-lumi”, glowing fish.']]
// [crop key, seed key, food text, uses]
const plantLog=[
 ['Berry','Seed','+45 food','Jam at the jam jar · gifts · requests'],
 ['Emberpod','EmberSeed','+15 food, full stamina, warm in blizzards','Roast at the galley · gifts'],
 ['Glowcap','GlowSeed','+20 food, +35 O₂','Broth · drying rack · Greenhouse upgrade'],
 ['Snowroot','RootSeed','+60 food','Stew at the galley · Living quarters upgrade'],
 ['Starmelon','MelonSeed','+50 food, +40 health','Tart · Botanical dome upgrade']]
function journalTick(){
 s.met??={}
 for(let o of nodes)if(o.k==='Tardi'&&(o.z||'')===(s.zone||'')&&Math.hypot(o.x-s.x,o.y-s.y)<170&&(!o.show||o.show()))s.met[o.name==='Ice grazer'||o.name==='The watcher'?'grazer':'tardi']=1
 if(typeof foes!=='undefined')for(let f of foes)if(Math.hypot(f.x-s.x,f.y-s.y)<260)s.met[f.kind]=1
 for(let k of ['Frostfin','Glassfish','Auroraeel'])if(s[k]>0)s.met[k]=1
 for(let [k,seed] of plantLog)if(s[k]>0||s[seed]>0)s.met[k]=1
}
function wrapSpan(h){return '<span>'+h+'</span>'}
function sheetPic(el,[k,W,H,sx,sy,sw,sh]){
 Object.assign(el.style,{backgroundImage:'url('+images[k]+')',backgroundRepeat:'no-repeat',imageRendering:'pixelated',
  backgroundSize:W/sw*100+'% '+H/sh*100+'%',backgroundPosition:(W>sw?sx/(W-sw)*100:0)+'% '+(H>sh?sy/(H-sh)*100:0)+'%'})
 return el
}
function journalFrame(tab,title){
 liveScreen(1280,800);view='journal';journalTab=tab
 box(20,20,250,760,'',null,'jPanel')
 box(36,40,218,54,'CRYVORA',null,'jLogo')
 box(36,92,218,30,'FIELD JOURNAL',null,'jSub')
 let menu=[['fauna','🐾 Creatures',()=>atlas('fauna')],['flora','🌱 Plants',()=>atlas('flora')],['lexicon','✦ Lexicon',()=>lexiconScreen()],
  ['','🔬 Research',()=>s.lab?labResearch():say('Build the laboratory to open the research tree.')],['','🎒 Inventory',()=>inventoryScreen()],['','✉ Quest log',()=>{closeView();questLog()}]]
 menu.forEach(([k,n,fn],i)=>box(36,150+i*62,218,52,n,fn,'jTab'+(k===tab?' on':'')))
 let met=Object.keys(s.met||{}).length,all=species.length+plantLog.length
 box(36,560,218,80,'Entries<br><b>'+Math.min(met,all)+' / '+all+'</b>',null,'jStat').innerHTML=wrapSpan('Entries logged<br><b>'+Math.min(met,all)+' / '+all+'</b>')
 box(36,700,218,52,'× Close',closeView,'jTab')
 box(290,20,970,760,'',null,'jPanel')
 box(306,32,780,52,title,null,'jTitle')
 box(1096,38,148,40,'× BACK',closeView,'close')
}
function atlas(tab){
 if(typeof tab!=='string')tab=journalTab==='lexicon'?'fauna':journalTab
 journalTick()
 if(tab==='flora')return plantsPage()
 journalFrame('fauna','📖 FIELD JOURNAL · CREATURES OF CRYVORA')
 let cols=[['SPECIES',306,250],['FOOD',566,300],['LANGUAGE',876,370]]
 for(let [t,x,w] of cols)box(x,92,w,30,t,null,'jHead')
 let rowH=70
 species.forEach(([key,name,where,pic,food,lang],i)=>{
  let y=128+i*rowH,known=s.met?.[key]
  box(306,y,940,rowH,'',null,'jRow'+(i%2?' alt':''))
  let p=box(314,y+6,84,rowH-12,'',null,'jPic'+(known?'':' unk'));sheetPic(p,pic);p.title=known?name:'Not met yet'
  box(404,y+4,158,rowH-8,'',null,'jName').innerHTML=wrapSpan(known?name+'<small>'+where+'</small>':'???<small>Not met yet</small>')
  box(572,y+4,294,rowH-8,'',null,'jText').innerHTML=wrapSpan(known?food:'<i>Meet it to learn what it eats.</i>')
  let lt=known?lang:'<i>Unknown.</i>'
  if(known&&(key==='tardi'||key==='grazer'))lt+=' <b>'+wordCount()+' / '+vocab().length+' words</b>'
  box(876,y+4,364,rowH-8,'',null,'jText').innerHTML=wrapSpan(lt)
 })
}
function plantsPage(){
 journalFrame('flora','🌱 FIELD JOURNAL · PLANTS OF CRYVORA')
 let cols=[['CROP',306,230],['SEED',540,90],['GROWS IN',634,110],['WHEN EATEN',748,230],['USES',982,264]]
 for(let [t,x,w] of cols)box(x,92,w,30,t,null,'jHead')
 plantLog.forEach(([k,seed,food,uses],i)=>{
  let y=128+i*96,known=s.met?.[k],c=crops[k]
  box(306,y,940,88,'',null,'jRow'+(i%2?' alt':''))
  let p=box(314,y+8,72,72,'',null,'jPic'+(known?'':' unk'));itemArt(p,k)
  box(392,y+4,144,80,'',null,'jName').innerHTML=wrapSpan(known?c.name+'<small>'+(itemWords[k]?'“'+itemWords[k][0]+'”':'')+'</small>':'???<small>Find its seeds</small>')
  let sp=box(556,y+16,56,56,'',null,'jPic'+(known?'':' unk'));itemArt(sp,seed)
  box(634,y+4,110,80,known?Math.floor(c.grow/60)+'m '+String(c.grow%60).padStart(2,'0')+'s':'?',null,'jText')
  box(748,y+4,230,80,'',null,'jText').innerHTML=wrapSpan(known?food:'<i>Unknown.</i>')
  box(982,y+4,258,80,'',null,'jText').innerHTML=wrapSpan(known?uses:'<i>Unknown.</i>')
 })
 box(306,620,940,140,'',null,'jText jNote').innerHTML=wrapSpan('Greenhouse · '+ghRowCount()+' of 4 rows of grow soil. The lab workbench adds rows (Greenhouse, Botanical dome, Autonomous hydroponics).<br>Seeds come from the cargo hold, Elder Oolu and trades at the Mossburrow market.')
}
// ---------- lexicon: every word T.O.W.E.R. can learn, where to learn it, and how many are left
function vocab(){
 let out=new Map(),add=(w,meaning,how)=>{if(w&&!out.has(w))out.set(w,{w,meaning,how})}
 for(let o of tardis)if(o.word)add(o.word[0],o.word[1],'Talk to '+(o.name==='The watcher'?'the ruin watcher':o.name==='Little one'||o.name==='Lost little one'?'a little one':o.name==='Gossip'?'the gossips':o.name)+(o.z==='glacier'?' (Glimmer Glacier)':o.z==='wreck'?' (Wreck Ridge)':''))
 for(let q of quests)if(q.word)add(q.word[0],q.word[1],'Quest stone · '+q.name)
 for(let [k,[w,m]] of Object.entries(itemWords))add(w,m,'Hand over '+(itemNames[k]||m).toLowerCase())
 add('aa-vash','long ago','Elder Oolu · 5 hearts of friendship');add('tuun-oolu','the old stories','Elder Oolu · 5 hearts of friendship')
 return [...out.values()]
}
function lexiconScreen(){
 if(!panel.hidden&&view!=='journal')closeView()
 journalFrame('lexicon','✦ T.O.W.E.R. LEXICON · THE TARDIGRADE LANGUAGE')
 let all=vocab(),known=all.filter(v=>s.words?.[v.w]),n=known.length,N=all.length,left=N-n
 let bar=box(306,92,940,40,'',null,'jMeter');bar.innerHTML='<i style="width:'+(n/N*100).toFixed(1)+'%"></i><span>'+n+' / '+N+' words · '+Math.round(n/N*100)+'% understood</span>'
 box(306,136,940,34,'',null,'jText jCenter').innerHTML=wrapSpan(!s.tower?'Repair T.O.W.E.R. (Equipment, G) so it can record what the tardigrades say.':left?'Learn <b>'+left+' more word'+(left>1?'s':'')+'</b> to understand the tardigrade language.':'<b>You understand the tardigrade language!</b> Every request and carving reads in full.')
 let order=[...known,...all.filter(v=>!s.words?.[v.w])],per=Math.ceil(order.length/3),cw=310,ch=Math.min(34,Math.floor(596/per))
 order.forEach((v,i)=>{
  let c=Math.floor(i/per),r=i%per,x=306+c*(cw+5),y=178+r*ch,have=s.words?.[v.w]
  let e=box(x,y,cw,ch-3,'',null,'jWord'+(have?' got':''))
  e.innerHTML=have?'<b>'+v.w+'</b> <span>≈ '+s.words[v.w]+'</span>':'<em>'+glyphOf(v.w)+'</em> <span>'+v.how+'</span>'
  e.title=have?v.w+' ≈ '+s.words[v.w]:'Not learned · '+v.how
 })
}
