// G150: a year as Sparta. "summon the Peloponnesian League" did nothing: it calls the allies to the war (Thucydides 1.119-125), or
// says they already fight beside you. "free the helots to fight" asked which war: armed helots count as levy (Brasidas' 700 helots,
// Thucydides 4.80, freed later: 5.34). "keep the helots down" is an internal action with the Ithome note (Thucydides 1.101-103).
// Run: node dev-tests/wf_g150_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')+(o.title?':'+o.title:'')).join(','),adv:(pl.advice||[]).join(' '),q:pl.question||'',ex:pl.orders.map(o=>wfAncientFinishOrder(o).explanation||'').join(' ')}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('SPA');
 const out={league:await plan('summon the Peloponnesian League'),free:await plan('free the helots to fight'),keep:await plan('keep the helots down')};
 wfAncientCreateCampaign('ATH');out.idle=(gameState.nations.ATH.diplomacy.allies||[]).filter(a=>!wfAtWar(gameState,a,'SPA'));out.ath=await plan('summon our allies');return out});
ok(r.league.o===''&&/already fight beside you against Athens/.test(r.league.adv)&&/Thucydides 1\.119/.test(r.league.adv),'Sparta: the League already fights beside you (with the congress note)',JSON.stringify(r.league));
ok(r.free.o==='raise_levy:'&&/Thucydides 4\.80, 5\.34/.test(r.free.adv),'"free the helots to fight" raises the levy with Brasidas\' helots',JSON.stringify(r.free));
ok(r.keep.o==='custom_action::Keep watch over the helots'&&/Ithome/.test(r.keep.ex),'"keep the helots down" watches the helots with the Ithome note',JSON.stringify(r.keep).slice(0,300));
ok(r.idle.length>0&&r.ath.o==='call_to_arms:SPA'&&!/Thucydides 1\.119/.test(r.ath.adv),'Athens with an ally not yet at war: "summon our allies" is a call to arms against Sparta',JSON.stringify(r.ath)+' idle '+r.idle);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G150 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
