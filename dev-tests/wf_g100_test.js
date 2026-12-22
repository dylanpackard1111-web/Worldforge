// G100: typed orders from play-testing Persia: the Immortals are levy, tribute from your own satrapies is part of your harvest and stores,
// "attack India" or "attack China" asks which of their many lands, and Gandhara or Egypt (Persian satrapies) are not targets for Persia but
// are Persia for everyone else. Run: node dev-tests/wf_g100_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plan=(id,list)=>p.evaluate(async([id,list])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);const o={};
 for(const t of list){const pl=await wfAncientMakePlan(t,'actions');o[t]={orders:(pl.orders||[]).map(x=>x.type+(x.targetNation?':'+x.targetNation:'')).join(),q:pl.question||'',choices:(pl.choices||[]).map(c=>c.text),adv:(pl.advice||[]).join(' ')}}return o},[id,list]);
const r=await plan('PER',['raise the Immortals','collect tribute from the satrapies','attack India','invade Gandhara','conquer Egypt']);
ok(r['raise the Immortals'].orders==='raise_levy','the Immortals are levy');
ok(/own provinces' dues are part of your harvest/.test(r['collect tribute from the satrapies'].q)&&r['collect tribute from the satrapies'].choices.includes('Clear and drain new farmland'),'tribute from your own satrapies is explained, with 431 BCE choices',JSON.stringify(r['collect tribute from the satrapies']).slice(0,300));
const ind=r['attack India'];
ok(/India is many lands/.test(ind.q)&&ind.choices.length===3&&ind.choices.every(c=>/^Declare war on /.test(c)),'"attack India" asks which of its lands',JSON.stringify(ind));
ok(/Gandhara is already part of Achaemenid Persia/.test(r['invade Gandhara'].adv)&&!r['invade Gandhara'].orders,'Gandhara is already Persian',JSON.stringify(r['invade Gandhara']));
ok(/Egypt is already part/.test(r['conquer Egypt'].adv),'Egypt is already Persian');
const q=await plan('QIN',['attack China']);
ok(/China is many lands/.test(q['attack China'].q),'"attack China" asks which state',JSON.stringify(q['attack China']).slice(0,240));
const a=await plan('ATH',['attack Gandhara']);
ok(/declare_war:PER/.test(a['attack Gandhara'].orders),'for Athens, Gandhara is Persia',JSON.stringify(a['attack Gandhara']).slice(0,200));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG100 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
