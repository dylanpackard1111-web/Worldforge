// G25 (Pax: rulers react to your chat message with an emoji). Words only: no figure changes.
// Run: node dev-tests/wf_g25_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('sumer');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('UR');enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents();gameState.ui.chatTarget='ERI';openContextPanel('chats');await new Promise(r=>setTimeout(r,100))});
const say=t=>p.evaluate(async t=>{const before=JSON.stringify(gameState.nations.ERI.diplomacy.relations);$('ancientChatText').value=t;await wfAncientSendChat();await new Promise(r=>setTimeout(r,100));const l=gameState.chats.ERI,mine=l.filter(m=>m.speaker==='player').at(-1);
 return {react:mine.react||null,shown:[...document.querySelectorAll('#contextContent .wf-bubble.me .wf-react')].map(x=>x.textContent),same:before===JSON.stringify(gameState.nations.ERI.diplomacy.relations)}},t);
let r=await say('Thank you, friend, for your loyalty');ok(r.react==='🙂'&&r.shown.includes('🙂'),'warm words get a smile, shown on your bubble',JSON.stringify(r));
ok(r.same,'a reaction changes no figure',JSON.stringify(r));
r=await say('what news from the cities?');ok(r.react===null,'a plain question gets no reaction',JSON.stringify(r));
r=await say('we will crush your walls and burn your fields');ok(r.react==='😤','threats get an angry face',JSON.stringify(r));
r=await say('you are cowards and fools');ok(r.react==='😠','an insult gets a scowl',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG25 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
