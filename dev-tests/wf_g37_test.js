// G37: the later Archidamian War from Thucydides: Pylos/Sphacteria 425 (captives, invasions of Attica stop), Delium 424, Amphipolis 424, the Peace of Nicias 421.
// Each fires only while the world still fits; the Peace is never made for the player.
// Run: node dev-tests/wf_g37_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('COR');gameState.worldState.randomSeed=7;
 let S=gameState,afterPylos=null,peace=null;const marchedAfter=[];for(let i=0;i<130&&!peace;i++){S=resolveTurn(S,[]);if(S.historyDone?.pylos425&&!afterPylos){const w=wfAncientWarOf(S,'SPA','ATH');afterPylos={off:!!S.invasionsOff?.['SPA>ATH'],capt:w?wfAncientCaptivesHeld(w,'ATH','SPA'):null,date:wfAncientDateText(S.date)}}
  if(afterPylos)for(const e of S.lastTurnEvents||[])if(/^Sparta orders its levy to march on Athens/.test(e.text))marchedAfter.push(wfAncientDateText(S.date));
  if(!S.wars.some(w=>!w.ended&&w.sides.A.includes('SPA')&&w.sides.B.includes('ATH')))peace={date:wfAncientDateText(S.date),done:Object.keys(S.historyDone||{}),tc:wfAncientTruce(S,'SPA','ATH')}}
 return {afterPylos,marchedAfter,peace}});
ok(r.afterPylos&&r.afterPylos.off&&r.afterPylos.capt>=0.3,'after Sphacteria, Athens holds Spartan captives and the yearly invasions of Attica stop',JSON.stringify(r.afterPylos));
ok(r.marchedAfter.length===0,'Sparta does not march on Athens again after Pylos',JSON.stringify(r.marchedAfter));
ok(r.peace&&/421 BCE/.test(r.peace.date)&&r.peace.done.includes('nicias421'),'with Corinth idle, the war runs to the Peace of Nicias in 421',JSON.stringify(r.peace&&{date:r.peace.date,done:r.peace.done}));
ok(['pylos425','delium424','amphipolis424'].every(k=>r.peace?.done.includes(k)),'Pylos, Delium and Amphipolis all happen on the way',JSON.stringify(r.peace?.done));
ok(r.peace?.tc?.pact&&r.peace.tc.until-r.peace.tc.since>=80,'the Peace holds as a sworn truce for about seven years (to 414)',JSON.stringify(r.peace?.tc));
r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');const s=structuredClone(gameState);s.date={...s.date,year:-421,month:2,week:0};const ev=[];
 const H=WF_ANCIENT.history.filter(x=>x.id==='nicias421');s.historyDone=Object.fromEntries(WF_ANCIENT.history.filter(x=>x.id!=='nicias421').map(x=>[x.id,true]));wfAncientHistoryEvents(s,(t,id,pr,ty,ac,x)=>ev.push({t,h:x?.headline}));const w=wfAncientWarOf(s,'SPA','ATH');return {atWar:!!w,res:w?.resolve?.SPA,txt:(ev.find(e=>e.h==='The Peace of Nicias')||{}).t||''}});
ok(r.atWar&&r.res===0,'playing Athens, the Peace is not made for you; Sparta is ready to talk instead',JSON.stringify(r));
ok(/In this game you are one of the two, so whether peace is made is your choice/.test(r.txt)&&!/swear a peace for fifty years/.test(r.txt),'and the event says so in words that fit',r.txt.slice(0,300));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG37 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
