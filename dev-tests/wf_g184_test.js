// G184: Corinth. Hauling ships over the Isthmus raids the enemy by sea (diolkos: Thucydides 3.15, 8.7-8); a canal across the Isthmus
// is explained (none cut in antiquity). "punish/crush X" names X when you are not at war with it (it used to pick your current war).
// Corinth holds the Isthmian games (Thucydides 8.9-10); "make Corcyra obey its mother city" asks what to do (Thucydides 1.25).
// Run: node dev-tests/wf_g184_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),t:(pl.orders||[]).map(o=>o.title||'').join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||''),c:(pl.choices||[]).map(c=>c.text).join('|')}};
 wfAncientCreateCampaign('COR');const out={drag:await plan('drag ships across the isthmus'),canal:await plan('dig a canal across the isthmus'),pun:await plan('punish Corcyra'),punA:await plan('punish Athens'),games:await plan('hold the Isthmian games'),feast:await plan('hold a feast'),obey:await plan('make Corcyra obey its mother city')};
 wfAncientCreateCampaign('ATH');out.obeyW=await plan('make Corinth obey us');out.oly=await plan('send athletes to the Olympic games');
 wfAncientCreateCampaign('THE');out.dragT=await plan('drag ships across the isthmus');return out});
ok(r.drag.o==='sea_raid:ATH'&&/Thucydides 3\.15/.test(r.drag.a),'Corinth: ships hauled over the Isthmus raid Athens',JSON.stringify(r.drag).slice(0,200));
ok(r.canal.o===''&&/1893/.test(r.canal.a)&&/diolkos/.test(r.canal.a),'a canal across the Isthmus is explained, not built',JSON.stringify(r.canal).slice(0,200));
ok(/not at war with Corcyra/.test(r.pun.a)&&!/Athens/.test(r.pun.a),'punish Corcyra asks about Corcyra, not the war with Athens',r.pun.a.slice(0,200));
ok(/Athens/.test(r.punA.a),'punish Athens still presses the war with Athens',r.punA.a.slice(0,160));
ok(r.games.t==='Hold the Isthmian games'&&r.feast.t==='Hold games and a feast','Corinth holds the Isthmian games; a plain feast is unchanged',r.games.t+' / '+r.feast.t);
ok(r.obey.o===''&&/Thucydides 1\.25/.test(r.obey.a)&&/Declare war on Corcyra/.test(r.obey.c),'make Corcyra obey: question with the mother-city note',JSON.stringify(r.obey).slice(0,240));
ok(/Win the war against Corinth/.test(r.obeyW.c),'at war, "make Corinth obey" offers to win the war',JSON.stringify(r.obeyW).slice(0,200));
ok(/Olympic games/.test(r.oly.t),'Athens sends athletes to the Olympic games',r.oly.t);
ok(r.dragT.o===''&&/no ships/.test(r.dragT.a),'Thebes has no ships to haul',JSON.stringify(r.dragT).slice(0,200));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G184 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
