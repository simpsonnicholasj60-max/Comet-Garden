let baseGait,draft,sw,sh,view='',filter=0,item='Berry'
const defaults=[0,0,0,0,0],colors=['#efc698','#d66c29','#606c45','#353544','#9671b7','#59668e']
const badge=document.createElement('span')
badge.id='badge';document.querySelector('#vitbar').prepend(badge)
// Suit colours, from Nick's approved character sheets (concept-art/characters/in-game-style, made by recolor.py):
// the cream panels, the orange accents (stripes, ear pads, gloves, boots), the teal scarf and the pack are each
// recoloured in place, keeping their light and shade. A look is [portrait, suit, accent, scarf, pack].
const suitColors=[['Cream','#D8C8AA'],['White','#E8E8EE'],['Olive','#77864A'],['Charcoal','#4C4F5C'],['Lavender','#A694CC'],['Slate','#5D78A6']]
const accentColors=[['Orange','#DD6422'],['Teal','#1FB2AC'],['Gold','#D9A43E'],['Red','#C8303A'],['Lime','#7DC24A'],['Violet','#8A56D0']]
const scarfColors=[['Teal','#1FA8A2'],['Orange','#E0662A'],['Lavender','#9A72D6'],['Crimson','#C23A44'],['Forest','#3F8A44'],['Gold','#E2AE3A'],['Sky','#5A9CE0'],['Rose','#E07AA8']]
const packColors=[['Cream','#DCCDB0'],['Charcoal','#4A4C58'],['Olive','#6C7A3A'],['Orange','#D9692A'],['Navy','#2F4A7A'],['Plum','#7A4A86']]
const hex=c=>c.slice(1).match(/../g).map(x=>parseInt(x,16))
// Each frame of the walk sheet is 362px square. Rows: 0 front, 1 side, 2 back. The pack sits in these boxes.
const packBox={1:[98,150,158,238],2:[141,160,230,234]}
function recolor(img,look){
 let [,suit=0,accent=0,scarf=0,pack=0]=look,c=document.createElement('canvas'),w=c.width=img.width,h=c.height=img.height,b=c.getContext('2d')
 b.drawImage(img,0,0)
 if(!suit&&!accent&&!scarf&&!pack)return c
 let f=b.getImageData(0,0,w,h),d=f.data,fw=w/4,fh=h/3
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
  let x0=Math.round(col*fw),y0=Math.round(row*fh),x1=Math.round((col+1)*fw),y1=Math.round((row+1)*fh),cls=[],L={cream:[],orange:[],teal:[]}
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   let i=(y*w+x)*4;if(!d[i+3])continue
   let r=d[i]/255,g=d[i+1]/255,bl=d[i+2]/255,mx=Math.max(r,g,bl),mn=Math.min(r,g,bl),dd=mx-mn+1e-9
   let hu=(mx===r?((g-bl)/dd+6)%6:mx===g?(bl-r)/dd+2:(r-g)/dd+4)*60,sa=mx>0?dd/mx:0,v=mx
   let k=hu>=4&&hu<=40&&sa>.52&&v>.42?'orange':hu>=160&&hu<=215&&sa>.25&&v>.15&&v<.95?'teal':hu>=10&&hu<=60&&sa<=.52&&v>.5?'cream':null
   if(!k)continue
   let lum=d[i]*.3+d[i+1]*.59+d[i+2]*.11,pb=packBox[row]
   if(k==='cream'&&pb&&x-x0>=pb[0]&&x-x0<pb[2]&&y-y0>=pb[1]&&y-y0<pb[3])k='pack'
   cls.push([i,k,lum]);if(L[k])L[k].push(lum);else if(k==='pack')L.cream.push(lum)
  }
  let med=a=>{if(!a.length)return 1;a.sort((p,q)=>p-q);return a[a.length>>1]},ref={cream:med(L.cream),orange:med(L.orange),teal:med(L.teal)*1.12};ref.pack=ref.cream
  let target={cream:suit&&hex(suitColors[suit][1]),pack:pack&&hex(packColors[pack][1]),orange:accent&&hex(accentColors[accent][1]),teal:scarf&&hex(scarfColors[scarf][1])}
  for(let [i,k,lum] of cls){
   let t=target[k];if(!t)continue
   let ratio=lum/ref[k]
   for(let j=0;j<3;j++)d[i+j]=ratio<=1?t[j]*ratio:t[j]+(255-t[j])*Math.min(.55,Math.max(0,(ratio-1)*1.2))
  }
 }
 b.putImageData(f,0,0);return c
}
const portraitAt=p=>'url('+images.locker+') '+(46+143*(p%3))/1404*100+'% '+(207+149*Math.floor(p/3))/892*100+'% / 1163.64% 775.76%'
function lookOf(l){l=Array.isArray(l)?l:defaults;return [l[0]||0,l[1]%6||0,l[2]%6||0,l[3]%8||0,l[4]%6||0]}
function dress(){
 let look=lookOf(s.look)
 badge.style.background=portraitAt(look[0])
 A.gait=look.slice(1).some(Boolean)?recolor(baseGait,look):baseGait
}
// Suit locker preview: the in-game explorer with the draft colours, cached per combination.
let lookArt={},flipView=0
function draftArt(){let k=lookOf(draft).slice(1).join();return lookArt[k]??=recolor(baseGait,lookOf(draft))}
function drawFigure(cv,view,frame=3){
 let a=draftArt(),fw=a.width/4,fh=a.height/3,b=cv.getContext('2d')
 b.clearRect(0,0,cv.width,cv.height);b.imageSmoothingEnabled=false
 b.drawImage(a,frame*fw,view*fh,fw,fh,0,0,cv.width,cv.height)
}
function figureCanvas(x,y,w,h,view,cls=''){
 let cv=document.createElement('canvas');cv.width=362;cv.height=362
 Object.assign(cv.style,{position:'absolute',left:x/sw*100+'%',top:y/sh*100+'%',width:w/sw*100+'%',height:h/sh*100+'%',pointerEvents:'none',imageRendering:'pixelated'})
 cv.className=cls;panel.append(cv);drawFigure(cv,view);return cv
}
function screenArt(k,w,h){
 openBox('','',[]);panel.innerHTML='';panel.className='picture';view=k;sw=w;sh=h
 panel.style.setProperty('--ratio',w+'/'+h);panel.style.setProperty('--fs','');panel.style.setProperty('--limit',100*w/h+'vh')
 panel.style.backgroundPosition='center';panel.style.backgroundSize='100% 100%';panel.style.backgroundImage='url('+images[k]+')'
 // Re-apply the class after a layout pass. Electron's Chromium otherwise kept the panel at its old small size after a mouse click (the post-customization freeze).
 panel.className='';void panel.offsetWidth;panel.className='picture'
}
function box(x,y,w,h,t='',fn=null,cls='',label=t){
 let el=document.createElement(fn?'button':'div')
 Object.assign(el.style,{left:x/sw*100+'%',top:y/sh*100+'%',width:w/sw*100+'%',height:h/sh*100+'%'})
 el.textContent=t;el.className=cls
 if(fn){el.onclick=fn;el.title=label;el.setAttribute('aria-label',label)}
 panel.append(el);return el
}
function hit(x,y,w,h,name,fn,cls=''){return box(x,y,w,h,'',fn,cls,name)}
function locker(){
 screenArt('locker',1536,1024)
 draft=lookOf(draft)
 const pick=(id,i)=>()=>{draft[id]=i;locker()}
 // Portraits stay on the painted cards.
 // The painting frames portrait 1; dim that frame when another portrait is chosen.
 if(draft[0]){let e=box(43,202,140,141);e.style.boxShadow='inset 0 0 0 7px #1a2139';e.style.border='.1cqw solid #aea59d'}
 for(let i=0;i<6;i++)hit(43+i%3*143,202+Math.floor(i/3)*150,140,141,'Portrait '+(i+1),pick(0,i),draft[0]===i?'active':'')
 // Suit colour: new swatches over the painted ones.
 suitColors.forEach(([n,c],i)=>{let e=hit(49+i*68.5,554,64,64,n+' suit',pick(1,i),'swatch'+(draft[1]===i?' active':''));e.style.background=c})
 // Right panel: scarf and backpack colours.
 box(1090,146,428,506,'',null,'lockpanel')
 box(1114,162,380,36,'SCARF',null,'lockhead')
 scarfColors.forEach(([n,c],i)=>{let e=hit(1118+i%4*94,206+Math.floor(i/4)*90,80,78,n+' scarf',pick(3,i),'swatch scarfsw'+(draft[3]===i?' active':''));e.style.setProperty('--c',c)})
 box(1114,396,380,36,'BACKPACK',null,'lockhead')
 packColors.forEach(([n,c],i)=>{let e=hit(1118+i%3*126,440+Math.floor(i/3)*100,108,88,n+' backpack',pick(4,i),'swatch packsw'+(draft[4]===i?' active':''));e.style.setProperty('--c',c)})
 // Bottom panel (the old suit variants): accent colours and the three views.
 box(12,668,1512,334,'',null,'lockpanel')
 box(40,682,660,36,'ACCENT COLOR',null,'lockhead')
 accentColors.forEach(([n,c],i)=>{let e=hit(46+i*104,726,84,74,n+' accents',pick(2,i),'swatch'+(draft[2]===i?' active':''));e.style.background=c})
 box(40,812,660,36,[suitColors[draft[1]][0]+' suit',accentColors[draft[2]][0]+' accents',scarfColors[draft[3]][0]+' scarf',packColors[draft[4]][0]+' pack'].join(' · '),null,'locksum')
 box(40,856,240,42,'⚄ RANDOMIZE',()=>{draft=[draft[0],...[6,6,8,6].map(n=>Math.floor(Math.random()*n))];locker()},'lockbtn','Randomize')
 box(820,682,660,36,'FRONT · SIDE · BACK',null,'lockhead')
 ;[0,1,2].forEach(v=>{box(840+v*214,724,176,176,'',null,'ministage');figureCanvas(846+v*214,728,164,164,v)})
 // Centre: the explorer on a stage, with a flip button for the side and back.
 box(548,112,448,546,'',null,'stage')
 figureCanvas(582,150,380,380,flipView,'bigfig')
 box(680,544,184,34,['FRONT','SIDE','BACK'][flipView],null,'locksum')
 box(640,590,264,54,'⟲ FLIP VIEW',()=>{flipView=(flipView+1)%3;locker()},'lockbtn','Flip view')
 box(40,934,220,52,'‹ BACK',titleScreen,'lockbtn','Back to title')
 box(1276,934,220,52,'BEGIN ›',begin,'lockbtn','Begin journey')
}
function atlas(){
 screenArt('journal',1536,1024)
 ;['Garden','Field Journal','Expeditions','Upgrade','Inventory','Settings'].forEach((n,i)=>hit(10,394+48*i,216,47,n,[closeView,back,expedition,upgrades,()=>inventoryScreen(),()=>settings(false)][i]))
}
function expedition(){if(teaching())return lessonBoard();closeView();if(s.inside)crossDoor(false);mark=nodes[1];say(s.won?'Mycelis route plotted.':'Hopper marked · Bring 2 Frostberries and 1 core.')}
