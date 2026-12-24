// G138: month reports. News from elsewhere leaves out what was already reported last month (four lands sending the same gifts every
// month; when all the visible news is a repeat it is still shown), a month of nothing but field work is one "A quiet month" line, and the chronicle keeps every event.
// The player's report says how far off the next harvest is, and lists wars as "Sparta, Corinth and Thebes".
// Run: node dev-tests/wf_g138_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const run=(me,months)=>p.evaluate(([me,months])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(me);const out=[];
 for(let m=0;m<months;m++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S);const raw=gameState.lastTurnEvents.filter(e=>e.type!=='report'&&!(e.actors||[]).includes(me)&&e.nationId!==me).map(wfAncientHeadline);
  const pb=wfAncientPlaybackEvents(gameState.lastTurnEvents,me);out.push({turn:gameState.date.turn-1,raw,sum:(pb.find(e=>e.type==='summary')?.headlines)||[],rep:pb.find(e=>e.type==='report')?.text||''})}
 return {out,chron:gameState.chronicle.length}},[me,months]);
let r=await run('MAG',12);
const rep2=r.out.slice(1).filter(m=>m.raw.length);let leaks=[],tested=0;
for(let i=1;i<r.out.length;i++){const prev=new Set(r.out[i-1].raw);const again=r.out[i].raw.filter(h=>prev.has(h));if(!again.length)continue;tested++;if(r.out[i].sum.every(s=>prev.has(s)))continue;for(const h of again){if(r.out[i].sum.some(s=>s===h))leaks.push(r.out[i].turn+': '+h)}}
ok(tested>=3&&leaks.length===0,'news already reported last month is left out while there is fresh news ('+tested+' months with repeats)',JSON.stringify(leaks.slice(0,4)));
ok(r.out.some(m=>m.raw.some(h=>/ sends? gifts to /.test(h)&&!m.sum.includes(h)&&r.out.some(q=>q.turn===m.turn-1&&q.raw.includes(h)))),'a repeated gift is still in the events but not in the summary',JSON.stringify(r.out.slice(0,3).map(m=>m.sum)));
const may=await run('MAY',12),quietMonths=may.out.filter(m=>m.sum.some(s=>/^A quiet month: .* organise field work$/.test(s)));
ok(quietMonths.length>=1&&!r.out.concat(may.out).some(m=>m.sum.filter(s=>/organises? field work$/.test(s)).length>1),'field work alone is folded into one "A quiet month" line',JSON.stringify(r.out.map(m=>m.sum.join(' | ')).slice(-4)));
ok(/The next rice harvest is 6 months away\./.test(r.out[0].rep)&&r.out.some(m=>/The next rice harvest is next month\./.test(m.rep))&&r.out.some(m=>/The next rice harvest is 12 months away\./.test(m.rep)),'the report says how far off the next harvest is',JSON.stringify([r.out[0].rep]));
r=await run('ATH',1);
ok(/At war with Sparta, Corinth and Thebes;/.test(r.out[0].rep)&&/The next harvest is next month\./.test(r.out[0].rep),'Athens lists its wars and says the harvest is next month',r.out[0].rep);
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G138 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
