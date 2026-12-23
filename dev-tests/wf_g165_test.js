// G165: Sparta's first year. "cut down their olive trees" at war was read as clearing forest for new farmland: cutting or burning a named
// enemy's trees, vines or crops is now a raid on its fields (Thucydides 2.19-20 for the Peloponnesians in Attica); at peace it asks about
// war; "cut down the forests" still clears farmland. For Greeks "the Great King", "the Persian king" and "ask the King for gold" mean
// Persia, while "the king leads the army" is still your own king.
// Run: node dev-tests/wf_g165_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),q:String(pl.question?.text||pl.question||''),adv:(pl.advice||[]).join(' ')}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('SPA');
 const out={};for(const [k,t] of Object.entries({olive:'cut down their olive trees',vines:'burn the vines of Attica',forest:'cut down the forests',argos:'cut down the olive trees of Argos',gold:'ask the King for gold',gk:'send envoys to the Great King',own:'the king leads the army to Athens'}))out[k]=await plan(t);return out});
ok(r.olive.o==='raid_fields:ATH'&&/Thucydides 2\.19/.test(r.olive.adv),'"cut down their olive trees" raids Athens\' fields',JSON.stringify(r.olive));
ok(r.vines.o==='raid_fields:ATH','"burn the vines of Attica" raids Athens',JSON.stringify(r.vines));
ok(/^build_irrigation/.test(r.forest.o),'"cut down the forests" still clears farmland',JSON.stringify(r.forest));
ok(r.argos.o===''&&/^You are not at war with Argos\. Laying waste its fields means war/.test(r.argos.q),'at peace with Argos: the war question',JSON.stringify(r.argos));
ok(r.gold.o==='improve_relations:PER'&&r.gk.o==='improve_relations:PER','"the King" / "the Great King" mean Persia',JSON.stringify([r.gold,r.gk]));
ok(r.own.o==='march_levy:ATH','"the king leads the army to Athens" is your own king marching',JSON.stringify(r.own));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G165 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
