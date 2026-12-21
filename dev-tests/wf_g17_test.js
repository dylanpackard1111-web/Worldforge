// G17: wars the sources rule out are kept out by sworn truces at the start (Sparta–Argos to 421, Persia–Athens to 412),
// both sides of the Archidamian War expect a long fight, Athens fed by sea is not starved into peace, allies stop re-proposing alliances they already have,
// and Greek quarrels are over borders, not canal water.
// Run: node dev-tests/wf_g17_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('COR');const s=gameState;
 const tr=s.truces.map(t=>t.a+'-'+t.b+':'+(t.until-s.date.turn)+(t.pact?':pact':''));const led=s.ledger.filter(x=>x.kind==='pact').map(x=>x.text);
 return {tr,led,prot:[wfAncientProtected(s,'SPA','ARG'),wfAncientProtected(s,'PER','ATH')],motive:wfAncientWarMotive(s,'SPA','ARG'),resolve:s.wars[0].resolve}});
ok(JSON.stringify(r.tr)==='["SPA-ARG:120:pact","PER-ATH:225:pact"]','two sworn truces at the start: Sparta–Argos for 120 months (to 421), Persia–Athens for 225 (to 412)',JSON.stringify(r.tr));
ok(r.led.length===2&&/Thirty-year truce between Sparta and Argos/.test(r.led[0])&&/Peace of Callias/.test(r.led[1]),'both truces are in the ledger',JSON.stringify(r.led));
ok(r.prot.every(Boolean)&&!r.motive,'the truces block a war motive');
ok(r.resolve&&r.resolve.SPA===40,'the opening war carries each side\'s resolve',JSON.stringify(r.resolve));
r=await p.evaluate(()=>{let S=gameState;S.worldState.randomSeed=11;const ev=[];let endedAt=null;for(let i=0;i<14;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])ev.push(e.type+':'+(e.text||''));if(endedAt==null&&S.wars[0].ended)endedAt=i}
 return {endedAt,realliance:ev.filter(x=>/Sparta proposes an alliance agreement to Corinth|Thebes \(Boeotian League\) proposes an alliance agreement to Sparta/.test(x)).length,water:ev.filter(x=>/canal water/.test(x)).length,borders:ev.filter(x=>/quarrel over border lands/.test(x)).length,
  spaArg:ev.filter(x=>/^war:/.test(x)&&/Sparta/.test(x)&&/Argos/.test(x)).length,perAth:ev.filter(x=>/^war:/.test(x)&&/Persia/.test(x)&&/declares war on Athens/.test(x)).length}});
ok(r.endedAt===null,'with Corinth as the player, the Spartan–Athenian war does not end in the first 14 months (it ended in month 2 before)',JSON.stringify(r));
ok(r.realliance===0,'allies do not propose alliances they already have',JSON.stringify(r));
ok(r.water===0,'no quarrels over canal water in Greece',JSON.stringify(r));
ok(r.spaArg===0&&r.perAth===0,'no Spartan–Argive or Persian–Athenian war in the first 14 months',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('greece');wfAncientCreateCampaign('COR');const s=gameState;const e=s.nations.ATH.economy;e.blockaded=true;e.blockadedBy='SPA';e.grain=5;return wfAncientPeaceDesire(s,'ATH','SPA').why.join(' | ')});
ok(/fleet keeps the city fed/.test(r)&&/grain comes in by sea/.test(r)&&!/storehouses will run out/.test(r),'Athens fed by sea weighs a siege lightly',r);
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');const s=gameState;return {tr:(s.truces||[]).length,w:wfW('dispute')}});
ok(r.tr===0&&r.w==='canal water and field edges','Sumer keeps its words and has no opening truces',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG17 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
