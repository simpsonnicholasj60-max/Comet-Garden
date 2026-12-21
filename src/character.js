let baseGait,draft,sw,sh,view='',filter=0,item='Berry'
const defaults=[0,0,0,0,0,-1],colors=['#efc698','#d66c29','#606c45','#353544','#9671b7','#59668e']
const badge=document.createElement('span')
badge.id='badge';document.querySelector('#vitbar').prepend(badge)
function dress(){
 let [portrait,color,helmet,scarf,pack]=s.look||defaults
 badge.style.background='url('+images.locker+') '+(46+143*(portrait%3))/1404*100+'% '+(207+149*Math.floor(portrait/3))/892*100+'% / 1163.64% 775.76%'
 A.gait=baseGait
 if(!color&&!helmet&&!scarf&&!pack)return
 let a=document.createElement('canvas'),w=a.width=baseGait.width,h=a.height=baseGait.height,b=a.getContext('2d')
 b.drawImage(baseGait,0,0)
 let f=b.getImageData(0,0,w,h),data=f.data
 let pal=[colors[color],['','#ef7834','#b88be5'][scarf],['','#483e47','#79774c'][pack],['','#eea535','#ba9b69'][helmet]].map(v=>v&&v.slice(1).match(/../g).map(x=>parseInt(x,16)))
 for(let i=0;i<data.length;i+=4){
 let r=data[i],g=data[i+1],blue=data[i+2],y=(i/4/w*3)%1,row=Math.floor(i/4/w*3)
 if(!data[i+3]||r+g+blue<170)continue
 let tint=g>r*1.25&&blue>r*1.15&&y>.3?pal[1]:r>blue&&r>=g&&blue>65?(y<.41?pal[3]:row===2&&y<.72&&pack?pal[2]:pal[0]&&color?pal[0]:null):null
 if(tint)for(let j=0;j<3;j++)data[i+j]=tint[j]*(r+g+blue)/580
 }
 b.putImageData(f,0,0);A.gait=a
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
 const group=(id,x,y,w,h,dx,dy,n,names)=>{
 for(let i=0;i<n;i++){
 let left=x+i%3*dx,top=y+Math.floor(i/3)*dy
 if(id===1||id===5){left=x+i*dx;top=y}
 if(i===0&&draft[id]!==0&&id!==5){
 let e=box(left,top,w,h);e.style.boxShadow='inset 0 0 0 7px #1a2139';e.style.border='.1cqw solid #aea59d'
 }
 hit(left,top,w,h,names[i],()=>{
 draft[id]=i
 if(id===5)draft=[draft[0],...[ [2,0,0,2],[1,0,1,0],[3,1,1,1],[4,0,2,0] ][i],i]
 else if(id!==0)draft[5]=-1
 locker()
 },draft[id]===i&&(i!==0||id===5)?'active':'')
 }}
 group(0,43,202,140,141,143,150,6,Array.from({length:6},(_,i)=>'Portrait '+(i+1)))
 group(1,49,554,68,68,68.5,0,6,['Ivory','Orange','Olive','Graphite','Lilac','Slate'])
 ;[['Classic helmet','Headlamp','Visor brim'],['Teal scarf','Orange scarf','Purple scarf'],['Standard pack','Mining pack','Trail pack']].forEach((names,i)=>group(2+i,1111,[196,355,514][i],126,[111,110,121][i],134,0,3,names))
 group(5,186,687,293,255,315,0,4,['Botanical','Orange suit','Mining','Lavender'])
 if(draft[1]){
 let e=box(0,0,1536,1024);e.style.cssText+=';pointer-events:none;background:'+colors[draft[1]]+';mix-blend-mode:multiply;clip-path:polygon(46% 22%,51% 24%,54% 33%,52% 34%,51% 30%,53% 50%,50% 50%,49% 36%,46% 51%,43% 51%,46% 33%,43% 33%,44% 26%)'
 }
 hit(34,920,75,64,'Back to title',titleScreen)
 hit(1436,923,78,63,'Begin journey',begin)
}
function atlas(){
 screenArt('journal',1536,1024)
 ;['Garden','Field Journal','Expeditions','Upgrade','Inventory','Settings'].forEach((n,i)=>hit(10,394+48*i,216,47,n,[closeView,back,expedition,upgrades,()=>inventoryScreen(),()=>settings(false)][i]))
}
function expedition(){if(teaching())return lessonBoard();closeView();if(s.inside)crossDoor(false);mark=nodes[1];say(s.won?'Mycelis route plotted.':'Hopper marked · Bring 2 Frostberries and 1 core.')}
