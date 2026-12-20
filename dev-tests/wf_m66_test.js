// M66: one order to several cities, "demand the Gu'edena" as a field claim, and "stop raising the levy" taking the order back out.
// Run: node dev-tests/wf_m66_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const cases=[["send gifts to ur and kish","improve_relations:UR,improve_relations:KIS"],["propose trade to ur and uruk","propose_treaty:UR,propose_treaty:URK"],["ally with ur and kish","propose_treaty:UR,propose_treaty:KIS"],["swear oaths with ur, kish and uruk","propose_pact:UR,propose_pact:KIS,propose_pact:URK"],["ally with ur against umma","propose_treaty:UR"],["send envoys to nippur","improve_relations:NIP"]];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(cs=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;const F=wfAncientFacts(gameState);
 return cs.map(([t,want])=>{const x=wfAncientRulesInterpret(t,F);return {t,want,got:(x.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(',')}})},cases);
for(const x of r)ok(x.got===x.want,`"${x.t}" → ${x.want}`,x.got);
const f=await p.evaluate(()=>wfAncientRulesInterpret("demand the gu'edena from umma",wfAncientFacts(gameState)).question||'');ok(/already hold/.test(f),'"demand the Gu\'edena" is a field claim',f);
const c=await p.evaluate(async()=>{await wfAncientDoIt("Raise the levy");await wfAncientDoIt("Dig more canals");const a=gameState.pendingOrders.map(o=>o.type).join();await wfAncientDoIt("stop raising the levy");return {a,b:gameState.pendingOrders.map(o=>o.type).join()}});
ok(/raise_levy/.test(c.a)&&c.b==='build_irrigation','"stop raising the levy" removes only the levy order',JSON.stringify(c));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM66 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
