// Milestone 34: peace, trade, alliance and lower-tribute offers to you show above the order box until answered, so they do not lapse unseen.
// Run: node dev-tests/wf_m34_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const st=()=>p.evaluate(()=>{wfAncientSyncDockWarning();const w=$('wfDockWarn');return {hidden:w.hidden,text:w.textContent,soft:w.classList.contains('wf-soft'),bg:getComputedStyle(w).backgroundColor,box:w.getBoundingClientRect().toJSON(),bar:$('wfCommandBar').getBoundingClientRect().toJSON()}});
let r=await st();ok(r.hidden,'no offers: no banner');
await p.evaluate(()=>{const t=gameState.date.turn;gameState.treaties.push({id:'T1',type:'trade',parties:['UR','LAG'],proposedBy:'UR',proposedTo:'LAG',createdTurn:t,expiresTurn:t+3,status:'proposed'},{id:'T2',type:'alliance',parties:['URK','LAG'],proposedBy:'URK',proposedTo:'LAG',createdTurn:t,expiresTurn:t+2,status:'proposed'})});
r=await st();ok(!r.hidden&&r.soft&&/^✉ Uruk proposes an alliance\. Answer in Chats before \w+, or it lapses\. 1 more offer waiting\.$/.test(r.text),'the soonest offer shows, with how many more wait',r.text);
ok(r.box.bottom<=r.bar.top+1&&r.box.width>100,'the banner sits above the order box',JSON.stringify([r.box.bottom,r.bar.top]));
await p.evaluate(()=>{const t=gameState.date.turn;gameState.treaties.push({id:'P1',type:'peace',parties:['UMM','LAG'],proposedBy:'UMM',proposedTo:'LAG',terms:{captives:'return',tribute:{from:'UMM',to:'LAG',kind:'grain',amount:2}},createdTurn:t,expiresTurn:t+3,status:'proposed'})});
r=await st();ok(/^✉ Umma offers peace \(.*2(\.0)? grain.*\)\. Answer in Chats/.test(r.text)&&/2 more offers waiting/.test(r.text),'a peace offer comes first, with its terms',r.text);
await p.click('#wfDockWarn');await p.waitForTimeout(250);r=await p.evaluate(()=>({panel:gameState.ui.activePanel,t:gameState.ui.chatTarget}));ok(r.panel==='chats'&&r.t==='UMM','tapping it opens the chat with Umma',JSON.stringify(r));
await p.evaluate(()=>{closeContextPanel();gameState.pendingOrders.push({type:'respond_treaty',treatyId:'P1',decision:'accept',nationId:'LAG',label:'x'})});
r=await st();ok(/^✉ Uruk proposes an alliance/.test(r.text)&&/1 more offer/.test(r.text),'an answered offer drops off the banner',r.text);
await p.evaluate(()=>{const t=gameState.date.turn;gameState.treaties.push({id:'D1',type:'demand',parties:['KIS','LAG'],proposedBy:'KIS',proposedTo:'LAG',terms:{kind:'grain',amount:5},createdTurn:t,expiresTurn:t+2,status:'proposed'})});
r=await st();ok(/^⚠ Kish demands/.test(r.text)&&!r.soft,'a demand (a war threat) still takes the banner, in the warning colour',r.text);
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM34 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
