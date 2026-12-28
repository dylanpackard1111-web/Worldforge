/* G329 (relief/province.js, relief/rules.js): governors make no treaties of their own; dated history is told, near ones on a card */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let good=0,bad=0;const ok=(c,m)=>{c?good++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{persist=()=>{};const o={bad:[]};const start=(K,P)=>{wfAncientChooseScenario(K);wfAncientCreateCampaign(P);(gameState.settings??={}).stewards=false};
 start("caesar","EGY");const S=gameState;o.prov=WFAncientIds.filter(x=>wfProvinceOf(S,x)).join();o.jud=wfProvinceOf(S,"JUD");
 for(let i=0;i<8;i++){wfAncientAdvance({force:true});for(const t of gameState.treaties)if(["pact","alliance"].includes(t.type)&&wfProvinceOf(gameState,t.proposedBy))o.bad.push(t.type+" from "+t.proposedBy);for(const e of gameState.lastTurnEvents||[])if(e.type==="war"&&wfProvinceOf(gameState,e.nationId))o.bad.push("war "+e.headline);wfAncientDismissEvents()}
 const x=await wfAncientMakePlan("Propose an alliance with Cyrene","actions");o.err=x.checked.map(c=>c.err||"").join(" ");const y=await wfAncientMakePlan("Send envoys with gifts to Cyrene","actions");o.gift=y.checked.length&&y.checked.every(c=>!c.err);
 start("caesar","CYR");o.self=wfProvinceOf(gameState,"CYR");
 start("samurai","TAK");let cards=[],story="";for(let i=0;i<2;i++){wfAncientAdvance({force:true});const E=gameState.ui.eventPlayback.events;cards.push(...E.map(e=>e.headline||""));o.told=E.filter(e=>e.dated).every(e=>typeof e.told!=="string");wfAncientDismissEvents()}o.oke=cards.filter(h=>/Okehazama/.test(h)).length;
 o.story=wfAncientStory(gameState.chronicle.filter(e=>/Okehazama/.test(e.headline||"")),"TAK");
 /* a year at once: at most three such cards */
 start("caesar","AED");wfAncientSetStep({kind:"year"});wfAncientAdvance({force:true});wfAncientStopAuto();o.year=gameState.ui.eventPlayback.events.filter(e=>e.dated).length;
 o.gov=["Roman province","Arab kingdom","Kingdom of X"].map(g=>WF_PROPER.test(g)).join();return o});
ok(/SYA/.test(r.prov)&&/CYR/.test(r.prov)&&!r.jud,"Roman provinces are known, Judea is not one: "+r.prov);ok(!r.bad.length,"no treaty or war of a governor in eight months "+r.bad.slice(0,3));ok(/governor/.test(r.err)&&/Rome/.test(r.err),"an alliance with a province is refused with the reason: "+r.err);ok(r.gift,"gifts are still possible");ok(r.self===null,"a player who leads a province is free");
ok(r.oke===1&&r.told,"the Takeda hear of Okehazama on a card ("+r.oke+")");ok(/Okehazama/.test(r.story),"and in the summary: "+r.story);ok(r.year<=3,"a year at once has at most three such cards ("+r.year+")");ok(r.gov==="true,true,false","names of peoples keep their capital");
ok(!errs.length,"no page errors "+errs.join("; "));console.log(good+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
