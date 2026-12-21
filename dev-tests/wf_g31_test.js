// G31 (Pax "War Exhaustion 6/10"): the year review shows your war weariness and your main enemy's, read from the same peace rules the councils use.
// Run: node dev-tests/wf_g31_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.worldState.randomSeed=7;enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents();
 const a=wfAncientWeariness(gameState,'ATH'),sp=wfAncientWeariness(gameState,'SPA','ATH'),peace=wfAncientWeariness(gameState,'PER');return {a,sp,peace}});
ok(r.a&&r.a.score>=0&&r.a.score<=10&&r.sp&&r.sp.score<=r.a.score,'at the start Athens is a little weary and Sparta, expecting a long war, not at all',JSON.stringify(r));
ok(r.a.why.every(w=>!/\bits?\b/.test(w))&&r.a.why.some(w=>/\byou\b/.test(w)),'your reasons are written to you',JSON.stringify(r.a.why));
ok(r.peace===null,'a city at peace has no weariness line',JSON.stringify(r.peace));
r=await p.evaluate(()=>{const s=structuredClone(gameState),w=s.wars.find(x=>!x.ended&&x.sides.B.includes('ATH'));s.date.turn+=30;s.date.year+=2;w.losses.ATH=8;s.nations.ATH.economy.grain=1;const late=wfAncientWeariness(s,'ATH');return {late,early:wfAncientWeariness(gameState,'ATH')}});
ok(r.late.score>r.early.score,'a long, costly war wears you down',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientSetStep({kind:'year'});gameState.chats={};wfAncientAdvance({force:true});wfAncientStopAuto();const ev=gameState.ui.eventPlayback.events,card=ev[ev.length-1];return {master:JSON.stringify(card.master||[]),html:document.querySelector('#eventCopy')?.textContent||''}});
ok(/War weariness \d+\/10/.test(r.master)&&/'s weariness \d+\/10/.test(r.master),'the report lists your weariness and your main enemy\'s',r.master.slice(0,600));
r=await p.evaluate(()=>{const ev=gameState.ui.eventPlayback.events;wfAncientShowEvent(ev.length-1);return {meters:[...document.querySelectorAll('#eventCopy .wf-master .wf-meter')].map(m=>m.getAttribute('aria-label')),rows:document.querySelectorAll('#eventCopy .wf-master-l li').length}});
ok(r.meters.length===2&&r.meters.every(x=>/^\d+ out of 10$/.test(x))&&r.rows>=6,'the report is a list, with a meter for each weariness',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG31 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
