// Mornings. Each Cryvora day starts at 06:00 (dayNo() counts them). When a new day begins, newDay() rolls the
// weather (s.wx), and the village, machines and events take their turn; P.I.P. then gives a short morning report.
// Weather: clear, flurries (thick snow), blizzard (a window of the day when O₂ drains fast and you slow down)
// or aurora (lights at night; aurora eels bite). The first day is always clear.
const weathers={clear:['Clear skies','☀'],flurries:['Snow flurries','❄'],blizzard:['Blizzard','🌨'],aurora:['Aurora tonight','✦']}
let morningNote=null
function rollWeather(d){
 let r=R(),kind=d===0||teaching()?'clear':r<.4?'clear':r<.65?'flurries':r<.9?'blizzard':'aurora'
 let from=.12+R()*.5
 s.wx={day:d,kind,from,to:from+75/dayLen}
}
function stormClock(){let m=Math.round((s.wx.from*24+6)*60)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function forecast(){
 let w=s.wx||{kind:'clear'}
 return w.kind==='blizzard'?'Blizzard around '+stormClock()+' · stay near shelter then.':w.kind==='flurries'?'Snow flurries all day · nothing dangerous.':w.kind==='aurora'?'Clear, with an aurora after dark · good fishing.':'Clear skies all day.'
}
// Runs every frame: notices a new day (from time passing, sleep, or loading an old journey).
function dayTick(){
 if(teaching()||reel>=0)return
 let d=dayNo()
 if(s.dayNo!==d){
  let first=s.dayNo===undefined
  s.dayNo=d;rollWeather(d)
  let news=newDay(d,first)
  if(!first)morningNote=news
 }
 if(morningNote&&panel.hidden&&!placing&&!launch){
  let n=morningNote;morningNote=null
  openBox('☀ Day '+(dayNo()+1)+' · morning','P.I.P. · “Good morning! '+forecast()+'”'+(n.length?'<br><br>'+n.map(x=>'• '+x).join('<br>'):''),[['Quest log (L)',questLog],['Let’s go']])
 }
}
// Everything that changes overnight. Returns lines for the morning report.
function newDay(d,first){
 let news=[]
 for(let f of [villageMorning,machinesMorning,eventsMorning])try{f(d,news,first)}catch(e){console.error(e)}
 return news
}
// Aurora nights: slow green and violet curtains over the sky (drawn in screen space, under the HUD).
function drawAurora(night,cave){
 if(cave||s.wx?.kind!=='aurora'||night<.15)return
 g.save();g.globalAlpha=Math.min(1,night*1.4)*.5
 for(let k=0;k<3;k++){
  let col=['#5dffb2','#7fd4ff','#c58bff'][k],a=g.createLinearGradient(0,0,0,150);a.addColorStop(0,col+'00');a.addColorStop(.5,col+'88');a.addColorStop(1,col+'00')
  g.fillStyle=a;g.beginPath();g.moveTo(0,20+k*22)
  for(let x=0;x<=600;x+=20)g.lineTo(x,20+k*22+Math.sin(x*.012+tm*.3+k*1.7)*18)
  for(let x=600;x>=0;x-=20)g.lineTo(x,90+k*22+Math.sin(x*.01+tm*.25+k)*24)
  g.fill()
 }
 g.restore()
}
