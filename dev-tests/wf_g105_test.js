// G105: a year as Kush: far-off lands trade only with neighbours and lands they have met (no Kush-Thrace deal "through Persia"), the year
// story leaves out news Kush could not hear, a bad harvest names the water that failed (Nile flood, monsoon), the low-stores warning knows
// when the harvest is due, and generic titles read "the King of Kush". Run: node dev-tests/wf_g105_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=true;wfAncientCreateCampaign('KUS');enterGameplay();const s=gameState,o={};
 o.reach={ODR:wfAncientTradeReach(s,'KUS','ODR'),PER:wfAncientTradeReach(s,'KUS','PER'),DMT:wfAncientTradeReach(s,'KUS','DMT')};
 o.water={KUS:wfAncientHarvestQuality(s,true,0.6,'KUS'),MAG:wfAncientHarvestQuality(s,true,0.6,'MAG'),PER:wfAncientHarvestQuality(s,true,0.6,'PER')};
 const e=s.nations.KUS.economy,keep=e.grain,draw=wfAncientForecast(s,'KUS').monthlyDraw,toH=wfAncientMonthsToHarvest(s.date.month,'KUS');
 e.grain=draw*(toH+0.7);o.aheadOk=wfAncientDecisionsAhead(s).filter(x=>/^Stores cover/.test(x.text||x));e.grain=draw*Math.max(0.5,toH-0.6);o.aheadShort=wfAncientDecisionsAhead(s).filter(x=>/^Stores cover/.test(x.text||x));o.toH=toH;e.grain=keep;
 const start=wfAncientFigures(s);let all=[],S=s;for(let m=0;m<12;m++){Object.assign(gameState,S);S=resolveTurn(S,wfAncientStewardOrders(gameState)||[]);all=all.concat(S.lastTurnEvents||[])}Object.assign(gameState,S);
 o.story=wfAncientSummaryCard(start,all,null,12,'month').story||'';o.partners=(gameState.nations.KUS.diplomacy.tradePartners||[]).slice();
 const pl=await wfAncientMakePlan('declare war on Dʿmt','actions');const ords=(pl.orders||[]).map(x=>({...x,nationId:'KUS'}));S=resolveTurn(gameState,ords);o.war=(S.lastTurnEvents||[]).filter(x=>x.type==='war').map(x=>x.text).join(' ');
 return o});
ok(r.reach.ODR===false&&r.reach.PER===true&&r.reach.DMT===true,'Kush trades with its neighbours Persia and Dʿmt, not with far Thrace',JSON.stringify(r.reach));
ok(!r.partners.includes('ODR'),'no Kush-Thrace agreement in a year',r.partners.join(','));
ok(!/Athens|Sparta besieges/.test(r.story),'the year story leaves out the siege of Athens, which Kush never heard of',r.story);
ok(/Nile flood/.test(r.water.KUS)&&/monsoon/.test(r.water.MAG)&&/rainfall/.test(r.water.PER),'a bad harvest names the Nile flood, the monsoon, or the rain',JSON.stringify(r.water));
ok(!r.aheadOk.length,'stores that last until the harvest raise no warning',JSON.stringify(r.aheadOk));
ok(r.aheadShort.length===1&&/the harvest is (a month|\d+ months) away/.test(r.aheadShort[0].text||r.aheadShort[0])&&/the people on lean rations/.test(r.aheadShort[0].text||r.aheadShort[0]),'stores that will not last give the months to harvest and "the people"',JSON.stringify(r.aheadShort)+' toH='+r.toH);
ok(/by decree of the King of Kush\b/.test(r.war),'"by decree of the King of Kush"',r.war);
const c=await p.evaluate(async()=>{const out={};for(const [me,to] of [['KUS','DMT'],['QIN','XU']]){wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);enterGameplay();const pl=await wfAncientMakePlan('who rules you?','chat:'+to);out[to]=String(wfAncientChatReply(to,pl)||'')}return out});
ok(/^The King of Dʿmt answers: our ruler is the King of Dʿmt \(name uncertain\)/.test(c.DMT),'the King of Dʿmt names its ruler with "the" and keeps the uncertainty',c.DMT);
ok(/the sources do not securely name the ruler of Xu/.test(c.XU)&&!/our ruler is Ruler not recorded/.test(c.XU),'Xu says its ruler is not named in the sources',c.XU);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG105 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
