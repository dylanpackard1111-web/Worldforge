// G47: exercise the real 431 BCE Greek campaign opening, not just scenario metadata.
const {chromium,devices}=require('playwright');
const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html');
const dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;
const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{
 const b=await chromium.launch();
 const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});
 const p=await ctx.newPage(),errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.goto(file);await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{
  wfAncientUseScenario('greece');
  const source=WF_SCENARIOS.greece.data.WF_ANCIENT;
  wfAncientCreateCampaign('ATH');
  const pair=(a,b)=>gameState.nations[a]?.diplomacy.allies?.includes(b)&&gameState.nations[b]?.diplomacy.allies?.includes(a);
  const war=gameState.wars.find(w=>w.sides?.A?.includes('SPA')&&w.sides?.B?.includes('ATH'));
  const regional=['ACARNANIA_REGION','CARIA_REGION','IONIA_REGION','HELLESPONT_REGION','THRACIAN_COAST_REGION','EASTERN_AEGEAN_ISLANDS_REGION','CYCLADES_REGION'];
  const regionalNames=['Acarnania','Coastal Caria & Dorian neighbours','Ionia','Hellespont','Thracian coastal towns','Eastern Aegean islands','Cyclades (except Melos & Thera)'];
  const markers=[...document.querySelectorAll('.wf-site-marker')].map(x=>x.getAttribute('aria-label')||'');
  return {
   ids:[...WFAncientIds],nationIds:Object.keys(gameState.nations),provinceIds:Object.keys(gameState.provinces),
   sourceAllies:source.startAllies,sourceWar:source.startWar,sourceTruces:source.startTruces,
   alliancePairs:source.startAllies.map(([a,b])=>({a,b,ok:pair(a,b)})),
   argosAllies:gameState.nations.ARG.diplomacy.allies,
   argosWar:gameState.nations.ARG.diplomacy.atWarWith,
   war:war?{A:war.sides.A,B:war.sides.B}:null,
   spartaArgosTruce:gameState.truces.find(t=>(t.a==='SPA'&&t.b==='ARG')||(t.a==='ARG'&&t.b==='SPA')),
   date:gameState.date,campaign:gameState.campaign,
   regional,regionalNames,markers,sites:WF_ANCIENT_SITES.map(x=>x.id),
   worldTension:gameState.worldTension
  };
 });
 ok(r.campaign?.scenarioKey==='greece'&&r.campaign?.scenarioId==='peloponnesian_war_431_bce','campaign creation selects the intended Greek scenario',JSON.stringify(r.campaign));
 ok(r.date?.year===-431&&r.date?.month===3,'campaign begins in April 431 BCE',JSON.stringify(r.date));
 ok(r.ids.length===14&&r.nationIds.length===14,'the opening creates only the fourteen established playable powers',JSON.stringify({ids:r.ids,nations:r.nationIds}));
 ok(r.regional.every(id=>r.sites.includes(id)),'all seven G46 regional sites survive scenario activation');
 ok(r.regional.every(id=>!r.ids.includes(id)&&!r.nationIds.includes(id)&&!r.provinceIds.includes('ancient:'+id.toLowerCase())),'regional groups do not become playable states or owned provinces');
 ok(r.regionalNames.every(name=>r.markers.some(label=>label.toLowerCase().startsWith(name.toLowerCase()+':'))),'all seven regional marker labels are rendered on the map',JSON.stringify(r.markers));
 ok(r.alliancePairs.length===4&&r.alliancePairs.every(x=>x.ok),'all four formal opening alliance links are created symmetrically',JSON.stringify(r.alliancePairs));
 ok(!r.argosAllies?.length&&!r.argosWar?.length,'Argos remains outside opening alliances and the opening war',JSON.stringify({allies:r.argosAllies,war:r.argosWar}));
 ok(r.war&&JSON.stringify(r.war.A)===JSON.stringify(['SPA','COR','THE'])&&JSON.stringify(r.war.B)===JSON.stringify(['ATH']),'opening war has the configured belligerent sides',JSON.stringify(r.war));
 ok(r.spartaArgosTruce?.pact===true,'Argos–Sparta is instantiated as a truce, not an alliance',JSON.stringify(r.spartaArgosTruce));
 ok(r.worldTension===28,'opening war applies the configured world-tension increase',String(r.worldTension));
 ok(!errs.length,'campaign creation and map rendering produce no page errors',errs.join(' | '));
 await b.close();console.log(`\nG47 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0);
})();
