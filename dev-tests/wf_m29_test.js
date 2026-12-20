// Milestone 29: ambitious and proud rulers seek hegemony over weaker neighbours, so the world sees a few wars a decade.
// Run: node dev-tests/wf_m29_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const m=await p.evaluate(()=>{gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');const s=structuredClone(gameState);s.nations.SHU.economy.levy=0.5;s.nations.URK.economy.levy=5;
 const out={};for(const k of ['ambitious','proud','cautious','pious']){s.personas.URK=k;const x=wfAncientWarMotive(s,'URK','SHU');out[k]=x?x.reason:null}
 s.personas.URK='ambitious';s.nations.URK.diplomacy.relations.SHU=30;s.nations.SHU.diplomacy.relations.URK=30;out.friendly=wfAncientWarMotive(s,'URK','SHU')?.reason||null;return out});
ok(/seeks hegemony over Shuruppak/.test(m.ambitious)&&/seeks hegemony/.test(m.proud),'an ambitious or proud ruler with a clear edge seeks hegemony over a weak neighbour',JSON.stringify(m));
ok(!/hegemony/.test(m.cautious||'')&&!/hegemony/.test(m.pious||''),'cautious and pious rulers do not',JSON.stringify(m));
ok(!/hegemony/.test(m.friendly||''),'not against a friendly city (relations 10 or more)',m.friendly);
const wars=await p.evaluate(()=>{let total=0;for(const seed of [250001,11,22,33,44,55]){gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let s=structuredClone(gameState);
 for(let t=0;t<120;t++){s=resolveTurn(s,wfAncientAIOrders(s,'LAG'));total+=s.lastTurnEvents.filter(e=>e.type==='war'&&/declares war/.test(e.text)).length}}return total/6});
ok(wars>=1.5&&wars<=6,'over six ten-year runs there are a few wars a decade on average (not one, not dozens)',wars);
/* M30: wars for hegemony hold out for tributary status, so they can change the map */
const trib=await p.evaluate(()=>{const ends=[];for(const seed of [11,44,55]){gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let s=structuredClone(gameState);for(let t=0;t<120;t++)s=resolveTurn(s,wfAncientAIOrders(s,'LAG'));ends.push(WFAncientIds.filter(id=>s.nations[id].overlord).length)}return ends});
ok(trib.some(n=>n>0),'over ten years some hegemony wars end with a tributary city',JSON.stringify(trib));
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM29 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
