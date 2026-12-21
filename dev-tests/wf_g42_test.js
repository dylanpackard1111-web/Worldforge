// G42 (Thebes play-test + Pax look): Greek bad harvests are dry years, not river floods; border quarrels only between real neighbours (no Thebes–Macedon,
// no Athens–Scythia); and the map names the place of each event in large lettering for a moment.
// Run: node dev-tests/wf_g42_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{const sumer=wfW('badHarvest'),se=WF_ANCIENT.disputeEdges;wfAncientUseScenario('greece');const greece=wfW('badHarvest');
 localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('THE');gameState.ui.guideOff=true;
 const old=wfR.disputeChance;wfR.disputeChance=1;let S=structuredClone(gameState);const pairs=new Set();
 for(let i=0;i<60;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])if(/quarrel over border lands/.test(e.text||""))pairs.add([...(e.actors||[])].sort().join('-'))}
 wfR.disputeChance=old;const allowed=new Set(WF_ANCIENT.disputeEdges.map(x=>[...x].sort().join('-')));
 const expected=new Set(["ATH-THE","ARG-SPA","ARG-COR","MAC-ODR","ROM-VEI","CAR-SYR"]);return {sumer,greece,se:se===undefined,pairs:[...pairs],bad:[...pairs].filter(x=>!allowed.has(x)),edges:[...allowed],missing:[...expected].filter(x=>!allowed.has(x))}});
ok(/flood year/.test(r.sumer)&&/dry year/.test(r.greece)&&!/river/.test(r.greece.replace('not rivers','')),'a bad Greek harvest is a dry year; Sumer keeps its poor flood',JSON.stringify([r.sumer,r.greece]));
ok(r.se,'Sumer has no separate quarrel list');
ok(r.edges.length===6&&r.missing.length===0,'the Greek scenario defines only six direct land-frontier pairs',JSON.stringify(r.edges));
ok(r.pairs.length>0&&r.bad.length===0,'border quarrels happen only between real neighbours',JSON.stringify(r));
ok(!r.pairs.includes('MAC-THE'),'no Thebes–Macedon border quarrel',JSON.stringify(r.pairs));
r=await p.evaluate(async()=>{enterGameplay();wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();await new Promise(r=>setTimeout(r,200));
 const pb=gameState.ui.eventPlayback,i=pb.events.findIndex(e=>!["brief","review","before","summary"].includes(e.type)&&(e.provinceId||e.nationId));if(i<0)return {none:true};wfAncientShowEvent(i);
 const el=document.getElementById('wfPlaceTitle'),e=pb.events[i];const out={text:el?.textContent,show:el?.classList.contains('show'),prov:gameState.provinces?.[e.provinceId]?.name,nat:e.nationId&&wfShort(e.nationId)};
 wfAncientShowEvent(pb.events.length-1);out.sumHidden=!el.classList.contains('show');wfAncientShowEvent(i);wfAncientDismissEvents();out.dismissed=!el.classList.contains('show');return out});
ok(r.show&&r.text&&(r.prov?r.prov.startsWith(r.text):r.text===r.nat)&&!/\(/.test(r.text),'an event card names its place over the map',JSON.stringify(r));
ok(r.sumHidden&&r.dismissed,'no place name on the summary card or after closing',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG42 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
