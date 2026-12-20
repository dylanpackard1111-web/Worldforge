// Milestone 36 (look pass 2): Chats look like a message thread: your words on the right, the ruler's on the left, opening at the latest message.
// Run: node dev-tests/wf_m36_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();gameState.ui.chatTarget='UR';openContextPanel('chats')});await p.waitForTimeout(200);
let r=await p.evaluate(()=>document.querySelector('.wf-chat-empty')?.textContent);ok(/No messages yet/.test(r||''),'an empty chat says how to start',r);
await p.fill('#ancientChatText','Hello, how are your stores?');await p.click('#ancientSendChat');await p.waitForTimeout(400);
await p.evaluate(()=>{wfAncientRivalMessages([{text:'The spring flood breaks its banks near Ur City-State: canals are breached (irrigation −0.5) and 2.0 grain is lost (a game event).',actors:['UR']}],gameState.date.turn);renderActivePanel()});await p.waitForTimeout(250);
r=await p.evaluate(()=>{const log=document.querySelector('.ancient-chat-log'),lr=log.getBoundingClientRect(),bs=[...log.querySelectorAll('.wf-bubble')].map(x=>{const q=x.getBoundingClientRect();return {me:x.classList.contains('me'),l:q.left-lr.left,r:lr.right-q.right,w:q.width,bg:getComputedStyle(x).backgroundColor}});return {bs,lw:lr.width}});
const me=r.bs.find(x=>x.me),them=r.bs.find(x=>!x.me);
ok(me&&them&&me.r<2&&me.l>10&&them.l<2&&them.r>10,'your message sits on the right, the ruler\'s reply on the left',JSON.stringify(r));
ok(me&&them&&me.bg!==them.bg&&r.bs.every(x=>x.w<=r.lw*0.87+1),'bubbles have different colours and do not span the whole width',JSON.stringify(r.bs.map(x=>x.bg)));
await p.evaluate(()=>{closeContextPanel();openContextPanel('chats')});await p.waitForTimeout(250);
r=await p.evaluate(()=>{const c=$('contextContent'),cr=c.getBoundingClientRect(),last=document.querySelector('.ancient-chat-log').lastElementChild.getBoundingClientRect(),box=$('ancientChatText').getBoundingClientRect();return {st:c.scrollTop,lastVis:last.top<cr.bottom&&last.bottom>cr.top,boxVis:box.top<cr.bottom}});
ok(r.lastVis&&(r.st>0||r.boxVis),'Chats opens at the latest message',JSON.stringify(r));
await p.evaluate(()=>{const t=gameState.date.turn;gameState.treaties.push({id:'T9',type:'trade',parties:['UR','LAG'],proposedBy:'UR',proposedTo:'LAG',createdTurn:t,expiresTurn:t+3,status:'proposed'});renderActivePanel()});await p.waitForTimeout(200);
r=await p.evaluate(()=>({st:$('contextContent').scrollTop,offer:!!document.querySelector('.wf-offer')}));ok(r.offer&&r.st===0,'with an offer waiting, Chats stays at the top so the offer is seen first',JSON.stringify(r));
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM36 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
