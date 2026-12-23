// G173: Rome. "appoint a dictator" was read as elections: unnamed, it now offers the dictator of 431 (Aulus Postumius Tubertus, Livy
// 4.26-29); named ("appoint Cincinnatus dictator"), he leads the levy as general. Veii is told the office is Roman. "build a temple to
// Apollo" carries Livy 4.25/4.29 (vowed 433, dedicated 431).
// Run: node dev-tests/wf_g173_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ROM');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {orders:pl.orders||[],o:(pl.orders||[]).map(o=>o.type).join(','),ch:(pl.choices||[]).map(c=>c.text).join('|'),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={d:await plan('appoint a dictator'),n:await plan('appoint Cincinnatus dictator'),ap:await plan('build a temple to Apollo'),el:await plan('elect military tribunes')};
 out.ch2=out.d.ch?await plan(out.d.ch.split('|')[0]):null;out.nt=out.n.orders[0]?.title;out.pt=out.ch2?.orders[0]?.title;
 wfAncientCreateCampaign('VEI');out.vei=await plan('appoint a dictator');return out});
ok(r.d.o===''&&/Postumius Tubertus/.test(r.d.a)&&/Livy 4\.26/.test(r.d.a),'"appoint a dictator" offers Postumius Tubertus with the source',r.d.a.slice(0,200));
ok(r.ch2&&r.ch2.o==='appoint_general'&&/Postumius/.test(r.pt),'the choice appoints him as general',JSON.stringify(r.ch2).slice(0,200));
ok(r.n.o==='appoint_general'&&r.nt==='Cincinnatus','a named dictator leads the levy',JSON.stringify(r.n).slice(0,200));
ok(r.ap.o==='build_temple'&&/Livy 4\.25/.test(r.ap.a),'temple of Apollo with the source',r.ap.a.slice(0,200));
ok(/elections/.test(r.el.a),'military tribunes keep the elections answer',r.el.a.slice(0,120));
ok(r.vei.o===''&&/Roman office/.test(r.vei.a),'Veii: the dictatorship is Roman',r.vei.a.slice(0,150));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G173 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
