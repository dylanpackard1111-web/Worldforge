// G50: 24-month Greek diplomacy and military tempo diagnosis.
// Diagnostic only: records observed AI outcomes; does not impose arbitrary balance thresholds.
// Zero-cost: local Chromium, fixed seeds, built-in AI, no API key or paid model calls.
// Run: node dev-tests/wf_g50_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');
const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html');
const dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;
const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{
 const browser=await chromium.launch();
 const page=await(await browser.newContext({...devices[dev],deviceScaleFactor:1})).newPage();
 const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
 await page.goto(file);await page.waitForTimeout(500);
 let result;
 try{
  result=await page.evaluate(()=>{
   const seeds=[431004,7,2024,1914,250001,431001,431002,431003,431005,431006,431007,431008];
   const run=seed=>{
    localStorage.clear();gameState.settings={difficulty:'standard'};
    wfAncientUseScenario('greece');wfAncientCreateCampaign('ATH');
    gameState.worldState.randomSeed=seed;
    let s=structuredClone(gameState);
    const months=[],treatySeen=new Map(),eventCounts={},pairTypes={},armyStates={home:0,away:0,siege:0},errors=[];
    for(let i=0;i<24;i++){
     s=resolveTurn(s,[]);
     const ev=s.lastTurnEvents||[],date={year:s.date.year,month:s.date.month,turn:s.date.turn};
     for(const e of ev)eventCounts[e.type||'unknown']=(eventCounts[e.type||'unknown']||0)+1;
     const active=(s.treaties||[]).filter(t=>t.status==='accepted'&&t.type!=='peace');
     for(const t of active){
      const pair=[...(t.parties||[])].sort().join('/');
      const key=(t.type||'unknown')+':'+pair;
      treatySeen.set(key,(treatySeen.get(key)||0)+1);
      pairTypes[t.type||'unknown']=(pairTypes[t.type||'unknown']||0)+1;
     }
     const activeWars=(s.wars||[]).filter(w=>!w.ended);
     const armies=Object.entries(s.armies||{}).map(([id,a])=>({id,provinceId:a.provinceId,homeId:a.homeId,destination:a.destination,status:a.status,levy:Number(s.nations[id]?.economy?.levy)||0}));
     for(const a of armies){const k=a.status==='besieging'?'siege':a.provinceId!==a.homeId?'away':'home';armyStates[k]++}
     const monthlyTypes={};for(const e of ev)monthlyTypes[e.type||'unknown']=(monthlyTypes[e.type||'unknown']||0)+1;
     months.push({date,events:ev.length,eventTypes:monthlyTypes,activeWars:activeWars.length,battles:(s.wars||[]).reduce((n,w)=>n+(Number(w.battles)||0),0),acceptedTreaties:active.length,proposedTreaties:(s.treaties||[]).filter(t=>t.status==='proposed').length,armies});
     for(const n of Object.values(s.nations||{}))for(const other of n.diplomacy?.atWarWith||[])if(!s.nations[other]?.diplomacy?.atWarWith?.includes(n.id))errors.push('asymmetric war '+n.id+'/'+other);
    }
    const accepted=(s.treaties||[]).filter(t=>t.status==='accepted'&&t.type!=='peace');
    const counts={};for(const t of accepted){const key=(t.type||'unknown')+':'+[...(t.parties||[])].sort().join('/');counts[key]=(counts[key]||0)+1}
    const duplicateActive=Object.entries(counts).filter(([k,v])=>v>1).map(([key,count])=>({key,count}));
    const proposals=(s.chronicle||[]).filter(e=>/propos(es|ed) (a )?(trade|alliance)|propose (trade|alliance)/i.test((e.text||'')+' '+(e.headline||''))).length;
    const treatyEvents=(s.chronicle||[]).filter(e=>e.type==='diplomacy'&&/agreement|alliance|treaty|trade/i.test((e.text||'')+' '+(e.headline||''))).length;
    const battleEvents=(s.chronicle||[]).filter(e=>e.type==='battle').length;
    const marchEvents=(s.chronicle||[]).filter(e=>/march|besieg|assault|sally|recall/i.test((e.text||'')+' '+(e.headline||''))).length;
    const endWars=(s.wars||[]).map(w=>({id:w.id,ended:!!w.ended,A:w.sides?.A,B:w.sides?.B,battles:Number(w.battles)||0}));
    return {seed,end:s.date,months,invalid:errors,acceptedTreaties:accepted.length,uniqueTreatyPairs:Object.keys(counts).length,duplicateActive,proposalMentions:proposals,treatyEventMentions:treatyEvents,battleEvents,marchEvents,eventCounts,pairTypes,armyStates,wars:endWars,chronicle:(s.chronicle||[]).slice(-120).map(e=>({date:e.date,type:e.type,headline:e.headline,text:e.text}))};
   };
   return seeds.map(seed=>run(seed));
  });
 }catch(e){result={fatal:String(e)}}
 ok(!result?.fatal,'twelve seeded Greek campaigns complete 24 months',result?.fatal);
 const runs=Array.isArray(result)?result:[];
 ok(runs.length===12,'twelve fixed seeds are sampled',String(runs.length));
 for(const r of runs){
  const label='seed '+r.seed;
  ok(r.end?.year===-429&&r.end?.month===3&&r.months?.length===24,label+' reaches March 429 BCE');
  ok(!r.invalid?.length,label+' preserves symmetric war links',JSON.stringify(r.invalid));
  ok(!r.duplicateActive?.length,label+' has no duplicate active treaty for the same pair and type',JSON.stringify(r.duplicateActive));
  ok(r.months?.every((m,i)=>m.date.turn===i+2),label+' records 24 ordered monthly snapshots');
  console.log('G50 OUTCOME '+label+' '+JSON.stringify({acceptedTreaties:r.acceptedTreaties,uniqueTreatyPairs:r.uniqueTreatyPairs,proposalMentions:r.proposalMentions,treatyEventMentions:r.treatyEventMentions,battleEvents:r.battleEvents,marchEvents:r.marchEvents,eventCounts:r.eventCounts,pairTypes:r.pairTypes,armyStates:r.armyStates,wars:r.wars,monthly:r.months.map(m=>({date:m.date,wars:m.activeWars,battles:m.battles,accepted:m.acceptedTreaties,proposed:m.proposedTreaties,away:m.armies.filter(a=>a.provinceId!==a.homeId).length,siege:m.armies.filter(a=>a.status==='besieging').length}))}));
 }
 ok(!pageErrors.length,'no browser errors during the 288 monthly turns',JSON.stringify(pageErrors));
 await browser.close();
 console.log('\nG50 checks ('+dev+'): '+pass+' passed, '+fail+' failed');
 process.exit(fail?1:0);
})();