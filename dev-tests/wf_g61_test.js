// G61 (ten-year play-test as Sparta): a levy that eats all silver income now gets an advisor note (Sparta sat at 0 silver for years,
// unable to send envoys or build ships, with no explanation); Greek blockade notes say farms, not canals.
// Run: node dev-tests/wf_g61_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const setup=(sc,who)=>{localStorage.clear();wfAncientUseScenario(sc);gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign(who);gameState.ui.guideOff=true};
 setup('greece','SPA');const e=gameState.nations.SPA.economy;const calm=wfAncientAdvisorNotes().join(' ');e.levy=Math.min(e.population*0.25,12);e.silver=0;gameState.nations.SPA.diplomacy.tradePartners=[];if(gameState.nations.SPA.ai)gameState.nations.SPA.ai.partners=[];
 const drained=wfAncientAdvisorNotes().join(' '),net=wfAncientForecast(gameState,'SPA').silverIncome;e.blockaded=true;e.blockadedBy='ATH';const block=wfAncientAdvisorNotes().join(' ');
 setup('sumer','LAG');const l=gameState.nations.LAG.economy;l.levy=Math.min(l.population*0.25,20);l.silver=0;gameState.nations.LAG.diplomacy.tradePartners=[];if(gameState.nations.LAG.ai)gameState.nations.LAG.ai.partners=[];l.blockaded=true;l.blockadedBy='UMM';
 return {calm,drained,net,block,sumer:wfAncientAdvisorNotes().join(' '),sumerNet:wfAncientForecast(gameState,'LAG').silverIncome}});
ok(!/levy of .* costs/.test(r.calm),'no silver warning at the start of a Spartan game',r.calm.slice(0,200));
ok(r.net<=0.005&&/costs [\d.]+ silver a month/.test(r.drained)&&/Thucydides 1\.80/.test(r.drained),'Sparta with a big levy and no trade is told the levy eats its silver (Thucydides 1.80)',r.net+' | '+r.drained.slice(0,300));
ok(/farms and orchards damaged/.test(r.block)&&!/canals/.test(r.block),'Greek blockade note talks about farms, not canals',(r.block.match(/[^.]*blockading[^.]*\./)||[''])[0]);
ok(/canals damaged/.test(r.sumer),'Sumer blockade note keeps canals',(r.sumer.match(/[^.]*blockading[^.]*\./)||[''])[0]);
ok(r.sumerNet>0.005||(/costs [\d.]+ silver a month/.test(r.sumer)&&!/Thucydides/.test(r.sumer)),'Sumer gets the silver note only when it applies, without the Spartan quote',r.sumerNet+' | '+r.sumer.slice(0,200));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG61 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
