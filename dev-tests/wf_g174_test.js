// G174: Athens and Sparta talking. "why did you start this war?" got the levy figures: it now gets the war's reason, and Sparta adds its
// last words before the war (Thucydides 1.139); Athens speaking to a Spartan player gives Pericles' answer (1.144). "repeal the Megarian
// decree" was not understood: at peace it is a custom action toward Sparta; at war it can only come with peace (Thucydides 1.67, 1.139-144).
// Run: node dev-tests/wf_g174_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;
 const say=async(to,t)=>{const pl=await wfAncientMakePlan(t,'chat:'+to);return String(wfAncientChatReply(to,pl)?.text||wfAncientChatReply(to,pl)||'')};
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),ch:(pl.choices||[]).map(c=>c.text).join('|'),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 wfAncientCreateCampaign('ATH');const out={why:await say('SPA','why did you start this war?'),dec:await plan('repeal the Megarian decree')};
 const S=gameState;S.nations.ATH.diplomacy.atWarWith=S.nations.ATH.diplomacy.atWarWith.filter(x=>x!=='SPA');S.nations.SPA.diplomacy.atWarWith=S.nations.SPA.diplomacy.atWarWith.filter(x=>x!=='ATH');(S.wars||[]).forEach(w=>{if(w.sides.A.concat(w.sides.B).includes('SPA')&&w.sides.A.concat(w.sides.B).includes('ATH'))w.ended=true});
 out.decPeace=await plan('repeal the Megarian decree');
 wfAncientCreateCampaign('SPA');out.athWhy=await say('ATH','why are we at war?');
 wfAncientCreateCampaign('COR');out.cor=await say('ATH','why did you start this war?');return out});
ok(/Thucydides 1\.139/.test(r.why)&&/independent/.test(r.why),'Sparta explains the war with its last envoys\' words',r.why.slice(0,300));
ok(r.dec.o===''&&/Megarian|Megarians/.test(r.dec.a)&&/Make peace with Sparta/.test(r.dec.ch),'at war, repealing the decree comes with peace',JSON.stringify(r.dec).slice(0,250));
ok(r.decPeace.o==='custom_action:SPA','at peace, repealing the decree is a custom action toward Sparta',JSON.stringify(r.decPeace).slice(0,200));
ok(/Thucydides 1\.144/.test(r.athWhy)&&/arbitration/.test(r.athWhy),'Athens to a Spartan player: Pericles\' answer',r.athWhy.slice(0,300));
ok(/at war/.test(r.cor)&&!/1\.139|1\.144/.test(r.cor),'other pairs get the plain reason',r.cor.slice(0,200));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G174 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
