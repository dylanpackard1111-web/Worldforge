// Milestone 50: typed play first. Order shortcut buttons are hidden by default and can be switched on in Settings.
// Run: node dev-tests/wf_m50_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();openContextPanel('chats')});await p.waitForTimeout(200);
const vis=sel=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>e.checkVisibility()).length,sel);
ok(await vis('#ancientProposeTrade')===0&&await vis('#ancientSendChat')===1,'by default Chats has no proposal buttons, only your message');
await p.evaluate(()=>openContextPanel('military'));await p.waitForTimeout(200);ok(await vis('#wfMarchGo')===0&&await vis('#wfMarchTarget')===0,'the Levy panel has no march buttons by default');
await p.evaluate(()=>{gameState.ui.selectedNationId='UMM';gameState.ui.selectedProvinceId=wfHome('UMM');openContextPanel('country')});await p.waitForTimeout(200);
ok(await vis('#contextContent [data-ancient-quick],#contextContent [data-ancient-dip]')===0&&await vis('#contextContent [data-ancient-chat]')===1,'a city card keeps only "Audience" (talk to the ruler)');
await p.evaluate(()=>openContextPanel('ancientSettings'));await p.waitForTimeout(200);ok(await vis('#wfButtons')===1,'Settings has a "Shortcut buttons" switch');
await p.check('#wfButtons');await p.waitForTimeout(200);
await p.evaluate(()=>openContextPanel('chats'));await p.waitForTimeout(200);ok(await vis('#ancientProposeTrade')===1,'switching it on brings the buttons back');
let rb=await p.evaluate(()=>gameState.settings.buttons);ok(rb===true,'the choice is kept in the save');
await p.evaluate(()=>{gameState.settings.buttons=false;wfAncientSyncButtons();closeContextPanel()});
await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','propose a trade agreement to Ur');await p.click('#wfCommandSend');await p.waitForTimeout(400);
let r=await p.evaluate(()=>gameState.pendingOrders.map(o=>o.type+':'+o.targetNation).concat((WFAncientPlan?.checked||[]).map(x=>x.order.type+':'+x.order.targetNation)));
ok(r.includes('propose_treaty:UR'),'typing still gives every order',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM50 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
