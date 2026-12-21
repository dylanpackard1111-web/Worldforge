// G53 (Pax look + Macedon play-test): the place of an event rises over the map in large lettering for a moment; spare labour no longer piles up temple
// works past 4 levels in Greece (each level costs offerings every month); a 95% harvest is not called a poor year.
// Run: node dev-tests/wf_g53_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;
 enterGameplay();wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();await new Promise(r=>setTimeout(r,200));
 const pb=gameState.ui.eventPlayback,i=pb.events.findIndex(e=>!["brief","review","before","summary"].includes(e.type)&&(e.provinceId||e.nationId));if(i<0)return {none:true};wfAncientShowEvent(i);
 const el=document.getElementById('wfPlaceTitle'),e=pb.events[i];const out={text:el?.textContent,show:el?.classList.contains('show'),prov:gameState.provinces?.[e.provinceId]?.name,nat:e.nationId&&wfShort(e.nationId)};
 wfAncientShowEvent(pb.events.length-1);out.sumHidden=!el.classList.contains('show');wfAncientShowEvent(i);wfAncientDismissEvents();out.dismissed=!el.classList.contains('show');return out});
ok(r.show&&r.text&&(r.prov?r.prov.startsWith(r.text):r.text===r.nat)&&!/\(/.test(r.text),'an event card names its place over the map',JSON.stringify(r));
ok(r.sumHidden&&r.dismissed,'no place name on the summary card or after closing',JSON.stringify(r));
r=await p.evaluate(()=>{const S=structuredClone(gameState),id='MAC',n=S.nations[id],e=n.economy;S.date.month=7;n.stats.stability=60;e.grain=200;e.silver=30;e.labour=999;e.timber=5;e.irrigation=9;
 const pick=t=>{e.temples=t;const o=[].concat(wfAncientAIOrders(S,id)||[]);return o.some(o=>o&&o.type==='build_temple')};return {t2:pick(2),t4:pick(4)}});
ok(r.t2===true&&r.t4===false,'in Greece spare labour builds temple works up to 4 levels, not beyond',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');const v=wfR.spareTempleMax;wfAncientUseScenario('greece');return {sumer:v,greece:wfR.spareTempleMax}});
ok(r.sumer===undefined&&r.greece===4,'Sumer keeps no limit (its tested balance)',JSON.stringify(r));
r=await p.evaluate(()=>({a:wfAncientHarvestQuality(gameState,false,0.9497),b:wfAncientHarvestQuality(gameState,false,0.93)}));
ok(r.a===""&&/poor year/.test(r.b),'95% is an ordinary year; 93% is a poor one',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG53 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
