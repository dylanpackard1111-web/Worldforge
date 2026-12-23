// G202 (the owner: "remove that whole line above the buttons"): the order row is gone from the map. Orders are typed in the Orders panel, where "Do it"
// acts at once and goes back to the map; the choice of how far time moves is the ▾ on the hourglass button.
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(process.argv[2]||path.join(__dirname,'..','index.html')),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const errs=[];
const open=async d=>{const p=await (await b.newContext({...devices[d],deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);await p.evaluate(async()=>{localStorage.clear();wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('ATH');gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,1500))});return p};
const p=await open(dev),orders='#ancientDock [data-ancient-panel="actions"]';
const st=()=>p.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.type),panel:gameState.ui.activePanel||null,open:$('contextPanel').classList.contains('open'),log:$('wfActionLog')&&!$('wfActionLog').hidden?$('wfActionLog').innerText:'',box:$('ancientPrompt')?.value??null}));
ok(await p.evaluate(()=>!$('wfCommandBar')&&![...document.querySelectorAll('#gameScreen input,#gameScreen textarea')].some(e=>e.offsetParent&&!e.closest('.command-dock')&&e.getBoundingClientRect().height>0&&!$('contextPanel').contains(e)&&getComputedStyle(e).visibility==='visible')),'no order row and no text box on the map');
ok(await p.evaluate(()=>{const d=$('ancientDock').getBoundingClientRect(),c=$('wfGoalChip').getBoundingClientRect(),r=$('wfRecentre').getBoundingClientRect();return c.bottom<=d.top&&d.top-c.bottom<20&&r.bottom<=d.top&&d.top-r.bottom<20}),'the goals and re-centre pieces moved down into the freed space');
await p.click(orders);await p.waitForTimeout(300);await p.fill('#ancientPrompt','Raise two levy units');await p.click('#wfCommandSend');await p.waitForTimeout(600);let s=await st();
ok(s.q.join()==='raise_levy'&&!s.open&&/Raise two levy units/.test(s.log),'Do it adds a clear order, closes the panel and shows it over the map',JSON.stringify(s));
await p.click(orders);await p.waitForTimeout(300);s=await st();ok(s.box==='','the box is empty again next time',JSON.stringify(s));
await p.fill('#ancientPrompt','improve the harvest');await p.press('#ancientPrompt','Enter');await p.waitForTimeout(600);s=await st();ok(s.q.includes('improve_harvest')&&!s.open,'Return on the keyboard sends the order',JSON.stringify(s));
await p.click(orders);await p.waitForTimeout(300);await p.fill('#ancientPrompt','declare war on Persia');await p.click('#wfCommandSend');await p.waitForTimeout(800);s=await st();
ok(s.panel==='actions'&&s.open&&!s.q.includes('declare_war')&&s.box==='declare war on Persia','a big step stays open as a plan to check',JSON.stringify(s));
await p.click('#ancientCancel');await p.waitForTimeout(300);s=await st();ok(s.box==='','discarding the plan clears the box',JSON.stringify(s));
await p.fill('#ancientPrompt','half typed order');await p.evaluate(()=>closeContextPanel());await p.waitForTimeout(100);await p.click(orders);await p.waitForTimeout(300);s=await st();ok(s.box==='half typed order','closing the panel keeps what you were typing',JSON.stringify(s));
await p.fill('#ancientPrompt','');await p.click('#wfCommandSend');await p.waitForTimeout(200);ok(await p.evaluate(()=>/Write what/.test($('ancientPromptStatus').textContent)),'an empty box asks for words');
await p.evaluate(()=>closeContextPanel());await p.waitForTimeout(100);
const menu=async q=>{await q.click('#wfStepChip');await q.waitForTimeout(150);return q.evaluate(()=>{const m=$('wfStepMenu').getBoundingClientRect(),d=$('ancientDock').getBoundingClientRect();return {open:$('wfStepMenu').classList.contains('open'),l:m.left,r:m.right,t:m.top,b:m.bottom,d:d.top,w:innerWidth}})};
let m=await menu(p);ok(m.open&&m.l>=0&&m.r<=m.w&&m.t>=0&&m.b<=m.d,'the time arrow opens the time menu, on screen and above the buttons',JSON.stringify(m));
await p.click('#wfStepMenu [data-step="year"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>/1 yr/.test($('ancientAdvance').textContent)&&/1 year/.test($('wfStepChip').getAttribute('aria-label'))&&!$('wfGoalChip').hidden),'the choice shows on the hourglass and the map pieces come back');
for(const d of ['iPhone 13 landscape','iPhone SE']){const q=await open(d);m=await menu(q);ok(m.open&&m.l>=0&&m.r<=m.w&&m.t>=0&&m.b<=m.d,d+': the time menu fits',JSON.stringify(m))}
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G202 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
