// Milestone 44: stewards answer offers too. Friendly trade offers are accepted as routine; alliances you could accept and pleas for lower tribute pause time and ask.
// Run: node dev-tests/wf_m44_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const setup=(type,rel)=>p.evaluate(([type,rel])=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:true};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();
 window.__orig=window.__orig||wfAncientAIOrders;const orig=window.__orig;wfAncientAIOrders=(s,id)=>id==='LAG'?orig(s,id).filter(o=>!WF_ANCIENT_ORDERS[o.type]||wfAncientStewardRoutine(o)):orig(s,id);
 const s=gameState;s.nations.LAG.diplomacy.relations.URK=rel;s.nations.URK.diplomacy.relations.LAG=rel;s.treaties.push({id:'T-off',type,parties:['URK','LAG'],proposedBy:'URK',proposedTo:'LAG',createdTurn:s.date.turn,expiresTurn:s.date.turn+3,status:'proposed'});persist()},[type,rel]);
await setup('trade',5);
let r=await p.evaluate(()=>{const sp=wfAncientStewardSplit(gameState);return {routine:sp.routine.filter(o=>o.type==='respond_treaty').map(o=>o.treatyId+':'+o.decision),big:sp.big.map(o=>o.type)}});
ok(r.routine.join()==='T-off:accept'&&!r.big.length,'a friendly trade offer is accepted as routine',JSON.stringify(r));
r=await p.evaluate(()=>{const t0=gameState.date.turn;wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();const tr=gameState.treaties.find(t=>t.id==='T-off');return {turn:gameState.date.turn-t0,st:tr.status,trade:(gameState.nations.LAG.diplomacy.tradePartners||[]).includes('URK')}});
ok(r.turn===1&&r.st==='accepted'&&r.trade,'time runs on and the trade agreement is signed',JSON.stringify(r));
await setup('trade',-5);r=await p.evaluate(()=>wfAncientStewardSplit(gameState).routine.filter(o=>o.type==='respond_treaty').length);ok(r===0,'a trade offer from a hostile city is left for you',r);
await setup('trade',5);r=await p.evaluate(()=>{gameState.policies=[{kind:'routine_offers',value:10,text:'Accept trade offers from friendly cities'}];return wfAncientStewardSplit(gameState).routine.filter(o=>o.type==='respond_treaty').length});ok(r===0,'a standing order on trade offers takes precedence',r);
await setup('alliance',30);
r=await p.evaluate(()=>{const t0=gameState.date.turn;wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});return {turn:gameState.date.turn-t0,plan:!!WFAncientPlan?.steward,orders:(WFAncientPlan?.checked||[]).map(x=>x.order.type+':'+x.order.decision+':'+(x.err||'')),txt:$('contextContent')?.innerText||''}});
ok(r.turn===0&&r.plan&&r.orders.join()==='respond_treaty:accept:','an alliance offer pauses time and asks you',JSON.stringify(r).slice(0,300));
ok(/Why: Uruk offers an alliance/.test(r.txt),'the card says why',r.txt.slice(0,300));
await p.click('#ancientCancel');await p.waitForTimeout(200);
r=await p.evaluate(()=>{closeContextPanel();const t0=gameState.date.turn;wfAncientAdvance({force:true});wfAncientStopAuto();return {turn:gameState.date.turn-t0,no:(gameState.ui.stewardNo||[]).map(x=>x.k),st:gameState.treaties.find(t=>t.id==='T-off').status,plan:!!WFAncientPlan?.steward}});
ok(r.turn===1&&r.no.includes('respond_treaty:URK')&&r.st==='proposed'&&!r.plan,'Discard leaves the offer for you and they do not ask again',JSON.stringify(r));
await setup('alliance',10);r=await p.evaluate(()=>wfAncientStewardSplit(gameState).big.length);ok(r===0,'an alliance that could not be accepted is not raised',r);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM44 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
