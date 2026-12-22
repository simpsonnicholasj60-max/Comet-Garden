let baseGait,draft,sw,sh,view='',filter=0,item='Berry'
const defaults=[0,0,0,0,0,0,2,4,3,0,0,0,0],colors=['#efc698','#d66c29','#606c45','#353544','#9671b7','#59668e']
const badge=document.createElement('span')
badge.id='badge';document.querySelector('#vitbar').prepend(badge)
// Suit colours, from Nick's approved character sheets (concept-art/characters).
// A look is [unused, suit, accent, scarf, pack, body (0 female, 1 male, 2 alien), skin, hair style, hair colour, race, race colour,
// eye colour, facial hair]. Men have 18 hair styles (the 9 shared ones, then the 9 male ones) and facial hair.
const suitColors=[['Cream','#D8C8AA'],['White','#E8E8EE'],['Olive','#77864A'],['Charcoal','#4C4F5C'],['Lavender','#A694CC'],['Slate','#5D78A6']]
const accentColors=[['Orange','#DD6422'],['Teal','#1FB2AC'],['Gold','#D9A43E'],['Red','#C8303A'],['Lime','#7DC24A'],['Violet','#8A56D0']]
const scarfColors=[['Teal','#1FA8A2'],['Orange','#E0662A'],['Lavender','#9A72D6'],['Crimson','#C23A44'],['Forest','#3F8A44'],['Gold','#E2AE3A'],['Sky','#5A9CE0'],['Rose','#E07AA8']]
const packColors=[['Cream','#DCCDB0'],['Charcoal','#4A4C58'],['Olive','#6C7A3A'],['Orange','#D9692A'],['Navy','#2F4A7A'],['Plum','#7A4A86']]
const hex=c=>c.slice(1).match(/../g).map(x=>parseInt(x,16))
// The explorer is stacked from the approved layer art (tools/astronaut_layers.py builds the four sheets, laid out
// like the 4x3 walk sheet): fixed parts, then the suit fabric, the accents, the pack and the scarf. Each colour
// layer holds shading codes (0 = not here, else 1 + 254*t) that are painted with the chosen colour's ramp.
const rampStops=[0,.22,.5,.78,1]
function rampLut(c){
 let b=hex(c),r=[b.map((v,j)=>v*.22+[14,8,18][j]),b.map(v=>v*.55),b,b.map(v=>v+(255-v)*.3),b.map(v=>v+(255-v)*.62)],lut=new Uint8ClampedArray(256*3)
 for(let n=1;n<256;n++){let t=(n-1)/254,k=t<=.22?0:t<=.5?1:t<=.78?2:3,f=(t-rampStops[k])/(rampStops[k+1]-rampStops[k]);for(let j=0;j<3;j++)lut[n*3+j]=r[k][j]+(r[k+1][j]-r[k][j])*f}
 return lut
}
let astroData={}
function astroRead(k){let im=A[k],c=document.createElement('canvas');c.width=im.width;c.height=im.height;let b=c.getContext('2d');b.drawImage(im,0,0);let d=b.getImageData(0,0,c.width,c.height);d.width??=im.width;return d}
// set 'astro': the 4x3 walk sheet; set 'hold': the two-handed holds (tools/holds/build_holds.py), 12x2: front, side, back x 4 walk frames; rows carbine, drill.
function astroLayers(set='astro'){
 if(astroData[set])return astroData[set]
 let read=astroRead
 return astroData[set]={w:A[set+'_fixed'].width,h:A[set+'_fixed'].height,fixed:read(set+'_fixed'),pack:read(set+'_pack'),t1:read(set+'_t1').data,t2:read(set+'_t2').data}
}
function astronaut(look,set='astro'){
 let [,suit=0,accent=0,scarf=0,pack=0]=look,L=astroLayers(set),c=document.createElement('canvas');c.width=L.w;c.height=L.h
 let b=c.getContext('2d'),out=b.getImageData(0,0,L.w,L.h),d=out.data,pk=L.pack.data,t1=L.t1,t2=L.t2
 if(!d.length)return c
 d.set(L.fixed.data)
 let ls=rampLut(suitColors[suit][1]),la=rampLut(accentColors[accent][1]),lc=rampLut(scarfColors[scarf][1]),lp=rampLut(packColors[pack][1])
 const put=(i,lut,n)=>{d[i]=lut[n*3];d[i+1]=lut[n*3+1];d[i+2]=lut[n*3+2];d[i+3]=255}
 for(let i=0;i<d.length;i+=4){
  if(t1[i])put(i,ls,t1[i])
  if(t1[i+1])put(i,la,t1[i+1])
  if(pk[i+3]){d[i]=pk[i];d[i+1]=pk[i+1];d[i+2]=pk[i+2];d[i+3]=255}
  if(t2[i])put(i,lp,t2[i])
  if(t1[i+2])put(i,lc,t1[i+2])
 }
 b.putImageData(out,0,0);return c
}
// Heads: Nick's approved v3 sheets (concept-art/characters/v3), packed by tools/heads/build_heads.py into 181x211 tiles
// (12 to a row, shown at 2x). Humans: (body*9 + style)*2 + part, drawn with shading codes painted in the chosen skin
// and hair colour. Aliens: 36 + (race*3 + colour)*2 + part, in full colour. Part 0 sits behind the suit, part 1 in front.
const skinTones=[['Porcelain','#F6D2BC'],['Light','#EDBB98'],['Medium','#D29468'],['Tan','#B57446'],['Brown','#8A5232'],['Deep','#5C3320']]
const hairColors=[['Black','#2E2733'],['Dark brown','#4E3022'],['Brown','#80502E'],['Auburn','#B0482A'],['Blonde','#E8C062'],['Silver','#D2D4DE'],['Teal','#2FA6A0'],['Lavender','#A27ED6']]
const hairStyles=[['Buzz','SHORT'],['Crop','SHORT'],['Curls','SHORT'],['Bob','MEDIUM'],['Waves','MEDIUM'],['Twists','MEDIUM'],['Ponytail','LONG'],['Long','LONG'],['Braids','LONG']]
const races=[['Mossling','Plant folk',[['Fern','#6FB04A'],['Sage','#9DB57A'],['Bloom','#C57AB0']]],['Glimmerkin','Crystal folk',[['Ice','#8FD3E8'],['Amethyst','#A88AE0'],['Rose','#E89AB0']]],
 ['Lumari','Glowing drifters',[['Lilac','#B49AE6'],['Aqua','#6FD0C8'],['Peach','#F0A982']]],['Burrowkin','Water bear folk',[['Tan','#D8B48A'],['Pebble','#A9A49A'],['Moss','#9CB07A']]],
 ['Axolo','Frilled swimmers',[['Pink','#F2A0B4'],['Gold','#E8C26A'],['Teal','#5EB8B4']]],['Cyclarn','One-eyed seers',[['Ember','#E08A4A'],['Slate','#7F8FB0'],['Jade','#5FAE86']]]]
