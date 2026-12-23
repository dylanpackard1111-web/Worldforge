// G148: a year as Athens in the first year of the war. "invade the Megarid" (Thucydides 2.31) asked a question instead of raiding
// Megara's fields like "raid the Megarid"; "besiege Megara" still asks. "hold a funeral for the fallen" did nothing: it is a public
// funeral for the war dead with Thucydides' note on Pericles' funeral oration (2.34-46). The harvest under siege said "brings 21.6
// grain into the storehouses … besiegers carry off 21.6 grain", which read as if the harvest was lost: it now says "as much again".
// Run: node dev-tests/wf_g148_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')+(o.title?':'+o.title:'')).join(','),adv:(pl.advice||[]).join(' '),q:pl.question||'',ex:pl.orders.map(o=>wfAncientFinishOrder(o).explanation||'').join(' ')}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ATH');
 const out={inv:await plan('invade the Megarid'),bes:await plan('besiege Megara'),fun:await plan('hold a funeral for the fallen'),ora:await plan('give a funeral oration')};
 const texts=[];for(let m=0;m<2;m++){const os=[];if(m===0)for(const t of ['stay behind the long walls']){const pl=await wfAncientMakePlan(t,'actions');for(const o of pl.orders||[])os.push(wfAncientFinishOrder(o))}
  Object.assign(gameState,resolveTurn(gameState,os));for(const e of gameState.lastTurnEvents)if(e.type==='harvest')texts.push(e.text)}
 out.harv=texts;wfAncientCreateCampaign('QIN');out.qin=await plan('hold a funeral for the fallen');return out});
ok(r.inv.o==='raid_fields:SPA'&&/raids the fields of Sparta, whose ally it is/.test(r.inv.adv),'"invade the Megarid" raids the fields of Sparta, whose ally Megara is',JSON.stringify(r.inv));
ok(!r.bes.o&&/Megara is a place on the map/.test(r.bes.q),'"besiege Megara" still asks what to do',JSON.stringify(r.bes));
ok(r.fun.o==='custom_action::Public funeral for the war dead'&&/Pericles spoke the funeral oration \(Thucydides 2\.34/.test(r.fun.ex),'"hold a funeral for the fallen" is a public funeral with the Thucydides note',JSON.stringify(r.fun).slice(0,400));
ok(r.ora.o==='custom_action::Public funeral for the war dead','"give a funeral oration" is the same action',JSON.stringify(r.ora));
ok(r.qin.o==='custom_action::Funeral rites for the fallen'&&!/Thucydides|Pericles/.test(r.qin.ex),'Qin holds funeral rites without the Athenian note',JSON.stringify(r.qin).slice(0,300));
ok(r.harv.some(t=>/Sparta's besiegers carry off as much again from the fields \(50% of the crop\)/.test(t)),'the siege harvest says the besiegers carry off as much again',JSON.stringify(r.harv));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G148 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
