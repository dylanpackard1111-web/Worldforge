// G46: regional allied-community coverage from Thucydides 2.9.4.
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientUseScenario('greece');const ids=new Set(WFAncientIds),wanted=['ACARNANIA_REGION','CARIA_REGION','IONIA_REGION','HELLESPONT_REGION','THRACIAN_COAST_REGION','EASTERN_AEGEAN_ISLANDS_REGION','CYCLADES_REGION'];const sites=Object.fromEntries(wanted.map(id=>[id,WF_ANCIENT_SITES.find(x=>x.id===id)]));return {ids:[...ids],wanted,sites,all:WF_ANCIENT_SITES.map(x=>x.id),melos:WF_ANCIENT_SITES.find(x=>x.id==='MELOS'),scenario:WF_SCENARIOS.greece.data.WF_ANCIENT}}); 
ok(r.wanted.every(id=>r.sites[id]),'all seven source-led regional markers are present',JSON.stringify(r.sites));
ok(r.wanted.every(id=>!r.ids.includes(id)),'regional markers do not create playable states',JSON.stringify(r.ids));
ok(new Set(r.all).size===r.all.length,'all Greek map-site IDs remain unique');
ok(r.wanted.every(id=>{const s=r.sites[id];return Number.isFinite(s.lat)&&Number.isFinite(s.lon)&&s.lat>=-90&&s.lat<=90&&s.lon>=-180&&s.lon<=180}),'all regional markers have valid geographic coordinates');
ok(r.wanted.every(id=>/Thucydides 2\.9\.4/.test(r.sites[id].note)&&/Approximate representative point/.test(r.sites[id].note)),'each regional marker cites Thucydides and discloses its approximate representative-point status');
ok(r.wanted.every(id=>/not a city|not a single polity/.test(r.sites[id].note)&&/not (a )?separate playable power/.test(r.sites[id].note)),'regional markers are explicitly not cities or independent playable powers');
ok(/most Acarnanians/.test(r.sites.ACARNANIA_REGION.note),'Acarnania preserves Thucydides’ qualifier “most”');
ok(/Dorian neighbours/.test(r.sites.CARIA_REGION.name)&&/Carian seaboard/.test(r.sites.CARIA_REGION.note),'Caria marker includes adjacent Dorian communities');
ok(/Cyclades/.test(r.sites.CYCLADES_REGION.name)&&/excluding Melos and Thera/.test(r.sites.CYCLADES_REGION.note),'Cyclades marker explicitly excludes Melos and Thera');
ok(r.melos&&/neutral island/.test(r.melos.note),'Melos remains separately represented as neutral, not folded into the allied Cyclades marker',r.melos?.note);
ok(!errs.length,'no page errors',errs.join(' | '));await b.close();console.log(`\nG46 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
