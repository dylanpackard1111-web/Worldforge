// G66 (whole world of 431 BCE, step 2): states from Cliopatria plus peoples and cultures, each with a colour and territory;
// empires, states and peoples drawn differently; Athens' subject lands lighter; tap to see what an area is; Sumer untouched.
// Run: node dev-tests/wf_g66_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,500));
 const out={};const W=WF_ANCIENT.world;out.n=W.length;out.kinds=[...new Set(W.map(w=>w.kind))].sort();
 const at=(lon,lat)=>{const h=wfAncientWorldAt(lon,lat);return h?h.id+':'+h.kind:null};
 out.pts={Kush:at(32.5,18.5),Chu:at(113,31.5),Qin:at(108.5,34.6),Magadha:at(85.5,25),Celts:at(3,47),Yayoi:at(130.6,33.1),Jomon:at(140.5,37.5),Scythia:at(35,47.5),Persepolis:at(52.9,29.9),Egypt:at(31.2,30),Germanic:at(9.2,56),Britain:at(-1.5,52.5),Athens:at(23.7,37.98),Carthage:at(10.2,36.85),Saba:at(45,15.5),Olmec:at(-94.5,18.1),Chavin:at(-77.2,-9.6),Atlantic:at(-30,30),Rome:at(12.48,41.9)};
 const svg=document.getElementById('worldMap');out.paths=svg.querySelectorAll('.wf-world').length;out.hatch=svg.querySelectorAll('.wf-world-hatch').length;
 out.empireCls=!!svg.querySelector('.wf-control.wf-terr.wf-kind-empire[data-control="ATH"]');out.subject=!!svg.querySelector('.wf-terr-subject[data-control-subject="ATH"]');
 out.peopleCls=!!svg.querySelector('.wf-world.wf-kind-people[data-world="CEL"]');out.stateCls=!!svg.querySelector('.wf-world.wf-kind-state[data-world="CHU"]');
 const st=el=>{const c=getComputedStyle(el);return {fo:+c.fillOpacity,dash:c.strokeDasharray,w:parseFloat(c.strokeWidth)}};
 out.sty={people:st(svg.querySelector('[data-world="CEL"]')),state:st(svg.querySelector('[data-world="CHU"]'))};
 // labels: at home zoom no Aegean world label; far out, Persian Empire label shows
 const vis=id=>{const el=svg.querySelector(`[data-world-label="${id}"]`);return !!el&&el.style.display!=="none"};
 out.homeGRK=vis('CRE')||vis('THS')||vis('ARK');mapView=wfAncientClampView({x:780-120,y:170-240,w:240,h:480});applyMapView();renderMap();await new Promise(r=>setTimeout(r,300));out.farPER=vis('T-PER');out.farARB=[...svg.querySelectorAll('[data-world-label]')].some(e=>!/^T-/.test(e.dataset.worldLabel)&&e.style.display!=='none')||vis('T-SCY');
 mapView=wfAncientClampView({x:800-30,y:160-60,w:60,h:120});applyMapView();renderMap();await new Promise(r=>setTimeout(r,300));out.chinaCHU=vis('CHU');
 // tap on Kush
 const q=project(32.5,18.5),m=svg.getScreenCTM(),sp=new DOMPoint(q[0],q[1]).matrixTransform(m);mapView=wfAncientClampView({x:q[0]-30,y:q[1]-60,w:60,h:120});applyMapView();renderMap();await new Promise(r=>setTimeout(r,200));
 const m2=svg.getScreenCTM(),sp2=new DOMPoint(q[0],q[1]).matrixTransform(m2);wfAncientWorldTap({target:svg,clientX:sp2.x,clientY:sp2.y});out.toast=document.getElementById('wfToast')?.textContent||'';
 wfAncientMapKey(true);out.key=document.querySelector('.map-hint.wf-key')?.innerText||'';wfAncientMapKey(false);
 out.size=document.documentElement.outerHTML.length;
 wfAncientUseScenario('sumer');out.sumerWorld=!!(WF_ANCIENT.world&&WF_ANCIENT.world.length);return out});
ok(r.n>=60,'at least 60 world states and peoples',r.n);
ok(JSON.stringify(r.kinds)==='["people","state"]','world entries are states or peoples',JSON.stringify(r.kinds));
const want={Kush:'KUS:state',Chu:'CHU:state',Qin:'QIN:state',Magadha:'MAG:state',Celts:'CEL:people',Yayoi:'YAY:people',Jomon:'JOM:people',Scythia:'SCY:people',Persepolis:'PER:empire',Egypt:'PER:empire',Germanic:'CMB:people',Britain:'DOB:people',Athens:'ATH:empire',Carthage:'CAR:state',Saba:'SAB:state',Olmec:'OLM:people',Chavin:'CHV:people',Atlantic:null,Rome:'ROM:state'};
for(const [k,v] of Object.entries(want))ok(r.pts[k]===v,`${k} → ${r.pts[k]}`,'expected '+v);
ok(r.paths>=60&&r.hatch>=30,'world areas drawn, peoples striped',r.paths+' / '+r.hatch);
ok(r.empireCls&&r.subject,"Athens drawn as an empire with lighter subject lands");
ok(r.peopleCls&&r.stateCls,'people and state classes on world areas');
ok(r.sty.people.fo<r.sty.state.fo&&r.sty.people.dash!=='none'&&r.sty.state.dash==='none','peoples are lighter with a dotted edge, states solid',JSON.stringify(r.sty));
ok(!r.homeGRK,'no world label over the Aegean at the home zoom');
ok(r.farPER&&r.farARB,'zoomed far out, the Persian Empire and a big people are labelled');
ok(r.chinaCHU,'zoomed on China, Chu is labelled');
ok(/Kingdom of Kush: a state in 431 BCE/.test(r.toast)&&/Playable: choose it in New game/.test(r.toast),'tapping Kush names it and its kind',r.toast);
ok(/Empire: heavy border/.test(r.key)&&/no single state/.test(r.key)&&/Cliopatria/.test(r.key),'map key explains the three kinds and cites Cliopatria',r.key.slice(0,200));
ok(!r.sumerWorld,'Sumer has no world layer');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG66 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
