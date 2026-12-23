// G101: typed orders from play-testing Scythia and Macedon: the Black Sea Greek colonies point to Athens (and the western ones to Syracuse),
// a king's kurgan is a monument, goods with no partner ask which land, "sell grain" still sells to traders, and the Lyncestians are part of
// Macedon. Run: node dev-tests/wf_g101_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plan=(id,list)=>p.evaluate(async([id,list])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);const o={};
 for(const t of list){const pl=await wfAncientMakePlan(t,'actions');o[t]={orders:(pl.orders||[]).map(x=>x.type+(x.targetNation?':'+x.targetNation:'')).join(),q:pl.question||'',choices:(pl.choices||[]).map(c=>c.text),adv:(pl.advice||[]).join(' ')}}return o},[id,list]);
const s=await plan('SCY',['raid the Greek colonies','bury our king in a great kurgan','trade horses for wine','sell grain to the Greeks']);
ok(/Black Sea coast/.test(s['raid the Greek colonies'].q)&&s['raid the Greek colonies'].choices.includes('Propose trade with Athens'),'the Black Sea colonies point to Athens',JSON.stringify(s['raid the Greek colonies']).slice(0,240));
ok(s['bury our king in a great kurgan'].orders==='build_temple','a royal kurgan is a monument');
const tr=s['trade horses for wine'];
ok(/one agreement for all goods/.test(tr.q)&&tr.choices.length>=1&&tr.choices.every(c=>/^Propose trade with /.test(c)),'goods with no partner ask which land',JSON.stringify(tr));
ok(s['sell grain to the Greeks'].orders==='sell_grain','"sell grain" still sells to traders');
const m=await plan('MAC',['make the Lyncestians submit']);
ok(/the Lyncestians are already part of Macedon/.test(m['make the Lyncestians submit'].adv)||/counted as part of Macedon/.test(m['make the Lyncestians submit'].q)/* G158: upland kingdoms get a fuller answer */,'the Lyncestians are part of Macedon',JSON.stringify(m['make the Lyncestians submit']));
const c=await plan('CAR',['attack the Greek cities']);
ok(/led on this game's map by Syracuse/.test(c['attack the Greek cities'].q),'for Carthage, the Greek cities are led by Syracuse');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG101 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
