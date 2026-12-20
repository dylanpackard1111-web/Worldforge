// Milestone 39: after a long jump in which trade offers lapsed, the review says how many and names the standing order that would answer them.
// Run: node dev-tests/wf_m39_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const run=pol=>p.evaluate(async pol=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();
 if(pol){const r=await wfAncientMakePlan("Accept trade offers from friendly cities","actions");for(const x of r.checked)if(!x.err)wfAncientQueue(x.order)}
 wfAncientSetStep({kind:'year'});wfAncientAdvance({force:true});wfAncientStopAuto();const pb=gameState.ui.eventPlayback,card=pb.events[pb.events.length-1];
 const lapsed=gameState.lastTurnEvents?null:null;const sec=(card.sections||[]).find(x=>x[0]==='Standing orders');return {trades:wfAncientActiveTradePartners(gameState,'LAG').length,type:card.type,sec:sec?sec[1]:[],all:JSON.stringify(pb.events.map(e=>e.headline||e.title||'')).match(/lapses/g)?.length||0}},pol);
let r=await run(false);ok(r.type==='review'&&r.sec.some(x=>/trade offers? to you lapsed while time ran/.test(x)&&/Accept trade offers from friendly cities/.test(x)),'a year with lapsed trade offers names the standing order that answers them',JSON.stringify(r));
r=await run(true);ok(!r.sec.some(x=>/lapsed while time ran/.test(x)),'with that standing order in force, no tip',JSON.stringify(r.sec));
ok(r.trades>=1,'and the standing order really accepts trade offers during the jump',r.trades);
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM39 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
