// G98: typed orders from play-testing Carthage: exploring the Atlantic heads west, harbour works build the fleet (or are trade works without one),
// the Siceliots are the Greeks of Sicily (Syracuse), and "make peace" with a land you are not at war with is an oath of peace. Run: node dev-tests/wf_g98_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plan=(id,list)=>p.evaluate(async([id,list])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);const o={};
 for(const t of list){const pl=await wfAncientMakePlan(t,'actions');o[t]={orders:(pl.orders||[]).map(x=>x.type+(x.targetNation?':'+x.targetNation:'')).join(),q:pl.question||'',adv:(pl.advice||[]).join(' ')}}return o},[id,list]);
const c=await plan('CAR',['send Himilco to explore the Atlantic','expand the harbour','make peace with the Greeks of Sicily','send gifts to the Siceliots']);
ok(/heading west from Carthage/.test(c['send Himilco to explore the Atlantic'].q)||/to the west that Carthage has no contact with/.test(c['send Himilco to explore the Atlantic'].adv),'exploring the Atlantic heads west',JSON.stringify(c['send Himilco to explore the Atlantic']).slice(0,240));
ok(c['expand the harbour'].orders==='build_ships'&&/harbour and dockyard/.test(c['expand the harbour'].adv),'harbour works build the fleet',JSON.stringify(c['expand the harbour']));
ok(c['make peace with the Greeks of Sicily'].orders==='propose_pact:SYR','peace with a land at peace is an oath of peace with Syracuse',JSON.stringify(c['make peace with the Greeks of Sicily']));
ok(c['send gifts to the Siceliots'].orders==='improve_relations:SYR','the Siceliots are Syracuse',JSON.stringify(c['send gifts to the Siceliots']));
const k=await plan('CEL',['build a harbour']);
ok(k['build a harbour'].orders==='custom_action','without a fleet, a harbour is a trade undertaking',JSON.stringify(k['build a harbour']));
const a=await plan('ATH',['make peace with Sparta','make peace with Corcyra']);
ok(a['make peace with Sparta'].orders==='make_peace:SPA','peace with an enemy is still peace terms');
ok(!/propose_pact/.test(a['make peace with Corcyra'].orders),'no oath with an ally',JSON.stringify(a['make peace with Corcyra']));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG98 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
