// G151: a year as the Persian king. "play the Greeks against each other" asked which Greek city: it sends envoys with gifts to both
// leaders of the Greek war (Alcibiades' advice to Tissaphernes, Thucydides 8.46). "receive the Athenian envoys" did nothing: it is a
// small diplomatic action with Athens. "recall Pissuthnes" did nothing: it is an internal action with the note on his fall and Amorges.
// Run: node dev-tests/wf_g151_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')+(o.title?':'+o.title:'')).join(','),adv:(pl.advice||[]).join(' '),q:pl.question||''}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('PER');
 return {play:await plan('play the Greeks against each other'),env:await plan('receive the Athenian envoys'),rec:await plan('recall Pissuthnes'),dis:await plan('dismiss the satrap of Sardis')}});
ok(/improve_relations:(SPA|ATH),improve_relations:(SPA|ATH)/.test(r.play.o)&&/SPA/.test(r.play.o)&&/ATH/.test(r.play.o)&&/Thucydides 8\.46/.test(r.play.adv),'"play the Greeks against each other" courts both Athens and Sparta',JSON.stringify(r.play));
ok(r.env.o==='custom_action:ATH:Receive the envoys of Athens','"receive the Athenian envoys" is a diplomatic action with Athens',JSON.stringify(r.env));
ok(r.rec.o==='custom_action::Recall Pissuthnes, satrap of Sardis'&&/Amorges held out in Caria until 412 \(Thucydides 8\.5, 8\.28\)/.test(r.rec.adv),'"recall Pissuthnes" is an internal action with the Amorges note',JSON.stringify(r.rec));
ok(r.dis.o==='custom_action::Replace a satrap','"dismiss the satrap of Sardis" replaces a satrap',JSON.stringify(r.dis));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G151 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
