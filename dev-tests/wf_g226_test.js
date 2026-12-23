// G226: "call me King Leon" gives the player a name; the orders page asks the ruler of the day, not the one at the start.
// Run: node dev-tests/wf_g226_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;enterGameplay()});await p.waitForTimeout(400);
let r=await p.evaluate(()=>({q:wfAncientOrderQuestion('ATH'),h:$('hudLeader').textContent}));ok(/Pericles\?$/.test(r.q)&&/Pericles/.test(r.h),'It opens with Pericles',JSON.stringify(r));
r=await p.evaluate(()=>{const g=gameState.nations.ATH.government,o=g.leader;g.leader='No single ruler (assembly and elected generals)';const q=wfAncientOrderQuestion('ATH');g.leader=o;return q});ok(r==='What will Athens do?','After Pericles is gone the page no longer asks for him',r);
r=await p.evaluate(async()=>{await wfAncientDoIt('call me King Leon the bold');return {n:gameState.nations.ATH.ownName,q:wfAncientOrderQuestion('ATH'),h:$('hudLeader').textContent,l:gameState.nations.ATH.government.leader,o:gameState.pendingOrders.length}});
ok(r.n==='King Leon the Bold'&&/King Leon the Bold\?$/.test(r.q)&&/King Leon/.test(r.h)&&/Pericles/.test(r.l)&&!r.o,'The player can take a name, and the recorded ruler stays',JSON.stringify(r));
await p.evaluate(()=>{gameState.ui.selectedNationId='ATH';openContextPanel('country')});await p.waitForTimeout(300);ok(/You rule as King Leon the Bold/.test(await p.innerText('#contextContent')),'Your own page shows it');
r=await p.evaluate(async()=>{await wfAncientDoIt('call me <img src=x>');return gameState.nations.ATH.ownName});ok(r==='King Leon the Bold','Odd characters are not taken as a name',r);
r=await p.evaluate(()=>{persist();const s=JSON.parse(localStorage.getItem('worldforge-country-1914')||'{}');return JSON.stringify(s).includes('King Leon the Bold')});ok(r,'The name is saved');
r=await p.evaluate(async()=>{const o={};for(const [id,q] of [['CEL','cut off the heads of our enemies'],['PER','dance with the magi'],['JOM','dance in a circle'],['ATH','build a treasury at Delphi'],['ATH','take the heads of state hostage']]){wfAncientChooseScenario('greece');gameState.settings.useAI=false;wfAncientCreateCampaign(id);const pl=await wfAncientMakePlan(q,'actions');o[q]=(pl.checked||[]).map(c=>c.order.title).join()}return o});
ok(/heads of fallen/.test(r['cut off the heads of our enemies'])&&/^Sacred songs/.test(r['dance with the magi'])&&/clans/.test(r['dance in a circle'])&&/treasury at Delphi/.test(r['build a treasury at Delphi'])&&!/heads of fallen/.test(r['take the heads of state hostage']),'Odd orders keep their meaning',JSON.stringify(r));
ok(!errs.length,'No page errors',errs.join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0)})();
