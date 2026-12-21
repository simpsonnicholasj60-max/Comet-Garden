// The end of the demo: the Hopper lifts off from camp with a countdown, climbs into space, and the star map opens
// (assets/starmap.jpg) with every planet locked. launch.t runs from 0; frame() hands the canvas to launchStep while it runs.
// What unlocks the launch is still the Hopper repair in interactions.js (Nick will set the real requirements later).
let launch=null
const launchCount=10,tickLen=.6,liftAt=launchCount*tickLen
function startLaunch(){
 closeView();walk=null;path=[];for(let k in keys)keys[k]=false
 s.zone=undefined;s.inside=false;s.launched=true;save()
 launch={t:0,puffs:[],stars:Array.from({length:140},(_,i)=>[(i*197)%600,(i*89+i*i*7)%340,1+i%3])}
 for(let e of [hudEl,vitEl,hotEl])e.style.display='none'
}
function endLaunch(){
 launch=null
 for(let e of [hudEl,vitEl,hotEl])e.style.display=''
 starMap()
}
function launchStep(d){
 let L=launch;L.t+=d;tm+=d
 if(L.t>liftAt+10)return endLaunch()
 let t=L.t,rise=Math.max(0,t-liftAt),lift=rise*rise*34,lit=t>liftAt-1.8
 // camp scene, camera on the Hopper
 X=441-300;Y=Math.max(0,Math.round(385-230-Math.min(lift*.35,140)))
 let shake=lit&&rise<3?(rise<.2?3:2)*Math.sin(t*90):0
 g.save();g.translate(-X+shake,-Y);launchCamp()
 if(lit)for(let k=0;k<(rise>0?6:3);k++)L.puffs.push({x:441+(R()-.5)*30,y:385-lift+(rise>0?10:0),vx:(R()-.5)*(rise>0?60:160),vy:rise>0?30+R()*40:-R()*12,r:6+R()*8,a:1})
 for(let p of L.puffs){p.x+=p.vx*d;p.y+=p.vy*d;p.vx*=.98;p.r+=d*14;p.a-=d*.35;g.globalAlpha=Math.max(0,p.a)*.8;oval(p.x,p.y,p.r,p.r*.7,'#eef1fb')}
 g.globalAlpha=1;L.puffs=L.puffs.filter(p=>p.a>0)
 if(lit){let f=8+Math.sin(t*40)*3+(rise>0?18:0);oval(441,385-lift+6,10,f,'#ff8a2b');oval(441,385-lift+4,5,f*.6,'#fff0a8')}
 sprite('props',2,441,385-lift,124,124)
 g.restore()
 // into the sky, then space
 let up=Math.min(1,Math.max(0,(rise-2.4)/2.2))
 if(up>0){D(0,0,600,340,'rgba(6,8,30,'+up+')');for(let [x,y,z] of L.stars){g.globalAlpha=up*(.4+.2*z);D(x,(y+rise*12*z)%340,z>2?2:1,z>2?2:1,'#fff')}g.globalAlpha=1}
 if(rise>4.6){
 let k=Math.min(1,(rise-4.6)/3)
 let py=430+k*170,pg=g.createRadialGradient(260,py-120,30,300,py,300);pg.addColorStop(0,'#ffffff');pg.addColorStop(.55,'#b9daf7');pg.addColorStop(1,'#4d5fae');g.globalAlpha=Math.min(1,k*3);oval(300,py,360,240,pg);g.globalAlpha=1
 label(300,40,'LEAVING CRYVORA')
 g.save();g.translate(300+(rise-4.6)*40,250-(rise-4.6)*36);g.rotate(.6);sprite('props',2,0,0,46,46);g.restore()
 }
 if(rise>9){D(0,0,600,340,'rgba(255,255,255,'+(rise-9)+')')}
 // the countdown
 g.textAlign='center';g.fillStyle='#ffe3a0';g.strokeStyle='#120d2a';g.lineWidth=5
 let n=launchCount-Math.floor(t/tickLen)
 if(n>0){g.font='bold 64px monospace';let pop=1+.25*(1-(t%tickLen)/tickLen);g.save();g.translate(140,150);g.scale(pop,pop);g.strokeText(n,0,22);g.fillText(n,0,22);g.restore();label(140,82,'HOPPER LAUNCH · T-MINUS')}
 else if(rise<1.6){g.font='bold 44px monospace';g.strokeText('LIFTOFF!',150,160);g.fillText('LIFTOFF!',150,160)}
 g.font='bold 9px monospace';g.fillStyle='#cfe8ff';g.fillText('Space · skip',560,332)
}
// Camp with the explorer aboard: the Hopper is drawn separately so it can rise.
function launchCamp(){
 g.drawImage(A.terrain,0,0,1280,896)
 for(let [i,x,y,w] of [[0,596,358,151],[1,740,357,171]]){oval(x,y-18,w*.41,11,'#33407166');sprite('props',i,x,y,w,w)}
 oval(441,385-18,124*.41,11,'#33407166')
}
// The star map from Nick's art: every planet greyed out and locked. This is the end of the demo.
function starMap(){
 screenArt('starmap',1672,941);view='starmap'
 for(let [name,x,y,r] of [['Mycelis',700,215,104],['Ferron',1000,210,100],['Viridune',1300,205,100],['Cindral',280,458,94],['Urath',558,460,94],['Ignara',843,465,94],['Tempestra',1118,460,94],['Thalassia',1390,460,94]]){
 box(x-r,y-r,r*2,r*2,'',null,'lockedPlanet')
 box(x-30,y-34,60,60,'🔒',null,'lockIcon')
 hit(x-r,y-r,r*2,r*2,name+' · locked',()=>starMapNote(name+' is locked. New routes come in a later version.'))
 }
 box(335,330,150,32,'YOU ARE HERE',null,'hereTag')
 box(482,716,328,152,'',null,'lockedPlanet square')
 box(842,712,270,48,'ROUTE LOCKED',null,'cover')
 box(1185,772,266,68,'🔒  LOCKED',()=>starMapNote('No route can be plotted yet. This is the end of the Comet Garden demo.'),'lockedBtn')
 box(560,876,552,50,'',null,'demoEnd')
 box(560,876,552,50,'END OF THE DEMO · THANKS FOR PLAYING',null,'demoText')
 box(40,876,260,50,'‹ Back to Cryvora',()=>{closeView();s.x=470;s.y=430;say('Back on Cryvora. Keep exploring!')},'close')
 box(1372,876,260,50,'Title screen',()=>{closeView();returnToMenu()},'close')
}
function starMapNote(t){let n=panel.querySelector?.('.mapNote');if(n)n.remove?.();box(536,630,600,48,t,null,'mapNote ink')}
