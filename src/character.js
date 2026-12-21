let baseGait,draft,sw,sh,view='',filter=0,item='Berry'
const defaults=[0,0,0,0,0,-1],colors=['#efc698','#d66c29','#606c45','#353544','#9671b7','#59668e']
const badge=document.createElement('span')
badge.id='badge';document.querySelector('#vitbar').prepend(badge)
// Suit colours recolour the real suit pixels: cream panels take the chosen colour, keeping their light and shade.
const hex=c=>c.slice(1).match(/../g).map(x=>parseInt(x,16))
function toHsl(r,g,b){r/=255;g/=255;b/=255;let M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m,h=0,s=d?d/(1-Math.abs(2*l-1)):0;if(d)h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return [h*60,s,l]}
function fromHsl(h,s,l){let c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2,[r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return [(r+m)*255,(g+m)*255,(b+m)*255]}
function shade(data,i,target,l,ref){let [H,S,L]=toHsl(...target),[r,g,b]=fromHsl(H,S,Math.max(0,Math.min(.97,l*L/ref)));data[i]=r;data[i+1]=g;data[i+2]=b}
// part(x,y,h,s,l) names what a pixel is: 'suit' (cream panels), 'accent' (orange trim), 'scarf' (teal) or null.
function suitPart(h,s,l){return h>=10&&h<=60&&(l>.64||l>.36&&s<.42)?'suit':h>=5&&h<=36&&s>=.42&&l>.28&&l<=.64?'accent':h>=160&&h<=205&&s>.22&&l>.18?'scarf':null}
function recolor(img,look,area){
 let [,color,helmet,scarf,pack]=look,a=document.createElement('canvas'),w=a.width=img.width,h=a.height=img.height,b=a.getContext('2d')
 b.drawImage(img,0,0)
 let [x0,y0,x1,y1]=area||[0,0,w,h],f=b.getImageData(x0,y0,x1-x0,y1-y0),data=f.data,fw=x1-x0
 let suit=color?hex(colors[color]):null,sc=scarf?hex(['','#ef7834','#b88be5'][scarf]):null,hc=helmet?hex(['','#eea535','#ba9b69'][helmet]):null,pc=pack?hex(['','#6a5a4a','#79774c'][pack]):null
 for(let i=0;i<data.length;i+=4){
 if(!data[i+3])continue
 let [H,S,L]=toHsl(data[i],data[i+1],data[i+2]),part=suitPart(H,S,L)
 if(!part&&!pc)continue
 let px=i/4%fw,py=Math.floor(i/4/fw),fy=area?0:(py*3/h)%1,row=area?0:Math.floor(py*3/h)
 if(!area&&pc&&row>0&&fy>.45&&fy<.74&&H>=18&&H<=52&&S>.12&&S<.6&&L>.32&&L<.66&&(row===2||px%(w/4)<w/8))shade(data,i,pc,L,.5)
 else if(part==='suit'&&suit)shade(data,i,suit,L,.8)
 else if(part==='scarf'&&sc)shade(data,i,sc,L,.42)
 else if(part==='accent'&&hc&&(area||fy<.41))shade(data,i,hc,L,.52)
 }
 b.putImageData(f,x0,y0);return a
}
function dress(){
 let look=s.look||defaults,[portrait,color,helmet,scarf,pack]=look
 badge.style.background='url('+images.locker+') '+(46+143*(portrait%3))/1404*100+'% '+(207+149*Math.floor(portrait/3))/892*100+'% / 1163.64% 775.76%'
 A.gait=color||helmet||scarf||pack?recolor(baseGait,look):baseGait
}
// The locker's big painted explorer is recoloured the same way, so the preview shows the real suit.
let lockerArt={}
function lockerImage(){
 let key=draft.slice(1,5).join()
 if(key==='0,0,0,0')return images.locker
 if(lockerArt[key])return lockerArt[key]
 // Held as a short blob: link (inline data in CSS froze Electron before); shown as soon as it is ready.
 let c=recolor(A.locker,[0,...draft.slice(1,5)],[645,122,905,584])
 c.toBlob?.(blob=>{lockerArt[key]=URL.createObjectURL(blob);if(view==='locker'&&draft.slice(1,5).join()===key)panel.style.backgroundImage='url('+lockerArt[key]+')'},'image/jpeg',.92)
 return images.locker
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
 panel.style.backgroundImage='url('+lockerImage()+')'
 hit(34,920,75,64,'Back to title',titleScreen)
 hit(1436,923,78,63,'Begin journey',begin)
}
function atlas(){
 screenArt('journal',1536,1024)
 ;['Garden','Field Journal','Expeditions','Upgrade','Inventory','Settings'].forEach((n,i)=>hit(10,394+48*i,216,47,n,[closeView,back,expedition,upgrades,()=>inventoryScreen(),()=>settings(false)][i]))
}
function expedition(){if(teaching())return lessonBoard();closeView();if(s.inside)crossDoor(false);mark=nodes[1];say(s.won?'Mycelis route plotted.':'Hopper marked · Bring 2 Frostberries and 1 core.')}
