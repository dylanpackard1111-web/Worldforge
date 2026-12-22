// G114: Magadha, Lu and the Arabs. Inviting the Buddha or Confucius to court is patronage with what the sources say (the Buddha's dates
// are debated; Confucius died in 479 BCE); wells, dams, cisterns and dykes are water works (farmland); river names are not "words I
// didn't understand"; and a map name whose marker is off the screen no longer sits half-cut under the Map key (the Celts, as Rome).
// Run: node dev-tests/wf_g114_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),q:pl.question||'',nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
const m=await plans('MAG',['invite the Buddha to court','dig a canal to the Ganges']);
ok(m['invite the Buddha to court'].titles==="Invite monks of the Buddha's order to court"&&/dates are debated/.test(m['invite the Buddha to court'].adv)&&!m['invite the Buddha to court'].q,'inviting the Buddha is patronage of his order, with his debated dates',JSON.stringify(m['invite the Buddha to court']));
ok(m['dig a canal to the Ganges'].o==='build_irrigation'&&!m['dig a canal to the Ganges'].nu,'a river name is not a word the game failed to understand',JSON.stringify(m['dig a canal to the Ganges']));
const l=await plans('LU',['invite Confucius to our court','build dykes along the river']);
ok(l['invite Confucius to our court'].titles==="Invite Confucius' disciples to court"&&/died in 479 BCE/.test(l['invite Confucius to our court'].adv),'Confucius died in 479 BCE, so his disciples come',JSON.stringify(l['invite Confucius to our court']));
ok(l['build dykes along the river'].o==='build_irrigation'&&!l['build dykes along the river'].nu,'dykes along the river are water works',JSON.stringify(l['build dykes along the river']));
const a=await plans('ARB',['dig new wells','build cisterns','invite the sages to court']);
ok(a['dig new wells'].o==='build_irrigation'&&a['build cisterns'].o==='build_irrigation','wells and cisterns are water works',JSON.stringify(a));
ok(a['invite the sages to court'].titles==='Invite sages to court','other guests keep the patronage order',JSON.stringify(a['invite the sages to court']));
// Map names: as Rome, the Celts' marker is off the left edge; its name is hidden rather than cut off under the Map key.
const lab=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('ROM');gameState.ui.guideOff=true;enterGameplay();if(typeof wfAncientRenderActionLog==='function')wfAncientRenderActionLog();await new Promise(r=>setTimeout(r,1500));wfAncientPlaceLabels();
 const key=document.querySelector('.mapwrap .map-hint')?.getBoundingClientRect(),hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;const bad=[],shown=[];
 for(const t of document.querySelectorAll('#ancientWorldLayer .ancient-map-city text')){if(t.getAttribute('visibility')==='hidden'||getComputedStyle(t).display==='none')continue;const r=t.getBoundingClientRect();if(!r.width)continue;shown.push(t.textContent);
  const core=t.closest('.ancient-map-city').querySelector('.city-core')?.getBoundingClientRect();const off=core&&(core.right<0||core.left>innerWidth||core.bottom<0||core.top>innerHeight);if(off||(key&&key.width&&hit(r,key)))bad.push(t.textContent+(off?' (marker off screen)':' (under the Map key)'))}
 return {bad,shown:shown.length,rome:shown.some(x=>/^Rome/.test(x))}});
ok(!lab.bad.length&&lab.rome&&lab.shown>=6,'no map name is shown for an off-screen marker or under the Map key, and the names on screen still show',JSON.stringify(lab));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G114 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
