// G2: Greece 431 BCE preview scenario: picker, data swap, opening war and alliances, map, a 10-year run, and a clean switch back to Sumer.
// Run: node dev-tests/wf_g2_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>localStorage.clear());await p.click('#newGame');await p.waitForTimeout(200);
let r=await p.evaluate(()=>({cards:[...document.querySelectorAll('#wfScenarioChoices [data-scenario]')].map(x=>x.dataset.scenario),sel:document.querySelector('#wfScenarioChoices .selected')?.dataset.scenario,n:document.querySelectorAll('#setupCountryList [data-ancient-select]').length}));
ok(r.cards.join()==='sumer,greece','the setup screen offers Sumer and Greece',r.cards);ok(r.sel==='sumer'&&r.n===9,'Sumer is chosen by default with nine city-states',JSON.stringify(r));
await p.click('#wfScenarioChoices [data-scenario="greece"]');await p.waitForTimeout(200);
r=await p.evaluate(()=>({sel:document.querySelector('#wfScenarioChoices .selected')?.dataset.scenario,n:document.querySelectorAll('#setupCountryList [data-ancient-select]').length,city:$('setupCountry').value,map:document.querySelectorAll('#setupMap [data-setup-ancient]').length,tag:!!document.querySelector('#wfScenarioChoices .wf-preview-tag')}));
ok(r.sel==='greece'&&r.n===14&&r.city==='ATH','choosing Greece lists 14 powers with Athens selected',JSON.stringify(r));ok(r.map===14,'the setup map shows the 14 powers',r.map);ok(r.tag,'Greece is marked as a preview');
await p.evaluate(()=>{gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(600);
r=await p.evaluate(()=>{const s=gameState;return {key:s.campaign.scenarioKey,ids:Object.keys(s.nations).join(),y:s.date.year,m:s.date.month,war:s.wars.map(w=>w.sides.A.join('+')+' v '+w.sides.B.join('+')),atWar:s.nations.ATH.diplomacy.atWarWith.slice().sort().join(),allies:s.nations.SPA.diplomacy.allies.slice().sort().join(),crc:s.nations.ATH.diplomacy.allies.join(),field:Object.keys(s.borderFields).join(),holder:s.borderFields.THYREATIS?.holder,silver:s.nations.ATH.economy.silver,region:s.provinces['ancient:ath'].region,hm:WF_ANCIENT_RULES.harvestMonth,label:wfAncientDateLabel(),rv:s.nations.ROM.diplomacy.relations.VEI,rc:s.nations.ROM.diplomacy.relations.CAR}});
ok(r.key==='greece','the save records the Greece scenario',r.key);ok(r.ids==='ATH,SPA,COR,THE,ARG,CRC,MAC,ODR,PER,SYR,CAR,ROM,VEI,SCY','fourteen powers are created',r.ids);
ok(r.y===-431&&r.m===3&&/April 431 BCE/.test(r.label),'the campaign opens in April 431 BCE',r.label);
ok(r.war.length===1&&r.war[0]==='SPA+COR+THE v ATH'&&r.atWar==='COR,SPA,THE','the Peloponnesian League is already at war with Athens',JSON.stringify(r.war)+' '+r.atWar);
ok(r.allies==='COR,THE'&&r.crc==='CRC','alliances follow Thucydides 2.9 (Sparta with Corinth and Thebes; Athens with Corcyra)',r.allies+' / '+r.crc);
ok(r.rv===-40&&r.rc===15,'Rome and Veii start as enemies; Rome and Carthage are on good terms (treaty of 509, Polybius 3.22)',r.rv+' '+r.rc);ok(r.field==='THYREATIS'&&r.holder==='SPA','the Thyreatis is the border land, held by Sparta',r.field+' '+r.holder);ok(r.silver===60&&r.region==='Greece and the Mediterranean','Greek starting data is in place',r.silver+' '+r.region);ok(r.hm===4,'the Greek harvest comes at the end of May',r.hm);
r=await p.evaluate(()=>{const svg=$('worldMap'),rl=svg.querySelector('.wf-relief'),vis=e=>e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0;
 const names=[...svg.querySelectorAll('#ancientWorldLayer .ancient-map-city text')].filter(vis).map(t=>t.textContent);const cores=[...svg.querySelectorAll('#ancientWorldLayer .city-core')].filter(vis).map(c=>c.getBoundingClientRect());
 let overlap=0;for(let i=0;i<cores.length;i++)for(let j=i+1;j<cores.length;j++){const a=cores[i],c=cores[j];if(a.left<c.right-2&&c.left<a.right-2&&a.top<c.bottom-2&&c.top<a.bottom-2)overlap++}
 return {cities:svg.querySelectorAll('#ancientWorldLayer .ancient-map-city').length,op:Number(rl?.style.opacity),greek:rl?.getAttribute('x')<560,names,overlap,world:svg.classList.contains('wf-world-view'),sea:[...svg.querySelectorAll('.wf-sea-label')].map(t=>t.textContent).join('|'),sites:svg.querySelectorAll('.wf-site-marker').length}});
ok(r.cities===14,'the map shows 14 powers',r.cities);ok(r.op>0.9&&r.greek,'the Greek relief is drawn at full strength on the home view',r.op);ok(!r.world,'the home view is not the world view');
ok(r.names.length>=8,'most power names show on the home view',r.names.join(','));ok(r.overlap===0,'no two city markers overlap on the home view',r.overlap);ok(/Aegean Sea/.test(r.sea)&&/Latmian Gulf/.test(r.sea)&&!/Persian Gulf/.test(r.sea),'Greek sea names, no Persian Gulf',r.sea);ok(r.sites>=18,'at least 18 other Greek cities and allied communities are placed (more were added in G44–G46)',r.sites);
r=await p.evaluate(()=>{const svg=$('worldMap');const t=[...svg.querySelectorAll('.wf-control.wf-terr:not(.wf-terr-subject)')];const k=document.querySelector('.map-hint.wf-key');if(k)k.click();const key=document.querySelector('.map-hint.wf-key')?.innerText||'';if(k)k.click();
 return {n:t.length,ids:t.map(x=>x.dataset.control).sort().join(),fill:t.find(x=>x.dataset.control==='SPA')?.getAttribute('fill'),circles:svg.querySelectorAll('.wf-control:not(.wf-terr)').length,key}});
ok(r.n===14&&r.circles===0,'all 14 powers have researched territories instead of circles',r.n+' / circles '+r.circles);ok(r.fill==='#c8403a','territories use the power\'s colour',r.fill);
ok(/not known exactly/.test(r.key)&&/researched/.test(r.key),'the map key says the borders are approximate',r.key.slice(0,200));
await p.screenshot({path:path.join(require('os').tmpdir(),'g2-greece-'+dev.replace(/\s+/g,'-')+'.png')});
r=await p.evaluate(()=>{const out={wars:0,errs:[],kinds:{}};let S=structuredClone(gameState);S.settings={...S.settings,stewards:false};try{for(let m=0;m<120;m++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[]){if(/declares war/.test(e.headline||''))out.wars++;out.kinds[e.type]=(out.kinds[e.type]||0)+1}}}catch(e){out.errs.push(e.message+' '+(e.stack||'').split('\n')[1])}
 out.y=S.date.year;out.pops=Object.fromEntries(Object.entries(S.nations).map(([k,n])=>[k,Math.round(n.economy.population)]));out.text=JSON.stringify(S.lastTurnEvents||[]);return out});
ok(!r.errs.length&&r.y===-421,'ten years run without errors',r.errs.join(' | ')+' year '+r.y);ok(Object.values(r.pops).every(v=>v>5),'every power survives ten years with people',JSON.stringify(r.pops));
console.log('  info: wars declared in 10 years',r.wars,JSON.stringify(r.kinds));
r=await p.evaluate(()=>{wfAncientCreateCampaign('ATH');const t=JSON.stringify(gameState.chronicle);return {sumer:/Ningirsu|Lagash|Umma|Mesopotamia|Gu.edena/.test(t)}});ok(!r.sumer,'the Greek opening never names Sumerian places or gods');
r=await p.evaluate(()=>{wfAncientUseScenario('greece');wfAncientCreateCampaign('ATH');const s=gameState;s.nations.ATH.economy.silver=30;const ev=[];const rec=(t,a,b,c,d,x)=>ev.push(t+' '+(x?.headline||''));
 for(const t of ['buy_timber','buy_copper','sell_grain','build_irrigation'])wfAncientApplyOrder(s,'ATH',{type:t},rec);
 return {labels:['buy_timber','buy_copper','sell_grain','build_irrigation'].map(k=>WF_ANCIENT_ORDERS[k].label).join('|'),ev:ev.join(' / '),why:wfW('copperWhy'),region:wfW('region')}});
ok(/sea traders/.test(r.labels)&&/farmland/.test(r.labels)&&!/Gulf|canal/.test(r.labels),'Greek order names speak of sea traders and farmland',r.labels);
ok(/Cyprus/.test(r.why)&&r.region==='Greece','Greek explanations name Cyprus copper and Greece',r.why);
ok(/sea traders/.test(r.ev)&&!/Gulf|canal/.test(r.ev),'Greek events never mention the Gulf or canals',r.ev.slice(0,200));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');const s=gameState;return {ids:Object.keys(s.nations).join(),y:s.date.year,rel:s.nations.LAG.diplomacy.relations.UMM,wars:s.wars.length,f:Object.keys(s.borderFields).join(),key:s.campaign.scenarioKey,edges:WFAncientEdges.length,lab:WF_ANCIENT_ORDERS.buy_timber.label,reg:wfW('region'),hm:WF_ANCIENT_RULES.harvestMonth,terr:!!WF_ANCIENT.territories}});
ok(r.ids==='LAG,UMM,URK,UR,KIS,NIP,ADA,SHU,ERI'&&r.y===-2500&&r.rel===-12&&r.wars===0&&r.f==='GUEDENA'&&r.key==='sumer'&&r.edges===13&&r.lab==='Buy timber from Gulf traders'&&r.reg==='Sumer'&&r.hm===3&&!r.terr,'switching back to Sumer restores it exactly',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG2 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
