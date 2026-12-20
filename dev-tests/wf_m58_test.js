// Milestone 58: everyday phrases. "Join Ur's war against Umma" puts you on Ur's side (it used to declare war on Ur); "stop the war", "make Ur our ally",
// "form a league against Umma", "sell grain to Ur", "ask Ur for grain", "feed the people" and "wait" all do something sensible.
// Run: node dev-tests/wf_m58_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const ask=t=>p.evaluate(async t=>{const pl=await wfAncientMakePlan(t,'actions');return {orders:pl.checked.map(x=>x.order.type+(x.order.targetNation||'')+(x.order.treatyType?':'+x.order.treatyType:'')+(x.order.mode?':'+x.order.mode:'')),q:pl.question||'',advice:(pl.advice||[]).join(' ')}},t);
let r=await ask("Join Ur's war against Umma");ok(!r.orders.some(o=>/declare_warUR/.test(o))&&/Ur is not at war with Umma/.test(r.q),'"join Ur\'s war against Umma" never declares war on Ur',JSON.stringify(r));
await p.evaluate(()=>{wfAncientStartWar(gameState,'UR','UMM','test',()=>{})});
r=await ask("Join Ur's war against Umma");ok(r.orders.join()==='declare_warUMM'&&/puts you on Ur's side/.test(r.advice),'when Ur is at war with Umma, joining declares war on Umma',JSON.stringify(r));
r=await ask("Help Ur against Umma");ok(r.orders.join()==='declare_warUMM','"help Ur against Umma" does the same',JSON.stringify(r));
r=await ask("Stop the war");ok(!r.orders.length&&/no war to stop/.test(r.advice),'"stop the war" with no war says so',JSON.stringify(r));
await p.evaluate(()=>{wfAncientStartWar(gameState,'LAG','KIS','test',()=>{})});
r=await ask("Stop the war");ok(r.orders.join()==='make_peaceKIS','"stop the war" makes peace in your only war',JSON.stringify(r));
r=await ask("Make Ur our ally");ok(r.orders.join()==='propose_treatyUR:alliance','"make Ur our ally" proposes an alliance',JSON.stringify(r));
r=await ask("Form a league against Umma");ok(r.orders.length>=1&&r.orders.every(o=>/propose_treaty.*:alliance/.test(o)&&!/UMM/.test(o))&&/think worst of Umma/.test(r.advice),'"form a league against Umma" proposes alliances to Umma\'s rivals',JSON.stringify(r));
r=await ask("Sell grain to Eridu");ok(r.orders.join()==='propose_treatyERI:trade'&&/through a trade agreement/.test(r.advice)&&/Gulf traders/.test(r.advice),'"sell grain to Eridu" proposes trade and explains',JSON.stringify(r));
r=await ask("Ask Eridu for grain");ok(/part with grain/.test(r.q),'"ask Eridu for grain" explains the ways and offers them',JSON.stringify(r));
r=await ask("Feed the people");ok(r.orders.join()==='set_rations:full','"feed the people" sets full rations',JSON.stringify(r));
r=await ask("Do nothing this month");ok(!r.orders.length&&!r.q&&/no orders/.test(r.advice),'"do nothing this month" is understood',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM58 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
