// G49: deterministic outcome and diplomacy audit for the first year of the 431 BCE Greek campaign.
// Zero-cost: no API key, live AI endpoint, or paid model call.
// Run: node dev-tests/wf_g49_test.js ../index.html "iPhone 13"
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
   const seeds=[431004,7,2024];
   const run=seed=>{
    localStorage.clear();
    gameState.settings={difficulty:'standard'};
    wfAncientUseScenario('greece');
    wfAncientCreateCampaign('ATH');
    gameState.worldState.randomSeed=seed;
    let s=structuredClone(gameState);
    const monthly=[];
    for(let i=0;i<12;i++){
     s=resolveTurn(s,[]);
     const ev=(s.lastTurnEvents||[]);
     const wars=(s.wars||[]).map(w=>({id:w.id,ended:!!w.ended,A:[...(w.sides?.A||[])].sort(),B:[...(w.sides?.B||[])].sort(),battles:Number(w.battles)||0,score:{...(w.score||{})}})).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
     const activeTreaties=(s.treaties||[]).filter(t=>t.status==='accepted').map(t=>({type:t.type,parties:[...(t.parties||[])].sort()})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
     monthly.push({
      date:{year:s.date.year,month:s.date.month,turn:s.date.turn},
      events:ev.length,eventTypes:ev.reduce((a,e)=>(a[e.type||'unknown']=(a[e.type||'unknown']||0)+1,a),{}),
      headlines:ev.filter(e=>e.headline).map(e=>e.headline),
      warsActive:wars.filter(w=>!w.ended).length,wars,battles:wars.reduce((n,w)=>n+w.battles,0),
      acceptedTreaties:activeTreaties.length,aiDecisions:Number(s.worldState?.aiDecisions)||0
     });
    }
    const ids=[...WFAncientIds].sort(),nations=ids.map(id=>s.nations[id]);
    const invalid=[];
    for(const id of ids){
     const n=s.nations[id];if(!n){invalid.push('missing nation '+id);continue}
     for(const k of ['population','grain','silver','levy','labour'])if(!Number.isFinite(Number(n.economy?.[k])))invalid.push(id+' non-finite '+k);
     for(const k of ['stability','prestige'])if(!Number.isFinite(Number(n.stats?.[k])))invalid.push(id+' non-finite '+k);
     for(const other of n.diplomacy?.atWarWith||[])if(!s.nations[other]||!s.nations[other].diplomacy?.atWarWith?.includes(id))invalid.push('asymmetric war '+id+'/'+other);
     for(const other of n.diplomacy?.allies||[])if(!s.nations[other]||!s.nations[other].diplomacy?.allies?.includes(id))invalid.push('asymmetric alliance '+id+'/'+other);
    }
    for(const w of s.wars||[]){
     const A=w.sides?.A||[],B=w.sides?.B||[];
     if(!A.length||!B.length)invalid.push('empty war side '+w.id);
     if(A.some(id=>!s.nations[id])||B.some(id=>!s.nations[id]))invalid.push('unknown war participant '+w.id);
     if(A.some(id=>B.includes(id)))invalid.push('overlapping war sides '+w.id);
    }
    for(const t of s.treaties||[])if((t.parties||[]).some(id=>!s.nations[id])||(t.proposedBy&&!s.nations[t.proposedBy])||(t.proposedTo&&!s.nations[t.proposedTo]))invalid.push('unknown treaty participant '+t.id);
    for(const [id,p] of Object.entries(s.provinces||{}))if(p.owner&&!s.nations[p.owner])invalid.push('unknown province owner '+id+'/'+p.owner);
    const totals={population:0,grain:0,silver:0,levy:0};
    for(const n of nations)for(const k of Object.keys(totals))totals[k]+=Number(n.economy[k])||0;
    const chronicle=(s.chronicle||[]).slice(-200).map(e=>({date:e.date,text:e.text,headline:e.headline,type:e.type,actors:e.actors}));
    return {seed,start:{year:-431,month:3},end:s.date,ids,invalid,totals,
     wars:(s.wars||[]).map(w=>({id:w.id,ended:!!w.ended,A:[...(w.sides?.A||[])].sort(),B:[...(w.sides?.B||[])].sort(),battles:Number(w.battles)||0})),
     treaties:(s.treaties||[]).map(t=>({type:t.type,status:t.status,parties:t.parties,proposedBy:t.proposedBy,proposedTo:t.proposedTo})),
     monthly,chronicle};
   };
   return seeds.map(seed=>({seed,first:run(seed),second:run(seed)}));
  });
 }catch(e){result={fatal:String(e)}}
 ok(!result?.fatal,'three seeded Greek campaigns complete a full first year',result?.fatal);
 const runs=Array.isArray(result)?result:[];
 ok(runs.length===3,'three independent deterministic seeds are exercised',String(runs.length));
 for(const r of runs){
  const a=r.first,b=r.second,label='seed '+r.seed;
  ok(a.end?.year===-430&&a.end?.month===3&&a.monthly?.length===12,label+' advances April 431 BCE through March 430 BCE');
  ok(a.ids?.length===14,label+' retains all fourteen playable powers');
  ok(!a.invalid?.length,label+' preserves finite ledgers and symmetric diplomacy',JSON.stringify(a.invalid));
  ok(JSON.stringify(a)===JSON.stringify(b),label+' reproduces the same full-year outcome on replay');
  ok(a.monthly?.every((m,i)=>m.events>=0&&m.date.turn===i+2),label+' records twelve ordered monthly event batches');
  console.log('OUTCOME '+label+' '+JSON.stringify({totals:a.totals,monthly:a.monthly.map(m=>({date:m.date,events:m.events,eventTypes:m.eventTypes,wars:m.warsActive,battles:m.battles,acceptedTreaties:m.acceptedTreaties,aiDecisions:m.aiDecisions})),wars:a.wars,treaties:a.treaties}));
 }
 ok(!pageErrors.length,'no browser errors during the six campaign simulations',JSON.stringify(pageErrors));
 await browser.close();
 console.log('\nG49 checks ('+dev+'): '+pass+' passed, '+fail+' failed');
 process.exit(fail?1:0);
})();
