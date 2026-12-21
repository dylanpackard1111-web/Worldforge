// G38 (play-test as Corinth): Corinth's harbour income; and an ally asks you to march at most once a year and only in the campaigning season (March to August); an enemy asks about peace at most every 18 months.
// Run: node dev-tests/wf_g38_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('COR');gameState.nations.COR.economy.levy=4;
 const ask=(mut)=>{const s=structuredClone(gameState);mut(s);const out=[];wfAncientAsks(s,out,(id,text)=>out.push({id,text}),id=>wfShort(id));return out.filter(m=>m.ask).map(m=>m.id+':'+m.ask.q.slice(0,20))};
 const w0=s=>s.wars.find(w=>!w.ended&&w.sides.A.includes('COR'));
 return {spring:ask(s=>{s.date.turn+=1;s.date.month=4}),autumn:ask(s=>{s.date.turn+=6;s.date.month=9}),soon:ask(s=>{s.date.turn+=8;s.date.month=4;w0(s).askTurn=s.date.turn-8}),year:ask(s=>{s.date.turn+=13;s.date.month=4;w0(s).askTurn=s.date.turn-12})}});
ok(r.spring.some(x=>/^SPA:march/.test(x)),'in spring an ally asks you to march with it',JSON.stringify(r.spring));
ok(!r.autumn.some(x=>/march/.test(x)),'in autumn it does not',JSON.stringify(r.autumn));
ok(!r.soon.some(x=>/march/.test(x))&&r.year.some(x=>/march/.test(x)),'it asks again only after a year',JSON.stringify({soon:r.soon,year:r.year}));
r=await p.evaluate(()=>{const s=structuredClone(gameState);const w=s.wars.find(w=>!w.ended&&w.sides.A.includes('COR'));w.resolve={};s.nations.ATH.economy.grain=0;s.nations.ATH.stats.stability=30;const res=[];for(const gap of [12,18]){const c=structuredClone(s);const cw=c.wars.find(x=>x.id===w.id);c.date.turn+=24;c.date.month=10;cw.peaceAskTurn=c.date.turn-gap;cw.askTurn=c.date.turn;const out=[];wfAncientAsks(c,out,(id,text)=>out.push({id,text}),id=>wfShort(id));res.push(out.some(m=>m.ask&&/talk peace/.test(m.ask.q)))}return res});
ok(r[0]===false&&r[1]===true,'an enemy asks about peace again after 18 months, not 12',JSON.stringify(r));
r=await p.evaluate(()=>{const g=WF_ANCIENT.portIncome?.COR;const s=structuredClone(gameState),e=s.nations.COR.economy;e.blockaded=false;e.silver=0;e.ships=0;wfAncientFleetMonth(s,()=>{},1);const open=e.silver;e.silver=0;e.blockaded=true;wfAncientFleetMonth(s,()=>{},1);const shut=e.silver;wfAncientUseScenario('sumer');const sumer=WF_ANCIENT.portIncome?.COR;wfAncientUseScenario('greece');return {g,open,shut,sumer}});
ok(r.g===0.15&&Math.abs(r.open-0.15)<1e-9&&r.shut===0&&r.sumer===undefined,'Corinth earns 0.15 silver a month from its harbours, unless blockaded (Greece only)',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG38 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
