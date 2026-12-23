// G177: Saba and Kush. "build a dam at Marib" carries the Marib dam note; Gaza (Herodotus' Cadytis, 3.5) is on the map and stands with
// Persia; "build a pyramid at Nuri" adds the Nuri royal cemetery for Kush.
// Run: node dev-tests/wf_g177_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('SAB');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={dam:await plan('build a dam at Marib'),gaza:await plan('send camels to Gaza')};
 wfAncientCreateCampaign('KUS');out.nuri=await plan('build a pyramid at Nuri');
 wfAncientCreateCampaign('ATH');out.ath=await plan('build a tomb for Pericles');return out});
ok(r.dam.o==='build_irrigation:'&&/Marib/.test(r.dam.a),'Marib dam: irrigation with the note',JSON.stringify(r.dam).slice(0,200));
ok(/Gaza is a place/.test(r.gaza.a)&&/Herodotus/.test(r.gaza.a)&&/stands with Persia/.test(r.gaza.a),'Gaza stands with Persia',r.gaza.a.slice(0,200));
ok(r.nuri.o==='build_temple:'&&/Nuri near Napata/.test(r.nuri.a),'Kush: Nuri pyramids note',r.nuri.a.slice(0,200));
ok(!/Nuri/.test(r.ath.a),'other lands do not get the Nuri note',r.ath.a.slice(0,150));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G177 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
