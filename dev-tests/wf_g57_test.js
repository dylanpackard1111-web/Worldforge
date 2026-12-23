// G57 (Sparta play-test, rules only, no AI): sending a named commander or the army, asking allies for ships, ultimatums about towns,
// helping allies and towns that are only map markers, and grain demands with no amount all get an order or a clear question.
// Run: node dev-tests/wf_g57_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const orders=[['send Brasidas against Athens',/^appoint_general,march_levy:ATH$/],['send the army to Athens',/^march_levy:ATH$/],['send our general to Athens',/^march_levy:ATH$/],
 ['help Corinth',/^march_levy:ATH$/],['protect Corinth from Athens',/^march_levy:ATH$/],['help Corinth against Argos',/^issue_warning:ARG$/],
 ['send a message to Corinth',/^improve_relations:COR$/],['send envoys to Corinth',/^improve_relations:COR$/],['send grain to Corinth',/^give_gift:COR$/],['demand grain from Athens',/^make_peace:ATH$/]];
const asks=[['send Brasidas to Thrace',/not at war with the Odrysian kingdom/,/March the levy on Athens/],['ask Persia for ships',/fleets are not lent/,/Build our own ships/],
 ['demand Athens free Aegina',/Thucydides 1\.139/,/Offer Athens peace/],['help the Mytileneans',/Mytilene is a place on the map/,/raid Athens/],['support the revolt of Mytilene',/Mytilene is a place on the map/,/March the levy on Athens/]];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async([os,as])=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('SPA');gameState.ui.guideOff=true;
 const out={};for(const t of [...os.map(x=>x[0]),...as.map(x=>x[0]),'ask Corinth for ships']){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:pl.checked.map(x=>x.order.type+(x.order.targetNation?':'+x.order.targetNation:'')).join(','),not:(pl.notUnderstood||[]).length,
  q:String(pl.question?.text||pl.question||''),c:(pl.choices||pl.question?.choices||[]).map(c=>c.label).join(' / '),adv:(pl.advice||[]).join(' '),gen:pl.checked.find(x=>x.order.type==='appoint_general')?.order?.title||''}}
 wfAncientUseScenario('sumer');wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('THE');gameState.ui.guideOff=true;
 for(const t of ['ask Sparta to invade Attica','ask Sparta for help','send horsemen to harass the Athenians','build more cavalry','ask Sparta for help against Argos']){const pl=await wfAncientMakePlan(t,'actions');out['T:'+t]={o:pl.checked.map(x=>x.order.type+(x.order.targetNation?':'+x.order.targetNation:'')).join(','),not:(pl.notUnderstood||[]).length,q:String(pl.question?.text||pl.question||''),adv:(pl.advice||[]).join(' ')}}
 localStorage.clear();wfAncientUseScenario('sumer');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;
 for(const t of ['send envoys to Umma','send 10 grain to Umma','demand grain from Umma']){const pl=await wfAncientMakePlan(t,'actions');out['S:'+t]={o:pl.checked.map(x=>x.order.type+(x.order.targetNation?':'+x.order.targetNation:'')).join(','),q:String(pl.question?.text||pl.question||'')}}
 return out},[orders,asks]);
for(const [t,re] of orders)ok(re.test(r[t].o)&&!r[t].not,`“${t}” → ${r[t].o}`,JSON.stringify(r[t]));
ok(r['send Brasidas against Athens'].gen==='Brasidas','the named commander is appointed as typed',r['send Brasidas against Athens'].gen);
for(const [t,qre,cre] of asks)ok(qre.test(r[t].q)&&cre.test(r[t].c),`“${t}” asks a clear question`,JSON.stringify(r[t]));
ok(/already fights Athens/.test(r['ask Corinth for ships'].adv)&&!r['ask Corinth for ships'].q,'asking a warring ally for ships explains its fleet already fights',JSON.stringify(r['ask Corinth for ships']));
ok(r['S:send envoys to Umma'].o==='improve_relations:UMM'&&r['S:send 10 grain to Umma'].o==='give_gift:UMM','Sumer “send” orders are unchanged',JSON.stringify([r['S:send envoys to Umma'],r['S:send 10 grain to Umma']]));
ok(/How much tribute/.test(r['S:demand grain from Umma'].q),'a grain demand with no amount asks how much',JSON.stringify(r['S:demand grain from Umma']));
ok((r['T:ask Sparta to invade Attica'].o==='call_to_arms:ATH'||(!r['T:ask Sparta to invade Attica'].o&&/^Sparta already fights beside you against Athens/.test(r['T:ask Sparta to invade Attica'].q)))/* G156 */,'Thebes: asking Sparta to invade never marches on Sparta',JSON.stringify(r['T:ask Sparta to invade Attica']));
ok((r['T:ask Sparta for help'].o==='call_to_arms:ATH'||(!r['T:ask Sparta for help'].o&&/^Sparta already fights beside you against Athens/.test(r['T:ask Sparta for help'].q)))/* G156 */,'Thebes: “ask Sparta for help” is a call for help, not a march',JSON.stringify(r['T:ask Sparta for help']));
ok(r['T:send horsemen to harass the Athenians'].o==='march_levy:ATH','Thebes: horsemen are troops, not a commander’s name',JSON.stringify(r['T:send horsemen to harass the Athenians']));
ok(r['T:build more cavalry'].o==='raise_levy'&&!r['T:build more cavalry'].not,'Thebes: cavalry words raise the levy',JSON.stringify(r['T:build more cavalry']));
ok(/not at war with Argos/.test(r['T:ask Sparta for help against Argos'].q),'asking an ally to fight a power you are at peace with asks first',JSON.stringify(r['T:ask Sparta for help against Argos']));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG57 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
