// G13 (Pax "Master report"): the year review opens with the player's own figures in three blocks: treasury and stores, arms, the state.
// Run: node dev-tests/wf_g13_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');const s=gameState;s.ui.guideOff=true;
 const start={date:{...s.date},...wfAncientFigures(s)};const e=s.nations.ATH.economy;e.silver+=4;e.ships+=2;s.date.turn+=12;s.date.year+=1;s.nations.ATH.stats.stability-=6;
 const card=wfAncientSummaryCard(start,[],null,12,'month');s.ui.eventPlayback={active:true,index:0,events:[card]};wfAncientShowEvent(0);
 const box=document.querySelector('#eventCopy .wf-master');const heads=[...document.querySelectorAll('#eventCopy .wf-master-h')].map(x=>x.textContent);
 return {master:card.master,heads,text:box?.textContent||'',folded:!!box?.closest('details'),full:document.querySelector('#eventCopy details.wf-review-more')?.textContent||''}});
ok(JSON.stringify(r.heads)==='["💰 Treasury and stores","⚔ Arms","🏛 The state"]','the review shows three blocks in order',JSON.stringify(r.heads));
ok(!r.folded&&/📜 Report of Athens/.test(r.text),'the report is on the card itself, not folded away');
const arms=r.master[1][2].join(' | '),money=r.master[0][2].join(' | '),state=r.master[2][2].join(' | ');
ok(/Silver [\d.]+ \(\+4\.0\)/.test(money)&&/stores for [\d.]+ months/.test(money)&&/Trade partners: \d+/.test(money),'treasury lists grain with stores, silver with the change, and trade partners',money);
ok(/Ships 32 \(about 320 triremes; \+20\)/.test(arms),'Athens counts its ships, about ten triremes each',arms);
ok(/At war with Sparta, Corinth, Thebes/.test(arms)&&/Months at war: 12 of 12/.test(arms)&&/Levy 5\.0 \(no change\), at home/.test(arms),'arms lists the levy, the wars and the months at war',arms);
ok(/Stability \d+ \(−6\)/.test(state)&&/Standing abroad: [a-z ]+ \(average relations [+−]\d+, (no change|[+−]\d+)\)/.test(state),'the state block lists stability with its change and standing abroad',state);
ok(/Stores and people/.test(r.full),'the folded full report is still there');
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');const s=gameState;s.ui.guideOff=true;const start={date:{...s.date},...wfAncientFigures(s)};s.date.turn+=12;
 const m=wfAncientMasterReport(start,{...wfAncientFigures(s)},s);const brief=wfAncientSummaryCard(start,[],null,1,'month');return {arms:m[1][2].join(' | '),brief:!!brief.master}});
ok(!/Ships/.test(r.arms)&&/At peace/.test(r.arms)&&/Months at war: 0 of 12/.test(r.arms),'Sumer has no ships line, and peace is said plainly',r.arms);
ok(r.brief===false,'a one-month brief has no master report');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG13 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
