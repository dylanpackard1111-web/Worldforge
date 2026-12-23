// G186: Thebes and Macedon. "hold the Boeotian league council" is a custom action (Thucydides 5.38, 4.91; Hellenica Oxyrhynchia);
// Macedon's capital answer notes the later move to Pella; Macedonian roads and forts cite Archelaus (Thucydides 2.100).
// Run: node dev-tests/wf_g186_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type).join(','),t:(pl.orders||[]).map(o=>o.title||'').join(','),x:(pl.orders||[]).map(o=>o.explanation||'').join(' '),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 wfAncientCreateCampaign('THE');const out={co:await plan('hold the Boeotian league council'),un:await plan('unite Boeotia'),pl:await plan('attack Plataea')};
 wfAncientCreateCampaign('MAC');out.cap=await plan('move the capital to Pella');out.rd=await plan('build roads and forts');
 wfAncientCreateCampaign('ATH');out.capA=await plan('move the capital to Piraeus');return out});
ok(r.co.t==='Convene the council of the Boeotians'&&/Thucydides 5\.38/.test(r.co.x),'Thebes: Boeotian council, attested',JSON.stringify(r.co).slice(0,240));
ok(/Theban leadership/.test(r.un.t),'unite Boeotia unchanged',r.un.t);
ok(r.pl.o==='raid_fields','attack Plataea unchanged',r.pl.o);
ok(/Pella/.test(r.cap.a)&&/Archelaus/.test(r.cap.a),'Macedon: capital note on Pella',r.cap.a);
ok(/Thucydides says Archelaus/.test(r.rd.x),'Macedon roads cite Archelaus',r.rd.x.slice(0,200));
ok(!/Pella/.test(r.capA.a),'other lands get no Pella note',r.capA.a);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G186 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
