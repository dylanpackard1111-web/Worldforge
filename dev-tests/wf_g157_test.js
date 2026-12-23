// G157: Syracuse play-test. Sicilian towns from Thucydides (Leontini, Camarina, Segesta, Selinus) are markers, not powers: orders about
// them explain that and point to the power they stand with (Leontini: ally of Athens, Thucydides 3.86), friendly words reach them too,
// and the note reads as one sentence. Ortygia/Epipolae count as Syracuse, Acrocorinth as Corinth, the Cadmea as Thebes.
// AI lands no longer offer an alliance to a land allied with one of their enemies.
// Run: node dev-tests/wf_g157_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),q:String(pl.question?.text||pl.question||''),ch:(pl.choices||[]).map(c=>c.text),nu:(pl.notUnderstood||[]).length}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('SYR');
 const out={leo:await plan('attack Leontini'),fr:await plan('make friends with Leontini'),sel:await plan('trade with Selinus'),ort:await plan('fortify Ortygia'),del:await plan('consult the oracle at Delphi'),
  ids:['LEONTINI','CAMARINA','SEGESTA','SELINUS'].filter(x=>WF_ANCIENT_SITES.some(s=>s.id===x)).length,al:['acrocorinth','cadmea','epipolae'].map(w=>Object.entries(WF_ANCIENT_ALIASES).find(([k,v])=>v.includes(w))?.[0]).join(',')};
 wfAncientCreateCampaign('ATH');out.meg=await plan('march on Megara');
 // AI alliance offer: Corcyra (enemy of Corinth) must not offer an alliance to Corinth's ally.
 wfAncientCreateCampaign('ATH');const S=gameState;const N=S.nations;for(const [a,c] of [['SYR','COR'],['COR','SYR']]){const al=N[a].diplomacy.allies=N[a].diplomacy.allies||[];if(!al.includes(c))al.push(c)}
N.CRC.ai.partners=['SYR'];N.CRC.diplomacy.tradePartners=['SYR'];for(const x of Object.keys(N))if(x!=='CRC'&&x!=='COR'){N.CRC.diplomacy.relations[x]=60;N[x].diplomacy.relations.CRC=60}
 const offers=()=>wfAncientAIOrders(S,'CRC').some(o=>o.type==='propose_treaty'&&o.treatyType==='alliance'&&o.targetNation==='SYR');
 N.CRC.diplomacy.relations.COR=-60;out.off=offers();N.CRC.diplomacy.relations.COR=0;N.COR.diplomacy.relations.CRC=0;out.offNoFeud=offers();out.allied=wfAllied(S,'SYR','COR');return out});
ok(r.leo.o===''&&/^Leontini is a place on the map, not a separate power in this game: Chalcidian Greek city and ally of Athens.*\(Thucydides 3\.86\)\. It stands with Athens/.test(r.leo.q)&&!/\)\)/.test(r.leo.q),'"attack Leontini": a marker town, ally of Athens (Thucydides 3.86)',r.leo.q);
ok(/^Leontini is a place on the map/.test(r.fr.q),'"make friends with Leontini" gets the same answer, not "which land?"',r.fr.q.slice(0,120));
ok(/^Selinus is a place on the map.*Thucydides 6\.6\)\. The nearest power you can act on is the Sicels\./.test(r.sel.q),'"trade with Selinus": nearest power named with "the"',r.sel.q);
ok(r.ort.o==='fortify_city:'||(/^fortify_city/.test(r.ort.o)&&r.ort.nu===0),'"fortify Ortygia" fortifies Syracuse with no leftover word',JSON.stringify(r.ort));
ok(/^custom_action/.test(r.del.o),'"consult the oracle at Delphi" keeps its religion order',JSON.stringify(r.del));
ok(r.ids===4&&r.al==='COR,THE,SYR','four Sicilian towns on the map; Acrocorinth, Cadmea, Epipolae aliases',r.ids+' '+r.al);
ok(/^Megara is a place on the map, not a separate power in this game: ally of Sparta, under the Athenian trade ban\. /.test(r.meg.q),'Megara note reads as one sentence',r.meg.q);
ok(r.allied&&!r.off&&r.offNoFeud,'Corcyra offers no alliance to Corinth\'s ally Syracuse (but would without the feud)',JSON.stringify([r.allied,r.off,r.offNoFeud]));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G157 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
