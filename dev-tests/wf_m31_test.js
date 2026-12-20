// Milestone 31: a friendly city struck by a world event asks you for grain in Chats; the button drafts a normal, costed gift.
// Run: node dev-tests/wf_m31_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
let r=await p.evaluate(()=>{const t0=gameState.date.turn;const ev=[{text:'The spring flood breaks its banks near Ur City-State: canals are breached (irrigation −0.5) and 2.0 grain is lost in flooded storehouses (a game event).',actors:['UR']},{text:'Sickness spreads through Umma City-State: population −1.0, stability −3 (a game event).',actors:['UMM']}];
 const out=wfAncientRivalMessages(ev,t0);return {out,ur:gameState.chats.UR?.at(-1),umm:gameState.chats.UMM?.at(-1)||null}});
ok(r.ur&&/spring flood has breached our canals/.test(r.ur.text)&&/asks Lagash for grain/.test(r.ur.text)&&r.ur.help?.amount===5,'a friendly flooded city asks for grain',JSON.stringify(r.ur));
ok(!r.umm,'an unfriendly city (Umma, relations below 0) does not ask',JSON.stringify(r.umm));
await p.evaluate(()=>{gameState.ui.chatTarget='UR';openContextPanel('chats')});await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!document.querySelector('button[data-help-send="UR"]')&&/Send 5 grain to Ur/.test(document.querySelector('button[data-help-send="UR"]').textContent)),'Chats shows a "Send 5 grain to Ur" button');
await p.click('button[data-help-send="UR"]');await p.waitForTimeout(200);
r=await p.evaluate(()=>({card:$('wfConfirmCard')?.innerText||'',q:gameState.pendingOrders.length}));ok(/Send 5 grain to Ur/.test(r.card)&&r.q===0,'the button opens the normal confirm card with the cost; nothing is queued yet',JSON.stringify(r));
await p.click('#wfConfirmQuick');await p.waitForTimeout(200);r=await p.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.type+':'+o.targetNation+':'+o.amount+':'+o.kind),btn:!!document.querySelector('button[data-help-send="UR"]')}));
ok(r.q.join()==='give_gift:UR:5:grain'&&!r.btn,'confirming queues the gift and the button goes away',JSON.stringify(r));
r=await p.evaluate(()=>{gameState.nations.UR.diplomacy.atWarWith.push('LAG');gameState.nations.LAG.diplomacy.atWarWith.push('UR');const n=gameState.chats.UR.length;wfAncientRivalMessages([{text:'Raiders from the eastern highlands plunder Ur City-State\'s outlying fields and granaries: 3 grain lost, stability −3. With 0.5 levy units at home, no one could stop them (a game event).',actors:['UR']}],gameState.date.turn);return gameState.chats.UR.length===n});
ok(r,'a city at war with you does not ask for help');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM31 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
