// Mossburrow's life: friendship with five villagers, story letters, the daily request on the quest stone, the
// weekly big job, restoring the village burrow by burrow, and the quest log (L) with a pinned goal on the HUD.
// Requests are written in the tardigrades' language: T.O.W.E.R. only translates words in the lexicon (s.words),
// so early requests are half readable. Giving or delivering an item teaches its word.
// State: s.fr friendship points, s.talked/s.gave (day of last talk/gift), s.met, s.story letters, s.req, s.big,
// s.bur burrows, s.perk lasting rewards, s.pin pinned goal.

// ---------- words and half-readable text
const itemWords={Ice:['sskai','ice'],Scrap:['krrt','sky-metal'],Crystal:['vexa','crystal'],Shard:['grak','shard'],Berry:['brri','frostberry'],Glowcap:['lumi','glowcap'],Snowroot:['ruuk','snowroot'],Emberpod:['hhaka','emberpod'],Starmelon:['oomva','starmelon'],
 Stew:['ruuk-hhsu','snowroot stew'],Broth:['lumi-hhsu','glowcap broth'],Roast:['hhaka-hhsu','roast emberpod'],Tart:['oomva-mrrb','starmelon tart'],Jam:['brri-mrrb','frostberry jam'],DriedCap:['lumi-sskai','dried glowcaps'],Prism:['vexa-vexa','prism'],
 Frostfin:['plish','frostfin'],Glassfish:['plish-vexa','glassfish'],Auroraeel:['plish-lumi','aurora eel'],Trinket:['ip-tuun','keepsake']}
// How a villager mimes an item when you ask about a request you can't read.
const itemMime={Ice:'scrapes the frost with a claw and shivers',Scrap:'taps your suit’s metal plates',Crystal:'holds up something sparkly and violet',Shard:'bares its claws like a shardback',Berry:'pretends to pop a little blue berry into its mouth-tube',Glowcap:'cups its claws over something that glows',Snowroot:'digs in the snow and pulls up something fat and purple',Emberpod:'blows on its claws as if something is hot',Starmelon:'rounds its forelegs into a huge round shape and points at the stars',
 Stew:'steams its breath and points at your habitat’s galley',Broth:'mimes sipping something glowing',Roast:'fans an imaginary flame',Tart:'pats a round shape flat',Jam:'mimes a jar and licks its mouth-tube',DriedCap:'hangs something up to dry',Prism:'holds a claw up to the light and makes a rainbow',Frostfin:'wiggles like a fish',Glassfish:'wiggles like a fish, then points at the moon',Auroraeel:'waves its forelegs like the sky lights',Trinket:'pats the ground as if looking for something small'}
function glyphOf(w){let marks='⊓◇∴⊥⋔△⌂⊔⋈◎',h=0,o='';for(let ch of w)h=(h*31+ch.charCodeAt(0))>>>0;for(let k=0;k<Math.min(5,2+w.length/2);k++){o+=marks[h%marks.length];h=Math.floor(h/7)+k*13}return o}
function tr(w,english){return s.words?.[w]?'<b>'+english+'</b>':'<span class="gw">'+glyphOf(w)+'</span>'}
function trItem(k){let w=itemWords[k];return w?tr(w[0],w[1]):'<b>'+(itemNames[k]||k)+'</b>'}
function learnItem(k){let w=itemWords[k];if(w&&s.tower&&addWord(w))say('T.O.W.E.R. · new word “'+w[0]+'” ≈ '+w[1])}

