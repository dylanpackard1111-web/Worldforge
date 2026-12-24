// G88: names in the wider world read as nouns ("Celts", "Arabs"), plural peoples take plural verbs in headlines too
// ("Ligurians offer you an oath", "Ligurians' offer"), and peoples' stewards ration "the people", not "the city".
// Run: node dev-tests/wf_g88_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('CEL');for(const k of Object.keys(WF_ANCIENT.worldRegions))wfAncientOpenRegion(k);const o={};
 o.shorts={CEL:wfShort('CEL'),ARB:wfShort('ARB'),LIB:wfShort('LIB'),QIN:wfShort('QIN')};
 const ev=[{type:'diplomacy',nationId:'LIG',actors:['LIG','CEL'],headline:'Ligurians offers you an oath of peace',text:'Ligurians offer Celtic peoples an oath of peace for 24 months: it fears your levy (strength 5.0 against its 2.0). Answer in Chats.'},
  {type:'diplomacy',nationId:'LIG',actors:['LIG','CEL'],headline:"Ligurians's offer of an oath of peace lapses",text:"Ligurians's offer of an oath of peace to Celtic peoples lapses without an answer."},
  {type:'economy',nationId:'IBE',actors:['IBE'],headline:'Contestani and Bastetani clear and drains new farmland',text:'Contestani and Bastetani clears and drains new farmland (4 grain · 6 labour).'},
  {type:'economy',nationId:'CEL',actors:['CEL'],headline:'Celts go on lean rations',text:'The stores of Celtic peoples (71 grain) will not last. The stewards put the city on lean rations: people eat 20% less.'},
  {type:'economy',nationId:'MAC',actors:['MAC'],headline:'Macedon clears and drains new farmland',text:'Macedon clears and drains new farmland.'}];
 wfWorldPolishEvents(gameState,ev);o.ev=ev.map(e=>e.headline+' :: '+e.text);
 const plan=await wfAncientMakePlan('send envoys to the Celtic people','actions').catch(e=>({err:String(e)}));o.alias=JSON.stringify((plan.orders||[]).map(x=>x.targetNation));
 gameState.playerNation='LIG';const plan2=await wfAncientMakePlan('send envoys to the Celts','actions').catch(e=>({err:String(e)}));o.alias2=JSON.stringify((plan2.orders||[]).map(x=>x.targetNation));return o});
ok(r.shorts.CEL==='Bituriges'&&/^Desert peoples/.test(r.shorts.ARB)&&r.shorts.LIB==='Atarantes'&&r.shorts.QIN==='Qin','short names read as nouns',JSON.stringify(r.shorts));
ok(/^Ligurians offer you/.test(r.ev[0])&&/they fear your levy \(strength 5\.0 against their 2\.0\)/.test(r.ev[0]),'plural headline and "they fear ... against their"',r.ev[0]);
ok(/^Ligurians' offer/.test(r.ev[1])&&/:: Ligurians' offer/.test(r.ev[1]),'plural possessive "Ligurians\' offer" in headline and text',r.ev[1]);
ok(/^Contestani and Bastetani clear and drain /.test(r.ev[2])&&/:: Contestani and Bastetani clear and drain /.test(r.ev[2]),'both verbs plural for the Iberians',r.ev[2]);
ok(/put the people on lean rations/.test(r.ev[3]),'peoples ration "the people"',r.ev[3]);
ok(/^Macedon clears and drains/.test(r.ev[4]),'a kingdom keeps singular verbs',r.ev[4]);
ok(/LIG|CEL/.test(r.alias2)&&r.alias2.includes('CEL'),'"the Celts" names the Celtic peoples in typed orders',r.alias2);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG88 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
