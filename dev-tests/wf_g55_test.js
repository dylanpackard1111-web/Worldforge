// G55 (Athens phrase play-test, rules only, no AI): everyday Greek-war phrases turn into orders or plain advice instead of "I couldn't turn that into an order".
// Run: node dev-tests/wf_g55_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const cases=[
 ['raid the Peloponnese with our fleet',/^sea_raid:SPA$/],['sail around the Peloponnese and burn their farms',/^sea_raid:SPA$/],
 ['call our allies to arms',/^call_to_arms:SPA$/],['ask Corcyra to join the war',/^call_to_arms:SPA$/],
 ['offer Sparta peace',/^make_peace:SPA$/],['raise more hoplites',/^raise_levy$/],['recruit hoplites',/^raise_levy$/],
 ['send grain to Corcyra',/^give_gift:CRC$/],['ask the Great King for gold',/^improve_relations:PER$/],['send envoys to Persia to ask for money',/^improve_relations:PER$/],
 ['fortify the Piraeus',/^fortify_city$/],['build a temple to Athena',/^build_temple$/]];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async(cs)=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;
 const out={};for(const [t] of cs){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:pl.checked.map(x=>x.order.type+(x.order.targetNation?':'+x.order.targetNation:'')).join(','),not:(pl.notUnderstood||[]).length,q:!!pl.question}}
 for(const t of ['stay behind the long walls','raise the tribute from the allies','march on Megara','besiege Potidaea']){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:pl.checked.map(x=>x.order.type).join(','),not:(pl.notUnderstood||[]).length,q:pl.question?String(pl.question.text||pl.question):'',adv:(pl.advice||[]).join(' ')}}
 return out},cases);
for(const [t,re] of cases)ok(re.test(r[t].o)&&!r[t].not,`“${t}” → ${r[t].o}`,JSON.stringify(r[t]));
ok(/stays inside the walls/.test(r['stay behind the long walls'].adv)&&!r['stay behind the long walls'].not,'“stay behind the long walls” is understood',JSON.stringify(r['stay behind the long walls']));
ok(/tribute/.test(r['raise the tribute from the allies'].adv)&&!r['raise the tribute from the allies'].q,'raising the allies’ tribute gets a plain explanation',JSON.stringify(r['raise the tribute from the allies']));
ok(/Megara is a place on the map/.test(r['march on Megara'].q)&&/Potidaea is a place on the map/.test(r['besiege Potidaea'].q),'a town that is only a marker points to the nearest power',JSON.stringify([r['march on Megara'].q.slice(0,120),r['besiege Potidaea'].q.slice(0,120)]));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG55 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
