// The Hopper: the small lander that survived the crash, parked at camp. It starts wrecked and is repaired one
// step at a time (s.hop = steps done). Each step changes how it looks: the art is the Hopper sprite with damage
// painted over it, and every repair paints part of that damage away. All six steps done = s.won (launch ready).
// Costs from the demo review (Nick, 2026-12-22): each repair sends the player to one part of the game.
// [name, text, items, research, extra] · extra: bur = a restored Mossburrow burrow, meals = different meals carried.
const hopSteps=[
 ['Dig it out','Clear the snow drift and loose debris off the landing legs.',{}],
 ['Patch the hull','Rivet salvaged plates over the three hull breaches.',{Scrap:4},'hull'],
 ['Rebuild the fin','Straighten the torn stabiliser fin and weld a prism-glass brace into it.',{Scrap:3,Prism:1}],
 ['Install the comet’s heart','The old core is cracked right through. The engine needs a power source nobody on Cryvora has found yet.',{},null,{story:'everybody'}],
 ['Seal the canopy','The cockpit window needs clear crystal glass, shaped in the heat of a warm spring.',{},null,{story:'everybody'}],
 ['Plot the route home','The comet’s trail is full of shards. Without a chart of a safe way through, we’d be launching blind.',{},null,{story:'everybody'}]
]
function hopDone(){if(s.won)s.hop=hopSteps.length;return s.hop||0}
const hopMeals=['Stew','Broth','Roast','Tart','Jam']
function hopExtraOk(x){return !x||!x.story&&(!x.bur||burDone(x.bur))&&(!x.meals||hopMeals.filter(k=>s[k]>0).length>=x.meals)}
function hopReady(i){let st=hopSteps[i];return st&&(!st[3]||s.res?.[st[3]])&&Object.entries(st[2]).every(([k,n])=>s[k]>=n)&&hopExtraOk(st[4])}
function hopNeeds(i){let st=hopSteps[i];return [...(st[3]&&!s.res?.[st[3]]?['research the Hopper hull study at the lab']:[]),...Object.entries(st[2]).filter(([k,n])=>(s[k]||0)<n).map(([k,n])=>k==='Chart'?'the star chart piece (follow the story letters)':(n-(s[k]||0))+' more '+(itemNames[k]||k).toLowerCase()),...(st[4]?.story?['the story to go on (follow the objective at the top right)']:[]),...(st[4]?.bur&&!burDone(st[4].bur)?['restore Mossburrow’s spring basin']:[]),...(st[4]?.meals&&hopMeals.filter(k=>s[k]>0).length<st[4].meals?[st[4].meals+' different meals from the galley (stew, broth, roast, tart, jam)']:[])].join(', ')}
function hopperMenu(){
 let n=hopDone()
 if(s.won)return openBox('✦  Hopper','Fuelled, sealed and ready. P.I.P. is already strapped in.',[['Launch',launchOrFarewell],['Not yet']])
 let list=hopSteps.map(([name,,cost,res,x],i)=>'<div class="hopstep '+(i<n?'done':i===n?'next':'')+'">'+(i<n?'✓ ':i===n?'▸ ':'· ')+name+(i>=n?' <small>'+[...(res?['hull study']:[]),...Object.entries(cost).map(([k,v])=>k==='Chart'?'star chart piece':v+' '+(itemNames[k]||k).toLowerCase()),...(x?.story?['comes with the story']:[]),...(x?.bur?['spring basin restored']:[]),...(x?.meals?[x.meals+' different meals']:[])].join(' + ')+'</small>':'')+'</div>').join('')
 let st=hopSteps[n],ok=hopReady(n)
 openBox('Hopper repairs · '+n+' / '+hopSteps.length,list+'<br>'+st[1]+(ok?'':'<br><span class="need">Still needed · '+hopNeeds(n)+'</span>'),[...(ok?[[st[0],()=>repairHopper(n)]]:[]),['Back']])
}
function repairHopper(i){
 if(hopDone()!==i||!hopReady(i))return
 for(let [k,v] of Object.entries(hopSteps[i][2]))s[k]-=v
 if(hopSteps[i][4]?.meals){let left=hopSteps[i][4].meals;for(let k of hopMeals)if(left&&s[k]>0){s[k]--;left--}}
 s.hop=i+1;hopFx=tm;hopArt={}
 if(s.hop===hopSteps.length){s.won=true;save();return openBox('✦  Hopper online','P.I.P. • “Three meals aboard, and the old star chart is plugged into the nav computer. I can see a route!”<br><br>The Hopper is repaired and fuelled. Ready for liftoff?',[['Launch',launchOrFarewell],['Keep gardening']])}
 save();say('Hopper · '+hopSteps[i][0]+' done · '+s.hop+' / '+hopSteps.length);hopperMenu()
}
// The tutorial stop at the Hopper: P.I.P. explains it, and digging it out is the first repair.
function inspectHopper(){
 playCut('hopper',()=>{s.hop=Math.max(1,s.hop||0);hopFx=tm;hopArt={};s.lesson='habitat';save();say('PIP · Hopper dug out. Gather scrap and crystals, then press B to choose where the habitat goes.')})
}
let hopArt={},hopFx=-9
// Damage painted over the 512x512 sprite cell. Holes, fin, canopy, power and snow each go away with their repair step.
const hopHoles=[[206,212,50,38],[336,262,44,44],[226,304,38,28]]
function hopperArt(n){
 if(hopArt[n])return hopArt[n]
 let a=A.props,u=a.width/3,v=a.height/2,cv=document.createElement('canvas');cv.width=cv.height=512
 let x=cv.getContext?.('2d');if(!x)return null
 x.drawImage(a,2*u,0,u,v,0,0,512,512)
 let jag=(cx,cy,w,h,seed)=>{x.beginPath();for(let j=0;j<14;j++){let an=j/14*6.283,r=.72+((j*7+seed)%5)*.08;x.lineTo(cx+Math.cos(an)*w/2*r,cy+Math.sin(an)*h/2*r)}x.closePath()}
 // hull breaches → patch plates
 hopHoles.forEach(([cx,cy,w,h],j)=>{
  if(n<2){
   let soot=x.createRadialGradient?.(cx,cy,2,cx,cy,w*1.1);if(soot){soot.addColorStop(0,'rgba(25,16,18,.7)');soot.addColorStop(1,'rgba(25,16,18,0)');x.fillStyle=soot}else x.fillStyle='rgba(30,20,24,.45)'
   x.beginPath();x.ellipse(cx,cy-h*.3,w*1.1,h*1.25,0,0,7);x.fill()
   jag(cx,cy,w,h,j);x.fillStyle='#17131c';x.fill();x.lineWidth=3;x.strokeStyle='#ff8a2c';x.stroke()
   x.strokeStyle='#4a3f4a';x.lineWidth=3;for(let r=-1;r<=1;r+=2){x.beginPath();x.moveTo(cx-w*.35,cy+r*h*.15);x.lineTo(cx+w*.35,cy+r*h*.2);x.stroke()}
  }else{
   x.fillStyle='#9eabb8';x.fillRect(cx-w*.62,cy-h*.6,w*1.24,h*1.2);x.strokeStyle='#4c5470';x.lineWidth=3;x.strokeRect(cx-w*.62,cy-h*.6,w*1.24,h*1.2)
   x.fillStyle='#c9d3dd';x.fillRect(cx-w*.62+3,cy-h*.6+3,w*1.24-6,4)
   x.fillStyle='#3a3f55';for(let [p,q] of [[-1,-1],[1,-1],[-1,1],[1,1]])x.fillRect(cx+p*w*.5-2,cy+q*h*.46-2,4,4)
  }
 })
 // torn right fin: cut away, with a jagged stump; the fin itself lies in the snow beside the Hopper
 if(n<3){
  let fin=document.createElement('canvas');fin.width=100;fin.height=140;fin.getContext('2d').drawImage(cv,358,230,100,140,0,0,100,140)
  x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(372,232);x.lineTo(460,232);x.lineTo(460,372);x.lineTo(380,372);x.lineTo(392,318);x.lineTo(372,300);x.closePath();x.fill();x.restore()
  x.fillStyle='#6d6259';x.beginPath();x.moveTo(366,248);x.lineTo(386,256);x.lineTo(378,276);x.lineTo(392,292);x.lineTo(372,322);x.lineTo(364,322);x.closePath();x.fill()
  x.strokeStyle='#ff8a2c';x.lineWidth=2;x.stroke()
  x.save();x.translate(452,452);x.rotate(-1.25);x.drawImage(fin,-42,-58,84,118);x.restore()
 }
 // cracked canopy
 if(n<5){
  x.fillStyle='rgba(28,32,44,.62)';x.beginPath();x.moveTo(236,114);x.lineTo(300,114);x.lineTo(314,150);x.lineTo(300,182);x.lineTo(236,182);x.lineTo(224,150);x.closePath();x.fill()
  x.strokeStyle='#e9f3ff';x.lineWidth=2.2
  for(let [p,q] of [[226,132],[300,120],[312,170],[244,180],[270,112]]){x.beginPath();x.moveTo(262,152);x.lineTo((262+p)/2+((p*3)%9-4),(152+q)/2+((q*5)%9-4));x.lineTo(p,q);x.stroke()}
 }
 // no power: engine and slit lights dark
 if(n<4){x.fillStyle='#2a2228';x.fillRect(247,368,48,16);x.fillRect(262,300,14,40)}
 else{x.fillStyle='#8ff7ff';for(let [p,q] of [[214,250],[322,250],[268,96]]){x.beginPath();x.arc(p,q,5,0,7);x.fill()}}
 // snow drift and debris over the legs
 if(n<1){
  for(let [p,q,r] of [[110,440,56],[170,432,52],[236,450,44],[300,458,40],[366,446,50],[430,440,52],[200,404,34],[330,412,30]]){x.fillStyle='#c7d3ea';x.beginPath();x.ellipse(p,q+4,r,r*.55,0,0,7);x.fill();x.fillStyle='#f1f6ff';x.beginPath();x.ellipse(p,q,r*.92,r*.48,0,0,7);x.fill()}
  for(let [p,q,w,h,c] of [[88,428,34,12,'#8a8176'],[352,440,26,10,'#f58939'],[236,446,20,14,'#6b6258']]){x.fillStyle=c;x.save();x.translate(p,q);x.rotate(.4);x.fillRect(-w/2,-h/2,w,h);x.restore()}
 }
 return hopArt[n]=cv
}
const hopperAt=[441,385,124]
function drawHopper(){
 let [hx,hy,w]=hopperAt,n=hopDone(),art=hopperArt(n),k=w/512
 oval(hx,hy-18,w*.41,11,'#33407166')
 if(art)g.drawImage(art,hx-w/2,hy-w,w,w);else sprite('props',2,hx,hy,w,w)
 let at=(p,q)=>[hx-w/2+p*k,hy-w+q*k]
 // sparks from the breaches, smoke until the core is in, engine glow after
 if(n<2)hopHoles.forEach(([p,q],j)=>{if(Math.sin(tm*9+j*2.3)>.55){let [sx,sy]=at(p,q);for(let m=0;m<3;m++)D(sx+Math.sin(tm*31+m*5)*5,sy+Math.cos(tm*23+m)*4,1.5,1.5,m%2?'#ffd36b':'#fff6da')}})
 if(n<4)for(let m=0;m<5;m++){let r=(tm*.35+m/5)%1,[sx,sy]=at(338,262);oval(sx+Math.sin(tm+m)*4+r*14,sy-r*46,3+r*7,3+r*6,'rgba(70,72,90,'+(.5*(1-r))+')')}
 else{let [sx,sy]=at(271,378);oval(sx,sy,9+Math.sin(tm*4)*1.5,3,'rgba(120,210,255,.6)')}
 // the comet splinter in the hull, until it goes to the lab bench (chapter 9)
 if(n>=1&&!s.splinterOut&&!s.won){let [sx,sy]=at(226,318),f=.55+Math.sin(tm*3)*.3;oval(sx,sy,7,7,'rgba(110,200,255,'+f*.45+')');poly('#bdf3ff',sx-2,sy+3,sx+2,sy+3,sx+1,sy-6);D(sx-1,sy-2,1,1,'#ffffff')}
 if(tm-hopFx<1.2){let r=(tm-hopFx)/1.2;g.strokeStyle='rgba(255,230,140,'+(1-r)+')';g.lineWidth=2;g.beginPath();g.ellipse(hx,hy-w*.45,w*.3+r*40,w*.42+r*40,0,0,7);g.stroke()}
}
// Walls of the Hopper body, fins and legs, kept close to the art.
function hopperRects(){let [hx,hy]=hopperAt;return [[hx-25,hy-108,hx+25,hy-24],[hx-40,hy-66,hx+40,hy-40],[hx-34,hy-24,hx+34,hy-14]]}
