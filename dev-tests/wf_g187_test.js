// G187: Syracuse and Carthage. "call Hermocrates" names him general (Thucydides 4.58-65, 6.72-73); "drive X out of/from <place>" asks
// (war: march/raid/peace; peace: war/warn/envoys; Syracuse-Athens notes Thucydides 3.86). Himera is a site (Herodotus 7.165-167; Thucydides 7.1).
// Run: node dev-tests/wf_g187_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+(o.title?':'+o.title:'')).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||''),c:(pl.choices||[]).map(c=>c.text).join('|')}};
 wfAncientCreateCampaign('SYR');const out={her:await plan('call Hermocrates'),dr:await plan('drive the Athenians from Sicily')};
 wfAncientCreateCampaign('ATH');out.drW=await plan('drive the Spartans out of Attica');
 wfAncientCreateCampaign('CAR');out.him=await plan('attack Himera');return out});
ok(r.her.o==='appoint_general:Hermocrates'&&/Thucydides 4\.58/.test(r.her.a),'Syracuse: Hermocrates named general',JSON.stringify(r.her).slice(0,200));
ok(/not at war with Athens/.test(r.dr.a)&&/3\.86/.test(r.dr.a)&&/Declare war on Athens/.test(r.dr.c),'drive the Athenians from Sicily asks, with the 427 note',JSON.stringify(r.dr).slice(0,260));
ok(/^March the levy on Sparta/.test(r.drW.c),'at war, drive the Spartans out offers the march',r.drW.c);
ok(/Herodotus 7\.165/.test(r.him.a)&&!/involved there is Athens/.test(r.him.a),'Himera is on the map',r.him.a.slice(0,240));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G187 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
