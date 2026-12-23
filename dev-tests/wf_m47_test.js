// Milestone 47: timber. Sumer imported its timber up the Gulf (Ur-Nanshe: "the ships of Dilmun brought him wood"). Temple works need it; it arrives by boat and through trade, or can be bought.
// Run: node dev-tests/wf_m47_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=()=>p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
await start();
let r=await p.evaluate(()=>WFAncientIds.map(id=>gameState.nations[id].economy.timber));ok(r.every(v=>v===2),'every city starts with a little timber',JSON.stringify(r));
r=await p.evaluate(()=>{const s=structuredClone(gameState);const n=resolveTurn(s,[{type:'build_temple'}]);return {t:n.nations.LAG.economy.timber,ev:n.lastTurnEvents.some(e=>/temple/i.test(e.text))}});
ok(r.ev&&r.t>0.9&&r.t<1.5,'temple works use 1 timber',JSON.stringify(r));
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.LAG.economy.timber=0.5;return wfAncientCheckOrder(s,'LAG',{type:'build_temple',nationId:'LAG'})});
ok(/Not enough timber/.test(r||'')&&/by boat up the Gulf/.test(r)&&/Buy some from Gulf traders/.test(r),'without timber, the check explains where it comes from',r);
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.LAG.economy.timber=0;const si=s.nations.LAG.economy.silver;const n=resolveTurn(s,[{type:'buy_timber'}]);return {t:n.nations.LAG.economy.timber,ds:si-n.nations.LAG.economy.silver}});
ok(r.t>=1&&r.ds>=2.5,'buying timber costs silver and adds timber',JSON.stringify(r));
r=await p.evaluate(()=>{let s=structuredClone(gameState);for(const id of WFAncientIds)s.nations[id].economy.timber=0;for(let i=0;i<12;i++)s=resolveTurn(s,[]);return {lag:s.nations.LAG.economy.timber,kis:s.nations.KIS.economy.timber}});
ok(r.lag>r.kis&&r.lag>=1,'Gulf-side cities receive more timber by boat than inland ones',JSON.stringify(r));
r=await p.evaluate(()=>{const F=wfAncientFacts(gameState);return (wfAncientRulesInterpret('buy cedar beams from the traders',F).orders||[]).map(o=>o.type).join()});ok(r==='buy_timber','"buy cedar beams" becomes an order',r);
await p.evaluate(()=>openContextPanel('actions'));await p.waitForTimeout(200);r=await p.evaluate(()=>$('contextContent').innerText);ok(/2(\.0)?\s*timber/.test(r),'the Actions panel shows timber in store',r.match(/🌾[^\n]*/)?.[0]);
// rivals keep building temples (they buy timber when short) and the war rate holds
r=await p.evaluate(()=>{let temples=0,buys=0,decl=0;for(const seed of [1,5,7,11]){wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let S=structuredClone(gameState);for(let m=0;m<120;m++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents){if(/declares war/.test(e.text))decl++;if(/buys .* timber/.test(e.text))buys++;if(/temple/i.test(e.headline||'')&&!/buys/.test(e.text))temples++}}}return {temples:temples/4,buys:buys/4,decl:decl/4}});
ok(r.temples>=5,'rivals still fund temple works (per decade)',JSON.stringify(r));ok(r.decl>=0.5,'rivals still go to war',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM47 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
