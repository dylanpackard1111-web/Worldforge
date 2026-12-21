// G23 (Pax: a ruler who writes to you stops the clock): during a long jump, time stops in the month an ally or enemy puts a question to you.
// Run: node dev-tests/wf_g23_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('COR');gameState.worldState.randomSeed=3;enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents();
 gameState.nations.COR.economy.levy=Math.max(3,gameState.nations.COR.economy.levy);const t0=gameState.date.turn;wfAncientSetStep({kind:'year'});wfAncientAdvance({force:true});wfAncientStopAuto();const ev=gameState.ui.eventPlayback.events,card=ev[ev.length-1];
 const asks=Object.entries(gameState.chats||{}).flatMap(([id,l])=>l.filter(m=>m.ask&&!m.asked).map(m=>id));return {months:gameState.date.turn-t0,stop:card.stop||null,asks,jump:gameState.ui.jump}});
ok(r.stop?.kind==='ask'&&r.months<12,'a year jump at war stops when an ally or enemy writes with a question',JSON.stringify(r));
ok(r.asks.includes(r.stop?.target),'the question waits in Chats from the city named on the stop card',JSON.stringify(r));
ok(/writes to you: .+\? Answer in 💬 Chats$/.test(r.stop?.text||''),'the stop card says who wrote and what they ask',r.stop?.text);
ok(r.jump&&r.jump.remaining===12-r.months,'the rest of the year can be resumed',JSON.stringify(r.jump));
r=await p.evaluate(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents();const s=gameState;for(const l of Object.values(s.chats||{}))for(const m of l)if(m.ask)m.asked='x';return wfAncientAskDue(s)});
ok(r===null,'no second stop in the same month once the question has been put',JSON.stringify(r));
r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('sumer');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('UR');enterGameplay();return wfAncientAskDue(gameState)});
ok(r===null,'at peace, nobody stops the clock with a question',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG23 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
