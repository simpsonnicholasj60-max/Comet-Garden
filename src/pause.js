let pref={run:false,snow:true,tracks:true,map:true},fromTitle=false,fromPause=false,stride=0,prints=[],running=false
try{Object.assign(pref,JSON.parse(localStorage.getItem('cgOptions')||'{}'))}catch{}
function toggle(k){pref[k]=!pref[k];try{localStorage.setItem('cgOptions',JSON.stringify(pref))}catch{}settings(fromTitle)}
function page(type,html){
openBox('','',[]);panel.className='sheet '+type;panel.innerHTML=html
}
function pauseGame(){
if(reel>=0)return;if(!started||panel.className==='title')return
fromPause=false
page('pause','<div class="card"><small>✦ JOURNEY '+(activeSlot+1)+' · CRYVORA · SOL '+(1+Math.floor(s.t/150))+'</small><h2>Paused</h2><button class="sel" onclick="closeView()">▶ Resume</button><button onclick="fromPause=true;qty=1;inventoryScreen()">🎒 Inventory &amp; equipment</button><button onclick="fromPause=true;qty=1;craftScreen(3)">⚒ Crafting</button><button onclick="manual()">✦ Field manual</button><button onclick="fromPause=true;atlas()">✧ Field Journal</button><button onclick="playLog()">Replay intro</button><button onclick="settings(false)">⚙ Settings</button><button onclick="returnToMenu()">Save & return to title</button></div>')
}
function settings(title=false){
fromTitle=title
page('options','<div class="card"><small>COMET GARDEN</small><h2>Settings</h2>'+Object.entries({run:'Always run',snow:'Snow particles',tracks:'Footprints',map:'Mini-map'}).map(([k,t])=>'<button onclick="toggle(\''+k+'\')">'+t+' <b>'+(pref[k]?'ON':'OFF')+'</b></button>').join('')+'<small>WASD move · Shift pace · E interact · Q P.I.P.<br>I inventory · C craft · 1-8 hotbar · Space strike · F eat · U workshop · J journal</small><button onclick="back()">‹ Back</button></div>')
}
function back(){
if(panel.className==='title')return
if(panel.className==='sheet options')return fromTitle?titleScreen():pauseGame()
if(fromPause)return pauseGame()
closeView()
}