// ---------- friendship
const friendNames=['Elder Oolu','Spring keeper','Shell guard','Crystal carver','Tikka']
const friends={
 'Elder Oolu':{love:['Stew','Tart','Chart'],like:['Crystal','Snowroot','Prism','Glassfish'],
  h2:['The elder walks you slowly around the village, stopping at each burrow and humming its name. At the last one it taps your helmet: you are on the list now.','3 starmelon seeds',()=>s.MelonSeed+=3],
  h5:['The elder leads you to the oldest carving in Mossburrow and traces every line with a claw, slowly, until T.O.W.E.R. catches two words nobody has spoken in years.','2 old words for your lexicon',()=>{addWord(['aa-vash','long ago']);addWord(['tuun-oolu','the old stories'])}]},
 'Spring keeper':{love:['Emberpod','Roast'],like:['Ice','Broth','Frostfin'],
  h2:['The keeper shows you where the spring’s heat comes from: a crack deep under the basin, breathing warm air like something asleep.','a healing salve',()=>s.Salve++],
  h5:['The keeper drops a smooth stone into your glove. It is warm, and it stays warm. P.I.P. · “It’s holding heat from the spring. Blizzards won’t chill us now.”','Warm stone · blizzards no longer drain extra O₂',()=>{s.perk.warm=true}]},
 'Shell guard':{love:['Starmelon','Shard'],like:['Roast','Emberpod','Scrap'],
  h2:['The guard shows you its patrol, every rock it checks and every tunnel it sniffs. At the end it clacks its spear against yours. Partners.','2 power cells',()=>s.Battery+=2],
  h5:['The guard spends the evening grinding a hive shard into a whetstone, then hones your weapon with it.','Guard’s whetstone · your weapons hit 50% harder',()=>{s.perk.whet=true}]},
 'Crystal carver':{love:['Prism','Glowcap'],like:['Crystal','DriedCap','Glassfish'],
  h2:['The carver lets you watch it work by glowcap light, turning a lump of crystal into a tiny, perfect tardigrade.','3 crystals',()=>s.Crystal+=3],
  h5:['The carver gives you a crystal tuning fork. Strike it and the crystals around camp ring back. P.I.P. · “It’s showing us where fresh crystal forms each night.”','Carver’s gift · a crystal on your doorstep every morning',()=>{s.perk.carver=true}]},
 'Tikka':{love:['Jam','Berry'],like:['MossCake','Frostfin','Trinket'],
  h2:['Tikka drags you to a hollow under the moss where it keeps its treasures: a bent bolt from our ship, three pebbles and a dried glowcap. It gives you the bolt back.','4 scrap',()=>s.Scrap+=4],
  h5:['Tikka has been following you on every trip, it turns out, and picking up whatever seeds the wind blows past.','Tikka’s seeds · 2 seeds on your doorstep every morning',()=>{s.perk.tikka=true}]}
}
const giftable=k=>!(k in wearSlot)&&!['Pylon','Battery','Core','Sprinkler','Rod','Chip','Chart','Water'].includes(k)&&!seedCrop[k]&&k!=='Seed'
function fp(n){return s.fr?.[n]||0}
// 125 points a heart (was 250): the demo review halved the time to five hearts.
function hearts(n){return Math.min(5,Math.floor(fp(n)/125))}
function heartStr(n){let h=hearts(n);return '<span class="hearts">'+'♥'.repeat(h)+'♡'.repeat(5-h)+'</span>'}
function addFr(n,v){if(!friends[n])return;s.fr??={};let before=hearts(n);s.fr[n]=Math.max(0,Math.min(625,fp(n)+v));if(hearts(n)>before)say(n+' · '+'♥'.repeat(hearts(n))+' friendship '+hearts(n)+'/5')}
function giftValue(n,k){let f=friends[n];return f.love.includes(k)?80:f.like.includes(k)?45:20}
function giveGift(o){
 let list=allItems.filter(k=>s[k]>0&&giftable(k))
 if(!list.length)return openBox('A gift for '+o.name,'You have nothing to give. Crops, meals, fish and crystals make good gifts.',[['Back',()=>talkTardi(o)]])
 openBox('A gift for '+o.name,'Pick something from your pack. Each villager has favourites.',[...list.map(k=>[(itemNames[k]||k)+' ×'+s[k],()=>{
  s[k]--;s.gave??={};s.gave[o.name]=dayNo();let v=giftValue(o.name,k);addFr(o.name,v);learnItem(k);sfx(v>=80?'harvest':'chirp')
  openBox(o.name,speech()+'<br>'+(v>=80?'It goes completely still, then hums the happiest sound you have heard on Cryvora. A favourite!':v>=45?'It turns the gift over in its claws and hums, pleased.':'It sniffs the gift politely and tucks it away.')+'<br><br>'+heartStr(o.name),[['Back',()=>talkTardi(o)]])
 }]),['Back',()=>talkTardi(o)]])
}
// Heart scenes at 2 and 5 hearts, shown the next time you talk.
function heartScene(o){
 let f=friends[o.name];s.seenH??={}
 for(let h of [5,2])if(hearts(o.name)>=h&&!s.seenH[o.name+h]){
  let [text,prize,give]=f['h'+h];s.seenH[o.name+h]=true;s.perk??={};give();save()
  openBox(o.name+' · '+'♥'.repeat(h),text+'<br><br>Received · <b>'+prize+'</b>.',[['Back',()=>talkTardi(o)]]);return true
 }
}

