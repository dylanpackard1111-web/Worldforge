// G60 (Macedon, Syracuse and Odrysian play-test, rules only, no AI): switching sides, selling timber, head-count levies,
// and asking a non-ally for help (which used to declare war).
// Run: node dev-tests/wf_g60_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const plays={MAC:['switch sides and join Sparta','join Athens','sell timber to Athens'],SYR:['ask Corinth for help against Athens'],ODR:['raise 150000 men'],ATH:['raise 5000 hoplites','ask Corcyra for help']};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async(plays)=>{const out={};for(const [who,list] of Object.entries(plays)){localStorage.clear();wfAncientUseScenario('sumer');wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign(who);gameState.ui.guideOff=true;
  for(const t of list){const pl=await wfAncientMakePlan(t,'actions');out[who+':'+t]={o:pl.checked.map(x=>x.order.type+(x.order.targetNation?':'+x.order.targetNation:'')+(x.order.treatyType?'/'+x.order.treatyType:'')).join(','),not:(pl.notUnderstood||[]).length,q:String(pl.question?.text||pl.question||''),adv:(pl.advice||[]).join(' ')}}}
 return out},plays);
const o=(k,re,m)=>ok(re.test(r[k].o)&&!r[k].not,m||`“${k}” → ${r[k].o}`,JSON.stringify(r[k]));
o('MAC:switch sides and join Sparta',/^propose_treaty:SPA\/alliance$/);o('MAC:join Athens',/^propose_treaty:ATH\/alliance$/);
o('MAC:sell timber to Athens',/^propose_treaty:ATH\/trade$/);ok(/IG|not modelled/.test(r['MAC:sell timber to Athens'].adv),'timber sale explains the nearest order',r['MAC:sell timber to Athens'].adv);
ok(!r['SYR:ask Corinth for help against Athens'].o&&/not your ally/.test(r['SYR:ask Corinth for help against Athens'].q),'Syracuse: asking a non-ally for help never declares war',JSON.stringify(r['SYR:ask Corinth for help against Athens']));
o('ODR:raise 150000 men',/^raise_levy$/);ok(/Thucydides 2\.98/.test(r['ODR:raise 150000 men'].adv),'the Odrysian note cites Thucydides 2.98',r['ODR:raise 150000 men'].adv);
o('ATH:raise 5000 hoplites',/^raise_levy$/);o('ATH:ask Corcyra for help',/^call_to_arms:SPA$/,'asking an ally for help still calls it to arms');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG60 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
