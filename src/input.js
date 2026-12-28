function codeKey(e){return /^Key[A-Z]$/.test(e.code)?e.code.slice(3).toLowerCase():e.key.toLowerCase()}
onkeydown=e=>{
 let k=codeKey(e)
 if(!started||e.altKey||e.ctrlKey||e.metaKey)return
 if(reel>=0)return introKey(k,e)
 if(cut&&panel.hidden)return cutKey(k,e)
 if(launch){e.preventDefault?.();if([' ','escape','e'].includes(k)&&!e.repeat)launch.t=liftAt+10;return}
 if(editing)return editKey(e,k)
 if(k==='h'&&panel.hidden&&!e.repeat&&s.inside===true)return editRoom(true)
 if(k==='escape'&&placing&&panel.hidden){e.preventDefault();if(!e.repeat)cancelPlace();return}
 if(k==='escape'){
 e.preventDefault();if(e.repeat)return
 if(panel.hidden)pauseGame()
 else if(/^picture/.test(panel.className)){
 if(view==='saves'){if(pickingReplacement)locker();else titleScreen()}
 else  if(view==='locker')titleScreen()
 else if(view!=='menu')back()
 }else if(panel.className==='sheet pause')closeView()
 else if(panel.className==='sheet options')back()
 else if(fromTitle)titleScreen()
 else back()
 return
 }
 if(!panel.hidden){
 if(!e.repeat&&/^picture/.test(panel.className)&&({inventory:['i','g'],crafting:['c'],tree:['u'],journal:['j','k']})[view]?.includes(k))back()
 return
 }
 if(fishing?.reel&&(k==='e'||k===' ')){e.preventDefault?.();if(!e.repeat)reelTap();return}
 if(placing&&(k==='e'||k==='enter')){if(!e.repeat)confirmPlace();return}
 if(['w','a','s','d','shift'].includes(k)){keys[k]=true;e.preventDefault();return}
 if(e.repeat)return
 ;if(/^[1-8]$/.test(k))return hotKey(k-1)
 if(k===' '){e.preventDefault?.();return strike()}
 ;({e:act,f:eat,q:scan,c:craft,i:inv,j:()=>unlocked('journal')?atlas():lockedSay('journal'),k:()=>{if(panel.hidden)unlocked('lexicon')?lexiconScreen():lockedSay('lexicon')},b:buildMenu,m:()=>{if(panel.hidden)toggleMap()},l:()=>{if(panel.hidden)questLog()},g:()=>{if(panel.hidden)equipment()}})[k]?.()
}
onkeyup=e=>{let k=codeKey(e);keys[k]=false;if(k==='e'||k===' ')reelHold=false}
c.addEventListener?.('pointerdown',e=>{if(fishing?.reel&&panel.hidden)reelTap()})
onpointerup=()=>{reelHold=false}


init().catch(e=>{tip.textContent=e.message;console.error(e)})
