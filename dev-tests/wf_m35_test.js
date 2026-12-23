// Milestone 35 (look pass 1): panel explanations fold behind "ⓘ How … works"; no empty Confirm button; Advisor chips wrap instead of scrolling off.
// Run: node dev-tests/wf_m35_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();openContextPanel('actions')});await p.waitForTimeout(250);
let r=await p.evaluate(()=>{const d=document.querySelector('#contextPanel details.wf-howto')||document.querySelector('details.wf-howto');const para=d?.querySelector('p');return {d:!!d,open:d?.open,sum:d?.querySelector('summary')?.textContent,vis:para?(para.checkVisibility()?1:0):-1,conf:$('ancientConfirm')?.hidden}});
ok(r.d&&!r.open&&r.sum==='ⓘ How orders work'&&r.vis===0,'Actions: the long explanation is folded behind "ⓘ How orders work"',JSON.stringify(r));
ok(r.conf===true,'Actions: no greyed-out Confirm button before there is a plan');
await p.click('details.wf-howto>summary');r=await p.evaluate(()=>{const d=document.querySelector('details.wf-howto');return {open:d.open,txt:d.innerText}});ok(r.open&&/Every order is checked by the game's rules/.test(r.txt),'tapping it shows the explanation',JSON.stringify(r).slice(0,160));
await p.fill('#ancientPrompt','dig new canals');await p.click('#ancientTranslate');await p.waitForTimeout(300);r=await p.evaluate(()=>({h:$('ancientConfirm').hidden,d:$('ancientConfirm').disabled,t:$('ancientConfirm').textContent}));ok(!r.h&&!r.d&&/Confirm plan \(1 order\)/.test(r.t),'with a plan the Confirm button is back',JSON.stringify(r));
await p.evaluate(()=>{gameState.ui.chatTarget='UMM';openContextPanel('chats','list')});await p.waitForTimeout(250);
r=await p.evaluate(()=>{const d=document.querySelector('details.wf-howto');return {sum:d?.querySelector('summary')?.textContent,open:d?.open}});ok(r.sum==='ⓘ How chats work'&&!r.open,'Chats: explanation folded behind "ⓘ How chats work"',JSON.stringify(r));
await p.evaluate(()=>openContextPanel('advisor'));await p.waitForTimeout(250);
r=await p.evaluate(()=>{const c=document.querySelector('.wf-adv-chips');const cr=c.getBoundingClientRect();return {over:c.scrollWidth>c.clientWidth+1,inside:[...c.querySelectorAll('button')].every(x=>{const q=x.getBoundingClientRect();return q.right<=cr.right+1&&q.left>=cr.left-1})}});ok(!r.over&&r.inside,'Advisor: all three chips are fully visible (they wrap)',JSON.stringify(r));
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM35 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