// ---------- story letters (a tardigrade courier leaves a carved pebble at the habitat door some mornings)
const letters=[
 {id:'neighbors',from:'P.I.P.',name:'Eight-legged neighbours',cond:()=>s.seen?.village,text:'P.I.P. · “I’ve been thinking. If we’re stuck here a while, we should know our neighbours. Let’s say hello to five of the villagers in Mossburrow.”',goal:'Talk to 5 villagers',check:()=>Object.keys(s.met||{}).length>=5,prize:['3 glowcap spores',()=>s.GlowSeed+=3]},
 {id:'light',from:'Tikka',name:'A light in the burrow',cond:()=>s.story?.neighbors==='done',text:'The pebble is covered in tiny, wobbly glyphs and a drawing of a glowing mushroom. P.I.P. · “I think Tikka is scared of the dark. Two glowcaps would light its burrow.”',goal:'Bring Tikka 2 glowcaps',need:{Glowcap:2},prize:['2 crystals',()=>s.Crystal+=2]},
 {id:'warm',from:'Gardener',name:'Something warm',cond:()=>s.story?.light==='done',text:'A pebble with a drawing of a steaming bowl. P.I.P. · “The gardener wants something hot. Snowroot stew from our galley, I bet.”',goal:'Bring the gardener a snowroot stew',need:{Stew:1},prize:['3 emberpod seeds',()=>s.EmberSeed+=3]},
 {id:'coldfeet',from:'Shell guard',name:'The guard’s cold feet',cond:()=>s.raid==='done'&&s.story?.light==='done',text:'The guard’s pebble shows a blizzard and a shivering tardigrade. P.I.P. · “Standing watch in a blizzard sounds miserable. Bring it two emberpods while the storm is blowing.”',goal:'Bring the shell guard 2 emberpods during a blizzard',need:{Emberpod:2},when:()=>storm(),whenText:'Come back while a blizzard is blowing.',prize:['warm boot lining · full speed through blizzards',()=>{s.perk.boots=true}]},
 {id:'dreams',from:'P.I.P.',name:'What P.I.P. dreams about',cond:()=>!s.storyV&&dayNo()>=3&&s.story?.neighbors==='done',text:'P.I.P. · “Can I tell you something? When I power down at night, I see pictures. Old ones. I think a memory chip shook loose in the crash. It would be in the wreck, at Wreck Ridge.”',goal:'Find P.I.P.’s memory chip at Wreck Ridge',check:()=>s.Chip>0,done:()=>{s.Chip=0},prize:['a radar pylon and 2 power cells',()=>{s.Pylon++;s.Battery+=2}],story:'P.I.P. clicks the chip into place and goes quiet for a long moment.<br><br>P.I.P. · “It’s the day we launched. You waved at the camera. I… thank you.”'},
 {id:'masterpiece',from:'Crystal carver',name:'The carver’s masterpiece',cond:()=>s.story?.light==='done',text:'The pebble is carved so finely it looks like lace. P.I.P. · “The carver wants five crystals for something big. It says to come back two days after.”',goal:'Bring the crystal carver 5 crystals',need:{Crystal:5},wait:2,prize:['a crystal statue in the village and a prism',()=>s.Prism++]},
 {id:'feast',from:'Elder Oolu',name:'The first feast',cond:()=>!s.storyV&&s.story?.warm==='done'&&s.story?.masterpiece==='done',text:'The elder’s pebble shows every villager around a fire. P.I.P. · “A feast! Bring three different meals: stew, broth, roast, tart or jam.”',goal:'Bring the elder 3 different meals',meals:3,prize:['a village feast · friendship with everyone · 2 starmelon seeds',()=>{s.MelonSeed+=2;for(let n of friendNames)addFr(n,100);s.feastDay=dayNo()}],story:'The elder’s eyes crinkle. When the sun goes down tonight, Mossburrow will light every lamp for you.<br><br>P.I.P. · “A feast! Let’s be in the village this evening.”'},
 {id:'shipbefore',from:'Elder Oolu',name:'A ship before ours',cond:()=>!s.storyV&&s.bur?.hall===true,text:'The elder’s pebble shows a long ship, falling, and a trail of marks across the glacier. P.I.P. · “Somebody crashed here before us. The marks start at the far edge of Glimmer Glacier.”',goal:'Follow the marks on Glimmer Glacier',check:()=>s.Chart>0,prize:['a star chart piece',()=>{}],story:'Under the snow, a buckled hatch with a faded emblem. Inside, wrapped in foil, is part of a star chart.<br><br>P.I.P. · “It shows a route off Cryvora. Not all of it… but it’s a start.”'}
]
function letterFor(id){return letters.find(l=>l.id===id)}
function storyState(id){return s.story?.[id]}
function mealsHeld(){return ['Stew','Broth','Roast','Tart','Jam'].filter(k=>s[k]>0)}

