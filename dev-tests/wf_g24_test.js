// G24 (Pax "Diplomatic Chats" list): each conversation shows its topic and age, and the most recent conversations come first.
// Run: node dev-tests/wf_g24_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('sumer');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('UR');enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents();
 const s=gameState,d=s.date,ago=k=>{const m=d.month-k;return {year:d.year+Math.floor(m/12),month:((m%12)+12)%12}};
 s.chats={ERI:[{speaker:'ERI',text:'Eridu sends envoys with gifts to Ur. Relations improve by 8 points.',date:ago(3),opener:true,gift:true}],LAG:[{speaker:'LAG',text:'Lagash sends word: will Ur talk peace, or fight on?',date:ago(0),opener:true,ask:{q:'x',opts:[]}}],KIS:[{speaker:'KIS',text:'Kish proposes a trade agreement between Kish and Ur.',date:ago(14),opener:true}]};
 s.ui.chatTarget='ERI';openContextPanel('chats','list');await new Promise(r=>setTimeout(r,150));
 return [...document.querySelectorAll('#contextContent .wf-contact[data-chat-pick]')].map(b=>b.dataset.chatPick+'|'+(b.querySelector('.wf-ct-meta')?.textContent||''))});
ok(r[0].startsWith('LAG|')&&r[1].startsWith('ERI|')&&r[2].startsWith('KIS|'),'the most recent conversations come first',JSON.stringify(r));
ok(r[0]==='LAG|Asks a question · now','an open question shows as the topic, dated now',r[0]);
ok(r[1]==='ERI|Gifts · 3 mo ago','gifts three months ago',r[1]);
ok(r[2]==='KIS|Trade offer · 1 yr ago','a trade offer over a year ago',r[2]);
ok(r.slice(3,-1).every(x=>/\|$/.test(x))&&r.at(-1)==='group|'&&r.length>=8,'cities you have not talked to show no topic, in the usual order',JSON.stringify(r));
r=await p.evaluate(()=>{gameState.chats.LAG[0].asked='Fight on';return wfAncientChatTopic('LAG')});
ok(r==='Peace feelers','once answered, the question becomes its subject',r);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG24 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
