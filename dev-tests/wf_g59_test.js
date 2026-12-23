// G59 (Corinth, Argos and Persia play-test, rules only, no AI): urging allies to war, complaints about a rival, selling grain to a city,
// asking for an alliance, funding a power, sending named envoys to negotiate, staying neutral, and the Thyreatis wording.
// Run: node dev-tests/wf_g59_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const plays={COR:['urge Sparta to declare war on Athens','complain to Sparta about Athens','ask Sparta to stop the Athenians','sell grain to Athens','sell grain to Syracuse'],
 ARG:['stay neutral','take back the Thyreatis','ask Athens for an alliance'],PER:['send gold to Sparta','fund the Spartans','send Tissaphernes to negotiate with Sparta','send satraps to make a deal with Sparta']};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async(plays)=>{const out={};for(const [who,list] of Object.entries(plays)){localStorage.clear();wfAncientUseScenario('sumer');wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign(who);gameState.ui.guideOff=true;
  for(const t of list){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:pl.checked.map(x=>x.order.type+(x.order.targetNation?':'+x.order.targetNation:'')).join(','),not:(pl.notUnderstood||[]).length,q:String(pl.question?.text||pl.question||''),c:(pl.choices||pl.question?.choices||[]).map(c=>c.label).join(' / '),adv:(pl.advice||[]).join(' ')}}}
 return out},plays);
const o=(t,re,m)=>ok((re.test(r[t].o)||(/call_to_arms/.test(String(re))&&!r[t].o&&/already fights beside you/.test(r[t].q)))&&!r[t].not,/* G156: an ally already at war gets an answer, not a refused call */m||`“${t}” → ${r[t].o}`,JSON.stringify(r[t]));
o('urge Sparta to declare war on Athens',/^call_to_arms:ATH$/,'Corinth: urging Sparta to war is a call to arms, never war on Sparta');
o('complain to Sparta about Athens',/^call_to_arms:ATH$/);o('ask Sparta to stop the Athenians',/^call_to_arms:ATH$/);
ok(!r['sell grain to Athens'].o&&/at war with Athens/.test(r['sell grain to Athens'].adv),'no grain sale to an enemy',JSON.stringify(r['sell grain to Athens']));
ok(r['sell grain to Syracuse'].o==='propose_treaty:SYR','selling grain to a city at peace proposes trade (M58 rule)',JSON.stringify(r['sell grain to Syracuse']));
ok(/stay out of wars/.test(r['stay neutral'].q),'Argos: “stay neutral” is understood',JSON.stringify(r['stay neutral']));
ok(/^The Thyreatis border fields are held by Sparta/.test(r['take back the Thyreatis'].q),'the Thyreatis question reads correctly',r['take back the Thyreatis'].q.slice(0,80));
o('ask Athens for an alliance',/^propose_treaty:ATH$/);o('send gold to Sparta',/^give_gift:SPA$/);
ok(/How much silver should we give Sparta/.test(r['fund the Spartans'].q)&&/silver/.test(r['fund the Spartans'].c),'Persia: funding Sparta asks how much silver',JSON.stringify(r['fund the Spartans']));
o('send Tissaphernes to negotiate with Sparta',/^improve_relations:SPA$/,'a named envoy sent to negotiate is an embassy, not a march');
o('send satraps to make a deal with Sparta',/^improve_relations:SPA$/);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG59 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
