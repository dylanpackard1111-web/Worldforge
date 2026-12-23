// G166: the Celts. The advisor answered "who threatens us?" and "tell me about the Greeks" with the game summary: "threatens" now reaches
// the threats answer, and lands outside Greece get a Greek briefing (the powers, their wars with Thucydides 2.1-2, where each stands with
// you, and Massalia for the western peoples: Thucydides 1.13). In a chat, "we have tin and salt" proposes trade with that land.
// Run: node dev-tests/wf_g166_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('CEL');enterGameplay();
 const ask=async q=>{await wfAncientAdvisorAsk(q);const e=gameState.ui.advisorLog.at(-1);return {title:e.title,lines:(e.lines||[]).join(' ')}};
 const out={thr:await ask('who threatens us?'),gr:await ask('tell me about the Greeks')};
 const pl=await wfAncientMakePlan('we have tin and salt','chat:ETR');out.tin=pl.orders.map(o=>o.type+':'+(o.targetNation||'')+':'+(o.treatyType||'')).join(',');
 wfAncientCreateCampaign('ATH');enterGameplay();out.ath=await ask('tell me about the Greeks');return out});
ok(r.thr.title==='Threats','"who threatens us?" gets the threats answer',JSON.stringify(r.thr).slice(0,200));
ok(r.gr.title==='The Greeks'&&/many independent cities/.test(r.gr.lines)&&/Thucydides 2\.1/.test(r.gr.lines)&&/Massalia.*Thucydides 1\.13/.test(r.gr.lines),'"tell me about the Greeks": a briefing with Massalia for the Celts',r.gr.lines.slice(0,300));
ok(r.ath.title!=='The Greeks','Athens itself does not get the outsider briefing',r.ath.title);
ok(r.tin==='propose_treaty:ETR:trade','chat "we have tin and salt" proposes trade',r.tin);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G166 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
