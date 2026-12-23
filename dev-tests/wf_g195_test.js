// G195: the map look the owner chose, "Painted atlas": warm recoloured land and a deep blue sea (pictures in relief/painted/), solid land
// colours with dark ink borders, empires with a heavier border, peoples in a paler colour with a dashed edge, and dark names. Sumer keeps its own look.
// Run: node dev-tests/wf_g195_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');const fs=require('fs');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const dir=path.resolve(__dirname,'../relief');const plain=fs.readdirSync(dir).filter(f=>f.endsWith('.webp')),missing=plain.filter(f=>!fs.existsSync(path.join(dir,'painted',f)));
ok(plain.length===9&&!missing.length,'every terrain picture has a painted version',missing.join());
const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(600);ok(errs.length===0,'the start screen loads without errors',errs.join('; '));
const look=(sc,id)=>p.evaluate(async([sc,id])=>{wfAncientChooseScenario(sc);wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,1500));const svg=$('worldMap'),st=q=>{const e=svg.querySelector(q);if(!e)return null;const c=getComputedStyle(e);return {fill:c.fill,op:+c.fillOpacity,line:c.stroke,dash:c.strokeDasharray,w:parseFloat(c.strokeWidth)}};
 const hrefs=[...svg.querySelectorAll('image')].map(i=>i.getAttribute('href')),sizes=await Promise.all(hrefs.map(h=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src=h}))),kids=[...svg.querySelector('#ancientWorldLayer').children],sea=kids.findIndex(e=>e.classList.contains('wf-geo-label-g')),land=kids.findIndex(e=>e.classList.contains('wf-control-layer'));
 return {styled:svg.classList.contains('wf-map-styled'),hrefs,sizes,empire:st('.wf-control.wf-terr.wf-kind-empire:not(.wf-terr-me)'),state:st('.wf-control.wf-terr.wf-kind-state:not(.wf-terr-me)'),people:st('path.wf-world.wf-kind-people'),me:st('.wf-terr-me'),sea,land}},[sc,id]);
const g=await look('greece','COR');
ok(g.styled&&g.hrefs.length>=2&&g.hrefs.every(h=>h.startsWith('relief/painted/'))&&g.sizes.every(Boolean),'the Greek map draws the painted pictures and they load',JSON.stringify([g.hrefs,g.sizes]));
ok(g.state&&g.state.op>.6&&g.state.line==='rgb(42, 29, 18)'&&g.state.dash==='none','states have solid colours and an ink border',JSON.stringify(g.state));
ok(g.empire&&g.empire.w>g.state.w,'empires have a heavier border than states',JSON.stringify(g.empire));
ok(g.people&&g.people.op<g.state.op,'peoples are paler than states',JSON.stringify(g.people));
ok(g.me&&g.me.line==='rgb(242, 194, 62)'&&g.me.w>g.state.w,'your own land has a gold edge',JSON.stringify(g.me));
ok(g.sea>g.land,'sea names are drawn above the land colours',g.sea+' '+g.land);
const far=await p.evaluate(async()=>{const a=mapView.h/mapView.w,[x,y]=project(30,40);mapView.w=110;mapView.h=110*a;mapView.x=x-55;mapView.y=y-55*a;applyMapView();await new Promise(r=>setTimeout(r,900));const t=document.querySelector('.wf-fit-name');return t&&getComputedStyle(t).fill});
ok(far==='rgb(35, 24, 13)','zoomed out, land names are dark ink',far);
const q=await look('greece','QIN');ok(q.hrefs.includes('relief/painted/eastasia.webp')&&q.sizes.every(Boolean),'far lands use the painted regional picture',JSON.stringify(q.hrefs));
ok(await p.evaluate(()=>{const c=document.querySelector('.wf-control-layer');return c.lastElementChild.classList.contains('wf-terr-me')}),'your own land is drawn above its neighbours');
const s=await look('sumer','LAG');ok(!s.styled&&!s.hrefs.some(h=>h.includes('painted')),'Sumer keeps its own look after a Greek game',JSON.stringify(s.hrefs.map(h=>h.slice(0,40))));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G195 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
