// G34 (play-test as Sparta): a city its fleet still feeds (Athens behind the Long Walls) is not starved into surrender by a land blockade.
// Without its fleet, the old rule stands. Run: node dev-tests/wf_g34_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const run=ships=>p.evaluate(ships=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('COR');gameState.worldState.randomSeed=3;
 let S=structuredClone(gameState);S.date.year=-420; /* G242: from 431 to 421 this war goes on to its historical end, so the rule is tested in 420 */const a=wfAncientArmy(S,'SPA');a.provinceId='ancient:ath';a.status='besieging';a.destination=null;a.siegeMonths=3;S.nations.SPA.economy.levy=12;
 const e=S.nations.ATH.economy;e.blockaded=true;e.blockadedBy='SPA';e.grain=0;e.shortageMonths=2;e.ships=ships;e.silver=ships?20:0;S.nations.ATH.stats.stability=40;const fed=wfAncientFedBySea(S,'ATH');
 wfAncientMilitaryPhase(S,()=>{});return {fed,overlord:S.nations.ATH.overlord||null,blk:S.nations.ATH.economy.blockaded}},ships);
let r=await run(30);ok(r.fed&&r.overlord!=='SPA','Athens, fed by its fleet, does not surrender to a hungry blockade',JSON.stringify(r));
r=await run(0);ok(!r.fed&&r.overlord==='SPA','without its fleet, a starving Athens surrenders as before',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG34 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