// ---------- the daily request and the weekly big job
const reqKinds=['deliver','deliver','gather','find','clear']
function rollRequest(d){
 let from=friendNames[Math.floor(R()*friendNames.length)],kind=reqKinds[Math.floor(R()*reqKinds.length)]
 if(kind==='clear'&&s.hive!=='done')kind='gather'
 let r={kind,from,day:d,until:d+2}
 if(kind==='deliver'){
  let pool=['Berry','Glowcap','Snowroot','Emberpod',...(s.Stew||s.Broth||s.Roast?['Stew','Broth','Roast']:[]),...(s.Rod?['Frostfin']:[]),...(dayNo()>4?['Starmelon','Jam']:[])]
  r.item=pool[Math.floor(R()*pool.length)];r.n=['Starmelon','Stew','Broth','Roast','Jam','Tart'].includes(r.item)?1:2+Math.floor(R()*2)
  r.reward=R()<.5?{Crystal:2+r.n}:{Scrap:3+r.n,Battery:1}
 }else if(kind==='gather'){r.item=['Ice','Scrap','Crystal'][Math.floor(R()*3)];r.n=r.item==='Crystal'?3:5;r.reward=R()<.5?{GlowSeed:2,RootSeed:2}:{EmberSeed:2,MelonSeed:1}}
 else if(kind==='find'){
  let spots=nodes.filter(o=>['Ice','Scrap','Crystal'].includes(o.k)&&o.z&&o.z!=='cave'&&!o.lesson),o=spots[Math.floor(R()*spots.length)]
  r.item='Trinket';r.n=1;r.at=[o.x+22,o.y+12,o.z];r.reward={Crystal:3,MelonSeed:1}
 }else{r.item='Shard';r.n=4+Math.floor(R()*3);r.kills=0;r.reward={Battery:2,Crystal:3}}
 s.req=r
}
function rewardText(r){return Object.entries(r).map(([k,n])=>n+' '+(itemNames[k]||k).toLowerCase()).join(' + ')}
function giveReward(r){for(let [k,n] of Object.entries(r))s[k]=(s[k]||0)+n}
function friendWord(n){return tardis.find(o=>o.name===n)?.word||['?',n]}
function reqText(r){
 let to=friendWord(r.from),who=tr(to[0],r.from)
 if(r.kind==='clear')return tr('grak','Shardbacks')+' · '+r.n+' · '+tr('vak','fight')+' · Deep Hollow'
 if(r.kind==='find')return tr('ip-ip','News')+' · '+who+' '+tr('tuun','lost')+' '+trItem('Trinket')+' · '+zones[r.at[2]].name
 return tr('hhsu-ka','Bring')+' '+r.n+' '+trItem(r.item)+' · '+who
}
function reqPlain(r){return r.kind==='clear'?'Defeat '+r.n+' shardbacks in the Deep Hollow ('+Math.min(r.n,r.kills||0)+'/'+r.n+')':r.kind==='find'?'Find '+r.from+'’s keepsake at '+zones[r.at[2]].name:'Bring '+r.n+' '+(itemNames[r.item]||r.item).toLowerCase()+' to '+r.from}
function reqReadable(r){let w=[friendWord(r.from)[0],'hhsu-ka',...(itemWords[r.item]?[itemWords[r.item][0]]:[])];return w.every(x=>s.words?.[x])}
const bigJobs=[
 {name:'A larder for the long night',need:{Snowroot:5,Stew:2},prize:['Insulated pack · food drains 25% slower',()=>{s.perk.pack=true}]},
 {name:'Lamps for the dark trail',need:{Glowcap:6,Crystal:4},prize:['Glowcap lantern · a light around you at night',()=>{s.perk.lantern=true}]},
 {name:'Warm the guard post',need:{Emberpod:6,Ice:6},prize:['Ember brazier · stamina comes back twice as fast',()=>{s.perk.ember=true}]},
 {name:'The great melon',need:{Starmelon:3,Jam:2},prize:['6 crystals and 4 starmelon seeds',()=>{s.Crystal+=6;s.MelonSeed+=4}]},
 {name:'Prisms for the story hall',need:{Prism:2,DriedCap:3},prize:['a sky-metal core and 4 crystals',()=>{s.Core++;s.Crystal+=4}]}
]

