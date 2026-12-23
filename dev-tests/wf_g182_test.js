// G182: the Etruscans and the Celts. "unite the twelve cities" is a custom action with the shrine of Voltumna (Livy 4.23-25);
// "cross the Alps" explains that peoples don't move and offers a raid, with Livy 5.34-35 and Polybius 2.17.
// Run: node dev-tests/wf_g182_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {orders:pl.orders||[],o:(pl.orders||[]).map(o=>o.type).join(','),ch:(pl.choices||[]).map(c=>c.text).join('|'),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 wfAncientCreateCampaign('ETR');const out={un:await plan('unite the twelve cities'),war:await plan('call the league to war against Rome')};out.chk=out.un.orders[0]?wfAncientCheckOrder(gameState,'ETR',{nationId:'ETR',...out.un.orders[0]},wfAncientNewReserved()):'none';
 wfAncientCreateCampaign('CEL');out.alps=await plan('cross the Alps');out.pick=out.alps.ch?await plan(out.alps.ch.split('|')[0]):null;return out});
ok(r.un.o==='custom_action'&&/Voltumna/.test(r.un.a)&&/Livy 4\.23/.test(r.un.a)&&r.chk===null,'twelve cities: custom action at home with the source',JSON.stringify([r.un.a.slice(0,100),r.chk]));
ok(!/Voltumna/.test(r.war.a),'calling the league to war is not the league-meeting answer',r.war.a.slice(0,150));
ok(r.alps.o===''&&/Livy puts the first crossing/.test(r.alps.a)&&/Polybius/.test(r.alps.a)&&/Raid/.test(r.alps.ch),'cross the Alps: raid choice with the sources',JSON.stringify(r.alps).slice(0,250));
ok(r.pick&&(/Raiding their lands means war/.test(r.pick.a)||/raid/.test(r.pick.o)),'the raid choice reaches the raid rule',JSON.stringify(r.pick).slice(0,150));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G182 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
