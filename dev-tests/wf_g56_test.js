// G56 (Sparta phrase play-test + Greek wording audit, rules only, no AI): Spartan war phrases become orders, Greek farm works parse,
// history notes cite Greek evidence, and Greek panels, advisor notes and ambitions no longer talk about canals and irrigation.
// Run: node dev-tests/wf_g56_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const spa=[['ravage Attica',/^raid_fields:ATH$/],['lay waste to the farms of Athens',/^raid_fields:ATH$/],['call the Peloponnesian League to arms',/^(call_to_arms:ATH)?$/ /* G150: when the allies already fight beside Sparta, the answer says so and drafts nothing (see wf_g150_test.js) */],
 ['ask Thebes to march with us',/^(call_to_arms:ATH)?$/]/* G156: Thebes already fights Athens, so the plan may answer instead of drafting a refused call */,['raise the helots',/^raise_levy$/],['consult the oracle at Delphi',/^custom_action$/]];
const ath=[['clear more farmland',/^build_irrigation$/],['Clear and drain new farmland',/^build_irrigation$/],['plant more olive trees',/^build_irrigation$/],
 ['replant the orchards',/^build_irrigation$/],['build walls and clear more farmland',/^fortify_city,build_irrigation$/],['Expand irrigation canals',/^build_irrigation$/]];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(async([spa,ath])=>{const plan=async(list)=>{const out={};for(const [t] of list){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:pl.checked.map(x=>x.order.type+(x.order.targetNation?':'+x.order.targetNation:'')).join(','),not:(pl.notUnderstood||[]).length,title:pl.checked[0]?.order?.title||''}}return out};
 const panels=async()=>{enterGameplay();const t={};for(const k of ['country','economy','advisor','ancientSettings']){openContextPanel(k);await new Promise(r=>setTimeout(r,80));t[k]=document.getElementById('contextContent').innerText}closeContextPanel();return t};
 localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('SPA');gameState.ui.guideOff=true;
 const S=await plan(spa);const tag=wfAncientHistoryTag({title:"Envoys consult the oracle"});const temple=wfAncientHistoryTag({title:"Dedicate a temple"});
 wfAncientUseScenario('sumer');wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;
 const A=await plan(ath);const gp=await panels();const amb=WF_ANCIENT_AMBITIONS.canals.title;
 localStorage.clear();wfAncientUseScenario('sumer');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;
 const sp=await panels();return {S,A,tag,temple,gp,sp,amb,sumerAmb:WF_ANCIENT_AMBITIONS.canals.title,sumerTag:wfAncientHistoryTag({title:"Dedicate a temple"}).text}},[spa,ath]);
for(const [t,re] of spa)ok(re.test(r.S[t].o)&&!r.S[t].not,`Sparta: “${t}” → ${r.S[t].o}`,JSON.stringify(r.S[t]));
ok(/oracle/i.test(r.S['consult the oracle at Delphi'].title),'the Delphi order is titled as consulting the oracle',r.S['consult the oracle at Delphi'].title);
for(const [t,re] of ath)ok(re.test(r.A[t].o)&&!r.A[t].not,`Athens: “${t}” → ${r.A[t].o}`,JSON.stringify(r.A[t]));
ok(r.tag.attested&&/Thucydides 1\.118/.test(r.tag.text),'the oracle note cites Thucydides 1.118',r.tag.text);
ok(/Parthenon/.test(r.temple.text)&&!/Lagash|Ur-Nanshe/.test(r.temple.text),'a Greek temple note names Greek evidence',r.temple.text);
const bad=/\b(canals?|irrigation)\b/i;
for(const k of Object.keys(r.gp))ok(!bad.test(r.gp[k]),`Greek ${k} panel has no canal/irrigation words`,(r.gp[k].match(/[^.\n]*\b(canals?|irrigation)\b[^.\n]*/i)||[''])[0]);
ok(/Farmland/.test(r.gp.economy),'Greek economy panel shows Farmland',r.gp.economy.slice(0,200));
ok(/farmland/i.test(r.amb)&&!bad.test(r.amb),'Greek ambition is worded for farmland',r.amb);
ok(/Irrigation/.test(r.sp.economy)&&/Canal \+ wall upkeep/.test(r.sp.economy),'Sumer economy panel keeps Irrigation and canal upkeep',r.sp.economy.slice(0,200));
ok(r.sumerAmb==="Raise irrigation to level 6"&&/Ur-Nanshe/.test(r.sumerTag),'Sumer ambition and notes are unchanged',r.sumerAmb+' | '+r.sumerTag);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG56 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
