// G48: exercise twelve real monthly resolver turns in the 431 BCE Greek campaign.
// Zero-cost: no API key, live AI endpoint, or paid model call.
// Run: node dev-tests/wf_g48_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await(await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(500);
let r;try{r=await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientUseScenario('greece');wfAncientCreateCampaign('ATH');gameState.worldState.randomSeed=431004;let s=structuredClone(gameState);const ids=[...WFAncientIds],start={year:s.date.year,month:s.date.month},months=[];
for(let n=0;n<12;n++){const orders=ids.filter(id=>id!=='ATH').flatMap(id=>wfAncientAIOrders(s,id)||[]);s=resolveTurn(s,orders);months.push({year:s.date.year,month:s.date.month,orders:orders.length,events:(s.lastTurnEvents||[]).length});}
const nations=ids.map(id=>({id,exists:!!s.nations[id],economy:s.nations[id]?.economy||{},diplomacy:s.nations[id]?.diplomacy||{}}));
const badEconomies=nations.filter(n=>!n.exists||['population','grain','silver','levy'].some(k=>!Number.isFinite(Number(n.economy[k]))));
const invalidWars=(s.wars||[]).filter(w=>['A','B'].some(side=>(w.sides?.[side]||[]).some(id=>!s.nations[id])));
const provinceOwners=Object.entries(s.provinces||{}).filter(([id,p])=>p.owner&&!s.nations[p.owner]).map(([id,p])=>({id,owner:p.owner}));
return {start,end:s.date,months,nationCount:Object.keys(s.nations).length,ids,badEconomies,invalidWars:invalidWars.map(w=>w.id),provinceOwners,warCount:(s.wars||[]).length,eventCount:(s.chronicle||[]).length,player:s.playerNation,campaign:s.campaign,errors:errs};});}catch(e){r={fatal:String(e),errors:errs}}
ok(!r.fatal,'the Greek campaign resolves twelve monthly turns without throwing',r.fatal);
ok(r.start?.year===-431&&r.start?.month===3,'the simulation begins in April 431 BCE',JSON.stringify(r.start));
ok(r.end?.year===-430&&r.end?.month===3,'twelve turns advance exactly one year',JSON.stringify({start:r.start,end:r.end}));
ok(r.months?.length===12&&r.months.every((x,i)=>x.month>=0&&x.month<=11),'all twelve monthly resolver steps complete',JSON.stringify(r.months));
ok(r.nationCount===14&&r.ids?.length===14,'the campaign retains its fourteen playable powers',String(r.nationCount));
ok(!r.badEconomies?.length,'all fourteen powers retain finite population, grain, silver and levy values',JSON.stringify(r.badEconomies));
ok(!r.invalidWars?.length,'all active war sides reference existing campaign powers',JSON.stringify(r.invalidWars));
ok(!r.provinceOwners?.length,'province ownership does not point to missing powers',JSON.stringify(r.provinceOwners));
ok(r.campaign?.scenarioKey==='greece'&&r.player==='ATH','the simulation remains an Athens-led Greek campaign',JSON.stringify({campaign:r.campaign,player:r.player}));
ok(!r.errors?.length,'no browser page errors during the year-long simulation',JSON.stringify(r.errors));
await b.close();console.log(`\\nG48 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
