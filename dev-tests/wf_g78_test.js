// G78: the wider world reaps in its own season (millet and rice in the autumn in China, spring barley on the upper Ganges, maize in the
// autumn in Mesoamerica), and starts with stores to reach that harvest. Run: node dev-tests/wf_g78_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=true;wfAncientCreateCampaign('QIN');const o={};
 o.months={QIN:wfAncientHarvestMonthOf('QIN'),CHU:wfAncientHarvestMonthOf('CHU'),YAY:wfAncientHarvestMonthOf('YAY'),ATH:wfAncientHarvestMonthOf('ATH'),SPA:wfAncientHarvestMonthOf('SPA')};
 const e=gameState.nations.QIN.economy;o.cover=e.grain/wfAncientConsumption(e);o.toH=wfAncientMonthsToHarvest(gameState.date.month,'QIN');
 let S=gameState;const harv=[],hunger=[];for(let m=0;m<6;m++){S=resolveTurn(S,[]);for(const ev of S.lastTurnEvents||[]){if(ev.type==='harvest'&&['QIN','ATH','CHU','JOM'].includes(ev.nationId))harv.push([S.date.month,ev.nationId,String(ev.text).slice(0,60)]);if(ev.nationId==='QIN'&&/(shortage|hunger|starv|famine)/i.test(ev.type+' '+ev.text))hunger.push(ev.text)}}
 o.harv=harv;o.hunger=hunger;o.qinGrain=S.nations.QIN.economy.grain;
 wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');o.athMonth=wfAncientHarvestMonthOf('ATH');o.athToH=wfAncientMonthsToHarvest(gameState.date.month,'ATH');
 wfAncientCreateCampaign('KUR');o.kur=wfAncientHarvestMonthOf('KUR');wfAncientCreateCampaign('OLM');o.olm=wfAncientHarvestMonthOf('OLM');return o});
ok(r.months.QIN===8&&r.months.CHU===8&&r.months.YAY===8,'Qin, Chu and the Yayoi reap in September',JSON.stringify(r.months));
ok(r.months.ATH===4&&r.months.SPA===4&&r.athMonth===4,'Greek states still reap in May');
ok(r.kur===3&&r.olm===9,'Kuru reaps barley in April and the Olmecs maize in October',r.kur+' '+r.olm);
ok(r.cover>=r.toH+1-0.01,'Qin starts with stores to reach its September harvest',r.cover.toFixed(1)+' months for '+r.toH);
const q=r.harv.filter(h=>h[1]==='QIN'),a=r.harv.filter(h=>h[1]==='ATH'),j=r.harv.filter(h=>h[1]==='JOM');
ok(q.length===1&&/autumn millet harvest/.test(q[0][2]),'Qin\'s one harvest in these months is the autumn millet harvest',JSON.stringify(q));
ok(a.length===1&&/spring barley harvest/.test(a[0][2]),'Athens still has its spring barley harvest',JSON.stringify(a));
ok(!j.length,'the Jōmon autumn gathering comes later, at the end of October',JSON.stringify(j));
ok(!r.hunger.length&&r.qinGrain>20,'Qin does not go hungry before its harvest',r.hunger.join(' | ')+' grain '+r.qinGrain);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG78 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
