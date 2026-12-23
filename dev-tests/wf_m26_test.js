// Milestone 26: more everyday orders read by the built-in parser (caravans, storehouses, steles, tax relief, "all cities", the Gu'edena, vassals, population, "prepare for war").
// Run: node dev-tests/wf_m26_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const read=ph=>p.evaluate(ph=>{const F=wfAncientFacts(gameState);return Object.fromEntries(ph.map(t=>{const x=wfAncientRulesInterpret(t,F);return [t,{o:x.orders.map(o=>o.type+(o.treatyType?'/'+o.treatyType:'')+(o.targetNation?'@'+o.targetNation:'')+(o.category?' '+o.category:'')+(o.title?' "'+o.title+'"':'')).join(','),q:x.question||'',c:(x.choices||[]).map(c=>c.text)}]}))},ph);
let r=await read(['Send a merchant caravan to Ur','Build a granary','Lower taxes','Raise a stele to celebrate','Hire scribes to record our deeds']);
ok(r['Send a merchant caravan to Ur'].o==='custom_action@UR diplomacy "Merchant caravan to Ur"','a caravan to Ur is a diplomatic creative action',r['Send a merchant caravan to Ur'].o);
ok(/New storehouses/.test(r['Build a granary'].o)&&/Relief for the households/.test(r['Lower taxes'].o),'granary and tax relief become creative actions',JSON.stringify([r['Build a granary'],r['Lower taxes']]));
ok(/stele recording/.test(r['Raise a stele to celebrate'].o)&&/Scribes record/.test(r['Hire scribes to record our deeds'].o),'steles and scribes become creative actions');
r=await read(['Trade with everyone','Improve relations with all cities']);
ok(/^(propose_treaty\/trade@\w+,?){4}$/.test(r['Trade with everyone'].o)&&!/UMM/.test(r['Trade with everyone'].o),'"trade with everyone" proposes trade to the four friendliest cities, not hostile Umma',r['Trade with everyone'].o);
ok(/^(improve_relations@\w+,?){3}$/.test(r['Improve relations with all cities'].o),'"improve relations with all cities" sends envoys to three cities',r['Improve relations with all cities'].o);
r=await read(["Take back the Gu'edena","Make Umma our vassal","Grow our population","Prepare for war"]);
ok(/already hold/.test(r["Take back the Gu'edena"].q),'asking to take the Gu\'edena while holding it says so',r["Take back the Gu'edena"].q);
await p.evaluate(()=>{gameState.borderFields.GUEDENA.holder='UMM'});r=await read(["Take back the Gu'edena"]);
ok(/held by Umma/.test(r["Take back the Gu'edena"].q)&&r["Take back the Gu'edena"].c.some(t=>/Declare war on Umma and march/.test(t)),'when Umma holds it, the choices are war with a march, a levy rise or a tribute demand',JSON.stringify(r["Take back the Gu'edena"]));
await p.evaluate(()=>{gameState.borderFields.GUEDENA.holder='LAG'});r=await read(["Make Umma our vassal","Grow our population","Prepare for war"]);
ok(/tributary when it is defeated or overawed/.test(r["Make Umma our vassal"].q)&&r["Make Umma our vassal"].c.some(t=>/Demand 8 grain from Umma/.test(t)),'"make Umma our vassal" explains how and offers choices',r["Make Umma our vassal"].q);
ok(r['Grow our population'].o==='build_irrigation,improve_harvest'&&/raise_levy/.test(r['Prepare for war'].o),'"grow our population" and "prepare for war" use the goal recipes',JSON.stringify([r['Grow our population'],r['Prepare for war']]));
r=await read(['Demand 8 grain from Umma','Declare war on Umma and march the levy on Umma']);ok(r['Demand 8 grain from Umma'].o==='demand_tribute@UMM'&&r['Declare war on Umma and march the levy on Umma'].o==='declare_war@UMM,march_levy@UMM','the offered choices themselves parse');
await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','Send a merchant caravan to Ur');await p.click('#wfCommandSend');await p.waitForTimeout(600);
ok(await p.evaluate(()=>gameState.pendingOrders.some(o=>o.type==='custom_action'&&o.targetNation==='UR')||/Merchant caravan/.test($('contextPanel').innerText)),'typing the caravan in the command bar drafts or queues it');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM26 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
