// M65: the Advisor answers "should we…?" with the plan card's forecast, and "how can we get more silver/grain/stability…?" with the ways the rules allow.
// Run: node dev-tests/wf_m65_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true});
const ask=q=>p.evaluate(async q=>{await wfAncientAdvisorAsk(q);const m=gameState.ui.advisorLog.slice(-1)[0];return {t:m.title,l:m.lines.join(' | '),s:(m.suggest||[]).join(';')}},q);
let r=await ask('Should we swear an oath of peace with Umma?');ok(/Likely: Umma refuses/.test(r.l),'oath question gives the likely answer',JSON.stringify(r));
r=await ask('Should I warn Umma?');ok(/Likely: Umma scoffs/.test(r.l),'warning question gives the likely answer',JSON.stringify(r));
r=await ask('Is it safe to send the levy home?');ok(/⚠ Your levy/.test(r.l)&&/Defence of the city/.test(r.l),'levy question gives the warning and the defence change',JSON.stringify(r));
ok((r.l.match(/no cost/gi)||[]).length<=1,'the cost is not repeated',r.l);
r=await ask('How can we get more silver?');ok(r.t==='More silver'&&/0\.15 silver a month/.test(r.l)&&/trade agreement/i.test(r.s),'more silver: trade income and a trade suggestion',JSON.stringify(r));
r=await ask('We need more grain, what should we do?');ok(r.t==='More grain'&&/next harvest/.test(r.l)&&r.s,'more grain: the forecast and field work',JSON.stringify(r));
r=await ask('How do we raise stability?');ok(r.t==='More stability'&&/Festival/.test(r.s),'more stability suggests a festival',JSON.stringify(r));
r=await ask('How do I get more timber?');ok(r.t==='More timber'&&/Buy timber/i.test(r.s),'more timber suggests buying it',JSON.stringify(r));
await p.evaluate(()=>{wfAncientStartWar(gameState,'LAG','UMM','t',()=>{});gameState.nations.LAG.economy.levy=5});
r=await ask("Should we raid Umma's fields?");ok(/Burns about .* grain and cuts its coming harvest by 5%/.test(r.l),'raid question shows what the raid does',JSON.stringify(r));
const d=await p.evaluate(async()=>{const n=gameState.pendingOrders.length;return n});ok(d===0,'asking drafts nothing',d);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM65 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
