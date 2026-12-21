// G18: the Greek lands feed their people at believable rates (game estimates), and an ally never breaks a sworn oath of peace to join someone else's war.
// Run: node dev-tests/wf_g18_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('COR');const s=gameState;return Object.fromEntries(WFAncientIds.map(id=>[id,+wfAncientForecast(s,id).balance.toFixed(2)]))});
ok(['SPA','THE','ARG','MAC','ODR','PER','SYR','CAR','ROM','VEI','SCY'].every(id=>r[id]>=1),'grain-growing lands feed themselves at the start, even at war',JSON.stringify(r));
ok(r.SYR>=1.15&&r.SCY>=1.15,'Sicily and the Scythian steppe have grain to spare (they sold it abroad)',JSON.stringify({SYR:r.SYR,SCY:r.SCY}));
ok(r.ATH<1&&r.COR<1,'Athens and Corinth still rely on imports',JSON.stringify({ATH:r.ATH,COR:r.COR}));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');const s=gameState;return {f:WF_ANCIENT.fertility,lag:+wfAncientForecast(s,'LAG').balance.toFixed(2)}});
ok(r.f===undefined&&r.lag===1.26,'Sumer harvests are unchanged',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('greece');wfAncientCreateCampaign('COR');const s=gameState;wfAncientSetTreatyMembership(s.nations.ATH,s.nations.ODR,'alliance');s.nations.ATH.diplomacy.relations.ODR=60;s.nations.ODR.diplomacy.relations.ATH=60;
 const d=wfAncientAllyDecision(s,'ATH','ODR','PER',true);s.truces=s.truces.filter(t=>!(t.a==='PER'&&t.b==='ATH'));const d2=wfAncientAllyDecision(s,'ATH','ODR','PER',true);return {d,d2}});
ok(r.d.join===false&&r.d.why.includes('it has sworn an oath of peace with Persia'),'Athens will not join Thrace against Persia while their peace holds',JSON.stringify(r.d));
ok(!r.d2.why.includes('it has sworn an oath of peace with Persia'),'without the oath that reason goes',JSON.stringify(r.d2));
r=await p.evaluate(()=>{const run=fert=>{wfAncientUseScenario('greece');if(!fert)WF_ANCIENT.fertility={};wfAncientCreateCampaign('COR');let S=gameState;S.worldState.randomSeed=11;let lost=0,short=0;for(let i=0;i<36;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[]){const t=e.text||'';if(/lean rations/.test(t))short++;if(/to hunger/.test(t)&&['SPA','THE','SYR','SCY','MAC'].includes(e.nationId))lost++}}return {lost,short}};
 const a=run(true);const keep=WF_ANCIENT.fertility;const b=(()=>{const o=WF_ANCIENT;const r0=wfAncientHarvestAmount;window.wfAncientHarvestAmount=function(s,n,h,v){return r0(s,n,h,v)/(Number(keep?.[n.id])||1)};try{return run(true)}finally{window.wfAncientHarvestAmount=r0}})();wfAncientUseScenario('greece');return {a,b}});
ok(r.a.lost===0,'over three years, Sparta, Thebes, Syracuse, Scythia and Macedon never lose people to hunger',JSON.stringify(r));
ok(r.a.short<r.b.short,'cities go on lean rations less often with the new harvests',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG18 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
