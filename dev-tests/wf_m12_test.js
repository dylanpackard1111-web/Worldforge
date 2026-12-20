/* WorldForge Milestone 12 checks: goals on the map. A chip asks you to choose ambitions, then shows their progress; the summary card shows the change.
   Usage: node wf_m12_test.js path/to/index.html ["iPhone 13"|...] */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,d='')=>{if(c){pass++;console.log('PASS',m,d)}else{fail++;console.log('FAIL',m,d)}};
(async()=>{
 const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const ev=(f,a)=>p.evaluate(f,a);
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForTimeout(500);
 await ev(()=>{gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('UMM');gameState.worldState.randomSeed=11;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(200);
 const c0=await ev(()=>{const c=$('wfGoalChip'),r=c.getBoundingClientRect(),top=document.querySelector('#gameScreen .game-top').getBoundingClientRect();return {vis:!c.hidden&&r.width>0,txt:c.textContent,below:r.top>=top.bottom,inside:r.left>=0&&r.right<=innerWidth}});
 ok(c0.vis&&/Choose your goals/.test(c0.txt)&&c0.below&&c0.inside,'a new reign shows a "Choose your goals" chip on the map, under the top bar',JSON.stringify(c0));
 await p.click('#wfGoalChip');await p.waitForTimeout(300);
 ok(await ev(()=>$('contextPanel').classList.contains('open')&&!!document.querySelector('#contextContent #wfAmbitions')),'tapping it opens the ambitions in the Advisor');
 ok(await ev(()=>$('wfGoalChip').hidden),'the chip hides while a panel is open');
 await ev(()=>{closeContextPanel();gameState.ambitions.chosen=['canals','people'];wfAncientSyncCommandBar()});
 const c1=await ev(()=>({t:$('wfGoalChip').textContent,n:document.querySelectorAll('#wfGoalChip .wf-goal').length,pc:WFAncientIds&&gameState.ambitions.chosen.map(k=>wfAncientAmbitionProgress(gameState,k).pct)}));
 ok(c1.n===2&&/Great canals/.test(c1.t)&&/A growing city/.test(c1.t)&&c1.pc.every(x=>c1.t.includes(x+'%')),'after choosing, the chip shows both ambitions with their progress',c1.t);
 await ev(()=>{wfAncientQueue(translatePlayerPromptToOrders('Dig new canals',gameState)[0]);wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true})});await p.waitForTimeout(200);
 ok(await ev(()=>$('wfGoalChip').hidden),'the chip hides during playback');
 const g=await ev(()=>{wfAncientStopAuto();const pb=gameState.ui.eventPlayback,card=pb.events[pb.events.length-1];wfAncientShowEvent(pb.events.length-1);return {goals:card.goals,line:document.querySelector('#eventCopy .wf-goals-line')?.textContent||''}});
 ok(g.goals?.length===2&&/Great canals/.test(g.line),'the summary card shows goal progress for the stretch',g.line);
 ok(g.goals.some(x=>x.k==='canals'&&x.pct>=x.from),'digging canals does not lower canal progress',JSON.stringify(g.goals));
 await ev(()=>wfAncientDismissEvents());ok(await ev(()=>!$('wfGoalChip').hidden),'the chip comes back after playback');
 ok(errs.length===0,'no page errors',errs.join(' | ').slice(0,300));
 console.log(`\nM12 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
