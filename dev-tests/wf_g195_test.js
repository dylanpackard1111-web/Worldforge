// G195 and G211: the map look the owner asked for: see-through land colours, strong only near the border, over real mountains, rivers, deserts and
// snow (pictures in relief/real/). Empires have a heavier border, peoples a dashed edge. Sumer keeps its own look.
// Run: node dev-tests/wf_g195_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');const fs=require('fs');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const dir=path.resolve(__dirname,'../relief');const plain=fs.readdirSync(dir).filter(f=>f.endsWith('.webp')),missing=plain.filter(f=>!fs.existsSync(path.join(dir,'real',f)));
ok(plain.length===9&&!missing.length,'every terrain picture has a real-land version',missing.join());
const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(600);ok(errs.length===0,'the start screen loads without errors',errs.join('; '));
const look=(sc,id)=>p.evaluate(async([sc,id])=>{wfAncientChooseScenario(sc);wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,1500));const svg=$('worldMap'),st=q=>{const e=svg.querySelector(q);if(!e)return null;const c=getComputedStyle(e);return {fill:c.fill,op:+c.fillOpacity,line:c.stroke,dash:c.strokeDasharray,w:parseFloat(c.strokeWidth)}};
 const hrefs=[...svg.querySelectorAll('image')].map(i=>i.getAttribute('href')),sizes=await Promise.all(hrefs.map(h=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src=h}))),kids=[...svg.querySelector('#ancientWorldLayer').children],sea=kids.findIndex(e=>e.classList.contains('wf-geo-label-g')),land=kids.findIndex(e=>e.classList.contains('wf-control-layer'));
 return {styled:svg.classList.contains('wf-map-styled'),hrefs,sizes,empire:st('.wf-control.wf-terr.wf-kind-empire:not(.wf-terr-me)'),state:st('.wf-control.wf-terr.wf-kind-state:not(.wf-terr-me)'),people:st('path.wf-world.wf-kind-people'),me:st('.wf-terr-me'),sea,land}},[sc,id]);
const g=await look('greece','COR');
ok(g.styled&&g.hrefs.length>=2&&g.hrefs.every(h=>h.startsWith('relief/real/'))&&g.sizes.every(Boolean),'the Greek map draws the real-land pictures and they load',JSON.stringify([g.hrefs,g.sizes]));
ok(g.state&&g.state.op<=.15&&g.state.line==='rgb(28, 18, 10)'&&g.state.dash==='none','states are see-through inside, with an ink border',JSON.stringify(g.state));
ok(g.empire&&g.empire.w>g.state.w,'empires have a heavier border than states',JSON.stringify(g.empire));
ok(g.people&&g.people.op<g.state.op,'peoples are paler than states',JSON.stringify(g.people));
ok(g.me&&g.me.line==='rgb(255, 210, 74)'&&g.me.w>g.state.w,'your own land has a gold edge',JSON.stringify(g.me));
ok(g.sea>g.land,'sea names are drawn above the land colours',g.sea+' '+g.land);
const far=await p.evaluate(async()=>{const a=mapView.h/mapView.w,[x,y]=project(30,40);mapView.w=110;mapView.h=110*a;mapView.x=x-55;mapView.y=y-55*a;applyMapView();await new Promise(r=>setTimeout(r,900));const t=document.querySelector('.wf-fit-name');return t&&getComputedStyle(t).fill});
ok(far==='rgb(255, 246, 220)','zoomed out, land names are cream',far);
const q=await look('greece','QIN');ok(q.hrefs.includes('relief/real/eastasia.webp')&&q.sizes.every(Boolean),'far lands use the real-land regional picture',JSON.stringify(q.hrefs));
ok(await p.evaluate(()=>{const c=document.querySelector('.wf-control-layer');return c.lastElementChild.classList.contains('wf-terr-me')}),'your own land is drawn above its neighbours');
const f=await p.evaluate(async()=>{const svg=$('worldMap'),L=svg.querySelectorAll('path.wf-world,path.wf-terr'),F=[...svg.querySelectorAll('.wf-fade')],good=F.every(g=>{const id=g.getAttribute('clip-path').slice(5,-1),u=document.querySelector('#'+id+' use');return u&&document.querySelector(u.getAttribute('href'))&&g.firstElementChild.getAttribute('stroke')&&getComputedStyle(g).pointerEvents==='none'});
 const near=getComputedStyle(F[0]).display,a=mapView.h/mapView.w;mapView.w=330;mapView.h=330*a;mapView.x=400;mapView.y=0;applyMapView();await new Promise(r=>setTimeout(r,500));return {n:L.length,f:F.length,good,near,far:getComputedStyle(F[0]).display,op:+getComputedStyle(svg.querySelector('path.wf-world.wf-kind-state')||L[0]).fillOpacity}});
ok(f.f===f.n&&f.f>80&&f.good,'every land has its colour at the border, cut off at the border',JSON.stringify(f));ok(f.near!=='none'&&f.far==='none'&&f.op>.3&&f.op<.45,'on the world view the lands get a light even colour instead',JSON.stringify(f));
const s=await look('sumer','LAG');ok(!s.styled&&!await p.evaluate(()=>document.querySelector('.wf-fade'))&&!s.hrefs.some(h=>h.includes('real/')),'Sumer keeps its own look after a Greek game',JSON.stringify(s.hrefs.map(h=>h.slice(0,40))));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G195 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
