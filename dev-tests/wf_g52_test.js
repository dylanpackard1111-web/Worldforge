// G52 (from the G50 two-year audit, which counted ~40 trade agreements in two years including Persia–Rome and Scythia–Veii): in Greece a trade agreement
// needs a land or sea route of at most two steps that avoids the enemies of either side. Sumer is unchanged.
// Run: node dev-tests/wf_g52_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();const sumerAll=WFAncientIds.every(a=>WFAncientIds.every(b=>wfAncientTradeReach(gameState,a,b)));
 wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');const s=gameState,R=(a,b)=>wfAncientTradeReach(s,a,b);
 return {sumerAll,reach:WF_ANCIENT.tradeReach,athScy:R('ATH','SCY'),corSyr:R('COR','SYR'),carCor:R('CAR','COR'),perRom:R('PER','ROM'),scyVei:R('SCY','VEI'),spaScy:R('SPA','SCY'),
  why:wfAncientCheckOrder(s,'ATH',{type:'propose_treaty',treatyType:'trade',targetNation:'ROM',nationId:'ATH'})}});
ok(r.sumerAll&&r.reach===2,'Sumer keeps trade between any two cities; Greece sets a reach of two steps',JSON.stringify(r));
ok(r.athScy&&r.corSyr&&r.carCor,'Athens–Scythia, Corinth–Syracuse and Carthage–Corinth can trade',JSON.stringify(r));
ok(!r.perRom&&!r.scyVei,'Persia–Rome and Scythia–Veii cannot',JSON.stringify(r));
ok(!r.spaScy,'Sparta cannot trade with Scythia through enemy Athens',JSON.stringify(r));
ok(/too far/.test(r.why||''),'your own trade offer to Rome is refused with the reason',r.why);
r=await p.evaluate(()=>{let S=structuredClone(gameState);for(let i=0;i<24;i++)S=resolveTurn(S,[]);const acc=S.treaties.filter(t=>t.type==='trade'&&t.status==='accepted');
 const far=acc.filter(t=>{const [a,b]=t.parties;const adj={};for(const [x,y] of WFAncientEdges){(adj[x]??=[]).push(y);(adj[y]??=[]).push(x)}return !(adj[a]||[]).includes(b)&&!(adj[a]||[]).some(m=>(adj[m]||[]).includes(b))});
 return {n:acc.length,far:far.map(t=>t.parties.join('-'))}});
ok(r.n>=8&&r.n<=30&&r.far.length===0,'two idle years bring a moderate number of trade agreements, none beyond two steps',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG52 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
