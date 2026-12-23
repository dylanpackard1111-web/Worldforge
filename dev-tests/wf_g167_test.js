// G167: Argos. "renew the truce with Sparta" was not understood: it is now an oath of peace (Thucydides 5.14, 5.41 for Argos and Sparta).
// Mantinea and Tegea are on the map as Arcadian allies of Sparta (Thucydides 2.9, 5.29, 5.32). "build long walls to the sea" outside Athens
// is stronger walls with the sources (Argos 417: Thucydides 5.82-83).
// Run: node dev-tests/wf_g167_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ARG');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={tr:await plan('renew the truce with Sparta'),man:await plan('send envoys to Mantinea'),teg:await plan('attack Tegea'),lw:await plan('build long walls to the sea')};
 out.sites=["MANTINEA","TEGEA"].filter(id=>WF_ANCIENT_SITES.some(x=>x.id===id)).length;
 wfAncientCreateCampaign('ATH');out.ath=await plan('build long walls to the sea');return out});
ok(r.tr.o==='propose_pact:SPA'&&/Thucydides 5\.14/.test(r.tr.a),'"renew the truce with Sparta" is an oath of peace with the source',JSON.stringify(r.tr).slice(0,200));
ok(r.sites===2,'Mantinea and Tegea are sites',r.sites);
ok(/Mantinea is a place/.test(r.man.a)&&/Thucydides 2\.9/.test(r.man.a)&&/Sparta/.test(r.man.a),'envoys to Mantinea: explained as Sparta\'s ally',r.man.a.slice(0,200));
ok(/Tegea is a place/.test(r.teg.a)&&/Thucydides 5\.32/.test(r.teg.a),'attack Tegea: explained',r.teg.a.slice(0,200));
ok(r.lw.o==='fortify_city:'&&/Thucydides 5\.82/.test(r.lw.a),'Argive long walls: stronger walls with the source',JSON.stringify(r.lw).slice(0,200));
ok(!/Thucydides 5\.82/.test(r.ath.a),'Athens keeps its own answer',JSON.stringify(r.ath).slice(0,200));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G167 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
