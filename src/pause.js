let pref={run:false,snow:true,tracks:true,map:true,sound:true,music:true,amb:true,vol:.7},fromTitle=false,fromPause=false,stride=0,prints=[],running=false
try{Object.assign(pref,JSON.parse(localStorage.getItem('cgOptions')||'{}'))}catch{}
function setVol(k,v,el){pref[k]=v/100;el.nextSibling.textContent=v+'%';soundLevels();try{localStorage.setItem('cgOptions',JSON.stringify(pref))}catch{}}
function toggle(k){pref[k]=!pref[k];soundLevels();try{localStorage.setItem('cgOptions',JSON.stringify(pref))}catch{}settings(fromTitle)}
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
const tog=(k,txt,on)=>'<button onclick="toggle(\''+k+'\')">'+txt+' <b>'+(on?'ON':'OFF')+'</b></button>'
const slide=(k,txt,d)=>{let v=Math.round((pref[k]??d)*100);return '<label class="slider"><span>'+txt+'</span><input type="range" min="0" max="100" step="5" value="'+v+'" oninput="setVol(\''+k+'\',this.value,this)" aria-label="'+txt+'"><b>'+v+'%</b></label>'}
page('options','<div class="setpage"><h1>Settings</h1><div class="setgrp"><small>GAMEPLAY</small>'+tog('run','Always run',pref.run)+tog('snow','Snow particles',pref.snow)+tog('tracks','Footprints',pref.tracks)
 +'</div><div class="setgrp"><small>SOUND</small>'+slide('vol','Game volume',.7)+slide('mvol','Music',1)+slide('avol','Ambience · wind and hum',1)+slide('svol','Sound effects',1)
 +tog('music','Music',pref.music)+tog('amb','Ambience',pref.amb!==false)+tog('sound','Sound effects',pref.sound)
 +'</div><div class="setgrp"><small>INPUT</small><button onclick="controlsCard(false,true)">Controls <b>›</b></button></div><button class="setback" onclick="back()">‹ Back</button></div>')
}
function back(){
if(panel.className==='title')return
if(panel.className==='sheet options')return fromTitle?titleScreen():pauseGame()
if(fromPause)return pauseGame()
closeView()
}








