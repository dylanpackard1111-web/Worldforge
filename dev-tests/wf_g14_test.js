// G14 (Pax "Summarizing rounds…"): the Chronicle opens with "The story so far", one paragraph a year, built from that year's events.
// Run: node dev-tests/wf_g14_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.worldState.randomSeed=7;enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents();
 const empty=wfAncientAnnals(gameState).length;for(let i=0;i<14;i++){wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();if(!$('eventSequence').hidden)wfAncientDismissEvents();if(gameState.ui.jump)gameState.ui.jump=null}
 const s=gameState;return {empty,n:(s.annalEvents||[]).length,annals:wfAncientAnnals(s),date:s.date,keys:Object.keys((s.annalEvents||[])[0]||{})}});
ok(r.empty===0,'a new campaign has no story yet');
ok(r.n>0&&JSON.stringify(r.keys)==='["date","type","actors","nationId","headline"]','each advance stores a compact copy of the story events',JSON.stringify(r.keys));
ok(r.annals.length>=2&&r.annals[0].year>r.annals[1].year,'one paragraph a year, newest first',JSON.stringify(r.annals.map(x=>x.year)));
ok(r.annals.every(x=>/^(In \w+, |Across Greece, )/.test(x.text)),'each paragraph reads as a story',JSON.stringify(r.annals).slice(0,600));
r=await p.evaluate(async()=>{openContextPanel('history');await new Promise(r=>setTimeout(r,150));const box=document.querySelector('.wf-annals');return {open:box?.open,text:box?.textContent||'',first:!!box&&document.querySelector('.wf-annals')===document.querySelector('.wf-annals, .eventrow')}});
ok(r.open&&/📖 The story so far/.test(r.text)&&/\d{3} BCE\./.test(r.text),'the Chronicle opens with the story so far',r.text.slice(0,200));
ok(r.first,'the story sits above the event list');
r=await p.evaluate(()=>{const s=gameState;s.annalEvents=[];for(let i=0;i<700;i++)wfAncientAnnalsAdd(s,[{date:{year:-430,month:i%12},type:'war',actors:['ATH','SPA'],headline:'War '+i}]);wfAncientAnnalsAdd(s,[{date:{year:-430,month:1},type:'report',headline:'not kept'}]);return {n:s.annalEvents.length,last:s.annalEvents.at(-1).headline}});
ok(r.n===600&&r.last==='War 699','the store keeps the newest 600 and skips minor event types',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('greece');wfAncientCreateCampaign('ATH');return gameState.chronicle[0].text});
ok(!/not yet modelled/.test(r)&&/[Ff]leets, the allies' tribute to Athens, the Long Walls/.test(r),'the Greece opening no longer says fleets and tribute are missing',r.slice(-260));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG14 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
