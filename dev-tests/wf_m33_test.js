// Milestone 33: the war card forecasts how both sides' allies will answer the call that a declaration sends, using the war's own rule.
// Run: node dev-tests/wf_m33_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();
 const al=(a,b,r)=>{for(const [x,y] of [[a,b],[b,a]]){gameState.nations[x].diplomacy.allies.push(y);gameState.nations[x].diplomacy.relations[y]=r}};al('LAG','UR',30);al('UMM','KIS',40)});
let r=await p.evaluate(async()=>{const pl=await wfAncientMakePlan("attack Umma","actions");return pl.advice});
const ur=r.find(x=>/Your ally Ur/.test(x)),kis=r.find(x=>/Umma's ally Kish/.test(x));
ok(ur&&/^⚠/.test(ur)&&/would likely refuse/.test(ur)&&/15 relations/.test(ur),'the plan warns that your ally Ur would likely refuse, and what a refusal costs',ur);
ok(kis&&/^⚠/.test(kis)&&/would likely join it against you/.test(kis),"the plan warns that Umma's ally Kish would likely join against you",kis);
await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','attack Umma');await p.click('#wfCommandSend');await p.waitForTimeout(400);
r=await p.evaluate(()=>({q:gameState.pendingOrders.length,txt:$('contextPanel')?.innerText||document.body.innerText}));ok(r.q===0&&/Your ally Ur will be called/.test(r.txt),'"Do it" stops at the card so the forecast can be read; nothing is queued',r.q);
r=await p.evaluate(()=>{const s=resolveTurn(structuredClone(gameState),[{type:'declare_war',targetNation:'UMM',nationId:'LAG',label:'x'}]);const t=s.lastTurnEvents.map(e=>e.text);return {ur:t.some(x=>/Ur City-State refuses/.test(x)),kis:(s.wars||[]).some(w=>!w.ended&&w.sides.B.includes('KIS'))}});
ok(r.ur&&r.kis,'the turn matches the forecast: Ur refuses and Kish joins Umma',JSON.stringify(r));
r=await p.evaluate(async()=>{gameState.nations.LAG.diplomacy.relations.UR=60;gameState.nations.UR.diplomacy.relations.LAG=60;gameState.nations.UR.diplomacy.relations.UMM=-20;const k=wfAncientPersonaKey(gameState,'UR');return {k,adv:(await wfAncientMakePlan("declare war on Umma","actions")).advice.find(x=>/Your ally Ur/.test(x))}});
ok(r.adv&&(r.k==='cautious'?/refuse/.test(r.adv):/would likely join/.test(r.adv)),'the forecast follows the ally rule (persona, relations, quarrel)',JSON.stringify(r));
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM33 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
