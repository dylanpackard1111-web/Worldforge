// Milestone 13: typed orders go straight into the turn (Pax-style action log), with × / ✎, lock on advance, and ✨ Enhance.
// Run: node dev-tests/wf_m13_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m)}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(200);
const st=()=>p.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.type),panel:gameState.ui.activePanel||null,log:$('wfActionLog')&&!$('wfActionLog').hidden?$('wfActionLog').innerText:null,ph:wfAncientPanelContent('actions').html.match(/id="ancientPrompt"[^>]*placeholder="([^"]*)/)?.[1]||''}));
const send=async(t,btn='#wfCommandSend')=>{await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt',t);await p.click(btn);await p.waitForTimeout(350);return st()};
let s=await st();ok(/^Orders for Lagash, e\.g\. /.test(s.ph),'placeholder names the city: '+s.ph);ok(s.log===null,'no log while nothing is queued');
s=await send('Dig new canals');ok(s.q.join()==='build_irrigation','"Dig new canals" goes straight into the turn');ok(s.panel===null,'no confirm panel opened');
ok(s.log&&/Your actions for Lagash · January 2500 BCE/.test(s.log)&&/Dig new canals/.test(s.log)&&/Expand irrigation canals/.test(s.log),'log shows header, the words typed and the order');
ok(await p.evaluate(()=>{const a=$('wfActionLog').getBoundingClientRect(),c=$('ancientDock').getBoundingClientRect();return a.bottom<=c.top+1&&a.top>=0}),'log sits above the buttons, on screen');
// × removes
await p.click('#wfActionLog [data-al-x]');await p.waitForTimeout(200);s=await st();ok(s.q.length===0,'× takes the order out');ok(s.log===null,'log hides when empty and nothing was sent');
// ✎ edit
s=await send('Organise field work');ok(s.q.join()==='improve_harvest','second order queued');
await p.click('#wfActionLog [data-al-edit]');await p.waitForTimeout(200);s=await st();
ok(s.q.length===0&&(await p.inputValue('#ancientPrompt'))==='Organise field work','✎ puts the words back in the box and takes the order out');
await p.click('#wfCommandSend');await p.waitForTimeout(350);s=await st();ok(s.q.join()==='improve_harvest','re-sent after editing');
// a question still opens the card
await p.evaluate(()=>{gameState.pendingOrders=[];renderLedger()});s=await send('Make Ningirsu glad');ok(s.panel==='actions'&&s.q.length===0,'an unclear order opens the plan card and queues nothing');
ok(await p.evaluate(()=>!!document.querySelector('#contextContent .wf-direct-note')),'the card says why it needs a look');
ok(s.log===null||!(await p.evaluate(()=>{const e=$('wfActionLog');return e&&!e.hidden})),'log hidden behind the open panel');
await p.evaluate(()=>closeContextPanel());await p.waitForTimeout(150);
// cannot afford -> card
s=await send('Dig new canals');s=await send('Send gifts to Uruk and build temple works');ok(s.panel==='actions'&&s.q.join()==='build_irrigation','an order the rules refuse (labour) opens the card, earlier order kept');
await p.evaluate(()=>closeContextPanel());await p.waitForTimeout(150);
// ✨ Enhance opens the full plan card, no direct queue
await p.evaluate(()=>{gameState.pendingOrders=[];renderLedger()});s=await send('Increase grain stores','#ancientTranslate');
ok(s.panel==='actions'&&s.q.length===0&&await p.evaluate(()=>!!document.querySelector('#contextContent .wf-plan')),'✨ Enhance opens the fuller plan card without queuing');
ok(await p.evaluate(()=>document.querySelectorAll('#contextContent [data-plan-offer],#contextContent .wf-plan-offer').length>0||/idea|offer|also/i.test($('contextContent').innerText)),'enhanced plan offers extra ideas');
const conf=await p.$('#ancientConfirm');if(conf){await conf.click();await p.waitForTimeout(200)}else await p.evaluate(()=>wfAncientPlanConfirm());
await p.evaluate(()=>closeContextPanel());await p.waitForTimeout(150);s=await st();ok(s.q.length>0&&/Increase grain stores/.test(s.log||''),'confirmed plan shows in the log under the words typed');
// empty box + ✨ enhances the last typed order
await p.evaluate(()=>{gameState.pendingOrders=[];renderLedger()});await send('Dig new canals');await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','');await p.click('#ancientTranslate');await p.waitForTimeout(350);s=await st();
ok(s.panel==='actions'&&s.q.length===0,'✨ with an empty box turns the last typed order into a plan (taken out of the turn until confirmed)');
await p.evaluate(()=>{closeContextPanel();WFAncientPlan=null});await p.waitForTimeout(150);
// lock on advance
s=await send('Dig new canals');ok(s.q.join()==='build_irrigation','queued before advancing');
await p.evaluate(async()=>{await wfAncientAdvance?wfAncientAdvance():null});await p.waitForTimeout(300);
await p.evaluate(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(300);s=await st();
ok(s.q.length===0,'orders used up by the advance');ok(await p.evaluate(()=>{const e=$('wfActionLog');return !e.hidden&&e.classList.contains('wf-collapsed')&&e.getBoundingClientRect().height<50}),'after advancing the log folds to one line so the map is clear');await p.click('#wfActionLog [data-al-toggle]');await p.waitForTimeout(150);s=await st();ok(s.log&&/🔒/.test(s.log)&&/Sent for January 2500 BCE/.test(s.log)&&/Dig new canals/.test(s.log),'log shows what was sent, locked');
ok(await p.evaluate(()=>!document.querySelector('#wfActionLog .wf-locked [data-al-x],#wfActionLog .wf-locked [data-al-edit]')),'locked entries have no × or ✎');
ok(/February 2500 BCE/.test(s.log),'header moves to the new month');
await p.click('#wfActionLog [data-al-toggle]');await p.waitForTimeout(150);ok(await p.evaluate(()=>{const e=$('wfActionLog');return !e.hidden&&e.classList.contains('wf-collapsed')&&e.getBoundingClientRect().height<50}),'header tap folds the log to one line');
await p.click('#wfActionLog [data-al-toggle]').catch(()=>{});
// save/reload keeps the turn's actions
await p.evaluate(()=>{gameState.ui.actionLogOpen=true});s=await send('Organise field work');await p.evaluate(()=>{hasSavedCampaign=true;persist()});
ok(await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('worldforge-country-1914'));return d.pendingOrders.some(o=>o.said==='Organise field work')&&!!d.ui.sentActions}),'save keeps typed words and the locked list (same save key)');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\n${dev}: ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
