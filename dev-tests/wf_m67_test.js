// M67: more creative orders (scribal school, villages, border fort, hired fighters, war carts, weapons, heirs, officials, marshes, dates, flocks, weaving, games).
// Run: node dev-tests/wf_m67_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const cases=[["found a scribal school","School for scribes","internal"],["build a library","Tablet archive","internal"],["found a new town","New village on the canals","economy"],["build a fortress on the border","Border fort","military"],["recruit mercenaries","Hired fighters","military"],["build chariots","War carts","military"],["train archers","Drill the levy","military"],["make bronze weapons","Arm the levy","military"],["crown my son as heir","Name an heir","internal"],["appoint a new governor","Appoint officials","internal"],["investigate corruption","Curb the officials","internal"],["execute the traitors","Punish wrongdoers","internal"],["drain the marshes","Reclaim marsh land","economy"],["plant date palms","Date palm gardens","economy"],["breed more donkeys","Donkey herds","economy"],["raise sheep for wool","Flocks for wool","economy"],["weave textiles for trade","Weaving workshops","economy"],["export wool to elam","Trading expedition","economy"]];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(cs=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');const F=wfAncientFacts(gameState);
 return cs.map(([t,title,cat])=>{const o=(wfAncientRulesInterpret(t,F).orders||[])[0]||{};return {t,title,cat,got:o.type==='custom_action'?o.title+'/'+o.category:o.type||'none'}})},cases);
for(const x of r)ok(x.got.startsWith(x.title)&&x.got.endsWith('/'+x.cat),`"${x.t}" → ${x.title} (${x.cat})`,x.got);
const f=await p.evaluate(()=>(wfAncientRulesInterpret("build a fortress",wfAncientFacts(gameState)).orders||[]).map(o=>o.type).join());ok(f==='fortify_city','"build a fortress" strengthens the walls',f);
const w=await p.evaluate(()=>(wfAncientRulesInterpret("build walls",wfAncientFacts(gameState)).orders||[]).map(o=>o.type).join());ok(w==='fortify_city','"build walls" is unchanged',w);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM67 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