// ---------- restoring Mossburrow, one burrow at a time
const burrows=[
 {id:'spring',name:'Spring basin',need:{Ice:10,Emberpod:3,Crystal:5},effect:'The spring rises and the whole village refills your O₂'},
 {id:'garden',name:'Garden',crops:true,effect:'The gardener grows crops in the village and shares 2 every morning'},
 {id:'market',name:'Market',need:{Scrap:10,Meal:3,Starmelon:1},effect:'A second stall with new stock every day'},
 {id:'guard',name:'Guard post',need:{Crystal:8,Battery:5},effect:DEMO?'The guard post is lit, and the guards leave 2 power cells and 2 hive shards at your door every morning':'The guards open the deep tunnels: Deep Hollow levels 4 and 5 and the treasure room'},
 {id:'hall',name:'Story hall',hall:true,effect:'The elder carves Mossburrow’s whole story into the hall, with room left underneath for yours'}
]
const cropKeys=['Berry','Glowcap','Snowroot','Emberpod','Starmelon']
function burGot(b){return s.bur?.[b.id]===true?null:(s.bur?.[b.id]||{})}
function burDone(id){return s.bur?.[id]===true}
function burProgress(b){
 if(burDone(b.id))return '✓ restored'
 let got=burGot(b)
 if(b.crops)return cropKeys.map(k=>(crops[k].name)+' '+Math.min(3,got[k]||0)+'/3').join(' · ')+' (any 4 crops)'
 if(b.hall)return 'Ruin fragments '+Math.min(3,s.glyphs||0)+'/3 · words '+Math.min(15,wordCount())+'/15'
 return Object.entries(b.need).map(([k,n])=>(k==='Meal'?'meals':(itemNames[k]||k).toLowerCase())+' '+Math.min(n,got[k]||0)+'/'+n).join(' · ')
}
function burContribute(b){
 s.bur??={};let got=s.bur[b.id]??={},gave=0
 if(b.hall){if((s.glyphs||0)>=3&&wordCount()>=15){s.bur[b.id]=true;return burFinished(b)}return restoration('The hall needs all 3 ruin fragments read and 15 words.')}
 let take=(k,n)=>{let want=n-(got[k]||0);if(want<=0)return;if(k==='Meal'){for(let m of ['Stew','Broth','Roast','Tart','Jam'])while(want>0&&s[m]>0){s[m]--;want--;got.Meal=(got.Meal||0)+1;gave++}return}let g=Math.min(want,s[k]||0);if(g>0){s[k]-=g;got[k]=(got[k]||0)+g;gave+=g;learnItem(k)}}
 if(b.crops)for(let k of cropKeys)take(k,3);else for(let [k,n] of Object.entries(b.need))take(k,n)
 let done=b.crops?cropKeys.filter(k=>(got[k]||0)>=3).length>=4:Object.entries(b.need).every(([k,n])=>(got[k]||0)>=n)
 if(done){s.bur[b.id]=true;return burFinished(b)}
 save();restoration(gave?'Gave '+gave+' item'+(gave>1?'s':'')+' to the '+b.name.toLowerCase()+'.':'You have nothing the '+b.name.toLowerCase()+' still needs.')
}
function burFinished(b){
 addFr('Elder Oolu',120);sfx('harvest');if(b.id==='garden')giveFurniture('Moss pouf');save()
 openBox('✓ '+b.name+' restored',speech()+'<br>The villagers gather around and hum together.<br><br><b>'+b.effect+'.</b>'+(b.id==='hall'?'<br><br>The elder carves the old ruin’s lines into the new wall while T.O.W.E.R. reads along: the blue fire, the forgetting, a traveler who helped, and the lamps kept lit. Below them the stone is left smooth.<br><br>P.I.P. · “Room for the next part.”':''),[['Back',()=>restoration()]])
}
function restoration(note=''){
 openBox('Restore Mossburrow',(note?'<b>'+note+'</b><br><br>':'')+'The elder hums over five old burrows. Bring what each one needs; every restored burrow changes the village for good.<br><br>'+burrows.map(b=>(burDone(b.id)?'✓ ':'◇ ')+'<b>'+b.name+'</b> · '+burProgress(b)+'<br><small>'+b.effect+'</small>').join('<br>'),
  [...burrows.filter(b=>!burDone(b.id)).map(b=>['Give to the '+b.name.toLowerCase(),()=>burContribute(b)]),['Back']])
}

// ---------- the morning
function villageMorning(d,news,first){
 s.perk??={}
 if(first)return
 if(s.perk.carver){s.Crystal++;news.push('The carver left a crystal on your doorstep.')}
 if(s.perk.tikka){let k=['Seed','GlowSeed','RootSeed','EmberSeed','MelonSeed'][Math.floor(R()*5)];s[k]+=2;news.push('Tikka left 2 '+(itemNames[k]||k).toLowerCase()+' by the door.')}
 if(DEMO&&burDone('guard')){s.Battery+=2;s.Shard=(s.Shard||0)+2;news.push('The guards left 2 power cells and 2 hive shards at the door.')}
 if(burDone('garden')){let k=cropKeys[Math.floor(R()*5)];s[k]+=2;news.push('The gardener shared 2 '+(itemNames[k]||crops[k].name).toLowerCase()+' from the village garden.')}
 if(s.raid==='warned'&&d>=(s.raidDay??d)){s.raid='due';news.push('Shardbacks are raiding Mossburrow! The shell guard needs you.')}
 // one letter a morning, two on some mornings; the ship letter (the star chart piece) always goes first
 if(s.tower)for(let k=0;k<(R()<.45?2:1);k++){
  let open=letters.filter(l=>!s.story?.[l.id]&&l.cond()),l=open.find(l=>l.id==='shipbefore')||open[0]
  if(!l)break
  s.story??={};s.story[l.id]='mail';news.push('A courier left a carved pebble at the habitat door: “'+l.name+'”. Read it in the quest log (L).')
 }
 for(let l of letters)if(s.story?.[l.id]==='wait'&&d>=s.waitUntil?.[l.id]){s.story[l.id]='on';news.push(l.from+' says “'+l.name+'” is ready. Go and see!')}
 if(s.seen?.village&&s.tower&&(!s.req||s.req.done||d>s.req.until)){rollRequest(d);news.push('New request on the quest stone in Mossburrow.')}
 if(!DEMO&&s.hive==='done'&&(!s.big||s.big.done&&d>=s.big.until||d>s.big.until)){let n=s.big?(s.big.n+1)%bigJobs.length:0;s.big={n,day:d,until:d+7};news.push('Elder Oolu posted a big job for the week: “'+bigJobs[n].name+'”.')}
}
// Story quests that finish on their own (no hand-in), checked every frame.
function storyTick(){
 if(s.raid==='due'&&s.zone==='village'&&panel.hidden&&!teaching()){startRaid();return}
 for(let l of letters)if(s.story?.[l.id]==='on'&&l.check?.()){finishLetter(l);break}
 if(s.req?.kind==='clear'&&s.req.accepted&&!s.req.done&&(s.req.kills||0)>=s.req.n&&panel.hidden){finishRequest()}
}
function finishLetter(l){
 s.story[l.id]='done';l.done?.();s.perk??={};l.prize[1]();if(friends[l.from])addFr(l.from,100);sfx('harvest');save()
 if(s.pin==='story:'+l.id)delete s.pin
 openBox('✓ '+l.name,(l.story?l.story+'<br><br>':'')+'Reward · <b>'+l.prize[0]+'</b>.',[['Great']])
}
function finishRequest(){
 let r=s.req;r.done=true;giveReward(r.reward);addFr(r.from,60);learnItem(r.item);sfx('harvest')
 if(r.item==='Trinket')s.Trinket=0
 if(s.pin==='req')delete s.pin
 save();openBox('✓ Request done',speech()+'<br>'+r.from+' hums happily. '+heartStr(r.from)+'<br><br>Reward · <b>'+rewardText(r.reward)+'</b>.',[['Back']])
}

