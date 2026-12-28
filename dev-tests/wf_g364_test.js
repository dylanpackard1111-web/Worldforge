/* G364: wars nobody in 1560, 58 BCE and 865 started (WF_CALM in relief/rules.js) and small words in the news (relief/calm.js) */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[],p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();p.on("pageerror",e=>errs.push(e.message));let good=0,bad=0;const ok=(c,m)=>{c?good++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM");await new Promise(r=>setTimeout(r,1200));const o={ids:[]};const h=(a,b)=>wfHistCalm(gameState,a,b);
 o.c=[h("PTH","GRR"),h("BEL","SUE"),h("ROM","BEL")];
 wfAncientChooseScenario("vikings");wfAncientCreateCampaign("WES");o.v=[h("FRW","FRE"),h("GHA","NHU")];o.camp=wfPolishSmall("Battle at Camp on the Isle of Thanet: Northumbria defeats the Great Army.");
 wfAncientChooseScenario("samurai");wfAncientCreateCampaign("IRL");o.s=[h("HAN2","HRE"),h("POL","TRA"),h("SPA","FRA"),h("WLC","TRA"),h("RUS","CRI"),h("ENG","IRL"),h("UES","TAK")];
 for(const k of Object.keys(WF_CALM))for(const c of WF_CALM[k]){wfAncientChooseScenario(k);for(const x of [...(c.all||[]),...(c.from||[]),...(c.to||[])])if(!WF_ANCIENT.polities[x]&&!wfWorldEntry(x))o.ids.push(k+" "+x)}
 wfAncientChooseScenario("samurai");wfAncientCreateCampaign("IRL");o.h=wfPolishSmall("Hunger among Brandenburg and Pomerania");o.h2=wfPolishSmall("Hunger among the Oda");o.dots=wfPolishSmall("fires against the raid…. Danes raise their levy.");
 (gameState.settings??={}).stewards=false;o.wars=[];const seen=new Set();for(let i=0;i<30;i++){wfAncientAdvance({force:true});wfAncientDismissEvents();for(const w of gameState.wars)if(!seen.has(w.id)){seen.add(w.id);for(const a of w.sides.A)for(const b of w.sides.B)if(h(a,b))o.wars.push(a+"-"+b)}}return o});
ok(!r.ids.length,"every land in the list exists "+r.ids);ok(r.c[0]&&r.c[1]&&!r.c[2],"58 BCE "+JSON.stringify(r.c));ok(r.v[0]&&!r.v[1],"865 "+JSON.stringify(r.v));
ok(r.s.slice(0,4).every(Boolean)&&!r.s.slice(4).some(Boolean),"1560: peace where there was peace, and the real wars stay possible "+JSON.stringify(r.s));ok(!r.wars.length,"thirty months of 1560 without such a war "+r.wars);
ok(r.h==="Hunger in Brandenburg and Pomerania"&&r.h2==="Hunger among the Oda","hunger in a land, among a people");ok(!/…\./.test(r.dots),"no four dots "+r.dots);ok(/at the camp of the Great Army/.test(r.camp),r.camp);
ok(!errs.length,"no page errors "+errs.slice(0,3).join("; "));console.log(good+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
