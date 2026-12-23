// G158: Macedon play-test. "send timber to Athens" did nothing: goods sent to a named land at peace now go as envoys with gifts (the
// Macedonian timber note cites Thucydides 4.108 and IG I3 89, date debated); "buy timber" still buys timber. "fight the Lyncestians" as
// Macedon threatened war on Athens: the upland kingdoms are part of Macedon on this map, so the answer explains that (Thucydides 2.99,
// 4.79, 4.83). Marker towns point to the power their note names ("Potidaea ... revolt from Athens" -> Athens), and Olynthus is on the
// map, found also by "the Chalcidians" (Thucydides 1.58).
// Run: node dev-tests/wf_g158_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),q:String(pl.question?.text||pl.question||''),adv:(pl.advice||[]).join(' '),nu:(pl.notUnderstood||[]).length}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('MAC');
 return {tim:await plan('send timber to Athens'),buy:await plan('buy timber'),wine:await plan('give wine to Corinth'),lyn:await plan('fight the Lyncestians'),pot:await plan('take Potidaea'),chal:await plan('attack the Chalcidians')}});
ok(r.tim.o==='improve_relations:ATH'&&/gifts of timber/.test(r.tim.adv)&&/Thucydides 4\.108/.test(r.tim.adv)&&/IG I³ 89, is of debated date/.test(r.tim.adv),'"send timber to Athens" sends envoys with gifts, with the timber note',JSON.stringify(r.tim));
ok(r.buy.o==='buy_timber:','"buy timber" still buys timber',JSON.stringify(r.buy));
ok(r.wine.o==='improve_relations:COR','"give wine to Corinth" is a gift',JSON.stringify(r.wine));
ok(r.lyn.o===''&&/^The upland kingdoms \(Lyncestis, Elimiotis, Orestis\) are counted as part of Macedon/.test(r.lyn.q)&&/Thucydides 2\.99, 4\.79, 4\.83/.test(r.lyn.q)&&!/Athens/.test(r.lyn.q),'"fight the Lyncestians" explains Upper Macedonia, no war on Athens',JSON.stringify(r.lyn));
ok(/^Potidaea is a place on the map.*The power involved there is Athens\./.test(r.pot.q),'"take Potidaea" points to Athens, not Thebes',r.pot.q);
ok(/^Olynthus is a place on the map.*Thucydides 1\.58\)\. The power involved there is Athens\./.test(r.chal.q),'"attack the Chalcidians" finds Olynthus (Thucydides 1.58)',r.chal.q);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G158 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
