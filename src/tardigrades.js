// Cryvora's inhabitants: giant tardigrades. Sprites in assets/tardigrade.png (tools/tardigrade_art.py):
// one row per colouring, columns 0-3 walk side-on facing right, 4-5 face the camera.
// Each tardigrade is a node (k 'Tardi') that wanders near home. Talking with T.O.W.E.R. repaired records a word in s.words.
const tardiPal={peach:0,stone:1,moss:2,frost:3},tardis=[]
function tardi(z,name,pal,a,b,o={}){
 let t=zoneNode(z,'Tardi',a,b,{name,pal,hx:a*32+16,hy:b*32+16,roam:48,scale:1,face:1,step:0,wait:1,...o})
 tardis.push(t);return t
}
tardi('village','Elder Oolu','stone',23,10,{roam:0,scale:1.2,elder:true,word:['oolu','elder, the old one'],
 say:'The elder lowers its great head until its mouth-tube almost touches your visor, then hums a long, slow note.',
 gift:['Welcome gift','The elder rolls a moss-wrapped bundle toward you. Inside · 2 Frostberry seeds they must have gathered near our pod.',()=>{s.Seed+=2}]})
tardi('village','Moss tender','moss',15,17,{roam:56,word:['mrrb','moss, food'],
 say:'It is grazing on the moss beds, shearing the tips with its mouth-tube. It pushes a clump toward you.',
 food:true})
tardi('village','Spring keeper','peach',24,15,{roam:30,word:['hhsu','warm water'],
 say:'It dips a clawed foot in the steaming spring and points at your O₂ meter. P.I.P. · “I think it means the warm air here refills our tanks.”'})
tardi('village','Crystal carver','stone',27,18,{roam:24,word:['vexa','crystal, bright stone'],
 say:'It scratches a fresh glyph into the moss-stone with one hooked claw.',
 gift:['A carved crystal','The carver presses two polished violet crystals into your gloves.',()=>{s.Crystal+=2}]})
tardi('village','The watcher','frost',30,12,{roam:40,show:()=>s.glyphs>=1,word:['tuun','stone that speaks'],
 say:'It’s the one that hid behind the ruin! It waves a foreleg north, toward the glacier, and clicks twice.'})
tardi('village','Little one','peach',9,13,{roam:70,scale:.62,kid:true,word:['tik-tik','small one'],
 say:'It circles your boots, then copies P.I.P.’s beep perfectly. P.I.P. · “Rude.”'})
tardi('village','Little one','frost',22,19,{roam:70,scale:.58,kid:true,word:['tik-tik','small one'],
 say:'It tumbles over in the snow and waits for you to laugh.'})
tardi('glacier','Ice grazer','frost',24,9,{roam:80,word:['sskai','ice'],
 say:'It is licking frost off a crystal, completely unbothered by the cold.'})
tardi('wreck','Scrap sniffer','stone',13,17,{roam:70,word:['krrt','sky-metal'],
 say:'It is sniffing our hull plates. It taps one, then looks up at the sky.'})
