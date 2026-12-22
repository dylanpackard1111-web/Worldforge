// G134: typed orders for peoples who live by gathering, fishing and hunting (Aboriginal Australians, the Jomon). Firing the grassland is
// field work; fish traps and weirs are lasting works; a corroboree, the songlines and rock paintings are ceremonies; rice or millet
// farming clears new fields (with a note that wet rice came to Japan with the Yayoi); obsidian and ochre are trade goods.
// Run: node dev-tests/wf_g134_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),title:(pl.orders||[])[0]?.title||'',q:pl.question||'',nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
let r=await plans('ABO',['burn the grass to make new growth','build fish traps','hold a corroboree','sing the songlines','paint the rocks','trade ochre with our neighbours']);
ok(r['burn the grass to make new growth'].o==='improve_harvest'&&/Burning the land in patches/.test(r['burn the grass to make new growth'].adv),'firing the grassland is field work',JSON.stringify(r['burn the grass to make new growth']));
ok(r['build fish traps'].o==='build_irrigation'&&/food grounds/.test(r['build fish traps'].adv),'fish traps are lasting works',JSON.stringify(r['build fish traps']));
ok(r['hold a corroboree'].o==='custom_action'&&/corroboree/.test(r['hold a corroboree'].title)&&r['sing the songlines'].title==='Sing the songlines'&&/Rock paintings/.test(r['paint the rocks'].title),'a corroboree, the songlines and rock paintings are ceremonies',JSON.stringify([r['hold a corroboree'],r['sing the songlines'],r['paint the rocks']]));
ok(/^propose_treaty:/.test(r['trade ochre with our neighbours'].o),'trading ochre with the neighbours still proposes trade',JSON.stringify(r['trade ochre with our neighbours']));
r=await plans('JOM',['raise rice','trade obsidian','grow millet']);
ok(r['raise rice'].o==='build_irrigation'&&/Yayoi/.test(r['raise rice'].adv),'rice for the Jomon clears land, with the Yayoi note',JSON.stringify(r['raise rice']));
ok(/one agreement for all goods/.test(r['trade obsidian'].q)&&r['grow millet'].o==='build_irrigation','obsidian is a trade good; millet clears new fields',JSON.stringify([r['trade obsidian'],r['grow millet']]));
r=await plans('ROM',['burn their fields']);
ok(!/improve_harvest/.test(r['burn their fields'].o),'"burn their fields" is not field work',JSON.stringify(r['burn their fields']));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G134 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
