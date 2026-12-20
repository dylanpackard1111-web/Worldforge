// Milestone 38: the turn summary tells the player's own works (canals, field work, walls, levy) and merges several gifts to you into one sentence.
// Run: node dev-tests/wf_m38_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const story=orders=>p.evaluate(o=>{const s=resolveTurn(structuredClone(gameState),o.map(x=>({nationId:'LAG',label:'x',...x})));return wfAncientStory(s.lastTurnEvents,'LAG',{grain:s.nations.LAG.economy.grain,cover:wfAncientForecast(s,'LAG').cover})},orders);
let r=await story([{type:'build_irrigation'}]);ok(/^In January, Lagash digs new canals\./.test(r),'digging canals leads the summary',r);
r=await story([{type:'fortify_city'}]);ok(/Lagash strengthens|walls/i.test(r),'strengthening the walls is in the summary',r);
r=await story([{type:'raise_levy'}]);ok(/levy/i.test(r),'raising the levy is in the summary',r);
r=await story([]);ok(/Uruk and Ur send gifts to Lagash/.test(r)&&!/Then Ur sends gifts/.test(r),'two gifts to you in one turn read as one sentence',r);
r=await p.evaluate(()=>{const s=resolveTurn(structuredClone(gameState),[{type:'declare_war',targetNation:'UMM',nationId:'LAG',label:'x'},{type:'build_irrigation',nationId:'LAG',label:'x'}]);return wfAncientStory(s.lastTurnEvents,'LAG',null)});
ok(/war/i.test(r.split('.')[0]),'a war still comes before routine works',r);
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM38 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
