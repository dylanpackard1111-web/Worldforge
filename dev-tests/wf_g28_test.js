// G28 (Pax: "reach out to any nation that dislikes Carthage"): the right cities are picked from the figures, and a group chat opens with your words ready.
// G29 (Pax 🔊): event cards can be read aloud with the phone's own voice.
// Run: node dev-tests/wf_g28_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ARG');gameState.worldState.randomSeed=7;enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const t='Reach out quickly to any nation that dislikes Athens and combine our strength';
let r=await p.evaluate(async t=>{const n0=gameState.pendingOrders.length;const res=await wfAncientDoIt(t);await new Promise(r=>setTimeout(r,150));const S=gameState;
 return {res,target:S.ui.chatTarget,group:S.ui.chatGroup,panel:S.ui.activePanel,box:$('ancientChatText')?.value,orders:S.pendingOrders.length-n0,ticked:S.ui.chatGroup.filter(id=>$('contextTitle').textContent.includes(wfShort(id))),
  ok:S.ui.chatGroup.every(id=>wfAtWar(S,id,'ATH')||wfRel(S,id,'ATH')<=-10)}},t);
ok(r.target==='group'&&r.panel==='chats','typed "reach out to any nation that dislikes Athens" opens a group chat',JSON.stringify(r));
ok(r.group.includes('SPA')&&r.group.includes('COR')&&!r.group.includes('ATH')&&!r.group.includes('ARG')&&r.ok,'the group is the cities at war with or hostile to Athens (Sparta and Corinth among them)',JSON.stringify(r.group));
ok(JSON.stringify(r.ticked.sort())===JSON.stringify(r.group.slice().sort()),'those cities are named at the top of the chat',JSON.stringify(r.ticked));
ok(r.box===t&&r.orders===0,'your words wait in the box, and nothing is queued until you send',JSON.stringify({box:r.box,orders:r.orders}));
r=await p.evaluate(()=>[wfAncientAgainstGroup('gather the enemies of Sparta'),wfAncientAgainstGroup('attack any city that hates Athens'),wfAncientAgainstGroup('we dislike Athens')]);
ok(r[0]?.foe==='SPA'&&r[0].ids.includes('ATH'),'"gather the enemies of Sparta" finds Athens',JSON.stringify(r[0]));
ok(r[1]===null&&r[2]===null,'without a word about reaching out, nothing is grouped',JSON.stringify(r.slice(1)));
r=await p.evaluate(async()=>{for(const id of WFAncientIds)if(gameState.nations[id]&&id!=='MAC'){gameState.nations[id].diplomacy.relations.MAC=20;gameState.nations[id].diplomacy.atWarWith=gameState.nations[id].diplomacy.atWarWith.filter(x=>x!=='MAC')}gameState.nations.MAC.diplomacy.atWarWith=[];const res=await wfAncientDoIt('contact every city that hates Macedon');return {res,toast:$('wfToast')?.textContent||''}});
ok(r.res.group?.length===0&&/No city is hostile enough to Macedon/.test(r.toast),'when nobody dislikes the city, you are told so',JSON.stringify(r));
r=await p.evaluate(async()=>{closeContextPanel();wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();const pb=gameState.ui.eventPlayback;const i=pb.events.findIndex(e=>e.type!=='summary'&&!['brief','review','before'].includes(e.type));wfAncientShowEvent(i);
 const btn=document.querySelector('#eventCopy [data-speak]');let said=null;const real=window.speechSynthesis;const fake={speaking:false,cancel(){},speak(u){said=u.text}};Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});btn?.click();Object.defineProperty(window,'speechSynthesis',{value:real,configurable:true});
 return {btn:btn?.textContent,said,title:$('eventTitle').textContent}});
ok(r.btn==='🔊 Read aloud','event cards have a read-aloud button',JSON.stringify(r));
ok(r.said&&r.said.startsWith(r.title)&&!/Read aloud|See the map/.test(r.said),'it reads the title and the story, not the buttons',r.said);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG28–G29 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
