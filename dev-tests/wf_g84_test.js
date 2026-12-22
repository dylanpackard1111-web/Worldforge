// G84: wording for the wider world: war boats, not triremes, for Yue, Chu and Qi; no "ships" line for lands with no fleet; gatherers
// and herders have no "year on the fields". Run: node dev-tests/wf_g84_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;const o={};
 const snap=s=>{const e=s.nations[s.playerNation].economy;return {grain:e.grain,silver:e.silver,cover:3,levy:e.levy,ships:e.ships||0,turn:s.date.turn}};
 wfAncientCreateCampaign('QIN');let a=snap(gameState);o.qinRep=JSON.stringify(wfAncientMasterReport(a,{...a,turn:a.turn+12},gameState));
 wfAncientCreateCampaign('YUE');{const e=gameState.nations.YUE.economy;e.silver=20;e.labour=20;e.timber=5;const S2=resolveTurn(gameState,[{type:'build_ships',nationId:'YUE'}]);o.yueBuild=(S2.lastTurnEvents||[]).filter(x=>/warships/.test(x.text)).map(x=>x.text).join(' ')}a=snap(gameState);o.yueRep=JSON.stringify(wfAncientMasterReport(a,{...a,turn:a.turn+12},gameState));o.yueWord=wfShipWord('YUE');
 wfAncientCreateCampaign('ATH');a=snap(gameState);o.athRep=JSON.stringify(wfAncientMasterReport(a,{...a,turn:a.turn+12},gameState));
 const ev={date:{...gameState.date},type:'harvest',nationId:'JOM',actors:['JOM'],text:'The autumn gathering of nuts, fish and game brings 44 grain into Jōmon peoples\' storehouses (107% of an average year). A good year on the fields.'};
 wfAncientChooseScenario('greece');wfAncientCreateCampaign('JOM');wfWorldPolishEvents(gameState,[ev]);o.jom=ev.text;
 wfAncientCreateCampaign('SHU');o.shu=wfWorldPlural('SHU');o.qin=wfWorldPlural('QIN');o.sic=wfWorldPlural('SIC');return o});
ok(!/Ships/.test(r.qinRep),'Qin\'s year review has no ships line (no war fleet)',r.qinRep.slice(0,200));
ok(/war boats/.test(r.yueRep)&&!/triremes/.test(r.yueRep)&&r.yueWord==='war boats','Yue counts war boats, not triremes',r.yueRep.match(/Ships[^"]*/)?.[0]);
ok(/war boats/.test(r.yueBuild)&&!/triremes/.test(r.yueBuild),'Yue building warships records war boats',r.yueBuild);
ok(/triremes/.test(r.athRep),'Athens still counts triremes');
ok(/A good year\./.test(r.jom)&&!/on the fields/.test(r.jom),'the Jōmon gathering has no "year on the fields"',r.jom);
ok(r.shu&&r.sic&&!r.qin,'"Shu and Ba" and "Sicels and Sicani" are plural; Qin is not',JSON.stringify([r.shu,r.sic,r.qin]));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG84 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
