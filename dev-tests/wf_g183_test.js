// G183: Chu and Yue. "build war boats" made river trading boats: for the river navies (Yue, Chu, Qi) it builds the fleet, with the
// battle of Changan for Chu (Zuo zhuan, Zhao 17). "tattoo our warriors" is a custom action (Yue: Shiji 41; Thracians: Herodotus 5.6).
// Goujian's sword carries its find note.
// Run: node dev-tests/wf_g183_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 wfAncientChooseScenario('greece');wfAncientSetWorldRegions?.(['eastasia']);wfAncientCreateCampaign('CHU');const out={wb:await plan('build war boats'),yz:await plan('build boats on the Yangtze')};
 wfAncientCreateCampaign('YUE');out.tat=await plan('tattoo our warriors');out.sw=await plan("forge swords like Goujian's");
 wfAncientCreateCampaign('CEL');out.cel=await plan('build war boats');return out});
ok(r.wb.o==='build_ships'&&/Zuo zhuan/.test(r.wb.a),'Chu: war boats build the fleet',JSON.stringify(r.wb).slice(0,200));
ok(r.yz.o==='custom_action','river boats stay a custom action',r.yz.o);
ok(r.tat.o==='custom_action'&&/Shiji 41/.test(r.tat.a),'Yue: tattooed warriors',r.tat.a);
ok(/Wangshan/.test(r.sw.a),'Goujian sword note',r.sw.a);
ok(r.cel.o!=='build_ships','a land without a navy does not get the fleet order',r.cel.o);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G183 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
