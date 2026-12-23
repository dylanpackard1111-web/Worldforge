// G190: the world terrain picture lives in relief/world.webp (beside the regional reliefs) instead of inside index.html, which leaves room
// under the 1.5 MB cap for more lands of 431 BCE. The picture still loads at 3000x1500 and is drawn under the map.
// Run: node dev-tests/wf_g190_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');const fs=require('fs');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const src=fs.readFileSync(path.resolve(__dirname,process.argv[2]||'../index.html'),'utf8');
ok(src.length<1.4*1024*1024,'index.html leaves room under the cap',(src.length/1024).toFixed(0)+' KB');
ok(fs.existsSync(path.resolve(__dirname,'../relief/world.webp')),'relief/world.webp is in the repository');
const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const dims=await new Promise(res=>{const i=new Image();i.onload=()=>res([i.naturalWidth,i.naturalHeight]);i.onerror=()=>res(null);i.src=window.WF_TERRAIN_IMAGE});
 wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');enterGameplay();await new Promise(r=>setTimeout(r,800));
 const im=[...document.querySelectorAll('#worldMap image')].map(x=>x.getAttribute('href'));return {src:window.WF_TERRAIN_IMAGE,dims,drawn:im.includes(wfMapPicture(window.WF_TERRAIN_IMAGE))}});
ok(r.src==='relief/world.webp','terrain picture is a relief file',r.src);
ok(r.dims&&r.dims[0]===3000&&r.dims[1]===1500,'it loads at 3000x1500',JSON.stringify(r.dims));
ok(r.drawn,'it is drawn under the map');
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G190 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