const maleStyles=[['Side part','SHORT'],['Quiff','SHORT'],['Spikes','SHORT'],['Undercut','SHORT'],['Mohawk','SHORT'],['Afro','MEDIUM'],['Shag','MEDIUM'],['Man bun','LONG'],['Shaved','SHORT']]
const facialStyles=['Clean','Stubble','Mustache','Handlebar','Goatee','Chin strap','Short beard','Full beard','Long beard','Mutton chops']
const eyeColors=[['Brown','#462C22'],['Dark','#26180F'],['Hazel','#7A5A2E'],['Amber','#A8741E'],['Green','#3F7A3C'],['Blue','#3C66B0'],['Grey','#6C7888'],['Violet','#6E4CB0']]
const longHair=[4,5,7,8],headDrop=16
const styleName=l=>l[7]<9?hairStyles[l[7]][0]:maleStyles[l[7]-9][0]
function ramp5(c){let b=hex(c);return [b.map((v,j)=>v*.4+[10,0,12][j]),b.map((v,j)=>v*.7+[4,0,6][j]),b,b.map(v=>v+(255-v)*.28),b.map(v=>v+(255-v)*.55)].map(r=>r.map(v=>Math.min(255,Math.floor(v))))}
let headData=null
function headTile(look,part){
 headData??={fixed:astroRead('heads_fixed'),code:astroRead('heads_code')}
 let [,,,,,body,skin,style,hc,race,rc,eye,fh]=look
 let n=part===2?53+fh:body===2?63+(race*3+rc)*2+part:style>=9?36+(style-9)*2+part:(body*9+style)*2+part
 let c=document.createElement('canvas');c.width=181;c.height=211
 let b=c.getContext('2d'),out=b.getImageData(0,0,181,211),d=out.data,F=headData.fixed,C=headData.code.data,W=F.width
 if(!d.length||!F.data.length)return c
 let pal=[skinTones[skin][1],hairColors[hc][1]].map(h=>{let r=ramp5(h);return [...r,r[0].map(v=>Math.floor(v*.55))]}),iris=hex(eyeColors[eye][1])
 let x0=n%12*181,y0=Math.floor(n/12)*211
 for(let y=0;y<211;y++)for(let x=0;x<181;x++){
  let i=(y*181+x)*4,j=((y0+y)*W+x0+x)*4
  d[i]=F.data[j];d[i+1]=F.data[j+1];d[i+2]=F.data[j+2];d[i+3]=F.data[j+3]
  for(let ch=0;ch<2;ch++)if(C[j+ch]){let p=pal[ch][C[j+ch]-1];d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=255}
  if(C[j+2]===2){d[i]=iris[0];d[i+1]=iris[1];d[i+2]=iris[2];d[i+3]=255}
  else if(C[j+2]){d[i]=Math.floor(d[i]*.65+235*.35);d[i+1]=Math.floor(d[i+1]*.65+110*.35);d[i+2]=Math.floor(d[i+2]*.65+110*.35)}
 }
 b.putImageData(out,0,0);return c
}
// The explorer with the helmet off (the concept's figure): back hair, the suit's front frame without its helmet, then the face.
// Long hair falls over the shoulders, so its lower part is drawn again over the suit. 362x422, the suit 60px down.
let bustArt={}
function heroBust(look){
 let key=look.join()
 if(bustArt[key])return bustArt[key]
 let c=document.createElement('canvas');c.width=362;c.height=422
 let b=c.getContext('2d'),suit=lookArt[look.slice(1,5).join()]??=astronaut(look),fw=suit.width/4,fh=suit.height/3
 b.imageSmoothingEnabled=false
 b.drawImage(headTile(look,0),0,headDrop,362,422)
 let body=document.createElement('canvas');body.width=fw;body.height=fh
 let bb=body.getContext('2d');bb.drawImage(suit,3*fw,0,fw,fh,0,0,fw,fh)
 let im=bb.getImageData(0,0,fw,fh),L=astroLayers(),d=im.data
 if(d.length)for(let y=0;y<170;y++)for(let x=0;x<fw;x++){let i=(y*fw+x)*4,j=(y*L.w+3*fw+x)*4;if(!(L.t1[j+2]&&y>=135))d[i+3]=0}
 bb.putImageData(im,0,0);b.drawImage(body,0,60)
 let front=headTile(look,1);b.drawImage(front,0,headDrop,362,422)
 if(look[5]<2&&longHair.includes(look[7]))b.drawImage(front,0,110,181,101,0,220+headDrop,362,202)
 if(look[5]===1&&look[12])b.drawImage(headTile(look,2),0,headDrop,362,422)
 return bustArt[key]=c
}
// The face for the HUD badge and the save list: the bust's head, cropped square.
let faceArt={}
function faceURL(look){
 look=lookOf(look);let key=look.join()
 if(faceArt[key])return faceArt[key]
 let c=document.createElement('canvas');c.width=c.height=132;let b=c.getContext('2d');b.imageSmoothingEnabled=false
 look[5]===2?b.drawImage(heroBust(look),76,30+headDrop,210,210,0,0,132,132):b.drawImage(heroBust(look),96,78+headDrop,176,176,0,0,132,132)
 return faceArt[key]=c.toDataURL?.()||''
}
function lookOf(l){
 l=Array.isArray(l)?l:defaults;let v=(i,n)=>Number.isInteger(l[i])&&l[i]>=0?l[i]%n:defaults[i]
 let body=v(5,3)
 return [0,v(1,6),v(2,6),v(3,8),v(4,6),body,v(6,6),body===1?v(7,18):v(7,9),v(8,8),v(9,6),v(10,3),v(11,8),body===1?v(12,10):0]
}
function dress(){
 let look=lookOf(s.look)
 badge.style.background='url('+faceURL(look)+') center/cover,#1a2444'
 A.gait=astronaut(look);A.hold=astronaut(look,'hold')
 ;[A.gaitBody,A.gaitScarf]=splitScarf(A.gait,'astro');[A.holdBody,A.holdScarf]=splitScarf(A.hold,'hold')
 A.bare=bareSheet(look)
}
// The scarf on its own (shading code layer B), so it can flutter while you walk; and the sheet without it.
function splitScarf(sheet,set){
 let w=sheet.width,h=sheet.height,L=astroLayers(set),mk=()=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
 let body=mk(),scarf=mk(),bc=body.getContext('2d'),sc=scarf.getContext('2d');bc.drawImage(sheet,0,0)
 let bi=bc.getImageData(0,0,w,h),si=sc.getImageData(0,0,w,h),bd=bi.data,sd=si.data,t1=L.t1
 if(!bd.length||!t1.length)return [sheet,null]
 for(let i=0;i<bd.length;i+=4)if(t1[i+2]){sd[i]=bd[i];sd[i+1]=bd[i+1];sd[i+2]=bd[i+2];sd[i+3]=bd[i+3];bd[i+3]=0}
 bc.putImageData(bi,0,0);sc.putImageData(si,0,0);return [body,scarf]
}
// Helmet off (indoors): the walk sheet with the helmet taken out and your own head on top. Frames are 362 x 406:
// 44 extra rows above for the head. The heads are drawn facing you; from behind you see the back of the head,
// painted in your hair colour.
const bareTop=44
function bareSheet(look){
 let L=astroLayers(),F=362,FH=F+bareTop,c=document.createElement('canvas');c.width=F*4;c.height=FH*3
 let b=c.getContext('2d'),src=document.createElement('canvas');src.width=A.gait.width;src.height=A.gait.height
 let sb=src.getContext('2d');sb.drawImage(A.gait,0,0)
 let im=sb.getImageData(0,0,src.width,src.height),d=im.data
 if(!d.length||!L.t1.length)return null
 for(let r=0;r<3;r++)for(let y=r*F;y<r*F+170;y++)for(let x=0;x<src.width;x++){let i=(y*src.width+x)*4;if(!(L.t1[i+2]&&y-r*F>=135))d[i+3]=0}
 sb.putImageData(im,0,0)
 let h0=headTile(look,0),h1=headTile(look,1),h2=look[5]===1&&look[12]?headTile(look,2):null
 let back=document.createElement('canvas');back.width=181;back.height=211;let kb=back.getContext('2d')
 kb.drawImage(h0,0,0);kb.drawImage(h1,0,0);kb.globalCompositeOperation='source-atop'
 let bc=look[5]===2?races[look[9]][2][look[10]][1]:(look[7]===17||look[7]===0?skinTones[look[6]][1]:hairColors[look[8]][1]),br=ramp5(bc),rgb=v=>'rgb('+v.join()+')'
 kb.fillStyle=rgb(br[0]);kb.fillRect(0,0,181,211);kb.fillStyle=rgb(br[2]);kb.beginPath();kb.ellipse(90,72,54,60,0,0,7);kb.fill()
 kb.fillStyle=rgb(br[3]);kb.beginPath();kb.ellipse(78,48,26,18,-.4,0,7);kb.fill()
 kb.fillStyle=rgb(br[1]);for(let x=40;x<150;x+=13)kb.fillRect(x,70,2,120)
 b.imageSmoothingEnabled=false
 for(let r=0;r<3;r++)for(let f=0;f<4;f++){
  let x=f*F,y=r*FH,dx=holdShift[r][f][0]-(r===1?6:0)
  b.save();b.beginPath();b.rect(x,y,F,FH);b.clip()
  if(r===2){b.drawImage(src,f*F,r*F,F,F,x,y+bareTop,F,F);b.save();b.beginPath();b.rect(x,y,F,bareTop+190);b.clip();b.drawImage(back,x+dx,y+headDrop+bareTop-60,362,422);b.restore()}
  else{b.drawImage(h0,x+dx,y+headDrop+bareTop-60,362,422);b.drawImage(src,f*F,r*F,F,F,x,y+bareTop,F,F);b.drawImage(h1,x+dx,y+headDrop+bareTop-60,362,422);if(h2)b.drawImage(h2,x+dx,y+headDrop+bareTop-60,362,422)}
  b.restore()
 }
 return c
}
// Suit locker preview: the in-game explorer with the draft colours, cached per combination.
let lookArt={},flipView=0,helmetOn=false
function draftArt(){let k=lookOf(draft).slice(1,5).join();return lookArt[k]??=astronaut(lookOf(draft))}
function drawFigure(cv,view,frame=3){
 let b=cv.getContext('2d');b.clearRect(0,0,cv.width,cv.height);b.imageSmoothingEnabled=false
 if(view==='bust')return b.drawImage(heroBust(lookOf(draft)),0,0,cv.width,cv.height)
 let a=draftArt(),fw=a.width/4,fh=a.height/3
 if(cv.height>cv.width)return b.drawImage(a,frame*fw,view*fh,fw,fh,0,60*cv.width/362,cv.width,cv.width)
 b.drawImage(a,frame*fw,view*fh,fw,fh,0,0,cv.width,cv.height)
}
function figureCanvas(x,y,w,h,view,cls='',tall=false){
 let cv=document.createElement('canvas');cv.width=362;cv.height=tall?422:362
 Object.assign(cv.style,{position:'absolute',left:x/sw*100+'%',top:y/sh*100+'%',width:w/sw*100+'%',height:h/sh*100+'%',pointerEvents:'none',imageRendering:'pixelated'})
 cv.className=cls;panel.append(cv);drawFigure(cv,view);return cv
}
// A small bust (head and shoulders) for the hair style and race buttons.
function bustThumb(x,y,w,h,look,face=false){
 let cv=document.createElement('canvas');cv.width=cv.height=96
 Object.assign(cv.style,{position:'absolute',left:x/sw*100+'%',top:y/sh*100+'%',width:w/sw*100+'%',height:h/sh*100+'%',pointerEvents:'none',imageRendering:'pixelated',zIndex:6})
 let b=cv.getContext('2d');b.imageSmoothingEnabled=false;face?b.drawImage(heroBust(look),106,150,150,150,0,0,96,96):b.drawImage(heroBust(look),26,look[5]===2?20:60,310,310,0,0,96,96)
 panel.append(cv);return cv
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
 const pick=(id,i)=>()=>{draft[id]=i;if(id>4){helmetOn=false;flipView=0}locker()},alien=draft[5]===2
 // Left: who you are. Human (female or male: skin, hair style, hair colour) or Alien (race, race colour).
 box(18,112,512,546,'',null,'lockpanel')
 box(40,120,468,30,'BODY',null,'lockhead')
 ;['HUMAN','ALIEN'].forEach((n,i)=>box(40+i*240,158,228,44,n,()=>{if(alien!==!!i){draft[5]=i?2:0;helmetOn=false;flipView=0}locker()},'lockbtn tab'+(alien===!!i?' active':''),n==='HUMAN'?'Human':'Alien'))
 if(!alien){
  ;['FEMALE','MALE'].forEach((n,i)=>box(64+i*190,212,170,32,n,()=>{draft[5]=i;if(i===0&&draft[7]>=9)draft[7]=4;helmetOn=false;flipView=0;locker()},'lockbtn sub'+(draft[5]===i?' active':''),n==='FEMALE'?'Female':'Male'))
  box(40,252,224,24,'SKIN TONE',null,'lockhead small');box(284,252,224,24,'EYE COLOR',null,'lockhead small')
  skinTones.forEach(([n,c],i)=>{let e=hit(42+i*37,282,32,32,n+' skin',pick(6,i),'swatch dot'+(draft[6]===i?' active':''));e.style.background=c})
  eyeColors.forEach(([n,c],i)=>{let e=hit(286+i*28,286,24,24,n+' eyes',pick(11,i),'swatch dot'+(draft[11]===i?' active':''));e.style.background=c})
  box(40,322,468,24,'HAIR COLOR',null,'lockhead small')
  hairColors.forEach(([n,c],i)=>{let e=hit(46+i*58,352,30,30,n+' hair color',pick(8,i),'swatch dot'+(draft[8]===i?' active':''));e.style.background=c})
  box(40,392,468,24,'HAIR STYLE',null,'lockhead small')
  let styles=draft[5]===1?[...hairStyles,...maleStyles]:hairStyles
  styles.forEach(([n],i)=>{
   let x=42+i%6*77,y=422+Math.floor(i/6)*58
   hit(x,y,70,52,n+' hair',pick(7,i),'swatch thumb'+(draft[7]===i?' active':''));bustThumb(x+9,y+1,52,50,Object.assign(draft.slice(),{7:i,12:0}))
  })
  if(draft[5]===1){
   box(40,600,468,22,'FACIAL HAIR',null,'lockhead small')
   facialStyles.forEach((n,i)=>{let x=42+i*46.6;hit(x,624,42,32,n==='Clean'?'Clean shaven':n,pick(12,i),'swatch thumb'+(draft[12]===i?' active':''));bustThumb(x+5,624,32,32,Object.assign(draft.slice(),{12:i}),true)})
  }
 }else{
  box(40,214,468,28,'RACE',null,'lockhead small')
  races.forEach(([n,desc],i)=>{
   let x=40+i%3*158,y=250+Math.floor(i/3)*156
   hit(x,y,148,148,n+' · '+desc,pick(9,i),'swatch thumb'+(draft[9]===i?' active':''))
   bustThumb(x+19,y+6,110,110,Object.assign(draft.slice(),{9:i,10:draft[9]===i?draft[10]:0}))
   box(x,y+116,148,26,n.toUpperCase(),null,'locksum')
  })
  box(40,568,468,28,'RACE COLOR',null,'lockhead small')
  races[draft[9]][2].forEach(([n,c],i)=>{let e=hit(52+i*150,604,58,44,n+' '+races[draft[9]][0],pick(10,i),'swatch dot'+(draft[10]===i?' active':''));e.style.background=c;box(116+i*150,612,80,30,n.toUpperCase(),null,'locksum left')})
 }
 // Right panel: scarf and backpack colours.
 box(1090,146,428,506,'',null,'lockpanel')
 box(1114,162,380,36,'SCARF',null,'lockhead')
 scarfColors.forEach(([n,c],i)=>{let e=hit(1118+i%4*94,206+Math.floor(i/4)*90,80,78,n+' scarf',pick(3,i),'swatch scarfsw'+(draft[3]===i?' active':''));e.style.setProperty('--c',c)})
 box(1114,396,380,36,'BACKPACK',null,'lockhead')
 packColors.forEach(([n,c],i)=>{let e=hit(1118+i%3*126,440+Math.floor(i/3)*100,108,88,n+' backpack',pick(4,i),'swatch packsw'+(draft[4]===i?' active':''));e.style.setProperty('--c',c)})
 // Bottom panel: suit and accent colours, a summary and the three views.
 box(12,668,1512,334,'',null,'lockpanel')
 box(40,676,660,30,'SUIT COLOR',null,'lockhead small')
 suitColors.forEach(([n,c],i)=>{let e=hit(46+i*104,712,84,50,n+' suit',pick(1,i),'swatch'+(draft[1]===i?' active':''));e.style.background=c})
 box(40,770,660,30,'ACCENT COLOR',null,'lockhead small')
 accentColors.forEach(([n,c],i)=>{let e=hit(46+i*104,806,84,50,n+' accents',pick(2,i),'swatch'+(draft[2]===i?' active':''));e.style.background=c})
 let who=alien?races[draft[9]][2][draft[10]][0]+' '+races[draft[9]][0]:(draft[5]?'Male':'Female')+' · '+skinTones[draft[6]][0]+' · '+eyeColors[draft[11]][0].toLowerCase()+' eyes · '+hairColors[draft[8]][0]+' '+styleName(draft).toLowerCase()+(draft[5]===1&&draft[12]?' · '+facialStyles[draft[12]].toLowerCase():'')
 box(40,866,660,30,who+' · '+suitColors[draft[1]][0].toLowerCase()+' suit',null,'locksum')
 box(300,934,240,52,'⚄ RANDOMIZE',()=>{let b=Math.floor(Math.random()*3);draft=lookOf([0,...[6,6,8,6].map(n=>Math.floor(Math.random()*n)),b,...[6,b===1?18:9,8,6,3,8,10].map(n=>Math.floor(Math.random()*n))]);locker()},'lockbtn','Randomize')
 box(820,682,660,36,'FRONT · SIDE · BACK',null,'lockhead')
 ;[0,1,2].forEach(v=>{box(840+v*214,724,176,176,'',null,'ministage');figureCanvas(846+v*214,728,164,164,v)})
 // Centre: the explorer on a stage, helmet off (front) or on, with a flip button for the side and back.
 box(548,112,448,546,'',null,'stage')
 let bare=!helmetOn&&flipView===0
 figureCanvas(592,120,360,420,bare?'bust':flipView,'bigfig',true)
 box(680,534,184,30,(bare?'HELMET OFF':'HELMET ON')+' · '+['FRONT','SIDE','BACK'][flipView],null,'locksum')
 box(566,574,200,34,'HELMET OFF',()=>{helmetOn=false;flipView=0;locker()},'lockbtn sub'+(bare?' active':''),'Helmet off')
 box(778,574,200,34,'HELMET ON',()=>{helmetOn=true;locker()},'lockbtn sub'+(bare?'':' active'),'Helmet on')
 box(640,614,264,38,'⟲ FLIP VIEW',()=>{flipView=(flipView+1)%3;if(flipView)helmetOn=true;locker()},'lockbtn','Flip view')
 box(40,934,220,52,'‹ BACK',titleScreen,'lockbtn','Back to title')
 box(1276,934,220,52,'BEGIN ›',begin,'lockbtn','Begin journey')
}
function atlas(){
 screenArt('journal',1536,1024)
 ;['Garden','Field Journal','Expeditions','Research','Inventory','Settings'].forEach((n,i)=>hit(10,394+48*i,216,47,n,[closeView,back,expedition,()=>s.lab?labResearch():say('Build the laboratory to open the research tree.'),()=>inventoryScreen(),()=>settings(false)][i]))
}
function expedition(){if(teaching())return lessonBoard();closeView();if(s.inside)crossDoor(false);mark=nodes[1];say(s.won?'Mycelis route plotted.':'Hopper marked · Bring 2 Frostberries and 1 core.')}
