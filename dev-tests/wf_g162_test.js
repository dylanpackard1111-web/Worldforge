// G162: Magadha play-test. The war question named "Peoples of the Ganges and Himalaya" mid-sentence: it now says "the peoples of the
// Ganges and Himalaya", and the odds line says "in the lands of the peoples of the Ganges, against their levy". Kashi (Varanasi), inside
// Magadha on this map, is understood as its own land ("take Kashi"). "build catapults" with no target is a military works order: Magadha's
// note cites the Bhagavati Sutra; Greek lands are told the catapult comes only in 399 BCE (Diodorus 14.42) and get rams and siege works.
// Run: node dev-tests/wf_g162_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),q:String(pl.question?.text||pl.question||''),adv:(pl.advice||[]).join(' '),nu:(pl.notUnderstood||[]).join(';'),title:pl.orders.map(o=>o.title||'').join('|')}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('MAG');
 const out={war:await plan('conquer the Vajjians'),att:await plan('attack the peoples of the Ganges'),kashi:await plan('take Kashi'),cat:await plan('build catapults')};
 wfAncientCreateCampaign('SPA');out.gcat=await plan('build catapults');return out});
ok(r.war.o===''&&/^You are not at war with the peoples of the Ganges and Himalaya\. Should we start a war/.test(r.war.q),'war question says "the peoples of the Ganges and Himalaya"',r.war.q);
ok(/in the lands of the peoples of the Ganges, against their levy on home ground/.test(r.att.adv),'odds line: "in the lands of the peoples of the Ganges, against their levy"',r.att.adv.slice(0,200));
ok(r.kashi.o===''&&/Kashi is already part of Magadha/.test(r.kashi.adv),'"take Kashi": Kashi is part of Magadha on this map',JSON.stringify(r.kashi));
ok(r.cat.o==='custom_action:'&&/siege engines/i.test(r.cat.title)&&/Bhagavati Sutra/.test(r.cat.adv),'Magadha "build catapults": siege engines (Bhagavati Sutra)',JSON.stringify(r.cat));
ok(r.gcat.o==='custom_action:'&&/Build rams and siege works/.test(r.gcat.title)&&/399 BCE \(Diodorus 14\.42\)/.test(r.gcat.adv)&&/Thucydides 2\.75/.test(r.gcat.adv),'Sparta "build catapults": no catapult before 399; rams and siege works',JSON.stringify(r.gcat));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G162 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
