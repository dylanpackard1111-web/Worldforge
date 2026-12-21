// G41 (Pax "Zakynthos is preparing a response…"): while a ruler's answer is worked out, the chat shows a typing line; it goes when the answer arrives.
// Run: node dev-tests/wf_g41_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;enterGameplay();
 gameState.ui.chatTarget='ARG';openContextPanel('chats');const orig=wfAncientMakePlan;window.__slow=orig;window.wfAncientMakePlan=async(...a)=>{await new Promise(r=>setTimeout(r,700));return orig(...a)};
 document.getElementById('ancientChatText').value='Greetings, friends in Argos.';window.__sent=wfAncientSendChat()});
await p.waitForTimeout(250);
let r=await p.evaluate(()=>({typing:document.querySelector('.ancient-chat-log .wf-typing')?.textContent||null,box:document.getElementById('ancientChatText')?.value,mine:[...document.querySelectorAll('.ancient-chat-log .wf-bubble.me')].length}));
ok(/Argos is preparing a response…/.test(r.typing||''),'the chat says the ruler is preparing a response',JSON.stringify(r));
ok(r.mine===1&&!r.box,'your message shows at once and the box is cleared',JSON.stringify(r));
await p.evaluate(()=>window.__sent);await p.waitForTimeout(100);
r=await p.evaluate(()=>({typing:!!document.querySelector('.ancient-chat-log .wf-typing'),bubbles:document.querySelectorAll('.ancient-chat-log .wf-bubble').length,last:gameState.chats.ARG.at(-1).speaker}));
ok(!r.typing&&r.bubbles===2&&r.last==='ARG','the line goes when the answer arrives',JSON.stringify(r));
await p.evaluate(()=>{gameState.ui.chatTarget='group';gameState.ui.chatGroup=['ARG','COR'];renderActivePanel();window.__g=wfAncientSendGroupChat('Peace to all.')});
await p.waitForTimeout(250);
r=await p.evaluate(()=>document.querySelector('.ancient-chat-log .wf-typing')?.textContent||null);
ok(/is preparing a response…/.test(r||''),'a group chat names who is answering',r);
await p.evaluate(()=>window.__g);await p.waitForTimeout(100);
r=await p.evaluate(()=>({typing:!!document.querySelector('.wf-typing'),n:gameState.chats.group.length}));
ok(!r.typing&&r.n===3,'and clears when both have answered',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG41 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
