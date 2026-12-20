// Long-game check (running list item 1): 30 years of play keeps the save small and fast, and stewards do not change how often rivals go to war.
// Run: node dev-tests/wf_long_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{const out={};for(const st of [false,true]){let decl=0;for(const seed of [1,5,7,11]){gameState.settings={difficulty:'standard',stewards:st};wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let S=structuredClone(gameState);
 for(let m=0;m<120;m++){S=resolveTurn(S,st?wfAncientStewardSplit(S).routine:[]);decl+=S.lastTurnEvents.filter(e=>/declares war/.test(e.text)).length}}out[st]=decl/4}return out});
ok(r.false>=0.5&&r.true>=0.5,'rivals still go to war (declarations a decade, stewards off/on)',JSON.stringify(r));
ok(Math.abs(r.true-r.false)<=1,'stewards do not change the war rate much',JSON.stringify(r));
r=await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:true};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();const t=performance.now();let kb=[],guard=0;
 const y0=gameState.date.year;while(gameState.date.year<y0+30&&guard++<200){WFAncientPlan=null;closeContextPanel();wfAncientSetStep({kind:'year'});wfAncientAdvance({force:true});wfAncientStopAuto();WFAncientStewardPending=null;wfAncientDismissEvents();if(WFAncientPlan?.steward){const tt=gameState.date.turn;gameState.ui.stewardNo=(gameState.ui.stewardNo||[]).concat(WFAncientPlan.orders.map(o=>({k:o.type+':'+(o.targetNation||''),until:tt+12})));WFAncientPlan=null}
  if(gameState.date.month===0||guard%5===0)kb.push((localStorage.getItem('worldforge-country-1914')||'').length/1024)}
 return {years:gameState.date.year-y0,ms:Math.round(performance.now()-t),maxKb:Math.round(Math.max(...kb)),chron:(gameState.chronicle||[]).length}});
ok(r.years>=30,'30 years of play finish',JSON.stringify(r));ok(r.maxKb<400,'the save stays under 400 KB',r.maxKb);ok(r.ms<60000,'30 years take under a minute',r.ms);
ok(!errs.length,'no page errors',errs.slice(0,3).join(' | '));
console.log(`\nLong-game checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
