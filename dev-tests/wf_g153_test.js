// G153: a year as the Scythians. "send horse archers against the Getae" was read as drilling the levy: sending fighters against a
// land is a march at war, or the war question at peace. "move to winter pastures" did nothing: herders move to new pastures.
// "make blood brotherhood with Macedon" did nothing: an oath of peace (Herodotus 4.70). "send the army to help Macedon" said
// "marching there means war" on Macedon: it now asks how to help, like "help Macedon".
// Run: node dev-tests/wf_g153_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')+(o.title?':'+o.title:'')).join(','),adv:(pl.advice||[]).join(' '),q:pl.question||''}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('SCY');
 const out={ha:await plan('send horse archers against the Getae'),pa:await plan('move to winter pastures'),bb:await plan('make blood brotherhood with Macedon'),hp:await plan('send the army to help Macedon'),tr:await plan('train horse archers')};
 const pl=await wfAncientMakePlan('declare war on the Getae','actions');Object.assign(gameState,resolveTurn(gameState,pl.orders.map(o=>wfAncientFinishOrder(o))));out.war=wfAtWar(gameState,'SCY','GET');out.ha2=await plan('send horse archers against the Getae');return out});
ok(r.ha.o===''&&/You are not at war with (the )?Getae\. Sending the levy against (it|them) means war/.test(r.ha.q),'at peace, horse archers against the Getae asks about war (not a drill)',JSON.stringify(r.ha));
ok(r.war&&r.ha2.o==='march_levy:GET','at war, horse archers against the Getae march on them',JSON.stringify(r.ha2));
ok(r.pa.o==='custom_action::Move the herds to new pastures','"move to winter pastures" moves the herds',JSON.stringify(r.pa));
ok(r.bb.o==='propose_pact:MAC'&&/Herodotus \(4\.70\)/.test(r.bb.adv),'blood brotherhood with Macedon is an oath of peace with the Herodotus note',JSON.stringify(r.bb));
ok(r.hp.o===''&&/Macedon is not your ally\. How should we help it\?/.test(r.hp.q),'"send the army to help Macedon" asks how to help',JSON.stringify(r.hp));
ok(/raise_levy|custom_action/.test(r.tr.o)&&!/march/.test(r.tr.o),'"train horse archers" is still training, not a march',JSON.stringify(r.tr));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G153 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
