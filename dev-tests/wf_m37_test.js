// Milestone 37 (look pass 3): Actions shows resources as chips, folds the standing-order explanation into Examples, and hides "Clear queued orders" when nothing is queued.
// Run: node dev-tests/wf_m37_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();openContextPanel('actions')});await p.waitForTimeout(250);
let r=await p.evaluate(()=>({chips:[...document.querySelectorAll('.wf-res span')].map(x=>x.textContent),clear:$('ancientClearOrders').hidden,expl:[...document.querySelectorAll('#contextContent p')].filter(x=>/turned into ordinary orders/.test(x.textContent)).map(x=>x.checkVisibility())}));
ok(r.chips.length===5&&/timber$/.test(r.chips[3])&&/copper$/.test(r.chips[4])&&/grain$/.test(r.chips[0])&&/labour$/.test(r.chips[1])&&/silver$/.test(r.chips[2]),'grain, labour, silver, timber and copper show as chips',JSON.stringify(r.chips));
ok(r.clear===true,'"Clear queued orders" is hidden when nothing is queued');
ok(r.expl.length===1&&r.expl[0]===false,'the standing-order explanation is folded into Examples',JSON.stringify(r.expl));
await p.fill('#ancientPrompt','dig new canals');await p.click('#ancientTranslate');await p.waitForTimeout(250);await p.click('#ancientConfirm');await p.waitForTimeout(300);
if(await p.evaluate(()=>gameState.ui.activePanel!=='actions'))await p.evaluate(()=>openContextPanel('actions'));await p.waitForTimeout(200);
r=await p.evaluate(()=>({q:gameState.pendingOrders.length,clear:$('ancientClearOrders')?.hidden}));ok(r.q===1&&r.clear===false,'with an order queued, "Clear queued orders" is back',JSON.stringify(r));
await p.click('#ancientClearOrders');await p.waitForTimeout(250);r=await p.evaluate(()=>gameState.pendingOrders.length);ok(r===0,'and it still clears the queue',r);
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM37 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
