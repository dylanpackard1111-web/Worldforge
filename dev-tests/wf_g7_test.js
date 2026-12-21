// G7: Greek markers slide back to their true sites when you zoom in (offsets keep a fixed size on screen); Sumer is unchanged.
// Run: node dev-tests/wf_g7_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const where=()=>p.evaluate(()=>{const g=document.querySelector('#worldMap .ancient-map-city[data-territory="'+wfHome('THE')+'"]'),m=/translate\(([-\d.]+) ([-\d.]+)\)/.exec(g.getAttribute('transform')),q=project(WF_ANCIENT.polities.THE.lon,WF_ANCIENT.polities.THE.lat);return {d:Math.hypot(+m[1]-q[0],+m[2]-q[1]),ppu:wfAncientViewport().w/mapView.w,k:wfAncientOffsetScale(),ref:WF_ANCIENT_CAMERA.offsetPxPerUnit}});
await p.evaluate(async()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();await new Promise(r=>setTimeout(r,300))});
const home=await where();
await p.evaluate(()=>{const [x,y]=project(23.2,38.1);mapView.w=6;mapView.h=6*wfAncientViewport().aspect;mapView.x=x-3;mapView.y=y-mapView.h/2;applyMapView()});await p.waitForTimeout(500);
const close=await where();
ok(home.k>=0.95&&home.d>2,'at the home view Thebes keeps its full offset',JSON.stringify(home));
ok(close.k<0.4&&close.d<home.d*0.4,'zoomed in, Thebes slides back towards its true site',JSON.stringify(close));
ok(Math.abs(close.d*close.ppu-home.d/home.k*close.ref)<1.5,'zoomed in, the offset keeps a fixed size on screen ('+close.ref+' px per map unit of offset)',(close.d*close.ppu).toFixed(1)+' px vs '+(home.d/home.k*close.ref).toFixed(1));
let r=await p.evaluate(()=>{const g=document.querySelector('#worldMap .ancient-map-city[data-territory="'+wfHome('THE')+'"]');g.dispatchEvent(new MouseEvent('click',{bubbles:true}));return gameState.ui.selectedProvinceId===wfHome('THE')});
ok(r,'a redrawn marker can still be tapped');
await p.evaluate(()=>{wfAncientMapView();applyMapView()});await p.waitForTimeout(500);const back=await where();ok(back.k>=0.95&&Math.abs(back.d-home.d)<0.01,'back at the home view the offset is full again',JSON.stringify(back));
r=await p.evaluate(async()=>{wfAncientUseScenario('sumer');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();await new Promise(r=>setTimeout(r,300));mapView.w/=4;mapView.h/=4;applyMapView();await new Promise(r=>setTimeout(r,400));const q=project(WF_ANCIENT.polities.UMM.lon,WF_ANCIENT.polities.UMM.lat),c=wfAncientCityPoint('UMM');return {k:wfAncientOffsetScale(),dx:c[0]-q[0]}});
ok(r.k===1&&Math.abs(r.dx+0.25)<1e-9,'Sumer keeps its fixed offsets',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG7 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
