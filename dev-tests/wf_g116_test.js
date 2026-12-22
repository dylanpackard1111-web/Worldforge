// G116: Dong Son, Sri Lanka and Jōmon orders, and map names where the camera stops. Bronze drums and bells are ritual bronzes (not
// weapons), iron tools are field work, figurines and cloth are workshops; and the names of lands whose markers sit under the top bar or
// the Map key are hidden once the opening camera settles (as Kush, Athens and Sparta sat under the top bar).
// Run: node dev-tests/wf_g116_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),nu:(pl.notUnderstood||[]).join(' ')}}return out},[me,lines]);
const d=await plans('DSO',['cast bronze drums','make bronze bells','forge bronze swords','make iron tools','make clay figurines','trade cloth with Chu','plant wet rice']);
ok(d['cast bronze drums'].titles==='Cast bronze drums'&&d['make bronze bells'].titles==='Cast bronze bells','bronze drums and bells are ritual bronzes',JSON.stringify([d['cast bronze drums'],d['make bronze bells']]));
ok(d['forge bronze swords'].titles==='Forge weapons for the levy','bronze swords are still weapons',JSON.stringify(d['forge bronze swords']));
ok(d['make iron tools'].titles==='Tools for the fields','iron tools are field work',JSON.stringify(d['make iron tools']));
ok(d['make clay figurines'].titles==='Workshops and crafts','figurines are workshops and crafts',JSON.stringify(d['make clay figurines']));
ok(d['trade cloth with Chu'].o==='propose_treaty:CHU','cloth offered in trade is still trade',JSON.stringify(d['trade cloth with Chu']));
ok(d['plant wet rice'].o==='build_irrigation'&&!d['plant wet rice'].nu,'"wet rice" leaves no word over',JSON.stringify(d['plant wet rice']));
// Names where the camera stops: as Kush, no visible name belongs to a marker under the top bar or the Map key, with no extra placing call.
const lab=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('KUS');gameState.ui.guideOff=true;enterGameplay();if(typeof wfAncientRenderActionLog==='function')wfAncientRenderActionLog();await new Promise(r=>setTimeout(r,1500));
 const chrome=[...document.querySelectorAll('#gameScreen .game-top,.mapwrap .map-hint')].filter(e=>e.getBoundingClientRect().width).map(e=>e.getBoundingClientRect());const bad=[],shown=[];
 for(const t of document.querySelectorAll('#ancientWorldLayer .ancient-map-city text')){if(t.getAttribute('visibility')==='hidden'||getComputedStyle(t).display==='none')continue;const r=t.getBoundingClientRect();if(!r.width)continue;shown.push(t.textContent);
  const c=t.closest('.ancient-map-city').querySelector('.city-core')?.getBoundingClientRect();if(!c)continue;const x=(c.left+c.right)/2,y=(c.top+c.bottom)/2;if(chrome.some(k=>x>=k.left&&x<=k.right&&y>=k.top&&y<=k.bottom))bad.push(t.textContent)}
 return {bad,shown}});
ok(!lab.bad.length&&lab.shown.some(x=>/^Kush/.test(x))&&lab.shown.length>=3,'no name shows for a marker under the top bar or the Map key once the camera settles',JSON.stringify(lab));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G116 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
