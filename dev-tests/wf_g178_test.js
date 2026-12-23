// G178: Syracuse. "make Camarina submit" and "subdue Leontini" were not understood: submit/subdue/subjugate reach the town answers.
// "unite the Sicilian Greeks against Athens" is a custom action at home with the congress of Gela (Thucydides 4.58-65).
// Run: node dev-tests/wf_g178_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('SYR');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {orders:pl.orders||[],o:(pl.orders||[]).map(o=>o.type).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={cam:await plan('make Camarina submit'),leo:await plan('subdue Leontini'),uni:await plan('unite the Sicilian Greeks against Athens')};
 out.chk=out.uni.orders[0]?wfAncientCheckOrder(gameState,'SYR',{nationId:'SYR',...out.uni.orders[0]},wfAncientNewReserved()):'none';
 wfAncientCreateCampaign('THE');out.the=await plan('subdue Plataea');return out});
ok(/Camarina is a place/.test(r.cam.a),'"make Camarina submit" reaches the town answer',r.cam.a.slice(0,150));
ok(/Leontini is a place/.test(r.leo.a)&&/stands with Athens/.test(r.leo.a),'"subdue Leontini": it stands with Athens',r.leo.a.slice(0,200));
ok(r.uni.o==='custom_action'&&/Thucydides 4\.58/.test(r.uni.a)&&r.chk===null,'Sicilian congress: a custom action that passes the checks',JSON.stringify([r.uni.a.slice(0,120),r.chk]));
ok(/stands with Athens/.test(r.the.a)&&/Raid the fields|lay waste/.test(r.the.a),'Thebes "subdue Plataea" (at war): raid or march answer',r.the.a.slice(0,200));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G178 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
