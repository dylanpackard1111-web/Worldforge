// G181: Macedon. "support the Chalcidians against Athens" (Thucydides 1.57-58) and "ask Brasidas to come north" (4.79-83) were not
// understood; Methone is on the map as Athens' ally (IG I3 61); "pay off Sitalces" reads "the Odrysian kingdom".
// Run: node dev-tests/wf_g181_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('MAC');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')+(o.ally?':'+o.ally:'')).join(','),ch:(pl.choices||[]).map(c=>c.text).join('|'),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={ch:await plan('support the Chalcidians against Athens'),br:await plan('ask Brasidas to come north'),me:await plan('take back Methone'),si:await plan('pay off Sitalces')};
 const S=gameState;const add=(a,b2)=>{S.nations[a].diplomacy.allies=[...(S.nations[a].diplomacy.allies||[]),b2]};add('MAC','SPA');add('SPA','MAC');S.nations.MAC.diplomacy.atWarWith=[...S.nations.MAC.diplomacy.atWarWith,'ATH'];S.nations.ATH.diplomacy.atWarWith=[...S.nations.ATH.diplomacy.atWarWith,'MAC'];
 out.br2=await plan('ask Brasidas to come north');return out});
ok(r.ch.o===''&&/Thucydides 1\.57/.test(r.ch.a)&&/Athens/.test(r.ch.ch),'helping the Chalcidians: act against Athens',JSON.stringify(r.ch).slice(0,250));
ok(r.br.o===''&&/Thucydides 4\.79/.test(r.br.a)&&/alliance to Sparta/.test(r.br.ch),'Brasidas without an alliance: ally with Sparta first',JSON.stringify(r.br).slice(0,250));
ok(r.br2.o==='call_to_arms:ATH:SPA','Brasidas as Sparta\'s ally at war: call Sparta to arms',r.br2.o);
ok(/Methone is a place/.test(r.me.a)&&/IG I³ 61/.test(r.me.a)&&/stands with Athens/.test(r.me.a),'Methone stands with Athens',r.me.a.slice(0,200));
ok(/give the Odrysian kingdom\?/.test(r.si.a),'"How much should we give the Odrysian kingdom?"',r.si.a.slice(0,120));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G181 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
