// Crop timing. (The old upgrade board is gone; its useful upgrades are lab research now: rations, rapid growth, botanical dome.)
// Until the explorer has eaten their first meal (the tutorial), Frostberries ripen in 15 seconds.
function growth(i){let k=cropOf(i);if(k==='Berry'&&!s.seen?.eat)return 15;return crops[k].grow*(s.res?.growth?.6:1)*upgradeGrowth()}
// Crops grow on the game clock (s.t). These keep them growing while a menu is open and while the game is closed.
function cropsGrow(d){for(let i in s.plots)if(s.plots[i]>s.t)s.plots[i]=Math.max(s.t,s.plots[i]-d);if(s.Sprinkler)irrigate()}
function cropsCatchUp(at){if(Number.isFinite(at)&&at<Date.now())cropsGrow(Math.min(7200,(Date.now()-at)/1000))}
function irrigate(){for(let i in s.plots)if(s.plots[i]===-1)s.plots[i]=s.t+growth(i)}

