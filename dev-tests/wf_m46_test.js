// Milestone 46: first-turn guide. A new game shows three suggested orders and one line on how to play; gone after the first advance or ×.
// Run: node dev-tests/wf_m46_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=async()=>{await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(400);await p.click('#newGame');await p.click('#modeCountry');await p.click('[data-scenario="sumer"]');await p.waitForTimeout(300);await p.click('#reviewCampaign');await p.waitForTimeout(300);await p.click('#startCampaign');await p.waitForTimeout(900)};
await start();
let r=await p.evaluate(()=>{const el=$('wfActionLog'),bx=el?.getBoundingClientRect();return {vis:!!el&&!el.hidden&&el.classList.contains('wf-first'),txt:el?.innerText||'',n:el?.querySelectorAll('[data-al-idea]').length,inView:bx&&bx.top>=0&&bx.bottom<=innerHeight&&bx.left>=0&&bx.right<=innerWidth}});
ok(r.vis&&/Your first month as ruler of Lagash/.test(r.txt)&&/press ⏳/.test(r.txt),'a new game opens with the first-turn guide',r.txt.slice(0,200));
ok(r.n===3,'it suggests three orders',r.n);ok(r.inView,'the guide fits on screen');
await p.click('#wfActionLog [data-al-idea]');await p.waitForTimeout(400);
r=await p.evaluate(()=>({q:gameState.pendingOrders.length,first:$('wfActionLog')?.classList.contains('wf-first'),plan:!!WFAncientPlan}));
ok((r.q>=1||r.plan)&&!r.first,'tapping a suggestion acts on it and the guide gives way',JSON.stringify(r));
await start();await p.click('#wfActionLog [data-al-guide-x]');await p.waitForTimeout(200);
r=await p.evaluate(()=>({off:gameState.ui.guideOff,hid:$('wfActionLog').hidden||!$('wfActionLog').classList.contains('wf-first')}));ok(r.off&&r.hid,'× hides the guide',JSON.stringify(r));
await p.reload();await p.waitForTimeout(500);await p.click('#continueGame').catch(()=>{});await p.waitForTimeout(800);
r=await p.evaluate(()=>!!$('wfActionLog')?.classList.contains('wf-first')&&!$('wfActionLog').hidden);ok(!r,'and it stays hidden after reloading');
await start();r=await p.evaluate(()=>{wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();wfAncientDismissEvents();return {off:gameState.ui.guideOff,first:!!$('wfActionLog')?.classList.contains('wf-first')&&!$('wfActionLog').hidden}});
ok(r.off&&!r.first,'after the first month passes the guide is gone',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM46 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
