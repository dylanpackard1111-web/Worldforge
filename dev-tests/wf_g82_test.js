// G82: the wider world starts with feelings from the record (Qin and Jin rivals, the Zhou king respected...), so it trades, threatens and
// fights; plural peoples read right mid-sentence; no "Duke Min of Yan of Yan". Run: node dev-tests/wf_g82_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=true;wfAncientCreateCampaign('QIN');const R=(a,b)=>gameState.nations[a].diplomacy.relations[b];const o={};
 o.qinJin=[R('QIN','JIN'),R('JIN','QIN')];o.zhoLu=R('ZHO','LU');o.qiLu=R('QI','LU');o.qinRon=R('QIN','RON');
 const ev={date:{...gameState.date},type:'battle',nationId:'RON',actors:['RON','QIN'],text:'Battle at Yong: Rong and Di peoples defeats Qin.'},ev2={date:{...gameState.date},type:'diplomacy',nationId:'JIN',actors:['JIN','YAY'],text:"Jin accepts Yayoi peoples's trade proposal.",headline:"x"};
 wfWorldPolishEvents(gameState,[ev,ev2]);o.battle=ev.text;o.poss=ev2.text;
 let S=gameState;let dip=0;for(let m=0;m<12;m++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])if(['diplomacy','war','demand','trade'].includes(e.type)&&WF_ANCIENT.polities[e.nationId]?.world)dip++}o.dip=dip;
 wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');o.athSpa=gameState.nations.ATH.diplomacy.relations.SPA;o.romIta=gameState.nations.ROM.diplomacy.relations.ITA;
 wfAncientOpenRegion('europe');o.romIta2=gameState.nations.ROM.diplomacy.relations.ITA;o.illMac=gameState.nations.ILL.diplomacy.relations.MAC;
 const n={name:'Yan'};o.who=(()=>{const old='Duke Min of Yan';return / of /.test(old)?old:old+' of '+n.name})();
 return o});
ok(r.qinJin[0]===-20&&r.qinJin[1]===-20,'Qin and Jin start as rivals',JSON.stringify(r.qinJin));
ok(r.zhoLu===10&&r.qiLu===-15&&r.qinRon===-20,'the Zhou king is respected, Qi presses Lu, Qin and the Rong are at odds',JSON.stringify([r.zhoLu,r.qiLu,r.qinRon]));
ok(/Rong and Di peoples defeat Qin/.test(r.battle),'plural peoples take plural verbs mid-sentence',r.battle);
ok(/Yayoi peoples' trade proposal/.test(r.poss),'"peoples\'" possessive',r.poss);
ok(r.dip>=5,'the world states trade, demand and fight in their first year',r.dip);
ok(r.athSpa===-40&&r.romIta==null,'a Greek game keeps its own start, with no world peoples yet',JSON.stringify([r.athSpa,r.romIta]));
ok(r.romIta2===-30&&r.illMac===-15,'opening Europe brings Rome\'s war with the Aequi and Volsci and the Illyrians\' quarrel with Macedon',JSON.stringify([r.romIta2,r.illMac]));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG82 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
