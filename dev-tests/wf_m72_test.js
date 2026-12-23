// M72: Chats open with a row of rulers (colour, attitude, unread badge); tapping one switches the conversation.
// Run: node dev-tests/wf_m72_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();gameState.ui.chatUnread={UR:2};gameState.ui.chatTarget='UMM';gameState.chats={UR:[{speaker:'UR',text:'Ur sends word.',date:{...gameState.date}}]};openContextPanel('chats','list')});await p.waitForTimeout(300);
let r=await p.evaluate(()=>({n:document.querySelectorAll('.wf-contact[data-chat-pick]').length,on:document.querySelector('.wf-contact.on')?.dataset.chatPick,badge:document.querySelector('.wf-contact[data-chat-pick="UR"] .wf-ct-badge')?.textContent,att:document.querySelector('.wf-contact[data-chat-pick="UR"] .wf-ct-att')?.textContent}));
ok(r.n===1,'only the city that wrote is listed',r.n);ok(r.badge==='2','unread messages show a badge',r.badge);ok(/wary/.test(r.att||''),'each ruler shows an attitude',r.att);
await p.click('.wf-contact[data-chat-pick="UR"]');await p.waitForTimeout(200);
r=await p.evaluate(()=>({t:gameState.ui.chatTarget,on:$('contextTitle').textContent,box:!!$('ancientChatText')}));ok(r.t==='UR'&&/^Ur\b/.test(r.on)&&r.box,'tapping Ur opens the conversation',JSON.stringify(r));
await p.evaluate(()=>{wfAncientStartWar(gameState,'LAG','UMM','t',()=>{});openContextPanel('chats','pick')});const w=await p.evaluate(()=>document.querySelector('.wf-contact[data-chat-pick="UMM"]').classList.contains('war')&&document.querySelector('.wf-contact[data-chat-pick="UMM"] .wf-ct-att').textContent);ok(w==='at war','a city at war is marked',w);
const fit=await p.evaluate(()=>{const c=document.querySelector('.wf-contacts').getBoundingClientRect(),panel=document.querySelector('#contextPanel')?.getBoundingClientRect()||c;return c.right<=panel.right+1&&document.documentElement.scrollWidth<=innerWidth+1});ok(fit,'the list stays inside the panel without widening the page');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM72 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
