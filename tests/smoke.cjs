const fs=require('fs'),vm=require('vm')
let noop=()=>{},g=new Proxy({getImageData:()=>({data:[]}),measureText:()=>({width:10}),createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
class El{
 children=[];style={setProperty:noop};hidden=true;classList={add:noop,remove:noop,contains:()=>false}
 getContext(){return g}
 append(e){this.children.push(e)}
 set innerHTML(h){this.children=[];for(let [,f,t] of h.matchAll(/<button[^>]*onclick="([^"]+)">([^]*?)<\/button>/g)){let b=new El;b.textContent=t;b.onclick=()=>vm.runInThisContext(f);this.append(b)}}
 setAttribute(){} prepend(){} querySelector(){return new El} blur(){} querySelectorAll(){return this.children}click(){this.onclick()}
}
global.document={body:new El,createElement:()=>new El,querySelector:()=>new El}
global.window=global;global.db=new Map;global.localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};global.Image=class{width=10;height=10;decode(){}}
global.requestAnimationFrame=noop
for(let n of 'roomOpen roomBar roomList gameBar roomUndo roomPaint roomPack panel c goal bag clock vitals tip saveLabel hud hotbar'.split(' ')){global[n]=new El;global[n].style={setProperty:noop}}

const game = fs.readFileSync('Comet-Garden-Journey.html','utf8').split('<script>')[1].split('</script>')[0]
const test = fs.readFileSync('tests/scenario.js','utf8')
vm.runInThisContext(game+'\n'+test, {filename:'game.js'})
setTimeout(()=>{ console.error('Smoke test timed out',tip.textContent);process.exit(1) },10000)
