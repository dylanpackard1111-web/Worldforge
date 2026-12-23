// G171: Corcyra. "send ships to help Athens" read as a raid on Athens: helping a land with the fleet now strikes an enemy you share, or
// asks to join its war (Corcyra's 50 ships in 431: Thucydides 2.25). Epidamnus is on the map and looks to Corcyra (Thucydides 1.24-29).
// Run: node dev-tests/wf_g171_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('CRC');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),ch:(pl.choices||[]).map(c=>c.text).join('|'),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={help:await plan('send ships to help Athens'),raid:await plan('raid the coast of Corinth with our ships'),epi:await plan('attack Epidamnus')};
 wfAncientCreateCampaign('COR');out.cor=await plan('send ships to help Sparta');out.cepi=await plan('take Epidamnus');return out});
ok(r.help.o===''&&/Ships are never lent/.test(r.help.a)&&/Thucydides 2\.25/.test(r.help.a)&&/Declare war on Sparta/.test(r.help.ch),'Corcyra: ships to help Athens asks to join the war',JSON.stringify(r.help).slice(0,250));
ok(/Raiding its coast means war/.test(r.raid.a),'raiding Corinth at peace still asks about war',r.raid.a.slice(0,120));
ok(/already looks to Corcyra/.test(r.epi.a),'Epidamnus looks to Corcyra',r.epi.a.slice(0,150));
ok(r.cor.o==='sea_raid:ATH'&&/never lent/.test(r.cor.a),'Corinth at war: ships to help Sparta raid Athens',JSON.stringify(r.cor).slice(0,200));
ok(/stands with Corcyra/.test(r.cepi.a),'Corinth: Epidamnus stands with Corcyra',r.cepi.a.slice(0,200));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G171 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
