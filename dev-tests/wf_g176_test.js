// G176: Qin. "march east through the Hangu pass" was not understood: a march by direction with no land named now asks about the nearest
// lands that way, and each choice is a real order. "move the capital to Yueyang" adds Qin's later moves (383 and 350 BCE: Shiji 5).
// Run: node dev-tests/wf_g176_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('QIN');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),ch:(pl.choices||[]).map(c=>c.text),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={e:await plan('march east through the Hangu pass'),cap:await plan('move the capital to Yueyang')};out.pick=out.e.ch[0]?await plan(out.e.ch[0]):null;
 wfAncientCreateCampaign('ATH');out.ath=await plan('march north');out.exp=await plan('send explorers north');return out});
ok(r.e.o===''&&/To the east of you/.test(r.e.a)&&/Jin/.test(r.e.a)&&/Hangu/.test(r.e.a),'Qin marching east: asks about Jin, with the Hangu pass',r.e.a.slice(0,200));
ok(r.pick&&/declare_war:JIN/.test(r.pick.o)&&/march_levy:JIN/.test(r.pick.o),'the choice declares war and marches',JSON.stringify(r.pick).slice(0,150));
ok(/Yueyang in 383/.test(r.cap.a)&&/Shiji 5/.test(r.cap.a),'Qin capital note',r.cap.a.slice(0,250));
ok(/To the north of you/.test(r.ath.a)&&/Thebes/.test(r.ath.a),'Athens marching north: Thebes first',r.ath.a.slice(0,150));
ok(!/To the north of you/.test(r.exp.a),'explorers keep their own answer',r.exp.a.slice(0,150));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G176 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
