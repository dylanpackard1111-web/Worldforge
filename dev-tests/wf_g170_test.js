// G170: the Odrysians. "send peltasts to Athens" at peace asked about war: fighters sent to serve a friendly land are envoys (Thucydides
// 7.27-29 for Thracian peltasts at Athens). "make Sitalces' son king" names Sadocus (Thucydides 2.29, 4.101); "make my son king" asks the
// name. "demand gifts from the Thracian Greeks" reaches the Odrysian tribute answer (Thucydides 2.97) instead of "which Greek city?".
// Run: node dev-tests/wf_g170_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ODR');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {orders:pl.orders||[],o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={pel:await plan('send peltasts to Athens'),ag:await plan('send peltasts against Macedon'),son:await plan("make Sitalces' son king"),my:await plan('make my son king'),tr:await plan('demand gifts from the Thracian Greeks')};
 out.heir=out.son.orders[0]?.title;return out});
ok(r.pel.o==='improve_relations:ATH'&&/Thucydides 7\.27/.test(r.pel.a),'peltasts to Athens at peace: envoys, with the source',JSON.stringify(r.pel).slice(0,200));
ok(r.ag.o===''&&/not at war with Macedon/.test(r.ag.a),'peltasts against Macedon still asks about war',r.ag.a.slice(0,150));
ok(r.son.o==='name_heir:'&&r.heir==='Sadocus'&&/Thucydides 4\.101/.test(r.son.a),"Sitalces' son: Sadocus named heir",JSON.stringify(r.son).slice(0,200));
ok(r.my.o===''&&/son's name/.test(r.my.a),'"make my son king" asks the name',r.my.a.slice(0,150));
ok(/Thucydides 2\.97/.test(r.tr.a)&&!/many cities/.test(r.tr.a),'gifts from the Thracian Greeks: the Odrysian tribute answer',r.tr.a.slice(0,150));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G170 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
