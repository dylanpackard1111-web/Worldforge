// G194: zoomed out, every land's name is written across its own territory, as large as fits. Names stay inside their territory, never overlap
// each other, the markers or the controls, and give way to the city names again when you zoom in. Sumer is unchanged.
// Run: node dev-tests/wf_g194_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const start=(sc,id)=>p.evaluate(async([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,1500))},[sc,id]);
const look=(lon,lat,w)=>p.evaluate(async([lon,lat,w])=>{const [cx,cy]=project(lon,lat),a=mapView.h/mapView.w;mapView.w=w;mapView.h=w*a;mapView.x=cx-w/2;mapView.y=cy-w*a/2;applyMapView();await new Promise(r=>setTimeout(r,800));
 const svg=document.getElementById('worldMap'),hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1,shows=e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0;
 const names=[...svg.querySelectorAll('#wfFitNames .wf-fit-name')].filter(shows).map(t=>({id:t.dataset.fitName,text:[...t.children].map(x=>x.textContent).join(' '),px:t.getAttribute('font-size')*svg.getScreenCTM().a,r:t.getBoundingClientRect()}));
 const solid=[...document.querySelectorAll('#ancientDock,#gameScreen .game-top,#wfRecentre,#wfCommandBar'),...svg.querySelectorAll('.ancient-map-city .city-core')].filter(shows).map(e=>e.getBoundingClientRect()),clash=[],outside=[],inv=svg.getScreenCTM().inverse();
 names.forEach((n,i)=>{for(const m of names.slice(i+1))if(hit(n.r,m.r))clash.push(n.text+' x '+m.text);for(const s of solid)if(hit({left:n.r.left,right:n.r.right,top:n.r.top+n.r.height*.2,bottom:n.r.bottom-n.r.height*.2},s))clash.push(n.text+' x control or marker');
  const q=svg.querySelector(`path.wf-world[data-world="${n.id}"],path.wf-control.wf-terr[data-control="${n.id}"]`);for(const f of [.06,.5,.94]){const pt=new DOMPoint(n.r.left+n.r.width*f,(n.r.top+n.r.bottom)/2).matrixTransform(inv),u=svg.createSVGPoint();u.x=pt.x;u.y=pt.y;if(!q.isPointInFill(u)){outside.push(n.text);break}}
  if(n.r.left<0||n.r.right>innerWidth)outside.push(n.text+' off screen')});
 const old=[...svg.querySelectorAll('.wf-world-labels text,#wfTerrNames text')].filter(shows).length;const t0=performance.now();wfAncientPlaceLabels();return {names:names.map(n=>({id:n.id,text:n.text,px:n.px})),clash,outside,old,ms:performance.now()-t0}},[lon,lat,w]);
await start('greece','ATH');
const mid=await look(24,39,105),far=await look(24,20,420),asia=await look(108,33,150);
const px=(v,id)=>v.names.find(n=>n.id===id)?.px||0;
ok(['PER','CEL','LIB','ARB'].every(id=>px(mid,id)>=12),'zoomed out, Persia, the Celts, the Libyans and the Arabs carry big names across their land',JSON.stringify(mid.names));
ok(far.names.length>=8&&far.names.some(n=>n.id==='PER'),'the whole-world view names the big lands too',JSON.stringify(far.names));
ok(px(mid,'PER')>px(mid,'GAR'),'a big land gets a bigger name than a small one',JSON.stringify(mid.names));
ok(asia.names.length>=4&&asia.names.every(n=>!/^[A-Z]{3}$/.test(n.text)||/^(QIN|CHU|YAN|YUE|JIN)$/.test(n.text)),'the far east shows real names, no land codes',JSON.stringify(asia.names));
for(const [k,v] of Object.entries({mid,far,asia}))ok(!v.clash.length&&!v.outside.length&&!v.old,'names keep inside their land and clear of each other, the markers and the controls ('+k+')',JSON.stringify([v.clash,v.outside,v.old]));
ok(Math.max(mid.ms,far.ms,asia.ms)<400,'placing the names is quick',JSON.stringify([mid.ms,far.ms,asia.ms]));
const near=await look(23.7,38,40);ok(!near.names.length,'zoomed in, the city names take over',JSON.stringify(near.names));
await start('sumer','LAG');const su=await look(45.5,31.8,200);ok(!su.names.length,'Sumer keeps its own labels',JSON.stringify(su.names));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G194 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
