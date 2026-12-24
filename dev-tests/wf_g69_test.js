// G69 (look of the whole world): a new world relief in the colours of the Greek map, a detailed relief for each world region in play
// (relief/<region>.webp) with rivers and lakes, and rounded edges for hand-drawn peoples.
// Run: node dev-tests/wf_g69_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');const fs=require('fs');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const base=await p.evaluate(()=>new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r(null);i.src=window.WF_TERRAIN_IMAGE}));
ok(base&&base[0]===3000&&base[1]===1500,'the world relief is 3000 x 1500',JSON.stringify(base));
const files=['europe','steppe','eastasia','india','africa','americas','oceania'].filter(r=>!fs.existsSync(path.resolve(__dirname,'../relief/'+r+'.webp')));
ok(!files.length,'every world region has a relief file',files.join(','));
// a Qin campaign through the UI shows the East Asia relief, and it loads
await p.click('#newGame');await p.click('#modeCountry');await p.waitForTimeout(300);await p.click('[data-scenario="greece"]');await p.waitForTimeout(300);await p.click('#landFind');await p.click('[data-ancient-select="QIN"]');await p.waitForTimeout(200);
await p.click('#reviewCampaign');await p.waitForTimeout(200);await p.click('#startCampaign');await p.waitForTimeout(1200);
const q=await p.evaluate(async()=>{const im=document.querySelector('#worldMap image.wf-rrelief');if(!im)return null;const href=im.getAttribute('href');const size=await new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r(null);i.src=href});
 const order=[...document.querySelectorAll('#worldMap image')].map(i=>i.classList.contains('terrain')?'base':i.classList.contains('wf-rrelief')?'region':i.classList.contains('wf-relief')?'greek':'?');return {href,size,region:im.dataset.region,order:order.join(',')}});
ok(q&&q.region==='eastasia'&&q.href==='relief/dark/eastasia.webp','the Qin map draws the East Asia relief',JSON.stringify(q));
ok(q&&q.size&&q.size[0]>1000,'the East Asia relief loads',JSON.stringify(q&&q.size));
ok(q&&q.order==='base,region,greek','the region relief sits between the world image and the Greek relief',q&&q.order);
// opening contact with India adds its relief on the next redraw
const two=await p.evaluate(()=>{wfAncientOpenRegion('india');renderMap();return [...document.querySelectorAll('#worldMap image.wf-rrelief')].map(i=>i.dataset.region).join(',')});
ok(two==='eastasia,india','opening a second region adds its relief',two);
// rounded peoples: a hand-drawn people gets many more points; a dense researched outline does not change
const sm=await p.evaluate(()=>{const raw=r=>String(r).split('|').map(s=>s.split(',').length/2);const out={};for(const w of wfWorldEntries()){const n0=raw(w.r).reduce((a,b)=>a+b,0),n1=wfWorldRings(w.r).reduce((a,r)=>a+r.length,0);out[w.id]=[n0,n1]}return out});
const smooth=Object.values(sm).filter(([a,b])=>b<6).length,same=Object.values(sm).filter(([a,b])=>b>=40).length,near=Object.values(sm).length;
ok(smooth===0&&same>=near*.7,'since G235 every land has a real outline with many points, none is a rounded patch ('+same+' of '+near+' with 40 points or more)');
// a Greek campaign has no region relief; the map key credits the river data and the ancient changes
const g=await p.evaluate(()=>{wfAncientCreateCampaign('ATH');renderMap();wfAncientMapKey(true);return {n:document.querySelectorAll('#worldMap image.wf-rrelief').length,key:document.querySelector('.map-hint.wf-key')?.textContent||''}});
ok(g.n===0,'an Athens campaign loads no region relief',g.n);
ok(/Natural Earth/.test(g.key)&&/Aral Sea/.test(g.key)&&/Yellow River/.test(g.key),'the map key credits the rivers and explains the Aral Sea and Yellow River',g.key.slice(-300));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG69 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
