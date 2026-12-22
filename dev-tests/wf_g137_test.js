// G137: Carthage, Chu and the Olmecs. "court" counts only as a verb (a ball court is built, not a friendship); voyages through the
// Pillars of Heracles or into the Ocean go west (Carthage gets the note on Hanno and Himilco, Pliny NH 2.169); "make Syracuse ours"
// is a conquest; a great wall is wall-building, with Chu's Fangcheng (Zuo zhuan, Xi 4) or the Qin empire's later wall.
// Run: node dev-tests/wf_g137_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');const o0=(pl.orders||[])[0];out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),title:o0?.title||'',q:pl.question||'',adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
let r=await plans('OLM',['build a ball court','court the Maya']);
ok(r['build a ball court'].title==='Build a ball court'&&/Paso de la Amada .* about 1400 BCE/.test(r['build a ball court'].adv),'a ball court is built, with the Paso de la Amada note',JSON.stringify(r['build a ball court']));
ok(/improve_relations:MAY/.test(r['court the Maya'].o),'"court the Maya" still courts the Maya',JSON.stringify(r['court the Maya']));
r=await plans('CAR',['sail through the Pillars of Heracles','sail west into the Ocean','explore the coast of Africa','make Syracuse ours','conquer Syracuse']);
for(const t of ['sail through the Pillars of Heracles','sail west into the Ocean','explore the coast of Africa'])ok(/Pliny, Natural History 2\.169/.test(r[t].adv+r[t].q)&&!/no coast to raid/.test(r[t].adv)&&(r[t].o||r[t].q),'"'+t+'" goes exploring west with the Hanno and Himilco note',JSON.stringify(r[t]));
ok(r['make Syracuse ours'].q===r['conquer Syracuse'].q&&/not at war with Syracuse/.test(r['make Syracuse ours'].q),'"make Syracuse ours" is a conquest',JSON.stringify(r['make Syracuse ours']));
r=await plans('CHU',['build a great wall']);
ok(r['build a great wall'].o==='fortify_city'&&/Fangcheng.*Zuo zhuan \(Duke Xi 4, 656 BCE\)/.test(r['build a great wall'].adv),'Chu\'s great wall cites the Fangcheng',JSON.stringify(r['build a great wall']));
r=await plans('QIN',['build a great wall']);
ok(r['build a great wall'].o==='fortify_city'&&/after 221 BCE/.test(r['build a great wall'].adv),'Qin\'s great wall says the empire\'s wall came later',JSON.stringify(r['build a great wall']));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G137 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
