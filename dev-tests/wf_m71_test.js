// M71: sharp shaded relief for Sumer (fades in with zoom, hidden on the world view) and stronger water and rivers.
// Run: node dev-tests/wf_m71_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const setup=await p.evaluate(()=>!!document.querySelector('#setupMap .wf-relief'));ok(setup,'the setup map shows the relief');
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const im=document.querySelector('#worldMap .wf-relief');if(!im)return null;const bb=im.getBoundingClientRect();return {op:Number(getComputedStyle(im).opacity),w:bb.width,disp:getComputedStyle(im).display,before:(im.compareDocumentPosition(document.querySelector('#worldMap .wf-river'))&Node.DOCUMENT_POSITION_FOLLOWING)!==0}});
ok(r&&r.op>0.95&&r.disp!=='none','at the starting zoom the relief is fully shown',JSON.stringify(r));
ok(r&&r.before,'rivers are drawn above the relief',JSON.stringify(r));
const cc=await p.evaluate(()=>{const g=document.querySelector('#worldMap [data-territory="'+wfHome('UMM')+'"] .city-core');return g&&g.getAttribute('fill')===WF_ANCIENT_MAP_COLOURS.UMM});ok(cc,'city markers use the same colour as their area');
const w=await p.evaluate(()=>{mapView.x=560;mapView.y=120;mapView.w=120;mapView.h=200;renderMap();const im=document.querySelector('#worldMap .wf-relief');return {disp:getComputedStyle(im).display,op:im.style.opacity}});
ok(w.disp==='none'||Number(w.op)===0,'on the world view the relief is hidden',JSON.stringify(w));
const m=await p.evaluate(()=>{const vw=wfAncientViewport();mapView.w=vw.w/14;mapView.h=vw.h/14;mapView.x=627-mapView.w/2;mapView.y=168-mapView.h/2;renderMap();return Number(document.querySelector('#worldMap .wf-relief').style.opacity)});
ok(m>0&&m<1,'at a middle zoom it is part-faded',m);
const size=await p.evaluate(()=>WF_SUMER_RELIEF.href.length);ok(size<40000,'the relief image stays small',size);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM71 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
