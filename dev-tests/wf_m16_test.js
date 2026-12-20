// Milestone 16: ideas for this month (tap to add) and recent events in the AI facts.
// Run: node dev-tests/wf_m16_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=c=>p.evaluate(c=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign(c);gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()},c);
for(const c of ['LAG','UMM','ERI','KIS','NIP']){await start(c);const r=await p.evaluate(async()=>{const out=[];for(const x of wfAncientIdeas()){const pl=await wfAncientMakePlan(x.text,'actions');out.push({t:x.text,ok:pl.checked.length>0&&pl.checked.every(c=>!c.err)&&!pl.question&&!pl.notUnderstood.length})}return out});
 ok(r.length>=2&&r.length<=4&&r.every(x=>x.ok),c+': 2-4 ideas, each read by the parser and allowed by the rules',JSON.stringify(r))}
await start('LAG');ok(await p.evaluate(()=>$('wfActionLog')?.hidden!==false),'no ideas shown until the box is tapped');
await p.click('#wfCommandText');await p.waitForTimeout(250);let n=await p.locator('#wfActionLog [data-al-idea]').count();ok(n>=2,'tapping the empty box shows ideas');
ok(await p.evaluate(()=>/Your actions for Lagash/.test($('wfActionLog').innerText)),'ideas sit in the action log under its header');
await p.type('#wfCommandText','Dig');await p.waitForTimeout(200);ok(await p.evaluate(()=>!document.querySelector('#wfActionLog [data-al-idea]')),'ideas hide while typing');
await p.fill('#wfCommandText','');await p.click('#wfCommandText');await p.waitForTimeout(250);const first=await p.locator('#wfActionLog [data-al-idea]').first().textContent();
await p.locator('#wfActionLog [data-al-idea]').first().click();await p.waitForTimeout(400);
let st=await p.evaluate(()=>({q:gameState.pendingOrders.map(o=>o.said),ideas:!!document.querySelector('#wfActionLog [data-al-idea]')}));ok(st.q.includes(first)&&!st.ideas,'tapping an idea adds it to the turn under its words',JSON.stringify(st));
await p.click('#wfCommandText');await p.waitForTimeout(250);ok(!(await p.evaluate(f=>[...document.querySelectorAll('#wfActionLog [data-al-idea]')].some(b=>b.textContent===f),first)),'an idea already in the turn is not offered again');
await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(300);ok(await p.evaluate(()=>!document.querySelector('#wfActionLog [data-al-idea]')),'ideas close when the box loses focus');
// at war and besieged: sally / peace ideas
await p.evaluate(()=>{const s=gameState;gameState.pendingOrders=[];wfAncientStartWar(s,'UMM','LAG','test',()=>{});renderLedger()});const w=await p.evaluate(()=>wfAncientIdeas().map(x=>x.text));ok(w.some(x=>/Make peace with Umma/.test(x)),'at war, an idea is to make peace',JSON.stringify(w));
// AI facts carry recent events
await p.evaluate(()=>{wfAncientAdvance({force:true});if(!$('eventSequence').hidden)wfAncientDismissEvents()});const F=await p.evaluate(()=>({f:wfAncientFacts(gameState).recent,v:wfAncientVoiceFacts(gameState,'UMM').recent}));
ok(Array.isArray(F.f)&&F.f.length>0&&F.f.length<=8&&F.f.every(x=>/BCE: /.test(x)),'AI interpreter facts list recent events (≤8, dated)',JSON.stringify(F.f).slice(0,200));ok(Array.isArray(F.v)&&F.v.length<=5,'rival voice facts list recent events with that city');
ok(errs.length===0,'no page errors '+errs.join(' | '));
console.log(`\nM16 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
