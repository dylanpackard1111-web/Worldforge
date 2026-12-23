// G155: Celts, Kush and the Yayoi. "make a torc for the chief" did nothing: fine metalwork for the chiefs (La Tène note for Celtic
// peoples). "raid the Etruscans" said "not at war with Etruscan cities. Raiding its lands": now "the Etruscan cities … their lands".
// "send archers to the Persian king" was read as drilling the levy: fighters sent to serve a friendly court raise relations
// (Herodotus 7.69 for Kush). "send envoys to the Korean peninsula" asked which land: it is Gojoseon and the Korean peoples.
// Run: node dev-tests/wf_g155_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')+(o.title?':'+o.title:'')).join(','),adv:(pl.advice||[]).join(' '),q:pl.question||''}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;const out={};
 wfAncientCreateCampaign('CEL');out.torc=await plan('make a torc for the chief');out.raid=await plan('raid the Etruscans');
 wfAncientCreateCampaign('KUS');out.arch=await plan('send archers to the Persian king');out.army=await plan('send the army to Persia');
 wfAncientCreateCampaign('YAY');out.kor=await plan('send envoys to the Korean peninsula');
 wfAncientCreateCampaign('ATH');out.athTorc=await plan('make a torc for the chief');return out});
ok(r.torc.o==='custom_action::Fine metalwork for the chiefs and warriors'&&/La Tène/.test(r.torc.adv),'Celts: a torc is fine metalwork with the La Tène note',JSON.stringify(r.torc));
ok(r.athTorc.o==='custom_action::Fine metalwork for the chiefs and warriors'&&!/La Tène/.test(r.athTorc.adv),'others get the same action without the Celtic note',JSON.stringify(r.athTorc));
ok(/You are not at war with the Etruscan cities\. Raiding their lands means war/.test(r.raid.q),'raiding a plural people: "the Etruscan cities … their lands"',JSON.stringify(r.raid));
ok(r.arch.o==='improve_relations:PER'&&/Herodotus \(7\.69\)/.test(r.arch.adv)&&/serve the court of/.test(r.arch.adv),'"send archers to the Persian king" raises relations with Persia (Herodotus 7.69)',JSON.stringify(r.arch));
ok(/Marching there means war/.test(r.army.q),'"send the army to Persia" still asks about war',JSON.stringify(r.army));
ok(r.kor.o==='improve_relations:KOR','"the Korean peninsula" is Gojoseon and the Korean peoples',JSON.stringify(r.kor));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G155 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