// ---------- talking with a villager: hearts, gifts, hand-ins
function villagerTalk(o,buttons){
 s.met??={};s.met[o.name]=1
 let html='',f=friends[o.name],d=dayNo()
 if(f){
  s.talked??={};if(s.talked[o.name]!==d){s.talked[o.name]=d;addFr(o.name,20)}
  html+='<br><br>'+heartStr(o.name)+' <small>Friendship · '+hearts(o.name)+'/5</small>'
  if(s.gave?.[o.name]!==d)buttons.unshift(['Give a gift',()=>giveGift(o)])
  else html+=' <small>· gift given today</small>'
 }
 // story letters from this villager
 for(let l of letters){
  if(l.from!==o.name||storyState(l.id)!=='on')continue
  if(l.meals){let m=mealsHeld();if(m.length>=l.meals)buttons.unshift(['Give 3 meals · '+l.name,()=>{m.slice(0,3).forEach(k=>s[k]--);finishLetter(l)}]);continue}
  if(!l.need)continue
  if(!canPay(l.need)){html+='<br><small>“'+l.name+'” · '+l.goal+' ('+Object.entries(l.need).map(([k,n])=>Math.min(n,s[k]||0)+'/'+n).join(', ')+')</small>';continue}
  buttons.unshift(['Give · '+l.name,()=>{
   if(l.when&&!l.when())return openBox(l.name,l.whenText,[['Back',()=>talkTardi(o)]])
   pay(l.need);for(let k in l.need)learnItem(k)
   if(l.wait){s.story[l.id]='wait';s.waitUntil??={};s.waitUntil[l.id]=dayNo()+l.wait;save();return openBox(l.name,speech()+'<br>It takes the crystals and shoos you away with a claw. Come back in '+l.wait+' days.',[['Back']])}
   finishLetter(l)
  }])
 }
 if(storyState('masterpiece')==='on'&&o.name==='Crystal carver'&&s.waitUntil?.masterpiece!=null)buttons.unshift(['See the statue',()=>finishLetter(letterFor('masterpiece'))])
 // today's request
 let r=s.req
 if(r&&r.accepted&&!r.done&&r.from===o.name&&dayNo()<=r.until){
  if(r.kind!=='clear'&&canPay({[r.item]:r.n}))buttons.unshift(['Hand over '+r.n+' '+(itemNames[r.item]||r.item).toLowerCase(),()=>{pay({[r.item]:r.n});finishRequest()}])
  else html+='<br><small>Your request · '+reqText(r)+'</small>'
  if(!reqReadable(r)&&r.kind!=='clear')buttons.push(['Ask about the request',()=>openBox(o.name,speech()+'<br>You point at the glyphs from the quest stone. '+o.name+' '+(itemMime[r.item]||'hums thoughtfully')+'.',[['Back',()=>talkTardi(o)]])])
 }
 // the weekly big job and the burrows live with the elder
 if(o.name==='Elder Oolu'){
  if(s.big&&!s.big.done){let j=bigJobs[s.big.n];if(canPay(j.need))buttons.unshift(['Deliver · '+j.name,()=>{pay(j.need);s.big.done=true;s.perk??={};j.prize[1]();addFr('Elder Oolu',150);if(s.pin==='big')delete s.pin;save();sfx('harvest');openBox('✓ '+j.name,'The whole village comes out to see.<br><br>Reward · <b>'+j.prize[0]+'</b>.',[['Back']])}])}
  if(s.tower)buttons.unshift(['Restore Mossburrow',()=>restoration()])
 }
 return html
}

