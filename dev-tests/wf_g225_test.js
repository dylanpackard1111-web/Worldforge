// G225: nothing you type is a dead end: an instruction without a rule can be done "our own way" as a small action named with your words.
// Run: node dev-tests/wf_g225_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('CEL');gameState.ui.guideOff=true;enterGameplay()});await p.waitForTimeout(500);
await p.evaluate(()=>wfAncientDoIt('drink wine with the elders'));await p.waitForTimeout(400);
let r=await p.evaluate(()=>({q:WFAncientPlan.question,c:WFAncientPlan.choices.map(x=>x.label),n:gameState.pendingOrders.length}));
ok(/no fixed rule/.test(r.q)&&/^Do it: “Drink wine with the elders”/.test(r.c[0])&&r.c.length>=3&&r.n===0,'Unknown words offer to be done our own way, and nothing happens yet',JSON.stringify(r));
await p.click('[data-plan-choice="0"]');await p.waitForTimeout(400);
r=await p.evaluate(()=>({o:WFAncientPlan.checked.map(x=>x.order.label+(x.err||'')),nu:WFAncientPlan.notUnderstood.length,t:$('contextContent').innerText,h:document.querySelector('#ancientConfirm').offsetParent!==null}));
ok(r.o.length===1&&/Drink wine with the elders \(internal, small\)/.test(r.o[0])&&!r.nu&&r.h,'Picking it shows the cost and a confirm button',JSON.stringify(r).slice(0,400));
await p.click('#ancientConfirm');await p.waitForTimeout(300);await p.evaluate(()=>{closeContextPanel();wfAncientAdvance()});await p.waitForTimeout(1500);
r=await p.evaluate(()=>gameState.ui.eventPlayback.events.map(e=>wfCardTldr(e)));ok(r.some(x=>/“Drink wine with the elders” goes (well|badly)/.test(x)),'It is in the news in your own words',JSON.stringify(r));
const plan=(id,t)=>p.evaluate(async([id,t])=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign(id);const q=await wfAncientMakePlan(t,'actions');return {q:q.question||'',c:(q.choices||[]).map(x=>x.label),own:q.choices?.[0]?.own||null,o:q.checked.map(x=>x.order.label)}},[id,t]);
r=await plan('CEL','asdfgh');ok(!r.own,'Nonsense is not turned into an action',JSON.stringify(r));
r=await plan('SPA','tickle the king of Macedon');ok(!r.own,'An action on another land is not made up',JSON.stringify(r));
r=await plan('CEL','dance for the spirits of the forest at noon');ok(!r.own||r.own.category==='religion','Words about spirits count as religion',JSON.stringify(r));
r=await plan('CEL','make the druids happy');ok(r.o.length===1&&/holy men|druids/i.test(r.o[0]),'Druids are given gifts and protection',JSON.stringify(r));
r=await plan('MAG','take kosala');ok(/Should we start a war/.test(r.q),'"take kosala" asks about war',JSON.stringify(r));
ok(!errs.length,'No page errors',errs.join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0)})();
