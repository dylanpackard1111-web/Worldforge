// G179: the advisor for Sparta. "how do we beat Athens?" now warns that Athens can stay behind its long walls and eat from the sea
// (Thucydides 1.143, 2.13); "should we ask Persia for money?" explains Persian money with the sources (2.7, 2.67, 4.50, 8.5, 8.18)
// instead of drafting gifts to Persia; "what are the helots doing?" answers about the helots (4.80).
// Run: node dev-tests/wf_g179_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;
 const ask=async q=>{await wfAncientAdvisorAsk(q);const e=gameState.ui.advisorLog.at(-1);return {title:e.title,lines:(e.lines||[]).join(' ')}};
 wfAncientCreateCampaign('SPA');enterGameplay();const out={beat:await ask('how do we beat Athens?'),per:await ask('should we ask Persia for money?'),hel:await ask('what are the helots doing?')};
 wfAncientCreateCampaign('COR');enterGameplay();out.cor=await ask('how do we beat Athens?');out.corHel=await ask('what are the helots doing?');
 wfAncientCreateCampaign('ATH');enterGameplay();out.ath=await ask('how do we beat Sparta?');return out});
ok(/long walls/.test(r.beat.lines)&&/Thucydides 1\.143/.test(r.beat.lines),'Sparta: beating Athens warns of the long walls',r.beat.lines.slice(-300));
ok(r.per.title==='Persian money'&&/Thucydides 2\.7/.test(r.per.lines)&&/8\.18/.test(r.per.lines),'asking Persia for money: explained with the sources',JSON.stringify(r.per).slice(0,200));
ok(r.hel.title==='The helots'&&/Thucydides 4\.80/.test(r.hel.lines),'the helots answer',JSON.stringify(r.hel).slice(0,200));
ok(/long walls/.test(r.cor.lines),'Corinth gets the long-walls warning too',r.cor.lines.slice(-300));
ok(r.corHel.title!=='The helots','other lands do not get the helots answer',r.corHel.title);
ok(!/fed by sea, so a march/.test(r.ath.lines),'no long-walls warning against Sparta',r.ath.lines.slice(-200));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G179 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
