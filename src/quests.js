// Mossburrow's market stall and quest stone. Quests are carved on the stone; each one finished teaches a new word,
// and the later ones only become readable once the lexicon (s.words) is big enough, so the player keeps coming back.
// s.quests[id] is 'on' (accepted) or 'done'. The first quest finished sets off the shardback raid (combat.js).
const trades=[
 ['2 scrap → 1 Frostberry seed',{Scrap:2},()=>s.Seed++],
 ['1 crystal → 2 moss cakes',{Crystal:1},()=>s.MossCake+=2],
 ['3 Frostberries → 1 crystal',{Berry:3},()=>s.Crystal++],
 ['3 hive shards → 1 healing salve',{Shard:3},()=>s.Salve++],
 ['5 hive shards → 2 crystals',{Shard:5},()=>s.Crystal+=2],
 ['2 crystals → 3 glowcap spores',{Crystal:2},()=>s.GlowSeed+=3],
 ['3 blue ice → 2 snowroot seeds',{Ice:3},()=>s.RootSeed+=2],
 ['2 hive shards → 2 emberpod seeds',{Shard:2},()=>s.EmberSeed+=2],
 ['3 crystals + 3 scrap → 1 starmelon seed',{Crystal:3,Scrap:3},()=>s.MelonSeed++]
]
const canPay=cost=>Object.entries(cost).every(([k,n])=>(s[k]||0)>=n)
const pay=cost=>{for(let [k,n] of Object.entries(cost))s[k]-=n}
function openMarket(notice=''){
 let kesh=s.words?.kesh?'“Kesh?” (swap?)':'“Kesh? Kesh?”'
 openBox('Market stall',(notice?'<b>'+notice+'</b><br><br>':'')+speech()+'<br>The market keeper spreads out moss cakes, salves in little shell jars and polished crystals, then hums '+kesh+'<br><br><small>You have · '+['Scrap','Crystal','Berry','Shard'].map(k=>(s[k]||0)+' '+(itemNames[k]||k).toLowerCase()).join(' · ')+'</small>',
 [...trades.map(([name,cost,give])=>[(canPay(cost)?'':'✕ ')+name,()=>{if(!canPay(cost))return openMarket('Not enough to trade for that.');pay(cost);give();s.traded=(s.traded||0)+1;openMarket('Traded · '+name.split('→ ')[1])}]),['Leave the stall']])
}
const quests=[
 {id:'spring',name:'Ice for the spring',glyph:'⊓◇ ∴⊥ ⌂',text:'The warm spring sinks lower every night. Bring 3 blue ice for the spring keeper.',need:{Ice:3},word:['hhsu-ka','to give, a gift'],prize:['1 healing salve',()=>s.Salve++]},
 {id:'market',name:'A fair trade',glyph:'⋈⋔ ◇◇',text:'Make one trade at the market stall, so the keeper knows your face.',check:()=>s.traded>0,word:['brrup','fair, even'],prize:['2 moss cakes',()=>s.MossCake+=2]},
 {id:'hollow',name:'Clear the Hollow',glyph:'△⊥△ ⌂⊔',text:'The shardbacks nest in a hollow beyond the north trail. Destroy their hive.',open:()=>s.raid==='done',lock:'Something is scratched out here. Fresh claw marks.',check:()=>s.hive==='done',word:['grak','shard-beast, danger'],prize:['the shell spear to keep · 3 crystals',()=>{s.lent=false;s.Crystal+=3}]},
 {id:'lost',name:'The lost little one',glyph:'⊔◎ ∴∴ ⋔',text:'A little one wandered off toward Glimmer Glacier and has not come home. Find it.',words:6,check:()=>s.found,word:['nuu-tik','thank you'],prize:['2 Frostberry seeds',()=>s.Seed+=2]},
 {id:'elder',name:'Shards for the elder',glyph:'◎⌂ ⊓⊓ ◇',text:'Elder Oolu wants 4 hive shards, to carve the story of the hollow.',words:9,open:()=>s.quests?.hollow==='done',lock:'Read after the hollow is cleared.',need:{Shard:4},word:['vash','home, together'],
  prize:['a humming sky-metal core',()=>s.Core++],story:'The elder carves the battle into the stone, then scratches one more shape beside it · a long ship, falling from the sky, far beyond the glacier.<br><br>P.I.P. · “That isn’t our Hopper. Somebody crashed here before us.”'}
]
function wordCount(){return Object.keys(s.words||{}).length}
function addWord([w,meaning]){s.words??={};let fresh=!s.words[w];s.words[w]=meaning;return fresh}
function questReady(q){return q.need?canPay(q.need):q.check()}
function questLocked(q){return (q.open&&!q.open())||(q.words&&wordCount()<q.words)}
function questBoard(notice=''){
 s.quests??={}
 if(!s.tower)return openBox('Quest stone',speech()+'<br>Fresh glyphs cover the stone, row after row, with little claw-drawn pictures beside them.<br><br>P.I.P. · “Without T.O.W.E.R. I can’t read a single line. Repair it from Equipment (G).”',[['Back']])
 let rows=[],buttons=[]
 for(let q of quests){
 let st=s.quests[q.id]
 if(st==='done'){rows.push('✓ <b>'+q.name+'</b> · “'+q.word[0]+'” learned');continue}
 if(questLocked(q)){rows.push('<span class="qg">'+q.glyph+'</span> · '+(q.open&&!q.open()?q.lock:'T.O.W.E.R. needs '+q.words+' words to read this ('+wordCount()+' so far)'));continue}
 rows.push((st?'▸ ':'◇ ')+'<b>'+q.name+'</b> · '+q.text+(q.need?' ('+Object.entries(q.need).map(([k,n])=>Math.min(n,s[k]||0)+'/'+n).join(', ')+')':'')+' <small>Reward · '+q.prize[0]+'</small>')
 if(!st)buttons.push(['Accept · '+q.name,()=>{s.quests[q.id]='on';questBoard('Accepted · '+q.name)}])
 else if(questReady(q))buttons.push(['Complete · '+q.name,()=>finishQuest(q)])
 }
 openBox('Quest stone',(notice?'<b>'+notice+'</b><br><br>':'')+'Each finished task is carved with a new word. More words let T.O.W.E.R. read more of the stone.<br><br>'+rows.join('<br>'),[...buttons,['Back']])
}
function finishQuest(q){
 if(q.need)pay(q.need)
 s.quests[q.id]='done';q.prize[1]()
 let fresh=addWord(q.word),first=!s.raid&&(q.id==='spring'||q.id==='market')
 openBox('✓ '+q.name,(q.story?q.story+'<br><br>':'')+'Reward · '+q.prize[0]+'.<br><br>T.O.W.E.R. · '+(fresh?'new word':'word confirmed')+' · <b>“'+q.word[0]+'”</b> ≈ '+q.word[1]+'. <small>Lexicon · '+wordCount()+' words.</small>',[[first?'…what was that?':'Back to the stone',first?startRaid:()=>questBoard()]])
}
