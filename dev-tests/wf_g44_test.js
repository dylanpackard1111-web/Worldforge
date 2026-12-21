// G44: complete the omitted initial allied communities in Thucydides 2.9 without inventing playable states.
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientUseScenario('greece');const ids=new Set(WFAncientIds),sites=Object.fromEntries(['PELLENE','OPUS','PHOCIS'].map(id=>[id,WF_ANCIENT_SITES.find(x=>x.id===id)]));const sc=WF_SCENARIOS.greece.data.WF_ANCIENT;return {ids:[...ids],sites,all:WF_ANCIENT_SITES.map(x=>x.id),allies:sc.startAllies,war:sc.startWar,truces:sc.startTruces}});
ok(['PELLENE','OPUS','PHOCIS'].every(id=>r.sites[id]),'Pellene, Opus and a Phocis regional marker are present',JSON.stringify(r.sites));
ok(['PELLENE','OPUS','PHOCIS'].every(id=>!r.ids.includes(id)),'these communities/region are not invented as independent playable powers',JSON.stringify(r.ids));
ok(/one Achaean city/.test(r.sites.PELLENE.note)&&/other Achaeans/.test(r.sites.PELLENE.note),'Pellene is distinguished from the otherwise neutral Achaeans',r.sites.PELLENE.note);
ok(/Thucydides 2.9/.test(r.sites.OPUS.note)&&/Strabo 9.4/.test(r.sites.OPUS.note),'Opus is identified as the Locrian metropolis, with the alliance source cited',r.sites.OPUS.note);
ok(/Phocians/.test(r.sites.PHOCIS.note)&&/Approximate regional point/.test(r.sites.PHOCIS.note),'Phocis is clearly labelled as a regional marker, not a city',r.sites.PHOCIS.note);
ok(new Set(r.all).size===r.all.length,'Greek map site IDs remain unique');
ok(!r.allies.some(x=>x.includes('ARG'))&&!r.war.A.includes('ARG')&&!r.war.B.includes('ARG'),'Argos is not silently made a belligerent or formal ally at the opening',JSON.stringify({allies:r.allies,war:r.war}));
ok(r.truces.some(x=>x.a==='SPA'&&x.b==='ARG'&&x.untilYear===-421),'Argos is represented by its thirty-year truce with Sparta, not an alliance',JSON.stringify(r.truces));
ok(!errs.length,'no page errors',errs.join(' | '));await b.close();console.log(`\nG44 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
