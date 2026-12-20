// Milestone 48: copper. Sumer had none (Royal Tombs of Ur metal came from Oman and Iran). Raising the levy needs it; it arrives by boat and trade, or can be bought.
// Run: node dev-tests/wf_m48_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=()=>p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
await start();
let r=await p.evaluate(()=>WFAncientIds.map(id=>gameState.nations[id].economy.copper));ok(r.every(v=>v===3),'every city starts with a little copper',JSON.stringify(r));
r=await p.evaluate(()=>{const s=structuredClone(gameState);const c0=s.nations.LAG.economy.copper,l0=s.nations.LAG.economy.levy;const n=resolveTurn(s,[{type:'raise_levy'}]);return {dc:c0-n.nations.LAG.economy.copper,dl:n.nations.LAG.economy.levy-l0}});
ok(r.dl>0&&r.dc>0.3&&r.dc<0.6,'raising the levy uses half a unit of copper',JSON.stringify(r));
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.LAG.economy.copper=0.2;return wfAncientCheckOrder(s,'LAG',{type:'raise_levy',nationId:'LAG'})});
ok(/Not enough copper/.test(r||'')&&/Magan/.test(r)&&/Buy some from Gulf traders/.test(r),'without copper, the check explains where it comes from',r);
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.LAG.economy.copper=0;const n=resolveTurn(s,[{type:'buy_copper'}]);return n.nations.LAG.economy.copper});ok(r>=1,'buying copper adds copper',r);
r=await p.evaluate(()=>{const F=wfAncientFacts(gameState);return (wfAncientRulesInterpret('import copper from magan',F).orders||[]).map(o=>o.type).join()});ok(r==='buy_copper','"import copper" becomes an order',r);
await p.evaluate(()=>openContextPanel('actions'));await p.waitForTimeout(200);r=await p.evaluate(()=>$('contextContent').innerText);ok(/🟤 3(\.0)? copper/.test(r),'the Actions panel shows copper in store',r.match(/🌾[^\n]*/)?.[0]);
r=await p.evaluate(()=>{let buys=0,decl=0,raises=0;for(const seed of [1,5,7,11]){wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let S=structuredClone(gameState);for(let m=0;m<120;m++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents){if(/declares war/.test(e.text))decl++;if(/buys .* copper/.test(e.text))buys++;if(/raises/i.test(e.headline||''))raises++}}}return {buys:buys/4,decl:decl/4,raises:raises/4}});
console.log('sim',JSON.stringify(r));ok(r.decl>=0.5&&r.decl<=4,'rivals still go to war at about the usual rate (per decade)',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM48 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
