let X=0,Y=0,path=[],up=false,seed=81
const roll=()=>((seed=seed*16807%2147483647)/2147483647),tile=(x,y)=>Math.floor(x/32)+40*Math.floor(y/32),cx=i=>i%40*32+16,cy=i=>Math.floor(i/40)*32+16
let blocks=new Set(),trees=[],lamps=[],floor=document.createElement('canvas')
floor.width=1280;floor.height=896
const shore=(a,b)=>((a-8)/5)**2+((b-16)/4)**2<1||((a-33)/4)**2+((b-7)/3)**2<1
let A={},side=false,started=false
async function init(){
await Promise.all(Object.entries(images).map(async ([k,url])=>{
// Hold big pictures as short blob: links, so CSS never carries megabytes of inline data (that froze Electron).
try{if(url.startsWith('data:')&&typeof URL.createObjectURL==='function'){url=URL.createObjectURL(await (await fetch(url)).blob());images[k]=url}}catch{}
let im=new Image;im.src=url;await im.decode();A[k]=im
if(['props','sprites','gait'].includes(k)){
let a=document.createElement('canvas');a.width=im.width;a.height=im.height;let b=a.getContext('2d');b.drawImage(im,0,0)
let f=b.getImageData(0,0,a.width,a.height),d=f.data
for(let i=0;i<d.length;i+=4){let green=d[i+1]-Math.max(d[i],d[i+2]);if(green>70&&d[i+1]>160)d[i+3]=0;else if(green>40)d[i+1]-=green*.65}
b.putImageData(f,0,0);A[k]=a}
}))
ground();if(s.inside===true&&!s.room){s.x=300;s.y=293;px=323;py=293}g.scale(2,2);baseGait=A.gait;dress();started=true;document.querySelector('#loading')?.remove?.();draw();titleScreen();frame(performance.now());setInterval(save,5000);onpagehide=()=>{cancelGrab();save()}
}
function sprite(k,i,x,y,w,h){
let a=A[k],u=a.width/3,v=a.height/2
g.drawImage(a,i%3*u,Math.floor(i/3)*v,u,v,x-w/2,y-h,w,h)}
function ground(){
for(let i=0;i<1120;i++){
let a=i%40,b=Math.floor(i/40)
if(a<3||a>36||b<3||b>24||((a-6)/3.3)**2+((b-16.4)/2.6)**2<1||((a-33.4)/3.6)**2+((b-7)/3.2)**2<1||b>=8&&b<=10&&a>=17&&a<=25||a>=12&&a<=15&&b>=9&&b<=11)blocks.add(i)}
for(let t of labTiles)blocks.add(t)
for(let o of nodes)blocks.delete(tile(o.x,o.y))
zoneGround()
lamps=[[530,367],[858,367],[406,455],[784,525],[585,594],[1000,600]]
}
function landscape(){
if(s.zone)return zoneLandscape()
g.drawImage(A.terrain,0,0,1280,896)
for(let [x,y] of (teaching()?[]:lamps)){oval(x,y+19,7,3,'#40518077');D(x-2,y,4,20,N);D(x-5,y-7,10,13,N);D(x-3,y-5,6,9,'#ffb543');D(x-2,y-4,4,7,W);D(x-5,y-8,10,2,'#f9fcff')}
for(let [i,x,y,w] of [[0,596,358,151],[1,740,357,171],[2,441,385,124]]){
if(teaching()&&i===2){debris(x,y,true);continue}
if(i===0&&!shelterReady()){if(s.lesson==='habitat')drawSite(624,368,'Habitat');continue}
if(i===1&&teaching()){if(s.lesson==='greenhouse')drawSite(720,382,'Greenhouse');continue}

oval(x,y-18,w*.41,11,'#33407166');sprite('props',i,x,y,w,w)}
if(!teaching())for(let o of nodes)if(o.k==='Trail'&&!o.z)trailSign(o)
if(shelterReady())label(621,349,'HAB · O₂');if(!teaching())label(740,203,'GREENHOUSE');label(440,381,teaching()?'DAMAGED POD':s.won?'ONLINE':'HOPPER')
}
