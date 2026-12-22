// G131: the advisor at war. "How do we win the war?", "can we survive a siege?", "how long will our grain last?", "who are our allies?",
// "is our fleet strong enough?" and "what did Pericles plan?" all got the plain game summary. Each now has its own answer from the
// game's figures (Pericles from Thucydides 1.143-144, 2.13-14, 2.65), and "what will Sparta do next?" says when Sparta's levy comes
// (the invasion season: Thucydides 2.19, 3.1). Run: node dev-tests/wf_g131_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const ask=(id,qs)=>p.evaluate(async([id,qs])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);enterGameplay();const out={};
 for(const q of qs){gameState.ui.advisorLog=[];await wfAncientAdvisorAsk(q);const l=gameState.ui.advisorLog.at(-1)||{};out[q]={title:l.title||'',lines:(l.lines||[]).join(' ').replace(/<[^>]+>/g,''),ask:(l.ask||[]).join(' | ')}}return out},[id,qs]);
const r=await ask('ATH',['how do we win the war?','can we survive a siege?','how long will our grain last?','who are our allies?','is our fleet strong enough?','what did Pericles plan?','what will Sparta do next?']);
ok(r['how do we win the war?'].title==='How to win the war'&&/Sparta: levy strength/.test(r['how do we win the war?'].lines)&&/Thucydides 1\.143–144, 2\.65/.test(r['how do we win the war?'].lines)&&r['how do we win the war?'].ask,'"how do we win the war?" weighs each enemy and offers the war options',JSON.stringify(r['how do we win the war?']));
ok(r['can we survive a siege?'].title==='Holding out against a siege'&&/grain comes by sea/.test(r['can we survive a siege?'].lines)&&/Strengthen the walls/.test(r['can we survive a siege?'].ask),'"can we survive a siege?" gives defence, stores and grain by sea',JSON.stringify(r['can we survive a siege?']));
ok(r['how long will our grain last?'].title==='How long the grain lasts'&&/Next harvest in \d+ month/.test(r['how long will our grain last?'].lines),'"how long will our grain last?" gives months and the next harvest',JSON.stringify(r['how long will our grain last?']));
ok(r['who are our allies?'].title==='Your allies'&&/Corcyra: relations/.test(r['who are our allies?'].lines)&&/Ask our allies to help against Sparta/.test(r['who are our allies?'].ask),'"who are our allies?" lists Corcyra and offers a call to arms',JSON.stringify(r['who are our allies?']));
ok(r['is our fleet strong enough?'].title==='The fleet'&&/Your fleet: 30\.0 ship units/.test(r['is our fleet strong enough?'].lines)&&/Corinth: 9\.0 ship units/.test(r['is our fleet strong enough?'].lines),'"is our fleet strong enough?" compares fleets',JSON.stringify(r['is our fleet strong enough?']));
ok(r['what did Pericles plan?'].title==="Pericles' plan"&&/Thucydides 1\.143, 2\.13–14/.test(r['what did Pericles plan?'].lines),'"what did Pericles plan?" answers from Thucydides',JSON.stringify(r['what did Pericles plan?']));
ok(/Expect it to march on you in May or June/.test(r['what will Sparta do next?'].lines)&&/Thucydides 2\.19, 3\.1/.test(r['what will Sparta do next?'].lines),'"what will Sparta do next?" gives the invasion season',JSON.stringify(r['what will Sparta do next?']));
const q=await ask('QIN',['who are our allies?','is our fleet strong enough?']);
ok(q['who are our allies?'].title==='Your allies'&&/no allies|relations/.test(q['who are our allies?'].lines)&&q['is our fleet strong enough?'].title==='The fleet'&&/none yet|ship units/.test(q['is our fleet strong enough?'].lines),'a world land gets the same answers',JSON.stringify(q));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G131 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
