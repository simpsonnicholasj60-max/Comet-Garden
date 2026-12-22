let pref={run:false,snow:true,tracks:true,map:true,sound:true,music:true,amb:true,vol:.7},fromTitle=false,fromPause=false,stride=0,prints=[],running=false
try{Object.assign(pref,JSON.parse(localStorage.getItem('cgOptions')||'{}'))}catch{}
function toggle(k){if(k==='vol')pref.vol=[.25,.5,.7,1][([.25,.5,.7,1].indexOf(pref.vol)+1)%4];else pref[k]=!pref[k];soundLevels();try{localStorage.setItem('cgOptions',JSON.stringify(pref))}catch{}settings(fromTitle)}
function page(type,html){
openBox('','',[]);void panel.offsetWidth;panel.className='sheet '+type;panel.innerHTML=html
}
function pauseGame(){
if(reel>=0)return;if(!started||panel.className==='title')return
fromPause=false
// The pause menu: a list on the left in the style of the workshop and journal art, over the frozen game.
page('pause','<div class="pmenu"><div class="plogo">COMET<br>GARDEN<small>JOURNEY '+(activeSlot+1)+' · '+zoneName().toUpperCase()+' · DAY '+(1+Math.floor(s.t/dayLen))+'</small></div><div class="plist"><button class="sel" data-i="▶" onclick="closeView()">Resume</button><button data-i="◈" onclick="fromPause=true;qty=1;inventoryScreen()">Inventory</button><button data-i="⚒" onclick="fromPause=true;qty=1;craftScreen(3)">Crafting</button><button data-i="❦" onclick="fromPause=true;atlas()">Field Journal</button><button data-i="✦" onclick="manual()">Field manual</button><button data-i="↺" onclick="playLog()">Replay intro</button><button data-i="⚙" onclick="settings(false)">Settings</button><button data-i="⌂" onclick="returnToMenu()">Save &amp; quit</button></div><div class="phint">ESC · RESUME</div></div>')
}
function settings(title=false){
fromTitle=title
page('options','<div class="card"><small>COMET GARDEN</small><h2>Settings</h2>'+Object.entries({run:'Always run',snow:'Snow particles',tracks:'Footprints'}).map(([k,t])=>'<button onclick="toggle(\''+k+'\')">'+t+' <b>'+(pref[k]?'ON':'OFF')+'</b></button>').join('')+'<button onclick="toggle(\'sound\')">Sound effects <b>'+(pref.sound?'ON':'OFF')+'</b></button><button onclick="toggle(\'music\')">Music <b>'+(pref.music?'ON':'OFF')+'</b></button><button onclick="toggle(\'amb\')">Ambience · wind and hum <b>'+(pref.amb!==false?'ON':'OFF')+'</b></button><button onclick="toggle(\'vol\')">Volume <b>'+Math.round((pref.vol??.7)*100)+'%</b></button><button onclick="controlsCard(false,true)">Controls <b>›</b></button><button onclick="back()">‹ Back</button></div>')
}
function back(){
if(panel.className==='title')return
if(panel.className==='sheet options')return fromTitle?titleScreen():pauseGame()
if(fromPause)return pauseGame()
closeView()
}








