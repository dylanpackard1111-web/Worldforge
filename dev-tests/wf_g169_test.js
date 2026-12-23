// G169: Thebes. "besiege Plataea" asked a bare question: besieging or seizing a town that stands with an enemy now explains the two
// things the game can do, raid that enemy's fields or march on it, with the history (Plataea 429-427: Thucydides 2.71-78, 3.52-68). Oropus is on the map (Thucydides 2.23, 8.60). "unite Boeotia"
// is a custom action for the Boeotian League (Thucydides 4.91).
// Run: node dev-tests/wf_g169_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('THE');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {orders:pl.orders||[],ch:(pl.choices||[]).map(c=>c.text).join('|'),o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={pl:await plan('besiege Plataea'),or:await plan('take Oropus'),bo:await plan('unite Boeotia'),at:await plan('attack Plataea')};
 out.raid=await plan('Raid the fields of Athens');out.chk=out.bo.orders[0]?wfAncientCheckOrder(gameState,'THE',{nationId:'THE',...out.bo.orders[0]},wfAncientNewReserved()):'none';out.bt=out.bo.orders[0]?.title;return out});
ok(r.pl.o===''&&/stands with Athens/.test(r.pl.a)&&/Thucydides 2\.71/.test(r.pl.a)&&/Raid the fields of Athens/.test(r.pl.ch)&&/March the levy on Athens/.test(r.pl.ch),'"besiege Plataea": raid or march on Athens, with the source',JSON.stringify(r.pl).slice(0,300));
ok(r.raid.o==='raid_fields:ATH','the raid choice is an order',r.raid.o);
ok(r.or.o===''&&/Oropus is a place/.test(r.or.a)&&/stands with Athens/.test(r.or.a),'"take Oropus": Oropus stands with Athens',r.or.a.slice(0,200));
ok(r.chk===null,'the Boeotian League order passes the checks',JSON.stringify(r.chk));
ok(/^custom_action/.test(r.bo.o)&&/Boeotian League/.test(r.bt)&&/Thucydides 4\.91/.test(r.bo.a),'"unite Boeotia": the Boeotian League',r.bo.a.slice(0,200));
ok(r.at.o==='raid_fields:ATH','"attack Plataea" still raids the fields of Athens',r.at.o);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G169 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
