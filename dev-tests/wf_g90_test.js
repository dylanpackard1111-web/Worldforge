// G90: typed orders for the wider world: found a town (new farmland), invite monks or sages, hire elephants or mercenaries
// (levy), hillforts (walls), unite the clans, hunting (field work for a people), "a great army" without leftover words.
// Run: node dev-tests/wf_g90_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plan=(id,list)=>p.evaluate(async([id,list])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);const o={};
 for(const t of list){const pl=await wfAncientMakePlan(t,'actions');o[t]={types:(pl.orders||[]).map(x=>x.type),title:(pl.orders||[]).map(x=>x.title||'').join(''),left:(pl.notUnderstood||[]).join(';'),advice:(pl.advice||[]).join(' '),q:pl.question||''}}return o},[id,list]);
const m=await plan('MAG',['found a new city on the Ganges','invite Buddhist monks to court','hire elephants','hire mercenaries','build a great army','make Avanti our vassal']);
ok(m['found a new city on the Ganges'].types.join()==='build_irrigation'&&/new towns and villages are part of your farmland/.test(m['found a new city on the Ganges'].advice),'founding a town clears and settles new farmland',JSON.stringify(m['found a new city on the Ganges']));
ok(m['invite Buddhist monks to court'].types.join()==='custom_action'&&/Invite monks to court/.test(m['invite Buddhist monks to court'].title),'inviting monks is an act of patronage',JSON.stringify(m['invite Buddhist monks to court']));
ok(m['hire elephants'].types.join()==='raise_levy'&&m['hire mercenaries'].types.join()==='raise_levy','hired elephants and mercenaries raise the levy');
ok(m['build a great army'].types.join()==='raise_levy'&&!m['build a great army'].left,'"a great army" leaves no word unexplained',m['build a great army'].left);
ok(/A land becomes a tributary/.test(m['make Avanti our vassal'].q)&&/defence \(walls and levy\)/.test(m['make Avanti our vassal'].q),'"vassal" question speaks of lands, not cities',m['make Avanti our vassal'].q);
const r=await plan('RON',['attack Qin with our horsemen','unite the tribes','build a hillfort','hunt in the mountains']);
ok(!r['attack Qin with our horsemen'].left&&r['attack Qin with our horsemen'].types.includes('declare_war'),'"with our horsemen" is understood',r['attack Qin with our horsemen'].left);
ok(r['unite the tribes'].types.join()==='custom_action'&&r['build a hillfort'].types.join()==='fortify_city','uniting the clans and hillforts',JSON.stringify([r['unite the tribes'],r['build a hillfort']]));
ok(r['hunt in the mountains'].types.join()==='improve_harvest','a people\'s hunt is field work');
const q=await plan('QIN',['hunt in the mountains']);ok(q['hunt in the mountains'].types.join()==='custom_action'&&/royal hunt/.test(q['hunt in the mountains'].title),'a court holds a royal hunt',JSON.stringify(q['hunt in the mountains']));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG90 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
