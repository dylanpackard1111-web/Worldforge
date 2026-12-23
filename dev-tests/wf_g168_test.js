// G168: Carthage. "send Himilco to explore the north" went to the Getae: it is now the voyage west through the Pillars (Pliny NH 2.169).
// Motya and Panormus are on the map (Thucydides 6.2) and look to Carthage; "the Elymians" means Segesta. "send ships to Sardinia" at
// peace explains what the fleet does instead of "no coast to raid".
// Run: node dev-tests/wf_g168_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('CAR');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={him:await plan('send Himilco to explore the north'),mot:await plan('take Motya'),ely:await plan('make an alliance with the Elymians'),sar:await plan('send ships to Sardinia'),raid:await plan('raid the coast')};
 wfAncientCreateCampaign('SYR');out.syr=await plan('attack Motya');return out});
ok(/Natural History 2\.169/.test(r.him.a)&&!/Getae/.test(r.him.a)&&/west/.test(r.him.a),'Himilco goes west through the Pillars',JSON.stringify(r.him).slice(0,250));
ok(r.mot.o===''&&/already looks to Carthage/.test(r.mot.a)&&/Thucydides 6\.2/.test(r.mot.a),'Carthage: Motya is its own',r.mot.a.slice(0,200));
ok(/Segesta is a place/.test(r.ely.a),'"the Elymians" means Segesta',r.ely.a.slice(0,200));
ok(/guards your own waters/.test(r.sar.a)&&/no coast to raid/.test(r.raid.a),'ships at peace: sending vs raiding answers',r.sar.a+' | '+r.raid.a);
ok(/stands with Carthage/.test(r.syr.a),'Syracuse: Motya stands with Carthage',r.syr.a.slice(0,250));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G168 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
