// G135: Persia's typed orders. "hold court at Susa", "appoint a new satrap" and roads get Persian titles and sourced notes (Herodotus 5.52-54,
// Thucydides 1.115); "help Sparta" when Sparta is no ally asks how (gift, alliance, war on its enemy), with the note that Persian money
// reached Sparta from 412 (Thucydides 8.5, 8.18); "order the satrap of Sardis to ..." passes the order through; "help Corinth" while at war
// with Corinth offers peace; the Nile-Red Sea canal already exists (Herodotus 2.158).
// Run: node dev-tests/wf_g135_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');const o0=(pl.orders||[])[0];out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')+(o.amount?'x'+o.amount:'')).join(','),title:o0?.title||'',tag:o0?.type==='custom_action'?wfAncientHistoryTag(o0).text:'',q:pl.question||'',ch:(pl.choices||[]).map(c=>c.text).join('|'),adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
let r=await plans('PER',['hold court at Susa','appoint a new satrap of Lydia','build a royal road','help Sparta','order the satrap of Sardis to help Sparta','order our general to raise the levy','tell the general of Athens to retreat','dig a canal from the Nile to the Red Sea','Send 5 silver to Sparta']);
ok(r['hold court at Susa'].title==='Hold court at Susa'&&/Susa and Persepolis/.test(r['hold court at Susa'].tag),'holding court at Susa is a Persian court action with a note',JSON.stringify(r['hold court at Susa']));
ok(r['appoint a new satrap of Lydia'].title==='Appoint a new satrap'&&/Pissuthnes \(Thucydides 1\.115/.test(r['appoint a new satrap of Lydia'].tag),'appointing a satrap names Pissuthnes at Sardis',JSON.stringify(r['appoint a new satrap of Lydia']));
ok(/Royal Road ran from Sardis to Susa/.test(r['build a royal road'].tag),'roads in Persia cite the Royal Road',JSON.stringify(r['build a royal road']));
ok(/^Sparta is not your ally and is at war with Athens\. How should we help it\?/.test(r['help Sparta'].q)&&/Thucydides 8\.5, 8\.18/.test(r['help Sparta'].q)&&/Send 5 silver to Sparta/.test(r['help Sparta'].ch)&&/Declare war on Athens/.test(r['help Sparta'].ch),'"help Sparta" asks how, with the 412 note',JSON.stringify(r['help Sparta']));
ok(r['order the satrap of Sardis to help Sparta'].q===r['help Sparta'].q&&r['order our general to raise the levy'].o==='raise_levy','orders through a satrap or general pass on the order',JSON.stringify([r['order the satrap of Sardis to help Sparta'],r['order our general to raise the levy']]));
ok(!r['tell the general of Athens to retreat'].o,'"tell the general of Athens to ..." is not read as our own order',JSON.stringify(r['tell the general of Athens to retreat']));
ok(r['dig a canal from the Nile to the Red Sea'].o==='build_irrigation'&&/Necho began it \(2\.158\)/.test(r['dig a canal from the Nile to the Red Sea'].adv)&&r['Send 5 silver to Sparta'].o==='give_gift:SPAx5','the Nile canal already exists; the gift choice reads as a gift',JSON.stringify([r['dig a canal from the Nile to the Red Sea'],r['Send 5 silver to Sparta']]));
r=await plans('ATH',['help Corinth','defend our city from Corinth','help Corcyra']);
ok(/^You are at war with Corinth\. Helping it starts with peace/.test(r['help Corinth'].q)&&/Make peace with Corinth/.test(r['help Corinth'].ch),'helping an enemy offers peace first',JSON.stringify(r['help Corinth']));
ok(/raise_levy/.test(r['defend our city from Corinth'].o)&&!/How should we help/.test(r['help Corcyra'].q),'defending against Corinth and helping an ally keep their rules',JSON.stringify([r['defend our city from Corinth'],r['help Corcyra']]));
r=await plans('CAR',['dig a canal to the Red Sea']);
ok(!r['dig a canal to the Red Sea'].o&&/belongs to the Persian king/.test(r['dig a canal to the Red Sea'].adv),'for Carthage the Red Sea canal is in Persian Egypt',JSON.stringify(r['dig a canal to the Red Sea']));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G135 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
