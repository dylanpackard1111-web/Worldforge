// Milestone 27: rare seeded world events (spring floods, sickness, highland raids) with small labelled effects.
// Run: node dev-tests/wf_m27_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const run=(cfg)=>p.evaluate(cfg=>{gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');const keep={...WF_ANCIENT_NATURE};Object.assign(WF_ANCIENT_NATURE,cfg.nature||{});
 let s=structuredClone(gameState);if(cfg.setup)new Function('s',cfg.setup)(s);s.date.month=cfg.month??2;const before=structuredClone(s);const evs=[];for(let i=0;i<(cfg.turns||1);i++){s=resolveTurn(s,[]);evs.push(...s.lastTurnEvents.filter(e=>/a game event\)/.test(e.text)&&/flood breaks|Sickness|Raiders/.test(e.text)))}
 Object.assign(WF_ANCIENT_NATURE,keep);return {evs:evs.map(e=>({t:e.text,a:e.actors})),before:Object.fromEntries(WFAncientIds.map(id=>[id,{...before.nations[id].economy,st:before.nations[id].stats.stability}])),after:Object.fromEntries(WFAncientIds.map(id=>[id,{...s.nations[id].economy,st:s.nations[id].stats.stability}]))}},cfg);
let r=await run({nature:{floodChance:1,sicknessChance:0,raidChance:0},month:2});
let f=r.evs.find(e=>/flood breaks/.test(e.t));ok(!!f,'a spring flood can happen',JSON.stringify(r.evs));
if(f){const id=f.a[0],base=await run({nature:{floodChance:0,sicknessChance:0,raidChance:0},month:2});ok(/irrigation −0\.5/.test(f.t)?r.after[id].irrigation<base.after[id].irrigation:true,'the flood breaches canals in the city it names (compared with the same month without a flood)',f.t);ok(/a game event/.test(f.t),'it is labelled a game event')}
r=await run({nature:{floodChance:1,sicknessChance:0,raidChance:0},month:8});ok(!r.evs.some(e=>/flood breaks/.test(e.t)),'no flood outside the spring flood season');
r=await run({nature:{floodChance:0,sicknessChance:1,raidChance:0}});f=r.evs.find(e=>/Sickness/.test(e.t));ok(!!f&&r.after[f.a[0]].population<r.before[f.a[0]].population,'sickness lowers population in the city it names',JSON.stringify(f));
r=await run({nature:{floodChance:0,sicknessChance:0,raidChance:1,raidTargets:['LAG']},setup:"s.nations.LAG.economy.levy=0.5"});f=r.evs.find(e=>/Raiders/.test(e.t));
ok(!!f&&/plunder Lagash/.test(f.t)&&r.after.LAG.grain<r.before.LAG.grain-1,'with a weak levy at home, raiders plunder grain',JSON.stringify(f));
r=await run({nature:{floodChance:0,sicknessChance:0,raidChance:1,raidTargets:['LAG']},setup:"s.nations.LAG.economy.levy=4"});f=r.evs.find(e=>/Raiders/.test(e.t));
ok(!!f&&/drives them off/.test(f.t),'with 2.5 levy or more at home, the raid is driven off',JSON.stringify(f));
const a=await run({turns:120}),b2=await run({turns:120});ok(JSON.stringify(a.evs)===JSON.stringify(b2.evs),'the same seed gives the same world events');
ok(a.evs.length>=2&&a.evs.length<=20,'about one world event a year over ten years (not a flood of them)',a.evs.length);
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM27 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
