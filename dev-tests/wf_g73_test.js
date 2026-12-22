// G73: Persia's gift-givers (Herodotus 3.97): Kush, the Caucasus peoples and the Arabians are at peace with Persia to 404 BCE,
// whether the campaign starts in their region or the region is opened later. Run: node dev-tests/wf_g73_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');const pairs=s=>(s.truces||[]).filter(t=>t.a==='PER'||t.b==='PER').map(t=>[t.a,t.b].sort().join('-')).sort();const o={};
 wfAncientCreateCampaign('KUS');o.kus=pairs(gameState);o.ledger=JSON.stringify(gameState.ledger||gameState.ledgers||'').includes('Herodotus 3.97');
 wfAncientCreateCampaign('ATH');o.ath=pairs(gameState);wfAncientOpenRegion('steppe');wfAncientOpenRegion('africa');o.open=pairs(gameState);
 (gameState.settings??={}).stewards=false;let S=gameState;const w=[];for(let i=0;i<60;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])if(/Persia declares war on (Kingdom of Kush|Peoples of the Caucasus|Arab peoples)/.test(e.text))w.push(e.text)}o.wars=w;return o});
ok(r.kus.includes('KUS-PER')&&r.kus.includes('ARB-PER'),'a Kush campaign starts at peace with Persia, as do the Arabians',r.kus.join(','));
ok(!r.ath.includes('KUS-PER'),'an Athens game without Africa has no such oath',r.ath.join(','));
ok(r.open.includes('KUS-PER')&&r.open.includes('CAU-PER')&&r.open.includes('ARB-PER'),'opening the steppe and Africa later adds the oaths',r.open.join(','));
ok(!r.wars.length,'five years pass without Persia attacking its gift-givers',r.wars.join(' | '));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG73 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
