// G301 (relief/lords.js): attacking a tributary or a province means war with its lord, with a warning first; rulers' titles read well; a ruler asked about Roman Asia does not answer about Rome
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch();let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{persist=()=>{};const o={},start=(K,P)=>{wfAncientChooseScenario(K);wfAncientCreateCampaign(P);gameState.ui.guideOff=true;enterGameplay();(gameState.settings??={}).stewards=false};
 const attack=async(q,prep)=>{prep?.();const x=await wfAncientMakePlan(q,"actions");gameState.pendingOrders=x.checked.map(c=>c.order);wfAncientAdvance({force:true});const P=gameState.playerNation;return {adv:x.advice.join(" "),war:gameState.nations[P].diplomacy.atWarWith.slice(),head:(gameState.lastTurnEvents||[]).map(e=>e.headline||"").join("|")}};
 start("caesar","EGY");const F=wfAncientFacts(gameState);o.chat=wfNamesIn("is roman asia strong",F)[0].id;o.reply=JSON.stringify(wfAncientChatReply("JUD",await wfAncientMakePlan("is Roman Asia strong","chat:JUD"))||"");o.names=["AFV","SYA","CYR","ASI"].map(i=>wfAncientRulerName(i));o.syr=await attack("Attack Roman Syria");
 start("caesar","EGY");o.weak=await attack("Attack Roman Syria",()=>{gameState.nations.ROM.stats.stability=10});
 start("vikings","MCI");o.wal=await attack("Attack the Welsh");
 start("samurai","ODA");o.mtd=await attack("Attack the Matsudaira");
 for(const [K,P] of [["alexander","MAC"],["caesar","ROM"],["vikings","WES"],["samurai","ODA"]]){start(K,P);for(const id of Object.keys(gameState.nations)){const n=wfAncientRulerName(id);if(/^(Roman|Byzantine|Local|the Local|Four kings)\b|governor of Roman .* of |of (Roman|Byzantine) .+ of/.test(n))(o.bad??=[]).push(n)}}
 return o});
t(/means war with Rome as well/.test(r.syr.adv)&&r.syr.war.includes("ROM")&&r.syr.war.includes("SYA")&&/Rome joins the war/.test(r.syr.head),"Rome defends Roman Syria, and the plan warns first "+JSON.stringify(r.syr).slice(0,300));
t(/would likely stay out/.test(r.weak.adv)&&!r.weak.war.includes("ROM")&&/Rome stays out/.test(r.weak.head),"a Rome close to revolt stays out "+JSON.stringify(r.weak).slice(0,300));
t(r.wal.war.join()==="WAL"&&!/as well/.test(r.wal.adv),"a free land has no lord");t(r.mtd.war.sort().join()==="IMA,MTD","a lord already at war with you joins nothing twice "+r.mtd.war);
t(r.chat==="ASI"&&!/Of Rome/.test(r.reply),"asked about Roman Asia, Judea speaks of Roman Asia "+r.reply.slice(0,200));t(r.names[0]==="the Roman governor of Africa"&&!r.bad,"titles of rulers "+r.names.join("; ")+" "+(r.bad||[]).join("; "));t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})()
