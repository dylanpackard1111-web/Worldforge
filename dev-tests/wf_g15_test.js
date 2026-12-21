// G15: Pericles' strategy. Athens, behind its Long Walls and fed by its fleet, does not march out to meet a stronger invader (Thuc. 1.143, 2.13).
// Also: the story keeps capitals on names it does not know (Potidaea), and lowers only common words.
// Run: node dev-tests/wf_g15_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const run=(boost)=>p.evaluate((boost)=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');let S=gameState;S.ui.guideOff=true;
 for(const id of WFAncientIds)if(id!=='SPA'&&id!=='ATH'){const n=S.nations[id];n.ai=n.ai||{};n.ai.enabled=false}
 if(boost)S.nations.ATH.economy.levy=40;const levy0=S.nations.ATH.economy.levy;
 const sa=wfAncientArmy(S,'SPA');sa.destination=wfHome('ATH');sa.status='marching';
 const evs=[];for(let i=0;i<8;i++){S=resolveTurn(S,[]);evs.push(...(S.lastTurnEvents||[]))}
 const a=wfAncientArmy(S,'ATH');return {battles:evs.filter(e=>e.type==='battle'&&(e.actors||[]).includes('ATH')).length,inside:evs.filter(e=>/stays behind its Long Walls/.test(e.headline||'')).map(e=>e.text),levy0,levy:S.nations.ATH.economy.levy,status:a.status,spa:wfAncientArmy(S,'SPA').provinceId,home:wfHome('ATH')}},boost);
let r=await run(false);
ok(r.battles===0,'outmatched Athens gives no field battle when Sparta marches in',JSON.stringify(r));
ok(r.inside.length>=1&&/keeps its levy behind its Long Walls rather than meet Sparta in the field, and is fed from the sea by its fleet/.test(r.inside[0]),'the event says Athens stays behind the Long Walls, fed from the sea',r.inside[0]);
r=await run(true);
ok(r.battles>=1&&r.inside.length===0,'an Athens stronger than the invader still marches out to fight',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');let S=gameState;S.ui.guideOff=true;return wfAncientStaysInside(S,'LAG','UMM',wfHome('LAG'),()=>{})});
ok(r===false,'Sumerian cities have no Long Walls: nothing changes there');
r=await p.evaluate(()=>[wfAncientMidSentence('Potidaea surrenders to Athens'),wfAncientMidSentence('The flood breaks the canals'),wfAncientMidSentence('Plague in Athens'),wfAncientMidSentence('Sparta besieges Athens'),wfAncientMidSentence("Ningirsu's temple is raised")]);
ok(JSON.stringify(r)==='["Potidaea surrenders to Athens","the flood breaks the canals","plague in Athens","Sparta besieges Athens","Ningirsu\'s temple is raised"]','names keep their capitals mid-sentence, common words do not',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG15 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
