// Milestone 14: a war you declare is explained (your levy stays home unless you march), with both sides' odds and offers; no gifts between enemies.
// Run: node dev-tests/wf_m14_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(200);
await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','Declare war on Uruk');await p.click('#wfCommandSend');await p.waitForTimeout(400);
let r=await p.evaluate(()=>({panel:gameState.ui.activePanel,q:gameState.pendingOrders.length,txt:$('ancientDraft')?.innerText||''}));
ok(r.panel==='actions'&&r.q===0,'typed declaration of war opens the plan card instead of going straight in');
ok(/war is a big step/.test(r.txt),'card says why');
ok(/does not move your levy/.test(r.txt)&&/If you march on Uruk: about \d+%/.test(r.txt)&&/If Uruk marches on you: its odds are about \d+%/.test(r.txt),'card explains the levy stays home and gives both sides\' odds',r.txt.slice(0,300));
ok(/March the levy on Uruk \(~\d+%\)/.test(r.txt)&&/Raise the levy first/.test(r.txt),'march and levy offers shown');
const before=await p.evaluate(()=>+(/If you march on Uruk: about (\d+)%/.exec($('ancientDraft').innerText)[1]));
await p.click('[data-plan-offer="1"]');await p.waitForTimeout(400);
r=await p.evaluate(()=>({txt:$('ancientDraft').innerText,orders:WFAncientPlan.checked.filter(x=>!x.err).map(x=>x.order.type)}));
const after=+(/If you march on Uruk: about (\d+)%/.exec(r.txt)||[0,-1])[1];
ok(r.orders.includes('raise_levy')&&after>before,'tapping Raise the levy adds it and the odds are recomputed',before+' -> '+after);
ok(new RegExp('March the levy on Uruk \\(~'+after+'%\\)').test(r.txt),'march offer label shows the new odds');
await p.click('[data-plan-offer="0"]');await p.waitForTimeout(400);
r=await p.evaluate(()=>WFAncientPlan.checked.filter(x=>!x.err).map(x=>x.order.type));ok(r.includes('march_levy')&&r.includes('declare_war'),'march offer adds the march');
await p.click('#ancientConfirm');await p.waitForTimeout(200);await p.evaluate(()=>closeContextPanel());await p.waitForTimeout(200);
r=await p.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.type),log:$('wfActionLog')?.innerText||''}));ok(r.q.includes('declare_war')&&r.q.includes('march_levy')&&/Declare war on Uruk/.test(r.log),'confirmed war plan appears in the action log under the typed words');
// "Attack Uruk" with hopeless odds offers a levy rise
await p.evaluate(()=>{gameState.pendingOrders=[];renderLedger()});await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','Attack Uruk');await p.click('#wfCommandSend');await p.waitForTimeout(400);
r=await p.evaluate(()=>$('ancientDraft').innerText);ok(/This attack looks hopeless/.test(r)&&/Raise the levy first \(then ~\d+%\)/.test(r),'a hopeless attack offers a levy rise with its odds');
await p.evaluate(()=>{closeContextPanel();WFAncientPlan=null;gameState.pendingOrders=[];renderLedger()});
// no gifts between cities at war
r=await p.evaluate(()=>{const s=gameState;wfAncientStartWar(s,'LAG','URK','test',()=>{});const rel=s.nations.LAG.diplomacy.relations.URK;const e=wfAncientApplyOrder(s,'URK',{type:'improve_relations',nationId:'URK',targetNation:'LAG'},()=>{},wfAncientNewReserved());return {e,same:s.nations.LAG.diplomacy.relations.URK===rel}});
ok(typeof r.e==='string'&&/at war/.test(r.e)&&r.same,'an enemy\'s envoys with gifts are refused while at war (the order checked when it runs)');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\nM14 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
