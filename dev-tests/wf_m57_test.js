// Milestone 57: saying no. Negated orders ("do not raise the levy", "don't build walls", "we should not trade with Kish") draft nothing and say so;
// wanting no war offers ways to keep the peace; "make sure Umma doesn't attack" offers a warning, an oath or defence; "should we attack Umma?" goes to the Advisor.
// Run: node dev-tests/wf_m57_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const ask=t=>p.evaluate(async t=>{const pl=await wfAncientMakePlan(t,'actions');return {orders:pl.checked.map(x=>x.order.type),q:pl.question||'',choices:(pl.choices||[]).map(c=>c.text),advice:(pl.advice||[]).join(' ')}},t);
for(const t of ["Do not raise the levy","Don't build walls","We should not trade with Kish","Don't send envoys to Umma"]){const r=await ask(t);ok(!r.orders.length&&!r.q&&/^Understood:/.test(r.advice),'"'+t+'" drafts nothing and says so',JSON.stringify(r))}
let r=await ask("Keep at least 2 levy units at home");ok(r.orders.join()==="set_policy","standing orders are unchanged",JSON.stringify(r));
r=await ask("Give Umma nothing");ok(!r.orders.length&&!r.q&&/nothing will be sent/.test(r.advice),'"give Umma nothing" is understood',JSON.stringify(r));
for(const t of ["Avoid war with Umma","I don't want war","Stay out of the war between Umma and Uruk"]){r=await ask(t);ok(!r.orders.length&&/Nothing needs doing/.test(r.q)&&r.choices.some(c=>/oath of peace/.test(c)),'"'+t+'" offers ways to keep the peace',JSON.stringify(r))}
r=await ask("Make sure Umma doesn't attack");ok(!r.orders.length&&/keep Umma from attacking/.test(r.q)&&r.choices.some(c=>/Warn Umma/.test(c)),'"make sure Umma doesn\'t attack" offers a warning, an oath or defence',JSON.stringify(r));
r=await ask("Declare war on Umma");ok(r.orders.join()==='declare_war','declaring war still works',JSON.stringify(r));
r=await ask("Raise the levy");ok(r.orders.join()==='raise_levy','plain orders still work',JSON.stringify(r));
r=await p.evaluate(async()=>{const x=await wfAncientDoIt("Should we attack Umma?");return {x,panel:gameState.ui.activePanel,q:gameState.pendingOrders.length,log:(gameState.ui.advisorLog||[]).slice(-1)[0]?.q}});
ok(r.x.advisor&&r.panel==='advisor'&&r.q===0&&r.log==='Should we attack Umma?','"should we attack Umma?" goes to the Advisor and queues nothing',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM57 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
