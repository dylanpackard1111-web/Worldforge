// G11: every brief and review ends with "Decisions ahead": up to three choices waiting for the player, taken from the state.
// Run: node dev-tests/wf_g11_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');return wfAncientDecisionsAhead(gameState)});
ok(r.length===1&&/War with Sparta, Corinth and Thebes: your levy 5\.0 against 15\.0 between them/.test(r[0]),'Athens in 431 sees one line for its three wars, with both levies',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');const s=gameState;s.ui.guideOff=true;const o=wfAncientDemandOrder(s,'UMM','LAG',null,"it claims the Gu'edena border fields",'fields');wfAncientApplyOrder(s,'UMM',o,()=>{});
 s.nations.LAG.economy.grain=3;s.nations.LAG.stats.stability=20;return wfAncientDecisionsAhead(s)});
ok(r.length===3&&/^Umma demands the .*Meet it or refuse before \w+; silence counts as a refusal\.$/.test(r[0]),'an unanswered demand comes first, with its deadline',JSON.stringify(r));
ok(r.some(x=>/^Stores cover only/.test(x))&&r.some(x=>/^Stability is down to 20/.test(x)),'short stores and low stability are raised too',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');return wfAncientDecisionsAhead(gameState)});
ok(Array.isArray(r)&&r.length===0,'a quiet start has nothing waiting',JSON.stringify(r));
r=await p.evaluate(async()=>{const s=gameState;s.ui.guideOff=true;s.nations.LAG.stats.stability=20;const start={date:{...s.date},...wfAncientFigures(s)};const card=wfAncientSummaryCard(start,[],null,1,'month');
 s.ui.eventPlayback={active:true,index:0,events:[card]};wfAncientShowEvent(0);const box=document.querySelector('#eventCopy .wf-ahead');
 const rev=wfAncientSummaryCard(start,[],null,12,'month');s.ui.eventPlayback={active:true,index:0,events:[rev]};wfAncientShowEvent(0);const box2=document.querySelector('#eventCopy .wf-ahead');
 return {type:card.type,ahead:card.ahead,box:box?.textContent||'',rtype:rev.type,box2:box2?.textContent||''}});
ok(r.type==='brief'&&/⚖ Decisions ahead/.test(r.box)&&/Stability is down to 20/.test(r.box),'the month brief shows the Decisions ahead box',JSON.stringify(r).slice(0,200));
ok(r.rtype==='review'&&/Stability is down to 20/.test(r.box2),'the year review shows it outside the folded full report',r.box2);
r=await p.evaluate(()=>{const s=gameState;s.nations.LAG.stats.stability=60;const start={date:{...s.date},...wfAncientFigures(s)};const card=wfAncientSummaryCard(start,[],null,1,'month');s.ui.eventPlayback={active:true,index:0,events:[card]};wfAncientShowEvent(0);return !!document.querySelector('#eventCopy .wf-ahead')});
ok(r===false,'no box when nothing waits');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG11 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
