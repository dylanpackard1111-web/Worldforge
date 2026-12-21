// G40 (Pax "1 Map Change" pill): event cards for wars, peaces, submissions, revolts, captured fields and stormed walls carry a "🗺 Map change" tag,
// and the brief or year review counts the map changes in the stretch.
// Run: node dev-tests/wf_g40_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;
 return {peace:wfAncientEventTags({type:"peace",nationId:"ATH",actors:["ATH","SPA"]}),trade:wfAncientEventTags({type:"trade",nationId:"ATH",actors:["ATH","COR"]}),bare:wfAncientEventTags({type:"revolt",actors:[]}),pill:wfAncientMapPill(3)}});
ok(/🗺 1 map change/.test(r.peace)&&!/map change/.test(r.trade),'a peace carries the map-change tag, a trade does not',JSON.stringify(r));
ok(/wf-ev-tags/.test(r.bare)&&/map change/.test(r.bare),'the tag shows even without named cities',r.bare);
ok(/3 map changes/.test(r.pill),'counts read in the plural',r.pill);
r=await p.evaluate(()=>{const start=wfAncientFigures(gameState),ev=[{type:"war",nationId:"COR",actors:["COR","CRC"],text:"x",date:{...gameState.date}},{type:"trade",nationId:"ATH",actors:["ATH"],text:"y",date:{...gameState.date}},{type:"surrender",nationId:"MEG",actors:["MEG","ATH"],text:"z",date:{...gameState.date}}];
 const card=wfAncientSummaryCard(start,ev,null,12,"month"),brief=wfAncientSummaryCard(start,ev,null,1,"month");return {n:2,maps:card.maps,bm:brief.maps,html:wfAncientSummaryHtml(card),bh:wfAncientSummaryHtml(brief)}});
ok(r.maps===2&&r.bm===2,'the review counts the map changes of the stretch',JSON.stringify(r));
ok(/2 map changes/.test(r.html)&&/2 map changes/.test(r.bh),'the review and the brief show the count',r.html.slice(0,300));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG40 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
