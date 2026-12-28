// The demo build: Cryvora only. Held-back content (Deep Hollow 4-5, weekly big jobs) stays in the code for the full game.
const DEMO=true
const dayLen=480 // one Cryvora day in seconds (8 minutes). Each day starts at 06:00; night peaks at midnight.
function dayFrac(){return (s.t%dayLen+dayLen)%dayLen/dayLen}
function dayNo(){return Math.floor(s.t/dayLen)}
function nightLevel(){return Math.max(0,Math.cos((dayFrac()-.75)*6.2832))}
let g=c.getContext('2d'),key='cryvoraTopDown1',keys={},D=(x,y,w,h,a)=>{g.fillStyle=a;g.fillRect(Math.round(x),Math.round(y),w,h)},N='#172541',W='#fff6da',T='#50f5ed',O='#f58939',B='#54669a',R=Math.random
function oval(x,y,w,h,a){g.fillStyle=a;g.beginPath();g.ellipse(Math.round(x),Math.round(y),w,h,0,0,7);g.fill()}
function poly(a,...p){g.fillStyle=a;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function label(x,y,t){g.font='bold 9px monospace';g.textAlign='center';let w=g.measureText(t).width+10;D(x-w/2,y-10,w,14,N);g.fillStyle=W;g.fillText(t,x,y)}
let nodes=[[19,11],[13,12],[22,11],[22,12],[23,12],[21,13],[22,13],[23,13],[16,13],[13,17],[26,15],[20,20],[14,14],[21,17],[27,12],[24,19],[14,19],[30,15],[17,16],[15,8],[9,10],[33,17],[28,22],[23,6],[12,22],[31,21],[7,8],[30,10],[19,5],[5,21],[25,12],[26,12],[25,13],[26,13]].map(([a,b],i)=>({i,x:a*32+16,y:b*32+16,k:i===0?'Hab':i===1?'Hopper':i===2?'Greenhouse':i<8||i>=30?'Bed':i<12?'Ice':i<16?'Scrap':i<19?'Crystal':['Scrap','Ice','Crystal'][i%3]}))
