// Milestone 41: the stewards weigh everything a rival city would do; big steps (war, peace, alliances, demands, marches) pause time and ask the player,
// who can confirm (time then carries on) or discard (not asked again about it for 6 months).
// Run: node dev-tests/wf_m41_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const setup=fromMonth=>p.evaluate(fm=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:true};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();
 window.__orig=window.__orig||wfAncientAIOrders;const orig=window.__orig;wfAncientAIOrders=(s,id)=>id==='LAG'&&s.date.turn>=fm&&!wfAtWar(s,'LAG','UMM')?[...orig(s,id).filter(o=>!WF_ANCIENT_ORDERS[o.type]||wfAncientStewardRoutine(o)),{type:'declare_war',nationId:'LAG',targetNation:'UMM',reason:'its ruler covets the Gu\'edena (test)',label:'Declare war on Umma'}]:orig(s,id)},fromMonth);
await setup(1);
let r=await p.evaluate(()=>{const t0=gameState.date.turn;wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});return {turn:gameState.date.turn-t0,panel:gameState.ui.activePanel,plan:WFAncientPlan?.steward,orders:(WFAncientPlan?.checked||[]).map(x=>x.order.type+':'+x.order.targetNation),txt:$('contextContent')?.innerText||'',q:gameState.pendingOrders.length}});
ok(r.turn===0&&r.panel==='actions'&&r.plan&&r.orders.join()==='declare_war:UMM','a big step pauses time before the month runs and opens the plan card',JSON.stringify(r).slice(0,300));
ok(/Time is paused: your stewards want/.test(r.txt)&&/Why: Its ruler covets/.test(r.txt)&&r.q===0,'the card says why, and nothing is queued until you confirm',r.txt.slice(0,300));
await p.click('#ancientConfirm');await p.waitForTimeout(250);r=await p.evaluate(()=>gameState.pendingOrders.map(o=>o.type));ok(r.join()==='declare_war','Confirm queues it like any order',JSON.stringify(r));
r=await p.evaluate(()=>{closeContextPanel();const t0=gameState.date.turn;wfAncientAdvance({force:true});wfAncientStopAuto();return {turn:gameState.date.turn-t0,war:wfAtWar(gameState,'LAG','UMM')}});ok(r.turn===1&&r.war,'pressing ⏳ carries on and the confirmed step happens',JSON.stringify(r));
await setup(1);
r=await p.evaluate(()=>{wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});return WFAncientPlan?.steward});
await p.click('#ancientCancel');await p.waitForTimeout(200);
r=await p.evaluate(()=>{closeContextPanel();const t0=gameState.date.turn;wfAncientAdvance({force:true});wfAncientStopAuto();return {turn:gameState.date.turn-t0,war:wfAtWar(gameState,'LAG','UMM'),panel:gameState.ui.activePanel,no:gameState.ui.stewardNo}});
ok(r.turn===1&&!r.war&&r.panel!=='actions'&&r.no?.[0]?.k==='declare_war:UMM','Discard: time carries on, no war, and they do not ask again',JSON.stringify(r));
await setup(4);
r=await p.evaluate(()=>{wfAncientDismissEvents();const t0=gameState.date.turn;wfAncientSetStep({kind:'year'});wfAncientAdvance({force:true});wfAncientStopAuto();const pb=gameState.ui.eventPlayback,card=pb.events[pb.events.length-1];return {turn:gameState.date.turn-t0,jump:gameState.ui.jump,stop:card.stop?.text||''}});
ok(r.turn===3&&r.jump?.remaining===9&&/Your stewards want to declare war on Umma/i.test(r.stop),'a year jump stops at the month the stewards want a big step, and says so',JSON.stringify(r));
await p.evaluate(()=>wfAncientDismissEvents());await p.waitForTimeout(200);r=await p.evaluate(()=>({panel:gameState.ui.activePanel,plan:!!WFAncientPlan?.steward}));ok(r.panel==='actions'&&r.plan,'closing the summary opens the stewards\' plan card',JSON.stringify(r));
r=await p.evaluate(()=>{gameState.settings.stewards=false;return wfAncientStewardSplit(gameState)});ok(!r.big.length&&!r.routine.length,'with stewards off, nothing is weighed or asked',JSON.stringify(r));
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM41 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