// ---------- the quest log (L) and the pinned goal
function questLog(note=''){
 if(teaching())return say('P.I.P. · Finish setting up camp first.')
 s.story??={}
 let rows=[],btn=[],pinBtn=(key,label)=>btn.push([(s.pin===key?'✓ Pinned · ':'Pin · ')+label,()=>{s.pin=s.pin===key?undefined:key;questLog()}])
 let mail=letters.filter(l=>s.story[l.id]==='mail')
 for(let l of mail)btn.unshift(['✉ Read · '+l.name,()=>{s.story[l.id]='on';s.pin??='story:'+l.id;save();openBox('✉ '+l.name,'<small>From · '+l.from+'</small><br><br>'+l.text+'<br><br><b>Goal ·</b> '+l.goal+'<br><b>Reward ·</b> '+l.prize[0],[['Quest log',()=>questLog()],['Got it']])}])
 for(let l of letters.filter(l=>s.story[l.id]==='on'||s.story[l.id]==='wait')){rows.push('▸ <b>'+l.name+'</b> · '+(s.story[l.id]==='wait'?'come back on day '+(s.waitUntil[l.id]+1):l.goal)+' <small>· from '+l.from+' · reward '+l.prize[0]+'</small>');pinBtn('story:'+l.id,l.name)}
 let r=s.req
 if(r&&!r.done&&dayNo()<=r.until){
  rows.push('◆ <b>Daily request</b> · '+(r.accepted?reqText(r):'waiting on the quest stone')+(r.accepted&&reqReadable(r)?'':' <small>(T.O.W.E.R. can’t read all of it yet)</small>')+' <small>· from '+r.from+' · '+(r.until-dayNo()+1)+' day'+(r.until-dayNo()?'s':'')+' left · reward '+rewardText(r.reward)+'</small>')
  if(r.accepted)pinBtn('req','Daily request')
 }
 if(s.big&&!s.big.done){let j=bigJobs[s.big.n];rows.push('★ <b>'+j.name+'</b> · bring '+Object.entries(j.need).map(([k,n])=>Math.min(n,s[k]||0)+'/'+n+' '+(itemNames[k]||k).toLowerCase()).join(', ')+' to Elder Oolu <small>· '+(s.big.until-dayNo())+' days left · reward '+j.prize[0]+'</small>');pinBtn('big',j.name)}
 if(s.tower&&s.seen?.village){let open=burrows.filter(b=>!burDone(b.id));rows.push('⌂ <b>Restore Mossburrow</b> · '+(5-open.length)+'/5 burrows'+(open.length?' <small>· next: '+open[0].name+' · '+burProgress(open[0])+'</small>':' · all restored!'));if(open.length)pinBtn('bur',open[0].name)}
 let fr=friendNames.filter(n=>s.met?.[n]).map(n=>n+' '+heartStr(n))
 openBox('Quest log',(note?'<b>'+note+'</b><br><br>':'')+(mail.length?'<b>✉ '+mail.length+' unread letter'+(mail.length>1?'s':'')+'</b><br><br>':'')+(rows.length?rows.join('<br><br>'):'Nothing on the go. Visit Mossburrow and its quest stone.')+(fr.length?'<br><br><b>Friends</b><br>'+fr.join('<br>'):''),[...btn,['Close']])
}
function pinnedLine(){
 if(!hudParts.pin){let e=document.createElement('div');e.className='pinned';hudEl.parentNode?.append?.(e);hudParts.pin=e}
 let t='',p=s.pin||''
 if(!started)t=''
 else if(teaching())t='Tutorial · '+tasks[s.lesson].name+(requirements()?' · '+requirements():'')
 else if(guideActive()&&!p)t='Chapter '+guideStep().ch+' · '+guideStep().name
 else if(p.startsWith('story:')){let l=letterFor(p.slice(6));t=l&&s.story?.[l.id]!=='done'?l.name+' · '+(s.story[l.id]==='wait'?'wait until day '+(s.waitUntil[l.id]+1):l.goal):''}
 else if(p==='req'&&s.req&&!s.req.done)t=reqPlain(s.req)
 else if(p==='big'&&s.big&&!s.big.done){let j=bigJobs[s.big.n];t=j.name+' · '+Object.entries(j.need).map(([k,n])=>Math.min(n,s[k]||0)+'/'+n+' '+(itemNames[k]||k).toLowerCase()).join(', ')}
 else if(p==='bur'){let b=burrows.find(b=>!burDone(b.id));t=b?'Restore the '+b.name.toLowerCase()+' · '+burProgress(b):''}
 let mail=letters.some(l=>s.story?.[l.id]==='mail')
 if(mail)t=(t?t+'   ·   ':'')+'✉ New letter (L)'
 if(hudParts.pinText!==t){hudParts.pinText=t;hudParts.pin.textContent=t?'◆ '+t:'';hudParts.pin.hidden=!t}
}

