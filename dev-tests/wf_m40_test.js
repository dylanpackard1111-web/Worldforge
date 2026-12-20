// Milestone 40: in a month with no orders from you, your stewards do routine work by the rival cities' own rules (M41: big steps ask first); a setting turns it off.
// Run: node dev-tests/wf_m40_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const year=(off,first)=>p.evaluate(async([off,first])=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:!off};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();
 if(first){const r=await wfAncientMakePlan(first,"actions");for(const x of r.checked)if(!x.err)wfAncientQueue(x.order)}
 const st0=gameState.date.month;wfAncientSetStep({kind:'year'});wfAncientAdvance({force:true});wfAncientStopAuto();const pb=gameState.ui.eventPlayback,card=pb.events[pb.events.length-1];
 const mine=gameState.lastTurnEvents.filter(e=>e.nationId==='LAG'||(e.actors||[]).includes('LAG')).map(e=>e.text);
 const bad=gameState.lastTurnEvents.filter(e=>(e.actors||[])[0]==='LAG'&&/declares war|proposes an? (alliance|peace)|orders its levy to march|demands/.test(e.text)).map(e=>e.text);
 return {line:(card.figures||[]).find(x=>/Your stewards acted/.test(x))||'',works:mine.filter(t=>/^Lagash City-State (organises field work|digs new canals|calls \\d|sends [\\d.]+ levy units home|strengthens|funds temple)/.test(t)),bad,janWorks:gameState.lastTurnEvents.filter(e=>e.date&&e.date.month===st0&&e.nationId==='LAG'&&/organises field work|digs new canals/.test(e.text)).length}},[off,first]);
let r=await year(false,null);
ok(r.works.length>=2,'in a year with no orders, your city still does routine work',JSON.stringify(r.works.slice(0,4)));
ok(/^Your stewards acted where you gave no orders: [a-z]/.test(r.line)&&/Settings/.test(r.line),'the summary says what the stewards did, and where to turn it off',r.line);
ok(r.bad.length===0,'stewards never declare war, march, demand or propose alliances on their own (M41: envoys and trade offers are routine)',JSON.stringify(r.bad));
r=await year(true,null);ok(r.works.length===0&&!r.line,'with the setting off, nothing is done for you',JSON.stringify(r));
r=await year(false,"send envoys to Ur");ok(r.janWorks===0,'in a month where you gave orders, the stewards leave it to you',JSON.stringify(r.janWorks));
await p.evaluate(()=>{wfAncientDismissEvents();gameState.settings.stewards=true;openContextPanel('ancientSettings')});await p.waitForTimeout(200);
await p.click('#wfStewards');r=await p.evaluate(()=>gameState.settings.stewards);ok(r===false,'the Settings switch turns the stewards off',r);
r=await p.evaluate(()=>{gameState.policies=[{id:'p1',kind:'levy_home',value:3}];return wfAncientStewardOrders({...structuredClone(gameState),settings:{stewards:true}}).filter(o=>/levy/.test(o.type)).length});ok(r===0,'with a levy standing order, the stewards leave the levy alone',r);
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM40 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
