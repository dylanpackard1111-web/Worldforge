// G117: names across territories, as in Pax. A land whose marker is off the screen (or hidden) but whose territory fills a good part of
// it gets its name written across the visible part (Persia over Egypt as Kush, the Celts as Rome); lands whose markers show keep only
// their marker names; the names never overlap another name or the controls. Run: node dev-tests/wf_g117_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const view=id=>p.evaluate(async id=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay();if(typeof wfAncientRenderActionLog==='function')wfAncientRenderActionLog();await new Promise(r=>setTimeout(r,1500));
 const hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
 const names=[...document.querySelectorAll('#wfTerrNames .wf-terr-name-g')].map(g=>({id:g.dataset.terrName,text:g.textContent,r:g.querySelector('text').getBoundingClientRect()}));
 const others=[...document.querySelectorAll('#ancientWorldLayer .ancient-map-city text')].filter(t=>t.getAttribute('visibility')!=='hidden'&&t.getBoundingClientRect().width).map(t=>({t:t.textContent,r:t.getBoundingClientRect(),home:t.closest('.ancient-map-city').dataset.territory}));
 const chrome=[...document.querySelectorAll('#ancientDock,#gameScreen .game-top,.mapwrap .map-hint,#wfRecentre')].filter(e=>e.getBoundingClientRect().width).map(e=>e.getBoundingClientRect());
 const clash=[];for(const n of names){for(const o of others)if(hit(n.r,o.r))clash.push(n.text+' x '+o.t);for(const c of chrome)if(hit(n.r,c))clash.push(n.text+' x controls');for(const m of names)if(m!==n&&hit(n.r,m.r))clash.push(n.text+' x '+m.text)}
 const markerShown=names.filter(n=>others.some(o=>o.home===wfHome(n.id))).map(n=>n.text);
 return {names:names.map(n=>n.id+':'+n.text),clash,others:others.filter(o=>o.r.top>=50&&o.r.left>=0&&o.r.right<=innerWidth).map(o=>o.t.trim()),markerShown,player:names.some(n=>n.id===gameState.playerNation)}},id);
const k=await view('KUS');
ok(k.names.some(x=>/^PER:Persia$/.test(x))||k.others.some(x=>/^Persia\b/.test(x)),'as Kush, Persia is named on the map: across Egypt, or beside its marker when that is in view',JSON.stringify(k));
const r=await view('ROM');
ok(['Remi','Treveri','Boii'].filter(n=>r.others.concat(r.names).some(x=>x.includes(n))).length>=2,'as Rome, the peoples of Gaul are named one by one',JSON.stringify(r));
const a=await view('ATH');
ok(!a.names.some(x=>/^(SPA|COR|THE|ARG|MAC|PER):/.test(x)),'lands whose markers show on screen get no second name',JSON.stringify(a));
ok(![k,r,a].some(v=>v.clash.length||v.markerShown.length||v.player),'territory names never overlap names or controls, and never name the player or a land whose marker shows',JSON.stringify([k.clash,r.clash,a.clash,k.markerShown,r.markerShown]));
const pan=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('KUS');gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,1500));
 const ids=()=>[...document.querySelectorAll('#wfTerrNames .wf-terr-name-g')].map(g=>g.dataset.terrName);const before=ids();mapView.x-=25;applyMapView();await new Promise(r=>setTimeout(r,700));return {before,after:ids()}});
ok(pan.after.join()!==pan.before.join(),'after a pan, the names are placed again for the lands now in view',JSON.stringify(pan));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G117 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
