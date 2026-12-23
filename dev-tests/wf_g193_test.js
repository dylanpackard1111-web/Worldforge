// G193 (look pass 1): for a Greek city the first-month guide no longer hides your own city; the order box says "Orders for Athens…"
// (the long Sumer placeholder was cut off on a phone); zoomed out to the world, other powers' markers shrink to small dots while
// yours keeps its size, small Greek sea names hide, and the peoples' hatch is lighter.
// Run: node dev-tests/wf_g193_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('ATH');enterGameplay();await new Promise(r=>setTimeout(r,2500));
 const log=$("wfActionLog"),first=!!log&&!log.hidden&&log.classList.contains("wf-first"),lt=log?.getBoundingClientRect().top;
 const me=document.querySelector('#worldMap .ancient-map-city.player-city .city-core')?.getBoundingClientRect();
 const ph=$("wfCommandInput")?.placeholder||document.querySelector('#wfCommandBar input, #wfCommandBar textarea')?.placeholder;
 const scaleOf=el=>+((el?.getAttribute("transform")||"").match(/scale\(([\d.e-]+)\)/)?.[1]||0);
 const home=scaleOf(document.querySelector('#worldMap .ancient-map-city:not(.player-city) .wf-marker-body'))/scaleOf(document.querySelector('#worldMap .ancient-map-city.player-city .wf-marker-body'));
 const v=mapView,cx=v.x+v.w/2,cy=v.y+v.h/2,a=v.h/v.w;mapView.w=200;mapView.h=200*a;mapView.x=cx-100;mapView.y=cy-100*a;applyMapView();await new Promise(r=>setTimeout(r,800));
 const svg=$("worldMap"),far=scaleOf(document.querySelector('#worldMap .ancient-map-city:not(.player-city) .wf-marker-body'))/scaleOf(document.querySelector('#worldMap .ancient-map-city.player-city .wf-marker-body'));
 const sea=[...document.querySelectorAll('#worldMap .wf-sea-label-g')].filter(e=>getComputedStyle(e).display!=="none").length;
 const hatch=svg.querySelector('#wfHatch line')?.getAttribute('stroke-opacity');
 return {first,lt,meB:me&&me.bottom,ph,home,far,farOut:svg.classList.contains("wf-far-out"),sea,hatch}});
ok(r.first&&r.meB&&r.meB<r.lt,'your own city shows above the first-month guide',JSON.stringify(r));
ok(r.ph==='Orders for Athens…','Greek order box placeholder is short',r.ph);
ok(Math.abs(r.home-1)<0.01,'at home zoom other markers keep their size',r.home);
ok(r.farOut&&r.far>0.5&&r.far<0.6,'zoomed out to the world other markers shrink to dots',r.far);
ok(r.sea===0,'small sea names hide when zoomed out to the world',r.sea);
ok(r.hatch==='.16','peoples hatch is lighter',r.hatch);
ok(!errs.length,'no page errors',errs.join('; '));
await b.close();console.log(`G193: ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