function tardiTick(d){
 for(let o of tardis){
 if(!inZone(o)){o.talk=false;continue}
 let near=dist(o)<70
 o.talk=near
 if(near||o.roam===0){o.walking=false;if(near&&Math.abs(s.x-o.x)>8)o.face=Math.sign(s.x-o.x);continue}
 if(o.wait>0){o.wait-=d;o.walking=false;continue}
 if(!o.to){
  let t=R()*6.283,r=o.roam*(.3+R()*.7),x=o.hx+Math.cos(t)*r,y=o.hy+Math.sin(t)*r*.6
  if(blocked(x,y))continue
  o.to={x,y}
 }
 let dx=o.to.x-o.x,dy=o.to.y-o.y,l=Math.hypot(dx,dy),v=(o.kid?30:16)*d
 if(l<2||blocked(o.x+dx/l*v*3,o.y+dy/l*v*3)){o.to=null;o.wait=1.5+R()*3.5;o.walking=false;continue}
 o.x+=dx/l*v;o.y+=dy/l*v;o.step+=v;o.walking=true;if(Math.abs(dx)>1)o.face=Math.sign(dx)
 }
}
function blocked(x,y){return (s.zone?zoneBlocks[s.zone]:blocks).has(tile(x,y))}
// Keep the explorer from walking through a tardigrade's body.
function tardiBlock(x,y){
 let inside=(o,u,v)=>((u-o.x)/(26*o.scale))**2+((v-o.y+4)/(9*o.scale))**2<1
 return tardis.some(o=>inZone(o)&&inside(o,x,y)&&!inside(o,s.x,s.y))
}
function drawTardi(o,alpha=1){
 let sc=o.scale,front=o.talk||o.peek,col=front?4+(Math.floor(tm*1.5+o.i)%2):o.walking?Math.floor(o.step/6)%4:0,bob=!o.walking&&!front&&Math.floor(tm*1.2+o.i)%2
 oval(o.x,o.y,24*sc,5*sc,'#292b5855')
 g.save();g.globalAlpha=alpha;g.translate(Math.round(o.x),Math.round(o.y));g.scale((front?1:o.face)*sc,sc);g.imageSmoothingEnabled=false
 g.drawImage(A.tardigrade,col*72,tardiPal[o.pal]*52,72,52-bob,-36,-49+bob,72,52-bob)
 if(o.elder){oval(0,-44,14,5,'#356a4f');oval(-3,-46,9,3,'#74ad68');D(-12,-42,3,2,'#a8d68a');D(16,-38,2,38,'#6b4a3a');D(15,-41,4,4,'#9fe8ff')}
 g.restore()
}
function speech(){let marks='⊓◇∴⊥⋔△⌂⊔⋈',w='';for(let k=0;k<11;k++)w+=k===4||k===8?' ':marks[Math.floor(R()*marks.length)];return '<span class="glyphs">'+w+'</span>'}
function talkTardi(o){
 guideSeen('tardi')
 let body=speech()+'<br>'+o.say,buttons=[['Back']]
 if(!s.tower)body+='<br><br>P.I.P. · “Our T.O.W.E.R. is still cracked, so it can’t record a word of this. Repair it from Equipment (G).”'
 else{
 s.words??={}
 let [w,meaning]=o.word,fresh=!s.words[w]
 s.words[w]=meaning
 body+='<br><br>T.O.W.E.R. · '+(fresh?'new word recorded':'word confirmed')+' · <b>“'+w+'”</b> ≈ '+meaning+'?<br><small>Lexicon · '+Object.keys(s.words).length+' words. More voices and ruin texts will sharpen the meaning.</small>'
 }
 if(o.gift&&!s.gifts?.[o.name])buttons.unshift([o.gift[0],()=>{s.gifts??={};s.gifts[o.name]=true;o.gift[2]();openBox(o.gift[0],o.gift[1],[['Thank them']])}])
 if(o.food)buttons.unshift(['Share the moss cake',()=>{if((s.mossAt??-99)>s.t-60)return say('The moss tender is still chewing. Come back later.');s.mossAt=s.t;s.food=Math.min(100,s.food+35);say('Moss cake · +35 food. Chewy, a little minty.')}])
 openBox(o.name,body,buttons)
}
function arriveVillage(){
 guideSeen('village')
 openBox('Mossburrow','P.I.P. · “Domes of moss, a hot spring, lamps of glowing lichen… and <b>them</b>.”<br><br>“They look exactly like the tardigrades from Urath’s microscope slides. Water bears! Eight stubby legs, a little mouth-tube, and here they’re the size of a rover.”<br><br>Walk up to one and press E to listen. With T.O.W.E.R. repaired, every voice adds a word to your lexicon. Stand near the warm spring to refill O₂.',[['Say hello']])
}
function lexicon(){let w=Object.keys(s.words||{});return w.length?'Lexicon · '+w.length+' word'+(w.length>1?'s':'')+' · '+w.map(k=>k+' ≈ '+s.words[k]).join(' · '):''}
function reach(o){return o.k==='Tardi'?44*o.scale:33}
