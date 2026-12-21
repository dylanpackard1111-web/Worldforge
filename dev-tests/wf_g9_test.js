// G9: more real events of the Peloponnesian War (Thucydides), each only while the world still fits.
// Run: node dev-tests/wf_g9_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:true};wfAncientCreateCampaign('ATH');let S=structuredClone(gameState);const seen={},cut=[];let crc0=null;
 for(let m=0;m<56;m++){const before=S.date.year+'-'+S.date.month;if(S.date.year===-427&&S.date.month===7)crc0=S.nations.CRC.stats.stability;S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])if(/Historical event/.test(e.text||''))seen[e.headline]={when:before,text:e.text};const T=wfAncientTribute(S,'ATH');if(/revolt/.test(T.why))cut.push(before)}
 return {seen,cut,crc0,crc1:S.nations.CRC.stats.stability,done:Object.keys(S.historyDone||{})}});
const has=(h,when,src)=>{const e=r.seen[h];ok(e&&e.when===when&&e.text.includes(src),h+' ('+when+', '+src+')',JSON.stringify(e||null).slice(0,160))};
has('Spartan envoys to Persia are seized','-430-8','Thucydides 2.67');has('Potidaea surrenders to Athens','-429-0','Thucydides 2.70');has('The Peloponnesians besiege Plataea','-429-5','Thucydides 2.71');
has('Mytilene revolts against Athens','-428-5','Thucydides 3.2');has('Plataea falls','-427-6','Thucydides 3.52');has('Civil war in Corcyra','-427-7','Thucydides 3.70');
ok(/game effects: .*tribute 20% lower for 14 months/.test(r.seen['Mytilene revolts against Athens']?.text||''),'the Mytilene report states its game effect on tribute');
ok(r.cut.length>=12&&r.cut.length<=14&&r.cut[0]==='-428-5','Athens collects less tribute for about 14 months while Lesbos is in revolt',JSON.stringify(r.cut));
ok(r.crc0!==null&&r.crc1<=r.crc0-10,'the civil war costs Corcyra stability',r.crc0+' -> '+r.crc1);
r=await p.evaluate(()=>{let S=structuredClone(gameState);S.date.year=-430;S.date.month=8;S.date.week=0;for(const [a,b] of [['SPA','ATH'],['ATH','SPA']])S.nations[a].diplomacy.atWarWith=S.nations[a].diplomacy.atWarWith.filter(x=>x!==b);const rel=wfRel(S,'SPA','ATH');const out=[];wfAncientHistoryEvents(S,(t,...a)=>out.push(t));return {n:out.length,done:!!S.historyDone.envoys430,rel2:wfRel(S,'SPA','ATH'),rel}});
ok(r.n===0&&r.done&&r.rel2===r.rel,'with Athens and Sparta at peace the envoys event is skipped for good',JSON.stringify(r));
r=await p.evaluate(()=>{let S=structuredClone(gameState);S.nations.ATH.economy.ships=10;S.tributeCut={ATH:{until:S.date.turn+5,share:0.8,why:'Mytilene and most of Lesbos are in revolt'}};const T=wfAncientTribute(S,'ATH');return T});
ok(Math.abs(r.now-0.2)<1e-9&&/fleet is down/.test(r.why)&&/revolt/.test(r.why),'a small fleet and a revolt both cut tribute, and both reasons are given',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');let S=structuredClone(gameState);for(let m=0;m<3;m++)S=resolveTurn(S,[]);return Object.keys(S.historyDone||{}).length});
ok(r===0,'Sumer has no scripted Greek events');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG9 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
