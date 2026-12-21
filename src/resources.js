let px=s.x+22,py=s.y,walk=null,msg='',until=0,mark=null,face=1,moving=false,tm=0
function say(t){msg=t;until=tm+4}
function openBox(title,body,buttons){panel.style.backgroundImage='';panel.className='';walk=null;for(let k in keys)keys[k]=false;panel.hidden=false;panel.innerHTML='<h2>'+title+'</h2><p>'+body+'</p>';for(let [t,f] of buttons){let b=document.createElement('button');b.textContent=t;b.onclick=()=>{panel.hidden=true;f?.();save();b.blur()};panel.append(b)}}

const recipes=[['Water',2,{Ice:1}],['Core',1,{Scrap:5,Crystal:2}],['Drill',1,{Scrap:2,Crystal:1}],['Sprinkler',1,{Ice:2,Scrap:3}]]
const dist=o=>Math.hypot(o.x-s.x,o.y-s.y),ready=o=>visibleNode(o)&&!(s.resp[o.i]>s.t),near=closestNode,storm=()=>s.t%150>122
function eat(){if(panel.hidden){if(!s.Berry)return say('No berries. The Hab has emergency food.');s.Berry--;s.food=Math.min(100,s.food+45);say('Frostberry • +45 nutrition')}}
function scan(){if(teaching())return pipDirection();if(s.inside==='greenhouse'&&panel.hidden)return greenScan();if(s.inside&&panel.hidden)return say('Press H to decorate. Walk near a station and use E. Exit below.');if(panel.hidden){let k=s.Berry<2?(Object.values(s.plots).includes(-1)&&!s.Water?'Ice':Object.keys(s.plots).length||(s.Water||s.Sprinkler)?'Bed':'Ice'):s.Core?'Hopper':s.Scrap<5?'Scrap':s.Crystal<2?'Crystal':'Hopper';mark=nodes.filter(o=>o.k===k&&ready(o)).sort((a,b)=>dist(a)-dist(b))[0];if(k==='Bed')mark=nodes[2];say(mark?'P.I.P. • Highlighting '+(k==='Bed'?'Greenhouse':k)+'. Follow the gold marker.':'P.I.P. • Deposits regenerate in 30 seconds.')}}
