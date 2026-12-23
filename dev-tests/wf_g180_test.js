// G180: Scythia. "raid the Thracians" said "not at war with Odrysian kingdom": names with kingdom/league/empire now take "the" (not
// "Thebes (Boeotian League)"). In a chat, "we can sell you grain" proposes trade (G166 covered other goods); "we have no grain" does not.
// Scythian archers sent to Athens note Athens' public Scythian archers (Andocides 3.5).
// Run: node dev-tests/wf_g180_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('SCY');
 const plan=async(t,w)=>{const pl=await wfAncientMakePlan(t,w||'actions');return {o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')+(o.treatyType?':'+o.treatyType:'')).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 return {raid:await plan('raid the Thracians'),the:wfWorldTheName('THE'),odr:wfWorldTheName('ODR'),per:wfWorldTheName('PER'),sell:await plan('we can sell you grain','chat:ATH'),none:await plan('we have no grain','chat:ATH'),arch:await plan('send archers to Athens')}});
ok(/not at war with the Odrysian kingdom/.test(r.raid.a),'"the Odrysian kingdom"',r.raid.a.slice(0,120));
ok(r.odr==='the Odrysian kingdom'&&!/^the /.test(r.the)&&!/^the /i.test(r.per),'only kingdom/league names gain "the"',[r.odr,r.the,r.per].join(' | '));
ok(r.sell.o==='propose_treaty:ATH:trade','chat: selling grain proposes trade',r.sell.o);
ok(r.none.o==='','chat: "we have no grain" is not an offer',r.none.o);
ok(r.arch.o==='improve_relations:ATH'&&/Andocides 3\.5/.test(r.arch.a),'Scythian archers to Athens: the note',r.arch.a.slice(-150));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G180 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
