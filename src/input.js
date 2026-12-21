function codeKey(e){return /^Key[A-Z]$/.test(e.code)?e.code.slice(3).toLowerCase():e.key.toLowerCase()}
onkeydown=e=>{
 let k=codeKey(e)
 if(!started||e.altKey||e.ctrlKey||e.metaKey)return
 if(reel>=0)return introKey(k,e)
 if(editing)return editKey(e,k)
 if(k==='h'&&panel.hidden&&!e.repeat&&s.inside===true)return editRoom(true)
 if(k==='escape'){
 e.preventDefault();if(e.repeat)return
 if(panel.hidden)pauseGame()
 else if(panel.className==='picture'){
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
 if(!e.repeat&&panel.className==='picture'&&({craft:['i','c'],tree:['u'],journal:['j']})[view]?.includes(k))back()
 else if(!e.repeat&&k==='g'&&panel.className==='sheet gear')back()
 return
 }
 if(['w','a','s','d','shift'].includes(k)){keys[k]=true;e.preventDefault();return}
 if(e.repeat)return
 ;({e:act,f:eat,q:scan,c:craft,i:craft,j:atlas,g:()=>equipment(),u:()=>upgrades()})[k]?.()
}
onkeyup=e=>keys[codeKey(e)]=false


init().catch(e=>{tip.textContent=e.message;console.error(e)})
