// Milestone 49: group chats. Write to several cities at once; each answers for its own city and the orders go on one plan.
// Run: node dev-tests/wf_m49_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();openContextPanel('chats')});await p.waitForTimeout(200);
await p.click('[data-ancient-panel=chats]');await p.waitForTimeout(200);await p.click('[data-ancient-panel=chats]');await p.waitForTimeout(500);await p.click('[data-chat-pick=group]');await p.waitForTimeout(200);
let r=await p.evaluate(()=>({boxes:document.querySelectorAll('#contextContent [data-group-city]').length,prop:!!$('ancientProposeTrade')}));
ok(r.boxes===8&&!r.prop,'"Several cities at once" shows a tick box for each city',JSON.stringify(r));
await p.check('#contextContent [data-group-city="UR"]');
await p.fill('#ancientChatText','We propose a trade agreement');await p.click('#ancientSendChat');await p.waitForTimeout(300);
r=await p.evaluate(()=>(gameState.chats?.group||[]).length);ok(r===0,'with only one city ticked, nothing is sent',r);
await p.check('#contextContent [data-group-city="URK"]');
await p.fill('#ancientChatText','We propose a trade agreement');await p.click('#ancientSendChat');await p.waitForTimeout(600);
r=await p.evaluate(()=>({g:(gameState.chats.group||[]).map(m=>m.speaker),ur:(gameState.chats.UR||[]).length,urk:(gameState.chats.URK||[]).length,orders:(WFAncientPlan?.checked||[]).filter(x=>!x.err).map(x=>x.order.type+':'+x.order.targetNation).sort(),log:$('contextContent').innerText}));
ok(r.g.join()==='player,UR,URK','both rulers answer in the group conversation',JSON.stringify(r.g));
ok(r.ur===2&&r.urk===2,'each city keeps the exchange in its own chat too',JSON.stringify([r.ur,r.urk]));
ok(r.orders.join()==='propose_treaty:UR,propose_treaty:URK','the orders for both cities go on one plan',JSON.stringify(r.orders));
ok(/Ur City-State|Uruk City-State/.test(r.log)&&/Draft from your message/.test(r.log),'the group thread and the draft plan show',r.log.slice(0,200));
await p.click('#ancientChatConfirm');await p.waitForTimeout(300);
r=await p.evaluate(()=>gameState.pendingOrders.map(o=>o.type+':'+o.targetNation).sort());ok(r.join()==='propose_treaty:UR,propose_treaty:URK','Confirm queues both proposals',JSON.stringify(r));
await p.click('#wfTalkBack');await p.waitForTimeout(200);await p.click('[data-chat-pick=UR]');await p.waitForTimeout(200);r=await p.evaluate(()=>!!$('ancientProposeTrade'));ok(r,'picking one city again brings back its own buttons');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM49 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
