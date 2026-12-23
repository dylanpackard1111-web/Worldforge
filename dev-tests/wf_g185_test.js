// G185: Argos. Epidaurus and Phlius are on the map as allies of Sparta (Thucydides 2.56, 5.53-56, 5.115, 6.105); attacking a town at peace
// offers the war it needs. "train the thousand picked men" is the Argive Thousand (Thucydides 5.67; Diodorus 12.75).
// Run: node dev-tests/wf_g185_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),t:(pl.orders||[]).map(o=>o.title||'').join(','),x:(pl.orders||[]).map(o=>o.explanation||'').join(' '),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||''),c:(pl.choices||[]).map(c=>c.text).join('|')}};
 wfAncientCreateCampaign('ARG');const out={ep:await plan('attack Epidaurus'),ph:await plan('raid Phlius'),th:await plan('train the thousand picked men'),dr:await plan('drill the levy'),env:await plan('send envoys to Epidaurus')};
 wfAncientCreateCampaign('ATH');out.athEp=await plan('attack Epidaurus');return out});
ok(/Thucydides 2\.56/.test(r.ep.a)&&/^Declare war on Sparta and march the levy on Sparta/.test(r.ep.c),'Argos: attacking Epidaurus offers war on Sparta first',JSON.stringify(r.ep).slice(0,260));
ok(/Phlius/.test(r.ph.a)&&/Declare war on Sparta/.test(r.ph.c),'Phlius stands with Sparta',JSON.stringify(r.ph).slice(0,200));
ok(!/Declare war/.test(r.env.c),'peaceful words about a town do not offer war',r.env.c);
ok(r.athEp.o==='raid_fields:SPA','Athens at war raids Sparta\'s fields at Epidaurus',r.athEp.o);
ok(r.th.t==='Train the Thousand picked men'&&/Thucydides 5\.67/.test(r.th.x),'the Argive Thousand, attested',JSON.stringify(r.th).slice(0,240));
ok(r.dr.t==='Drill the levy','plain drill is unchanged',r.dr.t);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G185 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