// ---------- the quest stone's daily request, and nodes in the world
function requestBoard(){
 let r=s.req
 if(!r||r.done||dayNo()>r.until)return '<b>Today’s request</b> · none right now. A new one is carved each morning.'
 return '<b>Today’s request</b> '+portrait(r.from)+'<br>'+reqText(r)+'<br><small>From '+r.from+' · '+(r.until-dayNo()+1)+' day'+(r.until-dayNo()?'s':'')+' left · Reward · '+rewardText(r.reward)+' and friendship</small>'+(r.accepted?' <small>✓ accepted</small>':'')
}
const portraits={}
function portrait(n){
 let o=tardis.find(t=>t.name===n);if(!o||!A.tardigrade?.width)return ''
 if(!portraits[n]){let cv=document.createElement('canvas');cv.width=72;cv.height=52;let b=cv.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(A.tardigrade,4*72,tardiPal[o.pal]*52,72,52,0,0,72,52);portraits[n]=cv.toDataURL?.()||''}
 return portraits[n]?'<img class="portrait" src="'+portraits[n]+'" alt="'+n+'">':''
}
function spotArt(name,x,y,sc=1){let i=spotNames.indexOf(name);if(i<0||!A.machines?.width)return;g.imageSmoothingEnabled=false;g.drawImage(A.machines,i*112,0,112,112,Math.round(x-28*sc),Math.round(y-50*sc),Math.round(56*sc),Math.round(56*sc))}
const spotNames=['jar','jarReady','rack','rackReady','press','pressReady','hole','chest','chestOpen','meteor','statue','down','up','sparkle','mound','pebble']
// The courier's pebble by the habitat door, while a letter is unread.
const pebbleNode={i:nodes.length,k:'Pebble',x:0,y:0,label:'Carved pebble (letter)',show:()=>letters.some(l=>s.story?.[l.id]==='mail'),draw:(x,y)=>spotArt('pebble',x,y,.7),act:()=>questLog()};nodes.push(pebbleNode)
// A villager's lost keepsake (a 'find' request) and P.I.P.'s memory chip.
const lostNode={i:nodes.length,k:'Lost',x:0,y:0,label:'Something shiny',show:()=>s.req?.kind==='find'&&s.req.accepted&&!s.req.got&&!s.req.done&&dayNo()<=s.req.until,draw:(x,y)=>spotArt('sparkle',x,y,.7),act:()=>{s.req.got=true;s.Trinket=1;sfx('gather');say('Found '+s.req.from+'’s keepsake · bring it back to Mossburrow')}};nodes.push(lostNode)
const chipNode=zoneNode('wreck','Chip',22,15,{label:'Glinting circuit board',show:()=>storyState('dreams')==='on'&&!s.Chip,draw:(x,y)=>spotArt('sparkle',x,y,.7),act:()=>{s.Chip=1;sfx('gather');say('P.I.P.’s memory chip!')}})
// The first traveler's ship under the ice (story chapter 13); in saves from before the story, the old letter's marks.
const marksNode=zoneNode('glacier','Marks',35,21,{label:()=>s.storyV?'A straight line under the ice':'Strange marks in the ice',show:()=>s.storyV?guideActive()&&guideStep().name==='Search Glimmer Glacier for the ship'||s.Chart>0:storyState('shipbefore')==='on'&&!s.Chart,draw:(x,y)=>s.Chart&&s.storyV?drawOldShip(x,y):spotArt('mound',x,y,.9),act:()=>{if(s.storyV)return say(s.Chart?'The first traveler’s ship. Tikka’s lichen still glows on the seat.':'The wrist map pings: something long and straight lies under here.');s.Chart=1;sfx('gather')}})
function drawOldShip(x,y){oval(x,y+4,40,10,'#7fb7d866');poly('#5b6b86',x-34,y,x+30,y-4,x+38,y+4,x-30,y+8);poly('#8fa4c2',x-30,y-1,x+28,y-5,x+30,y-1,x-28,y+3);D(x-6,y-8,12,6,'#3a4560');D(x-4,y-7,8,3,'rgba(140,240,190,'+(.5+Math.sin(tm*2)*.3)+')')}
const statueNode=zoneNode('village','Statue',17,9,{label:'Crystal statue',show:()=>storyState('masterpiece')==='done',draw:(x,y)=>spotArt('statue',x,y,1.2),act:()=>say('A crystal tardigrade, catching the light. The carver’s masterpiece.')})
function syncSpots(){
 let [hx,hy]=place('hab');pebbleNode.x=hx+30;pebbleNode.y=hy+16
 if(s.req?.at){lostNode.x=s.req.at[0];lostNode.y=s.req.at[1];lostNode.z=s.req.at[2]}
}
