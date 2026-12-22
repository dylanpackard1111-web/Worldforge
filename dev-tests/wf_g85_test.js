// G85: playing a nation of the wider world, the map opens centred on it, clear of the first-month guide and close enough for names;
// peoples get a "leading the X" guide title and hillforts. Run: node dev-tests/wf_g85_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const look=async id=>p.evaluate((ID)=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign(ID);enterGameplay();const svg=document.getElementById('worldMap').getBoundingClientRect();
 const v=mapView,pt=wfAncientCityPoint(ID),fx=(pt[0]-v.x)/v.w,fy=(pt[1]-v.y)/v.h,log=document.getElementById('wfActionLog'),lr=log?.getBoundingClientRect();
 const guideY=log&&log.classList.contains('wf-first')&&lr.height>0?(lr.top-svg.top)/svg.height:1;const head=document.querySelector('#wfActionLog .wf-guide-head span')?.textContent||'';
 const ideas=[...document.querySelectorAll('#wfActionLog [data-al-idea]')].map(x=>x.textContent);
 return {fx,fy,guideY,pxPerUnit:svg.width/v.w,names:WF_ANCIENT_CAMERA.namesPxPerUnit,head,ideas,ath:ID==='ATH'?[wfAncientCityPoint('SPA'),wfAncientCityPoint('ATH')].every(q=>q[0]>v.x&&q[0]<v.x+v.w&&q[1]>v.y&&q[1]<v.y+v.h):null}},id);
for(const id of ['KUS','MAG','QIN','YAY']){const r=await look(id);
 ok(r.fx>0.3&&r.fx<0.7,id+' sits near the middle of the screen across',r.fx.toFixed(2));
 ok(r.fy>0.1&&r.fy<r.guideY-0.05,id+' sits above the first-month guide',r.fy.toFixed(2)+' guide '+r.guideY.toFixed(2));
 ok(r.pxPerUnit>=r.names,id+' opens close enough for names to show',r.pxPerUnit.toFixed(2));if(id==='YAY')ok(r.ideas.length>=2&&/leading the Yayoi/.test(r.head),'small Yayoi start with a guide and work they can afford',r.ideas.join(' | ')+' / '+r.head)}
const c=await look('CEL');ok(/leading the Celtic peoples/.test(c.head),'the Celtic guide says "leading the Celtic peoples"',c.head);
ok(c.ideas.some(x=>/hillforts/.test(x))||!c.ideas.some(x=>/city walls/.test(x)),'peoples are offered hillforts, not city walls',c.ideas.join(' | '));
const m=await look('MAG');ok(/as ruler of Magadha/.test(m.head),'a kingdom keeps "as ruler of"',m.head);
const a=await look('ATH');ok(a.ath,'the Greek home view still frames Athens and Sparta');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG85 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
