const slots={Drill:0,Water:2,Core:4,Seed:5,Berry:10,Crystal:13,Scrap:16,Ice:17,Sprinkler:3}
const details={Drill:'Doubles resource yield',Water:'Waters a planted bed',Core:'Powers the Hopper',Seed:'Plant in an empty bed',Berry:'F restores 45 food',Crystal:'Used in power systems',Scrap:'Build equipment',Ice:'Melt into water',Sprinkler:'Waters every bed'}
function crop(x,y,w,h,sx,sy,ew,eh){
 let e=box(x,y,w,h,'',null,'crop')
 e.style.backgroundSize=1752/ew*100+'% '+897/eh*100+'%'
 e.style.backgroundPosition=sx/(1752-ew)*100+'% '+sy/(897-eh)*100+'%'
 return e
}
function tileArt(k,x,y,w,h){
 let j=slots[k]
 if(k==='Sprinkler')return crop(x,y,w,h,1302,309,223,178)
 return crop(x,y,w,h,661+(j%5)*104,252+Math.floor(j/5)*77,78,j<5?62:49)
}
function workshop(i=3,notice=''){
 guideSeen('craft')
 selected=i;screenArt('craft',1152,897)
 panel.style.setProperty('--art','url('+images.craft+')')
 panel.style.backgroundSize='152.083333% 100%';panel.style.backgroundPosition='right center'
 // Mask the thin edge of the excluded panel.
 box(0,0,17,897,'',null,'cover')
 box(992,21,133,48,'× BACK',back,'close')
 box(760,21,220,48,'⛭ EQUIPMENT',()=>equipment(true),'close')
 let groups=['All','Seeds','Tools','Minerals','Food','Machines','Owned']
 let allowed=[Object.keys(slots),['Seed'],['Drill','Water'],['Ice','Scrap','Crystal'],['Berry'],['Core','Sprinkler'],Object.keys(slots).filter(k=>s[k])][filter]
 groups.forEach((n,j)=>hit(51+j*74,185,73,49,n,()=>{filter=j;workshop(i)},filter===j&&j?'active':''))
 if(!allowed.includes(item))item=allowed[0]
 for(let j=0;j<25;j++){
 let k=Object.keys(slots).find(a=>slots[a]===j),x=54+j%5*104.3,y=247+Math.floor(j/5)*77.1
 if(!allowed.includes(k)){box(x,y,96,71,'',null,'ink').style.borderColor='#837e79';continue}
 if(k==='Sprinkler')tileArt(k,x+3,y+3,90,65)
 box(x+54,y+44,39,25,s[k],null,'num')
 hit(x,y,96,71,"Inspect "+k,()=>{item=k;workshop(i)},item===k?'active':'')
 }
 if(item!=='Berry'){
 box(60,669,490,159,'',null,'cover')
 if(item){tileArt(item,73,690,126,100);box(215,692,335,44,item.toUpperCase()+' × '+s[item]);box(215,743,335,60,details[item],null,'ink')}
 else box(84,703,442,81,'No matching items')
 }else box(480,674,70,31,'×'+s.Berry,null,'cover')
 let [k,q,cost]=recipes[i],built=k!=='Water'&&s[k]
 if(!i&&s.built?.[4])q=4
 ;[3,0,1,2,-1,-2].forEach((r,j)=>{
 let n=r<0?r===-1?'Upgrades':'Field journal':recipes[r][0]
 let x=622+j*85
 if(j){hit(x,186,83,55,n,r<0?r===-1?upgrades.bind(null,'Select an upgrade'):atlas:()=>{qty=1;workshop(r)},r===i?'active':'');box(x,232,83,19,r===-1?'Upgrades':r===-2?'Journal':n,null,'cover').style.cssText+=';font-size:1.02cqw;pointer-events:none'}
 else hit(x,185,88,57,n,()=>{qty=1;workshop(r)})
 })
 if(i!==3){
 box(621,258,506,257,'',null,'ink');tileArt(k,774,286,202,166)
 box(651,536,444,32,k.toUpperCase()+' × '+qty*q,null,'cover')
 }
 box(637,590,477,134,'',null,'cover')
 let costArray=Object.entries(cost)
 costArray.forEach(([a,n],j)=>{
 let x=costArray.length===1?809:698+220*j
 tileArt(a,x+14,596,103,70)
 box(x-28,669,190,53,a+' '+s[a]+' / '+n*qty,null,s[a]>=n*qty?'lit':'ink')
 })
 if(costArray.length===2)box(848,621,52,46,'+')
 box(668,766,80,40,qty,null,'cover')
 for(let j of [-1,1])hit(j<0?642:750,759,43,54,j<0?'Less':'More',()=>{
 qty=i===0?Math.max(1,Math.min(99,qty+j)):1;workshop(i,i?'Single installation':'')
 })
 if(built)box(820,751,283,70,'INSTALLED',null,'lit')
 else hit(820,751,283,70,'Craft',()=>{
 if(!makeRecipe(i,qty))return workshop(i,'Gather more materials')
 qty=1;workshop(i,k+' crafted')
 })
 if(notice)box(300,20,554,53,notice,null,'ink')
}
