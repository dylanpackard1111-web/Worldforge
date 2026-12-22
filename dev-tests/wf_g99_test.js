// G99: lands at the edge of the Greek world start knowing their border peoples (Rome the Italic peoples and Etruscans, Persia India, Arabia and
// the steppe), the map frames them, and Roman orders work: the Latins are Italic peoples, "Elect Cincinnatus consul" names a general, elections
// and "train the legions" are understood. Mainland Greece keeps the classic map. Run: node dev-tests/wf_g99_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const start=id=>p.evaluate(ID=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(ID);enterGameplay();
 const svg=document.getElementById('worldMap').getBoundingClientRect(),v=mapView,pt=wfAncientCityPoint(ID),fx=(pt[0]-v.x)/v.w,fy=(pt[1]-v.y)/v.h,log=document.getElementById('wfActionLog'),lr=log?.getBoundingClientRect();
 const guideY=log&&log.classList.contains('wf-first')&&lr.height>0?(lr.top-svg.top)/svg.height:1;return {ids:Object.keys(gameState.nations),fx,fy,guideY}},id);
const ath=await start('ATH'),rom=await start('ROM'),per=await start('PER'),car=await start('CAR');
ok(ath.ids.length===14,'mainland Greece keeps the classic map of 14 powers',ath.ids.length);
ok(['ITA','ETR','SIC','ILL'].every(x=>rom.ids.includes(x)),'Rome starts knowing the Italic peoples, Etruscans, Sicels and Illyrians',rom.ids.join(' '));
ok(['MAG','ARB','KUS','MAS'].every(x=>per.ids.includes(x)),'Persia starts knowing India, Arabia, Kush and the Saka',per.ids.join(' '));
ok(['LIB','IBE'].every(x=>car.ids.includes(x)),'Carthage starts knowing the Libyans and Iberians');
ok([rom,car,per].every(r=>r.fx>0.05&&r.fx<0.95&&r.fy>0.05&&r.fy<r.guideY-0.02),'Rome, Carthage and Persia are on screen above the guide',JSON.stringify([rom,car,per].map(r=>[r.fx,r.fy,r.guideY].map(x=>+x.toFixed(2)))));
const o=await p.evaluate(async()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('ROM');const r={};for(const t of ['make an alliance with the Latins','elect Cincinnatus consul','elect new consuls','train the legions']){const pl=await wfAncientMakePlan(t,'actions');r[t]={orders:(pl.orders||[]).map(x=>x.type+(x.targetNation?':'+x.targetNation:'')).join(),title:(pl.orders||[]).map(x=>x.title||'').join(''),left:(pl.notUnderstood||[]).join(';')}}return r});
ok(o['make an alliance with the Latins'].orders==='propose_treaty:ITA','the Latins are among the Italic peoples',JSON.stringify(o['make an alliance with the Latins']));
ok(o['elect Cincinnatus consul'].orders==='appoint_general'&&o['elect Cincinnatus consul'].title==='Cincinnatus','"Elect Cincinnatus consul" gives him the levy',JSON.stringify(o['elect Cincinnatus consul']));
ok(/Hold the elections/.test(o['elect new consuls'].title),'"elect new consuls" holds the elections',JSON.stringify(o['elect new consuls']));
ok(/Drill the levy/.test(o['train the legions'].title),'"train the legions" drills the levy',JSON.stringify(o['train the legions']));
const sim=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=true;wfAncientCreateCampaign('ROM');let S=gameState;for(let m=0;m<6;m++){Object.assign(gameState,S);S=resolveTurn(S,wfAncientStewardOrders(gameState)||[])}return {n:Object.keys(S.nations).length,grain:S.nations.ROM.economy.grain}});
ok(sim.n===rom.ids.length&&sim.grain>0,'six months as Rome run with the wider Europe',JSON.stringify(sim));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG99 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
