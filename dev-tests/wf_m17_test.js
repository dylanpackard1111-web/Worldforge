// Milestone 17: rivals write first in Chats after war, proposals, demands and gifts; unread badge.
// Run: node dev-tests/wf_m17_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=()=>p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
await start();
let r=await p.evaluate(()=>{const s=gameState,t0=s.date.turn;wfAncientStartWar(s,'UMM','LAG','over the Gu\'edena fields',()=>{});const out=wfAncientRivalMessages([],t0);return {out,chat:s.chats.UMM?.map(m=>m.text),badge:document.querySelector('#ancientDock [data-ancient-panel="chats"]').dataset.unread}});
ok(r.out.length===1&&/the ruler of Umma sends word: Umma is now at war with Lagash/i.test(r.chat[0]),'a city that declares war on you writes in Chats',JSON.stringify(r.chat));ok(r.badge==='1','Chats shows an unread badge');
ok(!/\d/.test(r.chat[0].replace(/\b2500\b/g,'')),'the message uses no invented numbers');
r=await p.evaluate(()=>{const s=gameState,t0=s.date.turn;s.treaties.push({id:'T-dem',type:'demand',parties:['URK','LAG'],proposedBy:'URK',proposedTo:'LAG',createdTurn:t0,expiresTurn:t0+3,status:'proposed',terms:{kind:'grain',amount:10}});const out=wfAncientRivalMessages([],t0);return {out,chat:s.chats.URK?.map(m=>m.text)}});
ok(/Uruk demands 10(\.0)? grain/i.test(r.chat?.[0]||'')&&/no answer counts as a refusal/.test(r.chat[0]),'a demand arrives as a message with its terms and deadline',JSON.stringify(r.chat));
await p.evaluate(()=>openContextPanel('chats'));await p.waitForTimeout(200);
r=await p.evaluate(()=>({target:gameState.ui.chatTarget,log:$('contextContent').innerText,unread:gameState.ui.chatUnread}));
ok(['UMM','URK'].includes(r.target)&&/sends word|demands/.test(r.log),'opening Chats goes to the city that wrote');
ok(await p.locator('#contextContent [data-chat-go]').count()===1,'a button points to the other city that wrote');await p.click('#contextContent [data-chat-go]');await p.waitForTimeout(200);await p.evaluate(()=>closeContextPanel());await p.waitForTimeout(100);
r=await p.evaluate(()=>({unread:gameState.ui.chatUnread,badge:document.querySelector('#ancientDock [data-ancient-panel="chats"]').dataset.unread}));ok(!Object.keys(r.unread).length&&!r.badge,'reading both clears the badge',JSON.stringify(r));
// gifts: one message, then quiet for 6 months
await start();r=await p.evaluate(()=>{const s=gameState,pn=s.nations.LAG.name,ev={text:'Uruk City-State sends envoys with gifts to '+pn+' (1 silver). Relations improve by 8 points.',actors:['URK','LAG']};const a=wfAncientRivalMessages([ev],s.date.turn).length;s.date.month+=1;s.date.turn+=1;const b=wfAncientRivalMessages([ev],s.date.turn).length;return {a,b}});
ok(r.a===1&&r.b===0,'gift messages are not repeated month after month',JSON.stringify(r));
// a 2-year run: at most 3 messages a step, all from records
await start();r=await p.evaluate(()=>{let max=0;for(let i=0;i<24;i++){const before=Object.values(gameState.chats||{}).flat().length;wfAncientAdvance({force:true});if(!$('eventSequence').hidden)wfAncientDismissEvents();max=Math.max(max,Object.values(gameState.chats||{}).flat().length-before)}return {max,all:Object.values(gameState.chats||{}).flat().map(m=>m.text)}});
ok(r.max<=3,'at most 3 rival messages per step',r.max);ok(r.all.every(t=>/sends word|proposes|offers peace|an oath of peace|calls on|sends envoys|stands inside/.test(t)),'every message is one of the record-based kinds');
// with mock rival voices, the AI adds a checked line
await start();await p.evaluate(()=>wfAncientSaveAISettings({enabled:true,engine:'mock',url:'',model:'',voices:true,chronicler:false}));
await p.evaluate(()=>{const s=gameState;wfAncientStartWar(s,'UMM','LAG','test',()=>{});wfAncientRivalMessages([],s.date.turn)});await p.waitForTimeout(300);
r=await p.evaluate(()=>gameState.chats.UMM.at(-1));ok(r.voice==='ai'&&/Mock voice/.test(r.text)&&/sends word/.test(r.text),'with rival voices on, the AI adds a line after the recorded words',JSON.stringify(r));
await p.evaluate(()=>wfAncientSaveAISettings({enabled:false}));
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\nM17 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
