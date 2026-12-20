// M70: sell grain to Gulf traders for silver (8 grain → 1 silver, game rate), never below 2 months of food.
// Run: node dev-tests/wf_m70_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');let S=gameState;S.nations.LAG.economy.grain=60;
 const F=wfAncientFacts(S),k=t=>(wfAncientRulesInterpret(t,F).orders||[]).map(o=>o.type).join();
 const ph=[k('sell grain'),k('sell our surplus grain for silver'),k('trade grain for silver')];
 const o=wfAncientFinishOrder({type:'sell_grain'});const e1=wfAncientCheckOrder(S,'LAG',{nationId:'LAG',...o});
 const r2=wfAncientNewReserved();wfAncientReserve(r2,{nationId:'LAG',...o},'LAG',S);const e2=wfAncientCheckOrder(S,'LAG',{nationId:'LAG',...o},r2);
 const g0=S.nations.LAG.economy.grain,s0=S.nations.LAG.economy.silver;S=resolveTurn(S,[{nationId:'LAG',...o}]);const ev=(S.lastTurnEvents||[]).find(x=>/sells 8 grain/.test(x.text||''));
 const T=structuredClone(S);T.nations.LAG.economy.grain=12;const e3=wfAncientCheckOrder(T,'LAG',{nationId:'LAG',...o});
 return {ph,e1,e2,ev:ev?.text||'',ds:S.nations.LAG.economy.silver-s0,e3,label:o.label}});
ok(r.ph.every(x=>x==='sell_grain'),'phrases draft a grain sale',JSON.stringify(r.ph));
ok(!r.e1,'a sale is allowed with full stores',r.e1);
ok(/already being sold/.test(r.e2||''),'one sale a month',r.e2);
ok(/sells 8 grain to Gulf traders for 1 silver \(a game rate\)/.test(r.ev),'the chronicle records the sale as a game rate',r.ev);
ok(r.ds>0.9,'silver rises by about 1 (trade income aside)',r.ds);
ok(/less than 2 months of food/.test(r.e3||''),'no sale that leaves under 2 months of food',r.e3);
const a=await p.evaluate(async()=>{await wfAncientAdvisorAsk('How can we get more silver?');const m=gameState.ui.advisorLog.slice(-1)[0];return m.lines.join(' ')+' || '+(m.suggest||[]).join(';')});
ok(/Gulf traders pay 1 silver for 8 grain/.test(a)&&/Sell grain/.test(a),'the Advisor offers the grain sale for silver',a);
const idea=await p.evaluate(()=>{localStorage.clear();wfAncientCreateCampaign('LAG');gameState.nations.LAG.economy.silver=1;gameState.nations.LAG.economy.grain=60;return wfAncientIdeas().map(x=>x.text).join('; ')});
ok(/Sell grain for silver/.test(idea),'ideas suggest selling grain when silver is low and stores full',idea);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM70 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
