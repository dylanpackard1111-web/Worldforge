// G94: typed orders from play-testing the Yayoi, Maya and Arabs: rice paddies and maize are farmland (no leftover words),
// a moated village is a defence, games and feasts are a festival, camels and sheep are herds. Run: node dev-tests/wf_g94_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plan=(id,list)=>p.evaluate(async([id,list])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);const o={};
 for(const t of list){const pl=await wfAncientMakePlan(t,'actions');o[t]={types:(pl.orders||[]).map(x=>x.type).join(),title:(pl.orders||[]).map(x=>x.title||'').join(''),left:(pl.notUnderstood||[]).join(';'),q:pl.question||''}}return o},[id,list]);
const y=await plan('YAY',['plant rice paddies','build a moated village','found a new village']);
ok(y['plant rice paddies'].types==='build_irrigation'&&!y['plant rice paddies'].left,'rice paddies are farmland, nothing left over',JSON.stringify(y['plant rice paddies']));
ok(y['build a moated village'].types==='fortify_city','a moated village is a defence');
ok(/^(build_irrigation|custom_action)$/.test(y['found a new village'].types),'a new village is new farmland, or settlers who are heard of again (G537)');
const m=await plan('MAY',['plant maize','hold a ball game']);
ok(m['plant maize'].types==='build_irrigation'&&!m['plant maize'].left,'maize fields are farmland',JSON.stringify(m['plant maize']));
ok(m['hold a ball game'].types==='custom_action'&&/games and a feast/.test(m['hold a ball game'].title),'a ball game is a festival',JSON.stringify(m['hold a ball game']));
const a=await plan('ARB',['breed camels','raise more sheep','raise the levy']);
ok(/herds/.test(a['breed camels'].title)&&/herds/.test(a['raise more sheep'].title),'camels and sheep are herds',JSON.stringify([a['breed camels'],a['raise more sheep']]));
ok(a['raise the levy'].types==='raise_levy','"raise the levy" still raises the levy');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG94 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
