// Basic sound, all synthesized with Web Audio (no sound files): effects through sfx(name), plus a quiet bed of
// ambience (wind outdoors, louder in blizzards; a soft hum indoors) and slow, sparse music notes.
// Settings (pause > Settings): pref.sound, pref.music, pref.amb (ambience), pref.vol. Audio starts on the first key or click.
let audio=null,sfxBus=null,musicBus=null,ambBus=null,windGain=null,windFilter=null,humGain=null,nextNote=0,noiseBuf=null,stepSide=0
function soundOn(){return pref.sound!==false}
function startAudio(){
 if(audio){if(audio.state==='suspended')audio.resume?.();return}
 if(typeof AudioContext==='undefined')return
 try{audio=new AudioContext()}catch{return}
 let master=audio.createGain();master.gain.value=1;master.connect(audio.destination)
 sfxBus=audio.createGain();sfxBus.connect(master)
 musicBus=audio.createGain();musicBus.connect(master)
 ambBus=audio.createGain();ambBus.connect(master)
 noiseBuf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
 let d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 // wind: looping noise through a moving low-pass filter
 let wind=audio.createBufferSource();wind.buffer=noiseBuf;wind.loop=true
 windFilter=audio.createBiquadFilter();windFilter.type='lowpass';windFilter.frequency.value=420;windFilter.Q.value=.7
 windGain=audio.createGain();windGain.gain.value=0
 wind.connect(windFilter);windFilter.connect(windGain);windGain.connect(ambBus);wind.start()
 // indoor hum: two quiet low sines
 humGain=audio.createGain();humGain.gain.value=0;humGain.connect(ambBus)
 for(let f of [55,82.5]){let o=audio.createOscillator();o.frequency.value=f;o.connect(humGain);o.start()}
 soundLevels()
}
function soundLevels(){
 if(!audio)return
 let v=pref.vol??.7
 sfxBus.gain.value=soundOn()?v*(pref.svol??1):0
 musicBus.gain.value=pref.music===false?0:v*.8*(pref.mvol??1)
 ambBus.gain.value=pref.amb===false?0:v*.8*(pref.avol??1)
}
// A short tone: type, start and end pitch (Hz), length (s), volume, delay (s).
function tone(type,f0,f1,len,vol=.2,at=0,bus=sfxBus){
 let t=audio.currentTime+at,o=audio.createOscillator(),e=audio.createGain()
 o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+len)
 e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(vol,t+.008);e.gain.exponentialRampToValueAtTime(.0008,t+len)
 o.connect(e);e.connect(bus);o.start(t);o.stop(t+len+.05)
}
// A burst of filtered noise: filter type, start and end frequency, length, volume, delay.
function hiss(type,f0,f1,len,vol=.2,at=0){
 let t=audio.currentTime+at,n=audio.createBufferSource(),f=audio.createBiquadFilter(),e=audio.createGain()
 n.buffer=noiseBuf;n.playbackRate.value=.8+Math.random()*.4
 f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+len);f.Q.value=1.2
 e.gain.setValueAtTime(vol,t);e.gain.exponentialRampToValueAtTime(.0008,t+len)
 n.connect(f);f.connect(e);e.connect(sfxBus);n.start(t,Math.random());n.stop(t+len+.05)
}
const sounds={
 step:()=>{stepSide^=1;hiss('bandpass',s.inside?900:1700+stepSide*300,s.inside?600:1100,.09,s.inside?.05:.09)},
 gather:()=>{tone('triangle',520,520,.09,.16);tone('triangle',780,780,.14,.16,.07)},
 drill:()=>{tone('sawtooth',90,140,.32,.07);hiss('bandpass',2400,1400,.3,.14)},
 overheat:()=>{tone('square',440,110,.6,.08);hiss('highpass',3000,5000,.5,.1)},
 shot:()=>{tone('square',1400,180,.16,.09);hiss('highpass',4000,1500,.12,.06)},
 swing:()=>hiss('bandpass',600,2200,.16,.12),
 hit:()=>{tone('sine',160,60,.16,.3);hiss('lowpass',1200,300,.12,.14)},
 kill:()=>{tone('triangle',330,660,.12,.14);tone('triangle',990,990,.2,.1,.08)},
 hurt:()=>{tone('square',220,90,.22,.1);hiss('lowpass',600,200,.18,.12)},
 plant:()=>{tone('sine',140,90,.14,.25);tone('triangle',660,660,.08,.08,.06)},
 water:()=>{hiss('bandpass',2600,500,.4,.16);tone('sine',900,500,.12,.05,.05)},
 harvest:()=>[523,659,784].forEach((f,i)=>tone('triangle',f,f,.22,.13,i*.07)),
 eat:()=>{hiss('lowpass',900,400,.07,.16);hiss('lowpass',800,300,.08,.14,.13)},
 craft:()=>{tone('triangle',1240,1240,.18,.1);tone('triangle',1660,1660,.22,.08,.07)},
 door:()=>hiss('lowpass',2400,180,.5,.13),
 click:()=>tone('sine',900,900,.04,.05),
 chirp:()=>{let f=420+Math.random()*120;tone('sine',f,f*1.5,.12,.1);tone('sine',f*1.2,f*.9,.14,.09,.13)},
 deny:()=>tone('square',150,120,.18,.06),
 pylon:()=>[392,523,784].forEach((f,i)=>tone('sine',f,f,.3,.09,i*.09))
}
function sfx(name){if(!audio||!soundOn()||!sounds[name])return;try{sounds[name]()}catch{}}
// Called every frame: wind and hum follow where you are; now and then a soft note of music.
function soundTick(){
 if(!audio)return
 let t=audio.currentTime,out=panel.className!=='title'&&!s.inside&&s.zone!=='cave',st=out&&storm()
 windGain.gain.setTargetAtTime(out?(st?.16:.045):0,t,.6)
 windFilter.frequency.setTargetAtTime((st?900:380)+Math.sin(t*.37)*140+Math.sin(t*.11)*90,t,.4)
 humGain.gain.setTargetAtTime(s.inside?.012:0,t,.8)
 let now=performance.now();musicTick(Math.min(.1,(now-(soundTick.at||now))/1000));soundTick.at=now
 if(pref.music===false||t<nextNote||musicPlaying())return
 let night=nightLevel()>.3,scale=night?[220,261.6,293.7,329.6,392,440]:[261.6,293.7,329.6,392,440,523.3]
 let f=scale[Math.floor(Math.random()*scale.length)]
 tone('triangle',f,f,2.8,.05,0,musicBus);if(Math.random()<.4)tone('sine',f*1.5,f*1.5,2.4,.03,.35,musicBus)
 nextNote=t+2.6+Math.random()*3.4
}
if(typeof addEventListener==='function'){
 addEventListener('keydown',startAudio,true);addEventListener('pointerdown',startAudio,true)
 addEventListener('pointerdown',e=>{if(e.target?.closest?.('button,[role=button]'))sfx('click')},true)
}

