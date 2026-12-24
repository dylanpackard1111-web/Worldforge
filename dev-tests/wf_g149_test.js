// G149: a year as Carthage. "send Himilco to explore the northern ocean" asked which way (only "the ocean" and "northward" were read):
// "northern" is north, and the northern Ocean is the Atlantic way past the Pillars, with Pliny's note on Himilco. "build a cothon
// harbour" says that Carthage's round war harbour as excavated is 2nd century BCE, not 431. Rites to Baal Hammon get the tophet note.
// Run: node dev-tests/wf_g149_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),adv:(pl.advice||[]).join(' '),q:pl.question||'',ex:pl.orders.map(o=>wfAncientFinishOrder(o).explanation||'').join(' ')}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('CAR');
 return {him:await plan('send Himilco to explore the northern ocean'),nl:await plan('explore the northern lands'),nw:await plan('explore northward'),cot:await plan('build a cothon harbour'),har:await plan('build a harbour'),baal:await plan('sacrifice to Baal Hammon')}});
ok(/^improve_relations:/.test(r.him.o)&&!r.him.q&&/Himilco's to the north \(Pliny, Natural History 2\.169/.test(r.him.adv),'"explore the northern ocean" sends explorers past the Pillars with the Himilco note',JSON.stringify(r.him).slice(0,300));
ok(r.him.o==='improve_relations:CON','the northern Ocean way reaches the Celtici and Conii of the Atlantic coast first',r.him.o);
ok(r.nl.o&&r.nl.o===r.nw.o&&!r.nl.q,'"the northern lands" reads as north, like "northward"',r.nl.o+' / '+r.nw.o+' '+r.nl.q);
ok(r.cot.o==='build_ships:'&&/round war harbour \(the cothon\).*2nd century BCE/.test(r.cot.adv)&&!/cothon/.test(r.har.adv),'a cothon harbour carries the dating note; a plain harbour does not',r.cot.adv);
ok(/tophet/.test(r.baal.ex)&&/Baal Hammon and Tanit/.test(r.baal.ex),'rites to Baal Hammon carry the tophet note',r.baal.ex.slice(0,300));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G149 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
