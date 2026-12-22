// G123: play-test of the Britons, the Austronesian peoples, Kuru and the Nok. Clearing forest and new farms are new farmland in every land;
// "the Phoenicians" are Carthage to western lands and Persia's Phoenician cities to eastern ones; druids sent to Gaul go in friendship (not war);
// henges are temple works with a note that they belong to a far earlier age; Armorica is a name for its people; explorers can seek new
// islands; canoes, settling new islands, brahmins and clay figures are orders; "Pañcāla" leaves no stray letters; Austronesian seafarers
// can reach East Asia (Taiwan jade reached the Philippines and Vietnam in this age); plural peoples get plural verbs in these answers.
// Run: node dev-tests/wf_g123_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),q:pl.question||'',c:(pl.choices||[]).map(c=>c.text),nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
const n=await plans('NOK',['clear the forest for farms','cut down the forest','new farms','make terracotta figures','burn their fields']);
ok(['clear the forest for farms','cut down the forest','new farms'].every(t=>n[t].o==='build_irrigation'&&!n[t].nu),'clearing forest and new farms are new farmland, with no words over',JSON.stringify(n));
ok(n['make terracotta figures'].titles==='Clay figures and sculptures'&&/fired-clay/.test(n['make terracotta figures'].adv),'Nok clay figures are an order, with the note',JSON.stringify(n['make terracotta figures']));
ok(n['burn their fields'].o!=='build_irrigation','burning their fields is never farm work',JSON.stringify(n['burn their fields']));
const br=await plans('BRI',['trade tin with the Phoenicians','send druids to Gaul','build a henge','sail to Armorica']);
ok(/propose_treaty:CAR/.test(br['trade tin with the Phoenicians'].o),'to the Britons the Phoenicians are Carthage',JSON.stringify(br['trade tin with the Phoenicians']));
ok(br['send druids to Gaul'].o==='custom_action:CEL'&&/friendly mission/.test(br['send druids to Gaul'].adv)&&!/declare_war|march/.test(br['send druids to Gaul'].o),'druids sent to Gaul go in friendship',JSON.stringify(br['send druids to Gaul']));
ok(br['build a henge'].o==='build_temple'&&/3000 and 1500 BCE/.test(br['build a henge'].adv),'a henge is temple works, with the note on its age',JSON.stringify(br['build a henge']));
ok(/ARM/.test(br['sail to Armorica'].o)&&!br['sail to Armorica'].q,'Armorica is read as the Armorican peoples',JSON.stringify(br['sail to Armorica']));
const at=await plans('ATH',['trade with the Phoenicians']);
ok(/PER/.test(at['trade with the Phoenicians'].o),'to Athens the Phoenicians are the Persian King\'s cities',JSON.stringify(at));
const au=await plans('AUN',['sail east to find new islands','build outrigger canoes','settle new islands','trade with the Dong Son','explore']);
ok(/east/.test(au['sail east to find new islands'].adv+au['sail east to find new islands'].q)&&!/build_ships/.test(au['sail east to find new islands'].o),'sailing east to find islands is exploring, not shipbuilding',JSON.stringify(au['sail east to find new islands']));
ok(au['build outrigger canoes'].titles==='Canoes for fishing and travel'&&au['settle new islands'].o==='build_irrigation','canoes and new island settlements are orders',JSON.stringify([au['build outrigger canoes'],au['settle new islands']]));
ok(!/across the ocean/.test(au['trade with the Dong Son'].adv)&&/have no contact/.test(au['trade with the Dong Son'].q+au['trade with the Dong Son'].adv)&&/do not know yet/.test(au['explore'].q),'Austronesians can reach East Asia (far, envoys first), with plural verbs',JSON.stringify([au['trade with the Dong Son'],au['explore'].q]));
const ku=await plans('KUR',['consult the brahmins','make war on Pañcāla']);
ok(ku['consult the brahmins'].o==='custom_action','consulting the brahmins is an order',JSON.stringify(ku['consult the brahmins']));
ok(/declare_war:PAN2/.test(ku['make war on Pañcāla'].o)&&!ku['make war on Pañcāla'].nu,'"Pañcāla" leaves no stray letters',JSON.stringify(ku['make war on Pañcāla']));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G123 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