// ---------- soundtrack: Nick's loops (assets/music, shipped beside the game as music/<name>.ogg).
// Each place has a track; moving between places crossfades over about 2.5 seconds.
// Each loop's intro plays once; after that it repeats from loopAt (seconds, where the tune comes in).
const loopAt={camp:20.87,mossburrow:12.2,rest:14.55,icefields:21.82,fishing:20.43,morning:14.4,blizzard:11.43,lab:18.46,launch:16}
// Real lengths (seconds): the browser's own estimate for these .ogg files runs a little long, so loop by these.
const trackLen={blizzard:80,camp:104.348,caves:96,fishing:81.702,greenhouse:73.846,icefields:87.273,lab:73.846,launch:80,morning:86.4,mossburrow:73.22,rest:87.273,title:76.19}
const musicFade=2.5
let tracks={},trackNow=null
function trackFor(){
 if(activeSlot<0||reel>=0||view==='starmap'&&!panel.hidden)return 'title'
 if(launch)return 'launch'
 if(s.inside==='greenhouse')return 'greenhouse'
 if(s.inside==='lab')return 'lab'
 if(s.inside)return dayFrac()<.5?'morning':'rest'
 if(s.zone==='cave')return 'caves'
 if(storm())return 'blizzard'
 if(s.zone==='glacier'&&(fishing||Math.hypot(s.x-holeNode.x,s.y-holeNode.y)<140))return 'fishing'
 if(s.zone==='village')return 'mossburrow'
 if(!s.zone)return 'camp'
 if(s.zone==='glacier'||s.zone==='wreck')return 'icefields'
 return null
}
function trackEl(name){
 if(tracks[name])return tracks[name]
 if(typeof Audio==='undefined')return null
 let a=new Audio('music/'+name+'.ogg');a.loop=false;a.preload='auto';a.volume=0;a.failed=false
 a.addEventListener?.('error',()=>{a.failed=true})
 a.addEventListener?.('ended',()=>{a.currentTime=loopAt[name]||0;if(a.volume>0)a.play?.().catch(()=>{})})
 return tracks[name]=a
}
function musicPlaying(){return Object.values(tracks).some(a=>!a.failed&&!a.paused&&a.volume>.02)}
function musicTick(d){
 if(!audio)return
 let want=pref.music===false?null:trackFor(),top=(pref.vol??.7)*(pref.mvol??1)*.6
 trackNow=want
 if(want){let a=trackEl(want);if(a&&!a.failed&&a.paused)a.play?.().catch(()=>{})}
 for(let [name,a] of Object.entries(tracks)){
  if(a.failed)continue
  if(!a.paused&&a.currentTime>(trackLen[name]||a.duration||1e9)-.05)a.currentTime=loopAt[name]||0
  let goal=name===want?top:0,step=top/musicFade*d
  a.volume=Math.max(0,Math.min(1,a.volume+(goal>a.volume?Math.min(step,goal-a.volume):-Math.min(step,a.volume-goal))))
  if(goal===0&&a.volume<=0&&!a.paused)a.pause()
 }
}
