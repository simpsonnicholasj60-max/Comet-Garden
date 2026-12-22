// Workshop: a camp building from the concept art (assets/gear.png). Press B once the lab is up to place it;
// it rises in three stages (s.shopBuild counts seconds of work), then opens (s.shop). Inside (s.inside==='shop')
// stands the workbench, where the P-7 pulse carbine is crafted.
const shopCost={Scrap:6,Ice:2,Crystal:2},shopTime=36,shopDoor=[76,306]
placeDefaults.shop=[400,610]
placeInfo.shop=['Workshop',-2,150,[0,0],[-66,-74,66,-6]]
const shopNode={i:nodes.length,k:'Shop',x:400,y:610,show:()=>s.shopBuild!=null}
nodes.push(shopNode)
// Frames in assets/gear.png, row 1: day, night, stage 0, 1, 2 (150x110 each).
function shopFrame(){if(!s.shop)return 2+Math.min(2,Math.floor((s.shopBuild||0)/(shopTime/3)));return Math.max(0,-Math.cos(s.t/dayLen*6.28))>.45?1:0}
function drawShop(x,y,frame=shopFrame()){
 oval(x,y-6,70,10,'#33407155')
 g.imageSmoothingEnabled=false;g.drawImage(A.gear,frame*150,104,150,110,x-75,y-104,150,110)
 if(!s.shop&&s.shopBuild!=null&&frame>1){
  // Sparks and a progress bar while it goes up.
  if(Math.sin(tm*9)>.3)D(x-30+((tm*40)%60),y-50-((tm*23)%30),2,2,'#ffd36b')
  D(x-40,y+6,80,5,'#1b2340');D(x-39,y+7,78*Math.min(1,(s.shopBuild||0)/shopTime),3,'#ffb543')
 }
}
function shopTick(d){
 if(s.shopBuild==null||s.shop)return
 s.shopBuild+=d
 if(s.shopBuild>=shopTime){s.shop=true;say('PIP · Workshop finished! Press E at the door, then use the workbench.')}
}
function shopCostOk(){return Object.entries(shopCost).every(([k,n])=>s[k]>=n)}
function buildShop(){
 if(!shopCostOk())return say('Workshop · still needed · '+costLeft(shopCost))
 startPlacing('shop',()=>{for(let k in shopCost)s[k]-=shopCost[k];s.shopBuild=0;say('PIP · Foundation down. The workshop will be finished in about half a minute.')})
}
function shopAction(){
 if(!s.shop)return say('Workshop · '+Math.floor(100*(s.shopBuild||0)/shopTime)+'% built')
 Object.assign(s,{inside:'shop',x:shopDoor[0],y:shopDoor[1]});sfx('door')
 px=s.x+23;py=s.y;keys={};prints=[];moving=side=false;up=true;mark=walk=null;path=[]
 say('Workshop · E at the workbench to craft');save();draw()
}
// Inside: the concept-art interior at 2x in the middle of the room; its wall and floor tiles carry on to the edges.
// Walls keep the explorer off the shelves, bench and cabinet.
let shopArt=null
function shopObstacles(){return [[100,188,0,196],[200,402,0,222],[414,490,0,226]]}
function shopStand(x,y){return x>=14&&x<=586&&y>=150&&y<=334&&!shopObstacles().some(([l,r,t,b])=>x>l-3&&x<r+3&&y>t&&y<b+3)}
function shopTarget(){
 if(s.y>=318&&s.x<132)return 'Exit'
 if(s.y>=222&&s.y<262&&s.x>196&&s.x<406)return 'Bench'
 return null
}
function shopActionInside(){
 let o=shopTarget()
 if(o==='Exit')return crossDoor(false)
 if(o==='Bench'){qty=1;return craftScreen(s.Carbine?3:4,s.Carbine?'':'Workbench · the P-7 pulse carbine can be built here')}
 say('Move to the workbench, or the doorway at the bottom left.')
}
function shopDraw(){
 roomOpen.hidden=true
 if(!shopArt)shopArt=withCanvas(600,340,()=>{
  g.imageSmoothingEnabled=false
  let a=A.gear,y0=214
  for(let x=0;x<600;x+=8)g.drawImage(a,0,y0,4,100,x,0,8,200),g.drawImage(a,0,y0,4,100,x+4,0,8,200)  // wall, from the room's left edge
  for(let y=124;y<340;y+=24)for(let x=0;x<600;x+=24)g.drawImage(a,4,y0+100,12,12,x,y,24,24) // floor tiles
  g.drawImage(a,0,y0,200,124,100,0,400,248)
  D(0,0,600,6,'#2b2f45')
 })
 g.drawImage(shopArt,0,0)
 // the doorway out, bottom left
 D(28,328,96,12,'#2b2f45');for(let k=0;k<6;k++)D(33+k*15,331,8,3,'#ffb543');label(76,318,'EXIT')
 let busy=!panel.hidden&&view==='crafting'
 if(busy&&Math.sin(tm*14)>0){for(let k=0;k<4;k++)D(330+((tm*60+k*17)%40),150-((tm*30+k*9)%20),2,2,'#ffd36b')}
 hero(s.x,s.y)
 let target=shopTarget()
 if(target)label(s.x,s.y-58,'E · '+(target==='Exit'?'Exit to Cryvora':'Workbench'))
 label(300,64,'WORKBENCH')
 clock.textContent='CRYVORA / WORKSHOP'
 tip.textContent=tm<until?msg:'E · Workbench    Exit at the doorway, bottom left'
}
