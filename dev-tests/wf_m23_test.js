// Milestone 23: Ask your advisor (Game summary, Strategic advice, Threats, free questions). Answers come from the game's figures; nothing is queued from the advisor.
// Run: node dev-tests/wf_m23_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();openContextPanel('advisor')});await p.waitForTimeout(300);
ok(await p.evaluate(()=>['summary','advice','threats'].every(k=>document.querySelector(`button[data-adv-ask="${k}"]`))&&!!$('wfAdvText')),'the advisor has Game summary, Strategic advice and Threats buttons and an ask box');
await p.click('button[data-adv-ask="summary"]');await p.waitForTimeout(200);
let t=await p.evaluate(()=>({log:document.querySelector('.wf-adv-log').innerText,g:gameState.nations.LAG.economy.grain.toFixed(1),q:gameState.pendingOrders.length}));
ok(/Storehouses: /.test(t.log)&&t.log.includes(t.g+' grain')&&/Unfriendly: Umma \(-12\)/.test(t.log)&&/At peace/.test(t.log),'Game summary uses the real figures',t.log);
await p.click('button[data-adv-ask="threats"]');await p.waitForTimeout(200);
t=await p.evaluate(()=>({log:document.querySelector('.wf-adv-log').innerText,s:wfFmt(wfAncientFieldPower(gameState,'UMM',{})),d:wfFmt(wfAncientCityDefence(gameState,'LAG'))}));
ok(t.log.includes('Umma City-State: levy strength '+t.s+' against your city defence '+t.d),'Threats names Umma with its real strength against your defence',t.log.slice(-300));
await p.evaluate(()=>{gameState.nations.LAG.economy.grain=2;renderActivePanel()});await p.click('button[data-adv-ask="threats"]');await p.waitForTimeout(200);
ok(/Grain runs out about/.test(await p.evaluate(()=>document.querySelector('.wf-adv-log').innerText)),'Threats warns about grain running out before the harvest');
await p.evaluate(()=>{gameState.nations.LAG.economy.grain=27.9;renderActivePanel()});
await p.click('button[data-adv-ask="advice"]');await p.waitForTimeout(200);ok(/trade agreement/.test(await p.evaluate(()=>document.querySelector('.wf-adv-log').innerText)),'Strategic advice gives the advisor notes');
await p.fill('#wfAdvText','Should I build canals?');await p.click('#wfAdvSend');await p.waitForTimeout(400);
t=await p.evaluate(()=>({log:[...document.querySelectorAll('.wf-adv-a')].at(-1).innerText,q:gameState.pendingOrders.length}));
ok(/Expand irrigation canals: 4 grain · 6 labour\. The rules allow it now\./.test(t.log)&&t.q===0,'a question naming an order gets its cost and whether it is allowed, and nothing is queued',JSON.stringify(t));
await p.fill('#wfAdvText','Should I attack Umma?');await p.click('#wfAdvSend');await p.waitForTimeout(400);
t=await p.evaluate(()=>[...document.querySelectorAll('.wf-adv-a')].at(-1).innerText);ok(/%/.test(t)&&/Umma/.test(t),'asking about an attack gives the odds',t);
ok(await p.evaluate(()=>(gameState.ui.advisorLog||[]).length<=6),'the advisor keeps only the last 6 answers');
await p.evaluate(()=>{gameState.ui.advisorLog=[];renderActivePanel()});await p.fill('#wfAdvText','Should I build canals?');await p.click('#wfAdvSend');await p.waitForTimeout(400);
await p.click('button[data-adv-do="0"]');await p.waitForTimeout(800);
t=await p.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.type),panel:gameState.ui.activePanel}));ok(t.q.join()==='build_irrigation','"Put this in my actions" queues it through the command path',JSON.stringify(t));
await p.evaluate(()=>{gameState.pendingOrders=[];wfAncientSaveAISettings({enabled:true,engine:'mock',url:'',model:'mock'});openContextPanel('advisor');gameState.ui.advisorLog=[];renderActivePanel()});
await p.fill('#wfAdvText','How do we grow?');await p.click('#wfAdvSend');await p.waitForTimeout(700);
t=await p.evaluate(()=>({log:document.querySelector('.wf-adv-log').innerText,q:gameState.pendingOrders.length}));ok(/✨ AI/.test(t.log)&&/Mock AI/.test(t.log)&&t.q===0,'with the AI on, its reading is added and marked, and still nothing is queued',t.log.slice(-300));
const box=await p.evaluate(()=>{const r=document.querySelector('.wf-adv-row').getBoundingClientRect();return {r:r.right,w:innerWidth}});ok(box.r<=box.w,'the ask row fits the screen',JSON.stringify(box));
/* M24: the date in the top bar goes back one step, like Pax's date pill */
await p.evaluate(()=>{closeContextPanel();wfAncientSaveAISettings({enabled:false});localStorage.removeItem('worldforge-ancient-rewind');gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(300);
await p.click('#hudDate');await p.waitForTimeout(200);let r=await p.evaluate(()=>({toast:$('wfToast')?.textContent||'',cls:$('hudDate').parentElement.className}));
ok(/Nothing to go back to yet/.test(r.toast)&&!/wf-can-rewind/.test(r.cls),'before any step the date says there is nothing to go back to',JSON.stringify(r));
await p.evaluate(()=>wfAncientAdvance(1));await p.waitForTimeout(800);await p.evaluate(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(200);
r=await p.evaluate(()=>({d:$('hudDate').textContent,before:getComputedStyle($('hudDate'),'::before').content}));ok(r.d==='February 2500 BCE'&&/‹/.test(r.before),'after a step the date shows ‹',JSON.stringify(r));
await p.click('#hudDate');await p.waitForTimeout(300);ok(await p.evaluate(()=>/Go back one step\?/.test($('wfConfirmCard')?.innerText||'')&&$('contextPanel').classList.contains('open')),'tapping the date asks to go back one step');
await p.click('#wfRewindGo');await p.waitForTimeout(400);ok(await p.evaluate(()=>$('hudDate').textContent==='January 2500 BCE'),'confirming returns to January');
/* M25: coloured areas of control that touch instead of overlapping */
await p.evaluate(()=>{gameState.nations.ERI.overlord='UR';renderMap()});await p.waitForTimeout(200);
r=await p.evaluate(()=>{const els=[...document.querySelectorAll('#worldMap .wf-control')];const own=els.map(el=>{const id=el.dataset.control,[x,y]=wfAncientCityPoint(id),pt=document.querySelector('#worldMap').createSVGPoint();pt.x=x;pt.y=y;const inside=els.filter(o=>o.isPointInFill(pt)).map(o=>o.dataset.control);return {id,inside,colour:el.getAttribute('fill'),of:el.dataset.colourOf}});return own});
ok(r.length===9&&r.every(x=>x.inside.length===1&&x.inside[0]===x.id),'nine areas of control, each city inside its own area only',JSON.stringify(r.map(x=>x.id+':'+x.inside.join('/'))));
ok(new Set(r.filter(x=>x.id!=='ERI').map(x=>x.colour)).size===8,'each independent city has its own colour');
const eri=r.find(x=>x.id==='ERI'),ur=r.find(x=>x.id==='UR');ok(eri.of==='UR'&&eri.colour===ur.colour,'a tributary is shaded in its overlord\'s colour',JSON.stringify([eri,ur]));
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM23 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
