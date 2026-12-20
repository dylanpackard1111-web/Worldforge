// Milestone 43: bargaining. Answer a grain demand with a smaller offer; the rival settles or names its floor. Declined trade and alliance proposals say what would change the rival's mind.
// Run: node dev-tests/wf_m43_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=()=>p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();
 const s=gameState;s.nations.LAG.economy.grain=Math.max(s.nations.LAG.economy.grain,60);s.treaties.push({id:'T-dem',type:'demand',parties:['UMM','LAG'],proposedBy:'UMM',proposedTo:'LAG',createdTurn:s.date.turn,expiresTurn:s.date.turn+1,status:'proposed',terms:{kind:'grain',amount:20},reason:'test'});persist()});
await start();
let r=await p.evaluate(()=>{const d1=wfAncientDemandCounterDecision(gameState,gameState.treaties.find(t=>t.id==='T-dem'),19),d2=wfAncientDemandCounterDecision(gameState,gameState.treaties.find(t=>t.id==='T-dem'),1);return {d1,d2}});
ok(r.d1.accept&&!r.d2.accept&&r.d2.floor>1&&r.d2.floor<=18,'a rival settles for most of its demand but not for a token',JSON.stringify(r));
// typed answer
const typed=await p.evaluate(()=>{const F=wfAncientFacts(gameState);return [wfAncientRulesInterpret('Offer Umma 8 grain instead',F),wfAncientRulesInterpret('tell umma we will pay 30 grain',F)]});
ok(JSON.stringify(typed[0]).includes('"decision":"counter"')&&JSON.stringify(typed[0]).includes('"amount":8'),'"offer Umma 8 grain instead" becomes a counter-offer',JSON.stringify(typed[0]).slice(0,300));
ok(!JSON.stringify(typed[1]).includes('"decision":"counter"'),'an amount above the demand is not read as a counter-offer',JSON.stringify(typed[1]).slice(0,200));
// card button
await p.evaluate(()=>openContextPanel('chats'));await p.waitForTimeout(200);
r=await p.evaluate(()=>{const el=document.querySelector('#contextContent [data-ancient-treaty="counter"]');return el?el.textContent:null});
ok(/Offer 10 grain instead/.test(r||''),'the demand card offers half the grain',r);
await p.evaluate(()=>closeContextPanel());
// a low offer: the rival names its floor and keeps the demand open
r=await p.evaluate(()=>{const s=structuredClone(gameState);const g0=s.nations.LAG.economy.grain;const n=resolveTurn(s,[{type:'respond_treaty',treatyId:'T-dem',decision:'counter',amount:2}]);const tr=n.treaties.find(t=>t.id==='T-dem');window.__n=n;return {st:tr.status,amt:tr.terms.amount,h:tr.haggled,exp:tr.expiresTurn-n.date.turn,ev:n.lastTurnEvents.find(e=>/will settle for/.test(e.text))?.text,lost:g0-n.nations.LAG.economy.grain,war:wfAtWar(n,'UMM','LAG')}});
ok(r.st==='proposed'&&r.h&&r.amt>2&&r.amt<20&&/will settle for/.test(r.ev||'')&&!r.war,'a low offer gets a counter: the rival names its price and waits',JSON.stringify(r));
r=await p.evaluate(()=>{const n=window.__n;const m=resolveTurn(structuredClone(n),[{type:'respond_treaty',treatyId:'T-dem',decision:'accept'}]);const tr=m.treaties.find(t=>t.id==='T-dem');return {st:tr.status,ev:m.lastTurnEvents.find(e=>/settles/.test(e.text))?.text}});
ok(r.st==='accepted'&&/smaller payment/.test(r.ev||''),'paying the named price settles the demand',JSON.stringify(r));
// a fair offer settles at once
r=await p.evaluate(()=>{const s=structuredClone(gameState);const g0=s.nations.LAG.economy.grain,u0=s.nations.UMM.economy.grain;const n=resolveTurn(s,[{type:'respond_treaty',treatyId:'T-dem',decision:'counter',amount:19}]);const tr=n.treaties.find(t=>t.id==='T-dem');return {st:tr.status,ev:n.lastTurnEvents.find(e=>/settles/.test(e.text))?.text}});
ok(r.st==='accepted'&&/19(\.0)? of the 20/.test(r.ev||''),'a fair offer settles the demand at once',JSON.stringify(r));
// order preview
r=await p.evaluate(()=>{const x=wfAncientOrderEffect({type:'respond_treaty',nationId:'LAG',treatyId:'T-dem',decision:'counter',amount:2},[]);return typeof x==='string'?x:JSON.stringify(x)});
ok(/would probably turn this down and ask for about/.test(r),'the preview says whether the rival is likely to settle',r.slice(0,200));
// declined alliance explains the gap
await start();r=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.URK.diplomacy.relations.LAG=5;s.nations.LAG.diplomacy.relations.URK=5;s.treaties.push({id:'AN-x',type:'alliance',parties:['LAG','URK'],proposedBy:'LAG',proposedTo:'URK',createdTurn:s.date.turn-3,expiresTurn:s.date.turn,status:'proposed'});const n=resolveTurn(s,[]);return n.lastTurnEvents.find(e=>/declines .*alliance/.test(e.text))?.text});
ok(/relations with you are \d+; it agrees to an alliance at \d+ or more/.test(r||'')&&/visits? would close the gap/.test(r),'a declined alliance says how far relations are from enough',r);
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`\nM43 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
