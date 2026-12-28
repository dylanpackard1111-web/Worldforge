// G129: turn reports read less like the same line every month. The month report says how stores and silver moved since the last
// report ("down 7.2 since last month"), and the "elsewhere" headlines merge repeats: "Syracuse ships grain to Sparta, Corinth and Argos",
// "Syracuse and Macedon ship grain to Corinth", "Sparta and Corinth exchange gifts", so four lines carry more news.
// Run: node dev-tests/wf_g129_test.js ../index.html "iPhone 13"
// G138: the elsewhere events carry a later turn so that last month's chronicle (left out of the summary as repeats) does not touch this check.
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const m=await p.evaluate(()=>wfAncientMergeHeadlines(['Syracuse ships grain to Sparta','Syracuse ships grain to Corinth','Sparta sends gifts to Corinth','Syracuse ships grain to Argos','Corinth sends gifts to Sparta','Macedon ships grain to Thebes','Thrace ships grain to Thebes','Scythians send gifts to Athens','Sparta recalls its levy']));
const hs=m.map(x=>x.h);
ok(hs.includes('Syracuse ships grain to Sparta, Corinth and Argos'),'one sender\'s shipments make one line',JSON.stringify(hs));
ok(hs.includes('Sparta and Corinth exchange gifts'),'gifts both ways are an exchange',JSON.stringify(hs));
ok(hs.includes('Macedon and Thrace ship grain to Thebes')&&hs.includes('Sparta recalls its levy')&&hs.includes('Scythians send gifts to Athens'),'several senders of the same news make one line with a plural verb; other news is kept',JSON.stringify(hs));
ok(m.reduce((a,x)=>a+x.n,0)===9,'every headline is counted once',JSON.stringify(m));
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign('ATH');const reps=[];
 for(let i=0;i<3;i++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S);reps.push((S.lastTurnEvents||[]).find(e=>e.type==='report')?.text||'')}
 const ev=[['SYR','SPA','Syracuse ships grain to Sparta'],['SYR','COR','Syracuse ships grain to Corinth'],['SYR','ARG','Syracuse ships grain to Argos'],['MAC','COR','Macedon ships grain to Corinth']].map(([a,t,h])=>({type:'trade',nationId:a,actors:[a,t],headline:h,text:h+'.',date:{...gameState.date,turn:gameState.date.turn+5}}));
 wfCalmDull=()=>false;/* G358: routine is only counted now; this test is about how lines are merged */const pb=wfAncientPlaybackEvents(ev,'ATH').find(e=>e.type==='summary');return {reps,sum:pb?.headlines,more:pb?.more}});
ok(!/since last month/.test(r.reps[0])&&/Stores: [\d.]+ grain \([\d.]+ months; (up|down) [\d.]+ since last month\)/.test(r.reps[1]+' '+r.reps[2]),'from the second month the report says how stores moved',JSON.stringify(r.reps));
ok(JSON.stringify(r.sum)===JSON.stringify(['Syracuse ships grain to Sparta, Corinth and Argos','Macedon ships grain to Corinth'])&&r.more===0,'the elsewhere card uses the merged lines, and "more" counts what was left out',JSON.stringify(r));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G129 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
