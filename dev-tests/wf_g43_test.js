// G43: named allies from Thucydides 2.9 appear on the Greek map without being promoted to playable powers.
// Run: node dev-tests/wf_g43_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientUseScenario('greece');const ids=new Set(WFAncientIds);const required=['SICYON','AMBRACIA','ANACTORIUM','LEUCAS','ZACYNTHUS'];const sites=Object.fromEntries(required.map(id=>[id,WF_ANCIENT_SITES.find(s=>s.id===id)]));return {required,sites,playable:required.filter(id=>ids.has(id))}});
ok(r.required.every(id=>r.sites[id]),'all five historically attested allied communities are present as named sites',JSON.stringify(r.sites));
ok(r.playable.length===0,'all five remain non-playable map communities, not invented independent states',JSON.stringify(r.playable));
ok(r.sites.SICYON.note.includes('Sparta')&&r.sites.SICYON.note.includes('Thucydides 2.9'),'Sicyon is labelled as a Spartan ally',r.sites.SICYON.note);
ok(r.sites.ZACYNTHUS.note.includes('Athens')&&r.sites.ZACYNTHUS.note.includes('Thucydides 2.9'),'Zacynthus is labelled as an Athenian ally',r.sites.ZACYNTHUS.note);
ok(r.sites.AMBRACIA.lat>39&&r.sites.ANACTORIUM.lon>20&&r.sites.LEUCAS.lon>20,'the new map markers have valid sourced coordinates',JSON.stringify(r.sites));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG43 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();