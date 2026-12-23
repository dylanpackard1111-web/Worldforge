// G152: a year as Chu. "promote Wu Qi" was answered "Wu no longer exists" (the state): Wu Qi is a person, still a boy in 431 BCE
// (about 440-381; later Chu's reformer, Shiji 65). Wu Zixu and Sunzi belong to the age before. "ask about the weight of the cauldrons"
// did nothing: it is King Zhuang's challenge to Zhou (Zuo zhuan, Duke Xuan 3). "attack Wu" still says the state is gone.
// Run: node dev-tests/wf_g152_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')+(o.title?':'+o.title:'')).join(','),adv:(pl.advice||[]).join(' '),q:pl.question||''}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('CHU');
 return {wq:await plan('promote Wu Qi'),zx:await plan('ask Wu Zixu for advice'),sz:await plan('invite Sun Tzu to court'),ding:await plan('ask about the weight of the cauldrons'),wu:await plan('attack Wu')}});
ok(r.wq.o===''&&/Wu Qi \(about 440–381 BCE\) is still a boy/.test(r.wq.adv)&&!/Wu no longer exists/.test(r.wq.adv),'"promote Wu Qi" speaks of the man, not the fallen state',JSON.stringify(r.wq));
ok(/Wu Zixu, minister of Wu, died in 484 BCE/.test(r.zx.adv),'Wu Zixu died before this date',JSON.stringify(r.zx));
ok(/Sunzi \(Sun Tzu\) is placed by tradition at the court of Wu about 512 BCE/.test(r.sz.adv),'Sunzi belongs to the age before',JSON.stringify(r.sz));
ok(r.ding.o==='custom_action::Ask the Zhou king about the weight of the cauldrons'&&/Zuo zhuan, Duke Xuan 3, 606 BCE/.test(r.ding.adv),'the cauldrons question is King Zhuang\'s challenge with its note',JSON.stringify(r.ding).slice(0,300));
ok(/Wu no longer exists/.test(r.wu.adv),'"attack Wu" still says the state is gone',JSON.stringify(r.wu));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G152 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
