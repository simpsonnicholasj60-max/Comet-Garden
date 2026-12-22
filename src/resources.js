let px=s.x+22,py=s.y,walk=null,msg='',until=0,mark=null,face=1,moving=false,tm=0
function say(t){msg=t;until=tm+4}
function openBox(title,body,buttons){panel.style.backgroundImage='';panel.style.backgroundColor='';panel.className='';walk=null;for(let k in keys)keys[k]=false;panel.hidden=false;panel.innerHTML='<h2>'+title+'</h2><p>'+body+'</p>';for(let [t,f] of buttons){let b=document.createElement('button');b.textContent=t;b.onclick=()=>{panel.hidden=true;f?.();save();b.blur()};panel.append(b)}}

const recipes=[['Water',2,{Ice:1}],['Core',1,{Scrap:5,Crystal:2}],['Drill',1,{Scrap:2,Crystal:1}],['Sprinkler',1,{Ice:2,Scrap:3}],['Carbine',1,{Scrap:6,Shard:3}],['Battery',1,{Scrap:2,Crystal:1}],['Pylon',1,{Scrap:4,Crystal:2,Battery:1}]]
const dist=o=>Math.hypot(o.x-s.x,o.y-s.y),ready=o=>visibleNode(o)&&!(s.resp[o.i]>s.t),near=closestNode,storm=()=>s.t%dayLen>dayLen-45
// Food: F eats the first thing in this list you carry; the hotbar eats a chosen one. The galley cooks bigger meals.
const foods={Berry:['Frostberry',45],Snowroot:['Snowroot',60],Starmelon:['Starmelon',50],Glowcap:['Glowcap',20],Emberpod:['Emberpod',15],MossCake:['Moss cake',35]}
const cooked={Berry:['Frostberry jam',60],Snowroot:['Snowroot stew',100],Starmelon:['Starmelon slices',70],Glowcap:['Glowcap broth',35],Emberpod:['Roast emberpod',25]}
function eat(k){
 if(!panel.hidden)return
 if(!foods[k])k=Object.keys(foods).find(f=>s[f]>0)
 if(!k)return say('Nothing to eat · grow crops in the greenhouse or trade at the Mossburrow market.')
 s[k]--;guideSeen('eat');let [n,f]=foods[k],extra=''
 s.food=Math.min(100,s.food+f)
 if(k==='Glowcap'){s.air=Math.min(100,s.air+35);extra=' · +35 O₂'}
 if(k==='Emberpod'){s.sta=100;s.warm=s.t+60;extra=' · full stamina, warm through blizzards for a minute'}
 if(k==='Starmelon'){s.hp=Math.min(100,(s.hp??100)+40);extra=' · +40 health'}
 sfx('eat');say(n+' • +'+f+' food'+extra)
}
function scan(){if(teaching())return pipDirection();if(s.inside==='greenhouse'&&panel.hidden)return greenScan();if(s.inside==='lab'&&panel.hidden)return labScan();if(panel.hidden&&guideScan())return;if(s.inside&&panel.hidden)return say('Press H to decorate. Walk near a station and use E. Exit below.');if(panel.hidden){let k=s.Berry<2?(Object.values(s.plots).includes(-1)&&!s.Water?'Ice':Object.keys(s.plots).length||(s.Water||s.Sprinkler)?'Bed':'Ice'):s.Core?'Hopper':s.Scrap<5?'Scrap':s.Crystal<2?'Crystal':'Hopper';mark=nodes.filter(o=>o.k===k&&ready(o)).sort((a,b)=>dist(a)-dist(b))[0];if(k==='Bed')mark=nodes[2];say(mark?'P.I.P. • Highlighting '+(k==='Bed'?'Greenhouse':k)+'. Follow the gold marker.':'P.I.P. • Deposits regenerate in 30 seconds.')}}
