let px=s.x+22,py=s.y,walk=null,msg='',until=0,mark=null,face=1,moving=false,tm=0
function say(t){msg=t;until=tm+4}
function openBox(title,body,buttons){panel.style.backgroundImage='';panel.style.backgroundColor='';panel.className='';walk=null;for(let k in keys)keys[k]=false;panel.hidden=false;panel.innerHTML='<h2>'+title+'</h2><p>'+body+'</p>';for(let [t,f,trade] of buttons){let b=document.createElement('button');b.textContent=t;if(trade)tradeIcons(b,trade);b.onclick=()=>{panel.hidden=true;f?.();save();b.blur()};panel.append(b)}}
// A trade button shows pictures: what you give → what you get, with counts, above its words.
function tradeIcons(b,{cost,get,off}){
 let row=document.createElement('span');row.className='trade'+(off?' off':'')
 let icon=(k,n)=>{let w=document.createElement('span');w.className='ti';let i=document.createElement('span');i.className='tiart';itemArt(i,k);let c=document.createElement('b');c.textContent=n;w.append(i,c);w.title=itemNames[k]||k;return w}
 for(let [k,n] of Object.entries(cost))row.append(icon(k,n))
 let arrow=document.createElement('i');arrow.textContent='→';row.append(arrow)
 if(get)row.append(icon(...get))
 b.prepend(row);b.classList?.add('tradeBtn')
}
// What a trade gives, read from its words and its give function: '2 scrap → 1 Frostberry seed', ()=>s.Seed++
function tradeSpec(name,cost,give){let m=/s\.(\w+)/.exec(String(give)),k=m?.[1]==='corePart'?'Core':m?.[1],n=+(/→\s*(\d+)/.exec(name)?.[1]||1);return {cost,get:k?[k,n]:null,off:!canPay(cost)}}

const recipes=[['Water',2,{Ice:1}],['Core',1,{Scrap:5,Crystal:2}],['Drill',1,{Scrap:2,Crystal:1}],['Sprinkler',1,{Ice:2,Scrap:3}],['Carbine',1,{Scrap:6,Shard:3}],['Battery',1,{Scrap:2,Crystal:1}],['Pylon',1,{Scrap:4,Crystal:2,Battery:1}]]
const dist=o=>Math.hypot(o.x-s.x,o.y-s.y),ready=o=>visibleNode(o)&&!(s.resp[o.i]>s.t),near=closestNode,storm=()=>{let w=s.wx;return !!w&&w.kind==='blizzard'&&w.day===dayNo()&&dayFrac()>=w.from&&dayFrac()<w.to}
// Food: F eats the first thing in this list you carry; the hotbar eats a chosen one. The galley cooks bigger meals.
const foods={Berry:['Frostberry',45],Snowroot:['Snowroot',60],Starmelon:['Starmelon',50],Glowcap:['Glowcap',20],Emberpod:['Emberpod',15],MossCake:['Moss cake',35],
 Stew:['Snowroot stew',100],Broth:['Glowcap broth',35],Roast:['Roast emberpod',25],Tart:['Starmelon tart',70],Jam:['Frostberry jam',40],DriedCap:['Dried glowcaps',15],Frostfin:['Frostfin',30],Glassfish:['Glassfish',45],Auroraeel:['Aurora eel',60]}
// The galley turns one harvest into a meal you carry (meals are better food, favourite gifts and quest items).
const cooked={Snowroot:'Stew',Glowcap:'Broth',Emberpod:'Roast',Starmelon:'Tart'}
const foodExtra={Glowcap:{air:35},Broth:{air:50},DriedCap:{air:30},Glassfish:{air:20},Emberpod:{sta:1},Roast:{sta:1},Starmelon:{hp:40},Tart:{hp:60},Jam:{hp:20},Auroraeel:{hp:40}}
function eat(k){
 if(!panel.hidden)return
 if(!foods[k])k=Object.keys(foods).find(f=>s[f]>0)
 if(!k)return say('Nothing to eat · grow crops in the greenhouse or trade at the Mossburrow market.')
 s[k]--;guideSeen('eat');let [n,f]=foods[k],extra=''
 s.food=Math.min(100,s.food+f)
 let x=foodExtra[k]||{}
 if(x.air){s.air=Math.min(100,s.air+x.air);extra+=' · +'+x.air+' O₂'}
 if(x.sta){s.sta=100;s.warm=s.t+60;extra+=' · full stamina, warm through blizzards for a minute'}
 if(x.hp){s.hp=Math.min(100,(s.hp??100)+x.hp);extra+=' · +'+x.hp+' health'}
 sfx('eat');say(n+' • +'+f+' food'+extra)
}
function scan(){if(teaching())return pipDirection();if(s.inside==='greenhouse'&&panel.hidden)return greenScan();if(s.inside==='lab'&&panel.hidden)return labScan();if(panel.hidden&&guideScan())return;if(s.inside&&panel.hidden)return say('Press H to decorate. Walk near a station and use E. Exit below.');if(panel.hidden){let k=s.Berry<2?(Object.values(s.plots).includes(-1)&&!s.Water?'Ice':Object.keys(s.plots).length||(s.Water||s.Sprinkler)?'Bed':'Ice'):s.Core?'Hopper':s.Scrap<5?'Scrap':s.Crystal<2?'Crystal':'Hopper';mark=nodes.filter(o=>o.k===k&&ready(o)).sort((a,b)=>dist(a)-dist(b))[0];if(k==='Bed')mark=nodes[2];say(mark?'P.I.P. • Highlighting '+(k==='Bed'?'Greenhouse':k)+'. Follow the gold marker.':'P.I.P. • Deposits regenerate in 30 seconds.')}}
