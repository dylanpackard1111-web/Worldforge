// G26 (play-test fixes, Greece): the Archidamian War no longer ends in 430 or with Athens' submission.
// Rival long-walls cities avoid land battles; a besieger with war resolve holds out; a fleet-fed city will not submit;
// Athens' money: the 428 property tax and the 425 tribute reassessment; no buying a year of grain through every partner; a war tax before laying up ships.
// Run: node dev-tests/wf_g26_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=who=>p.evaluate(who=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign(who);gameState.worldState.randomSeed=7},who);
await start('COR');
let r=await p.evaluate(()=>{const s=structuredClone(gameState),ev=[];s.nations.ATH.economy.levy=s.nations.SPA.economy.levy*1.1;const open=wfAncientFieldPower(s,'ATH',{}),foe=wfAncientFieldPower(s,'SPA',{}),walls=wfAncientFieldPower(s,'ATH',{home:true,walls:wfAncientWalls(s,'ATH')});
 const stays=wfAncientStaysInside(s,'ATH','SPA','ancient:ath',(t)=>ev.push(t));return {open,foe,walls,stays,ev}});
ok(r.stays&&r.walls>=r.foe&&r.open<1.5*r.foe,'a rival Athens fed by sea stays behind its Long Walls unless it clearly outmatches the invader in the open field',JSON.stringify(r).slice(0,300));
await start('ATH');
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.ATH.economy.levy=s.nations.SPA.economy.levy*1.1;return wfAncientStaysInside(s,'ATH','SPA','ancient:ath',()=>{})});
ok(r===false,'your own Athens still meets the invader when its walls make it the stronger',JSON.stringify(r));
await start('COR');
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.date.turn+=12;const w=s.wars.find(w=>!w.ended&&w.sides.A.includes('SPA')&&w.sides.B.includes('ATH'));w.lastOffer={};const e=s.nations.ATH.economy;e.blockaded=true;e.blockadedBy='SPA';const a=wfAncientArmy(s,'SPA');a.provinceId='ancient:ath';a.status='besieging';a.siegeMonths=1;
 return {score:wfAncientWarScore(w,'SPA'),resolve:w.resolve?.SPA,order:wfAncientAIPeaceOrder(s,'SPA')}});
ok(r.resolve>0&&r.score>=0&&r.order===null,'Sparta, a year into the war and besieging Athens, does not settle for a little grain',JSON.stringify(r).slice(0,300));
r=await p.evaluate(()=>{const s=structuredClone(gameState);return wfAncientTermsValue(s,'ATH','SPA',{captives:'return',tributary:{vassal:'ATH',overlord:'SPA'}})});
ok(r.value<=-70&&r.why.some(x=>/fleet still feeds the city/.test(x)),'Athens, fed by its fleet, counts submission as far worse',JSON.stringify(r));
r=await p.evaluate(()=>{const s=structuredClone(gameState),ev=[];const e=s.nations.ATH.economy;e.silver=0;const st=s.nations.ATH.stats.stability;wfAncientFleetMonth(s,(t,id,pr,ty,ac,x)=>ev.push(x?.headline||t),1);const one={silver:e.silver,ships:e.ships,stab:s.nations.ATH.stats.stability-st,ev:ev.filter(x=>/Athens/.test(x))};
 e.silver=0;ev.length=0;wfAncientFleetMonth(s,(t,id,pr,ty,ac,x)=>ev.push(x?.headline||t),1);return {one,two:{ships:e.ships,ev:ev.filter(x=>/Athens/.test(x))}}});
ok(r.one.ev.includes('Athens levies a war tax')&&r.one.ships===30&&r.one.stab===-3&&r.one.silver>1,'with an empty treasury Athens first taxes its citizens and keeps its fleet',JSON.stringify(r.one));
ok(!r.two.ev.includes('Athens levies a war tax')&&r.two.ships<30,'only once a year: the next month, unpaid rowers go home',JSON.stringify(r.two));
r=await p.evaluate(()=>{const H=WF_ANCIENT.history,a=H.find(x=>x.id==='eisphora428'),b=H.find(x=>x.id==='tribute425');const s=structuredClone(gameState);const before=wfAncientTribute(s,'ATH').full;s.tributeScale={ATH:b?.tributeScale?.ATH};return {a:!!a&&a.silver.ATH===2&&/Thucydides 3\.19/.test(a.text),b:!!b&&/IG I³ 71/.test(b.text),before,after:wfAncientTribute(s,'ATH').full}});
ok(r.a,'the 428 property tax of 200 talents (2 silver) is a historical event, with its source',JSON.stringify(r));
ok(r.b&&Math.abs(r.after-2*r.before)<1e-9,'the 425 reassessment doubles Athens\' tribute income',JSON.stringify(r));
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.wars=[];for(const id of WFAncientIds)if(s.nations[id])s.nations[id].diplomacy.atWarWith=[];const e=s.nations.ATH.economy;e.grain=0;e.silver=40;const parts=['PER','SCY','SYR','MAC','CAR','ODR','ARG'].filter(x=>s.nations[x]);for(const x of parts){s.nations[x].economy.grain=500;s.treaties.push({id:'t'+x,type:'trade',status:'accepted',parties:['ATH',x]})}
 wfAncientTradeExchange(s,()=>{});return {grain:e.grain,draw:wfAncientForecast(s,'ATH').monthlyDraw}});
ok(r.grain>0&&r.grain<=r.draw*3+0.5,'Athens buys three months of grain through its partners, not a whole year at once',JSON.stringify(r));
r=await p.evaluate(()=>{let S=gameState;let peace=null,tributary=null;for(let i=0;i<120&&!peace;i++){S=resolveTurn(S,[]);if(S.nations.ATH.overlord==='SPA')tributary=wfAncientDateText(S.date);if(!S.wars.some(w=>!w.ended&&w.sides.A.includes('SPA')&&w.sides.B.includes('ATH')))peace=S.date.year}return {peace,tributary}});
ok(r.peace===null||r.peace>=-425,'in a 10-year run Sparta and Athens do not make peace before 425 (the real war ran to 421)',JSON.stringify(r));
ok(!r.tributary,'and Athens does not become Sparta\'s tributary',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG26 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
