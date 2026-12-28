// G412: the season line has a second set of twelve for every second year of a game.
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();let bad=0;const ok=(n,c,x="")=>{console.log((c?"PASS ":"FAIL ")+n,c?"":x);if(!c)bad++};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM");await new Promise(r=>setTimeout(r,1000));const o={};for(const [k,l] of [["greece","ATH"],["alexander","MAC"],["caesar","ROM"],["caesar","EGY"],["vikings","DAN"],["vikings","WES"],["samurai","ODA"],["alexander","SCY"],["greece","QIN"],["greece","MAG"]]){wfAncientChooseScenario(k);wfAncientCreateCampaign(l);delete gameState.seasonFrom;const L=[];let y=gameState.date.year,m=gameState.date.month;for(let i=0;i<36;i++){L.push(wfAncientSeasonHtml({year:y,month:m}));if(++m>11){m=0;y++}}o[k+" "+l]=[new Set(L.slice(0,24)).size,L.slice(0,12).every((x,i)=>x.replace(/ This is an Olympic.*/,"")===L[24+i].replace(/ This is an Olympic.*/,"")),L.some(x=>!x||/undefined/.test(x)),L[12]]}
 return {o,sets:Object.entries(WF_SEASON_AGAIN).map(([k,v])=>[k,v.length,Math.min(...v.map(x=>x.length))])}});
ok("twelve lines in every set",r.sets.length===11&&r.sets.every(x=>x[1]===12&&x[2]>30),JSON.stringify(r.sets));
for(const k in r.o){const [n,back,hole,x]=r.o[k];ok(k+": a new line every month for two years, then the first again",n===24&&back&&!hole,n+" "+back+" "+x)}
await b.close();process.exit(bad?1:0)})()
