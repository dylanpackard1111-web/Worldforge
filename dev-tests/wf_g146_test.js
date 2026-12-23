// G146: a war as Rome against Veii. "strike them", "hit them hard", "finish them off", "push on to Veii", "attack again" and "keep
// fighting" did nothing: they are an attack on the enemy. "storm the walls of Veii" with the levy at home was drafted and then refused
// when time advanced ("Your levy must be besieging Veii"): the plan now marches on Veii first and says why; when the levy is already on
// its way it says so; from a siege it is still an assault. Attack words about a land you are not at war with are left alone.
// Run: node dev-tests/wf_g146_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ROM');
 const os=[];for(const t of ['declare war on Veii']){const pl=await wfAncientMakePlan(t,'actions');for(const o of pl.orders||[])os.push(wfAncientFinishOrder(o))}Object.assign(gameState,resolveTurn(gameState,os));
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),adv:(pl.advice||[]).join(' ')}};
 const out={war:wfAtWar(gameState,'ROM','VEI')};for(const t of ['strike them','hit them hard','finish them off','push on to Veii','attack again','keep fighting','strike Carthage'])out[t]=await plan(t);
 out.home=await plan('storm the walls of Veii');
 const a=wfAncientArmy(gameState,'ROM');a.destination=wfHome('VEI');out.marching=await plan('storm the walls of Veii');
 a.destination=null;a.provinceId=wfHome('VEI');a.status='besieging';out.siege=await plan('storm the walls of Veii');return out});
ok(r.war,'Rome is at war with Veii');
for(const t of ['strike them','hit them hard','finish them off','push on to Veii','attack again','keep fighting'])ok(r[t].o==='march_levy:VEI','"'+t+'" attacks Veii',JSON.stringify(r[t]));
ok(r['strike Carthage'].o!=='march_levy:CAR'&&!/march_levy/.test(r['strike Carthage'].o),'"strike Carthage" (no war) is not turned into an attack',JSON.stringify(r['strike Carthage']));
ok(r.home.o==='march_levy:VEI'&&/walls can only be stormed from a siege, so your levy marches on Veii first/.test(r.home.adv),'"storm the walls" with the levy at home marches on Veii first and says why',JSON.stringify(r.home));
ok(r.marching.o===''&&/already marching on Veii/.test(r.marching.adv),'with the levy on its way, it says so and drafts nothing',JSON.stringify(r.marching));
ok(r.siege.o==='assault_city:VEI','from a siege, "storm the walls" is still an assault',JSON.stringify(r.siege));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G146 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
