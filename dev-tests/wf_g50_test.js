// G50: measure Greek diplomacy and military tempo over two campaign years.
// Zero-cost diagnostic: no API key, live AI endpoint, or paid model call.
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
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(file);await page.waitForTimeout(500);
 let runs;
 try{
  runs=await page.evaluate(()=>{
   const seeds=[431004,7,2024,1914,250001,8675309];
   const pairKey=t=>[...(t.parties||[])].sort().join('/');
   const treatyKey=t=>t.type+'|'+pairKey(t);
   const run=seed=>{
    localStorage.clear();gameState.settings={difficulty:'standard'};
    wfAncientUseScenario('greece');wfAncientCreateCampaign('ATH');
    gameState.worldState.randomSeed=seed;
    let s=structuredClone(gameState);
    const seen=new Set(),monthly=[];
    let movementCount=0,battleEvents=0,assaultEvents=0,warDeclarations=0;
    for(let i=0;i<24;i++){
     const beforeArmies=structuredClone(s.divisions||[]);
     const beforeTreaties=new Set((s.treaties||[]).map(t=>t.id));
     s=resolveTurn(s,[]);
     const ev=s.lastTurnEvents||[];
     const moved=(s.divisions||[]).filter(a=>{const b=beforeArmies.find(x=>x.id===a.id);return b&&b.provinceId!==a.provinceId});
     movementCount+=moved.length;
     const typed=ev.reduce((a,e)=>(a[e.type||'unknown']=(a[e.type||'unknown']||0)+1,a),{});
     battleEvents+=Number(typed.battle||0);
     assaultEvents+=Number(typed.assault||0);
     warDeclarations+=Number(typed.war||0);
     const added=(s.treaties||[]).filter(t=>!beforeTreaties.has(t.id));
     for(const t of added)seen.add(t.id);
     const allAccepted=(s.treaties||[]).filter(t=>t.status==='accepted');
     const byKey={};
     for(const t of allAccepted){const k=treatyKey(t);byKey[k]=(byKey[k]||0)+1}
     const duplicates=Object.entries(byKey).filter(([,n])=>n>1);
     const activeWars=(s.wars||[]).filter(w=>!w.ended);
     const totalBattles=(s.wars||[]).reduce((n,w)=>n+(Number(w.battles)||0),0);
     monthly.push({
      date:{year:s.date.year,month:s.date.month,turn:s.date.turn},
      proposals:added.filter(t=>t.status==='proposed').length,
      acceptedThisMonth:added.filter(t=>t.status==='accepted').length,
      rejectedThisMonth:added.filter(t=>t.status==='rejected').length,
      expiredThisMonth:added.filter(t=>t.status==='expired').length,
      acceptedTotal:allAccepted.length,
      uniqueAcceptedPairs:Object.keys(byKey).length,
      duplicateAcceptedPairTypes:duplicates.length,
      activeWars:activeWars.length,totalBattles,
      battleEvents:typed.battle||0,assaultEvents:typed.assault||0,warEvents:typed.war||0,
      armyMoves:moved.length,aiDecisions:Number(s.worldState?.aiDecisions)||0
     });
    }
    const accepted=(s.treaties||[]).filter(t=>t.status==='accepted');
    const acceptedByType={};
    const pairCounts={};
    for(const t of accepted){acceptedByType[t.type]=(acceptedByType[t.type]||0)+1;const k=treatyKey(t);pairCounts[k]=(pairCounts[k]||0)+1}
    const duplicatePairs=Object.entries(pairCounts).filter(([,n])=>n>1);
    const partnerCounts=WFAncientIds.map(id=>({id,tradePartners:(s.nations[id].diplomacy.tradePartners||[]).length,allies:(s.nations[id].diplomacy.allies||[]).length}));
    const wars=(s.wars||[]).map(w=>({id:w.id,ended:!!w.ended,leaders:w.leaders,sides:w.sides,battles:Number(w.battles)||0,score:w.score}));
    return {seed,end:s.date,monthly,acceptedTreaties:accepted.length,acceptedByType,
      uniqueAcceptedPairTypes:Object.keys(pairCounts).length,duplicatePairs,
      partnerCounts,wars,movementCount,battleEvents,assaultEvents,warDeclarations,
      totalAiDecisions:Number(s.worldState?.aiDecisions)||0};
   };
   return seeds.map(seed=>({seed,first:run(seed),second:run(seed)}));
  });
 }catch(e){runs={fatal:String(e)}}
 ok(!runs?.fatal,'six seeded campaigns complete two full years',runs?.fatal);
 ok(Array.isArray(runs)&&runs.length===6,'six independent fixed seeds are exercised',String(runs?.length));
 for(const item of Array.isArray(runs)?runs:[]){
  const a=item.first,b=item.second,label='seed '+item.seed;
  ok(a.end?.year===-429&&a.end?.month===3&&a.monthly?.length===24,label+' advances April 431 BCE through March 429 BCE');
  ok(JSON.stringify(a)===JSON.stringify(b),label+' reproduces diplomacy, armies and events exactly on replay');
  ok(!a.duplicatePairs?.length,label+' has no duplicate accepted treaty for the same type and bilateral pair',JSON.stringify(a.duplicatePairs));
  ok(a.partnerCounts?.every(x=>x.tradePartners<=3),label+' respects the three-partner trade income cap',JSON.stringify(a.partnerCounts));
  console.log('G50 OUTCOME '+label+' '+JSON.stringify({
   acceptedTreaties:a.acceptedTreaties,acceptedByType:a.acceptedByType,
   uniqueAcceptedPairTypes:a.uniqueAcceptedPairTypes,duplicatePairs:a.duplicatePairs,
   maxTradePartners:Math.max(...a.partnerCounts.map(x=>x.tradePartners)),
   activeWars:a.wars.filter(w=>!w.ended).length,totalBattles:a.wars.reduce((n,w)=>n+w.battles,0),
   movementCount:a.movementCount,battleEvents:a.battleEvents,assaultEvents:a.assaultEvents,
   warDeclarations:a.warDeclarations,totalAiDecisions:a.totalAiDecisions,
   monthly:a.monthly.map(m=>({date:m.date,proposals:m.proposals,accepted:m.acceptedThisMonth,activeWars:m.activeWars,battles:m.totalBattles,moves:m.armyMoves}))
  }));
 }
 ok(!errors.length,'no browser errors during the twelve two-year campaign replays',JSON.stringify(errors));
 await browser.close();
 console.log('G50 checks ('+dev+'): '+pass+' passed, '+fail+' failed');
 process.exit(fail?1:0);
})();
