// G63 (Greek look pass, part 2): when Sparta's army sits before Athens and the city is still fed by sea, the year review says so
// instead of "Sparta blockades Athens", and war options lead with staying inside the walls (Pericles) and a fleet raid, not a hopeless sally.
// Run: node dev-tests/wf_g63_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;
 const prev=wfAncientWatch(gameState);const e=gameState.nations.ATH.economy;e.blockaded=true;e.blockadedBy='SPA';
 const fed=wfAncientFedBySea(gameState,'ATH'),opts=wfAncientWarOptions().map(o=>o.label),stop=wfAncientStopReason(prev,gameState);
 const pl=await wfAncientMakePlan('Stay behind the long walls','actions');
 localStorage.clear();wfAncientUseScenario('sumer');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;
 gameState.nations.LAG.diplomacy.atWarWith.push('UMM');gameState.nations.UMM.diplomacy.atWarWith.push('LAG');const l=gameState.nations.LAG.economy;l.blockaded=true;l.blockadedBy='UMM';
 let sumerOpts=[];try{sumerOpts=wfAncientWarOptions().map(o=>o.label)}catch(x){sumerOpts=['ERR '+x.message]}
 return {fed,opts,stop,plan:(pl.advice||[]).join(' ')+(pl.checked||[]).map(c=>c.order.type).join(','),sumerOpts}});
ok(r.fed,'Athens with its fleet counts as fed by sea in the test setup');
ok(r.opts[0]==='Stay inside the walls','war options lead with staying inside the walls',JSON.stringify(r.opts));
ok(r.opts.some(x=>/Raid Sparta's coast with the fleet/.test(x)),'war options offer a fleet raid on Sparta',JSON.stringify(r.opts));
ok(r.stop&&/camps before Athens \(the city is still fed by sea\)/.test(r.stop.text),'the stop reason says the city is still fed by sea',JSON.stringify(r.stop));
ok(/walls/.test(r.plan),'the “Stay behind the long walls” option is understood when tapped',r.plan);
ok(!r.sumerOpts.includes('Stay inside the walls')&&!r.sumerOpts.some(x=>/fleet/.test(x)),'Sumer war options have no walls or fleet extras',JSON.stringify(r.sumerOpts));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG63 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
