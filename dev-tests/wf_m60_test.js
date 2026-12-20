// Milestone 60: rivals offer you oaths of peace. A cautious, pious or greedy neighbour that fears your levy writes in Chats offering an oath;
// you answer with the buttons or in words ("we accept"), and an accepted oath is the same 24-month pact as one you propose.
// Run: node dev-tests/wf_m60_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
let x=await p.evaluate(()=>{const s=gameState;s.personas.UMM='cautious';s.nations.LAG.economy.levy=12;s.nations.UMM.diplomacy.relations.LAG=0;s.nations.LAG.diplomacy.relations.UMM=0;let pa=null,turn=null;
 for(let k=0;k<40&&!pa;k++){const c=structuredClone(s);c.date.turn=s.date.turn+k;pa=wfAncientAIPactOffer(c,'UMM');if(pa)turn=c.date.turn}
 const proud=(()=>{const c=structuredClone(s);c.personas.UMM='proud';let any=false;for(let k=0;k<40;k++){c.date.turn=s.date.turn+k;if(wfAncientAIPactOffer(c,'UMM'))any=true}return any})();
 return {pa,turn,proud}});
ok(x.pa&&x.pa.type==='propose_pact'&&x.pa.targetNation==='LAG'&&/fears your levy/.test(x.pa.reason),'a cautious Umma facing a much stronger levy decides to offer an oath',JSON.stringify(x.pa));
ok(!x.proud,'a proud ruler never offers one',x.proud);
x=await p.evaluate(()=>{const s=gameState,t0=s.date.turn;const o={type:'propose_pact',nationId:'UMM',targetNation:'LAG',label:'Offer an oath of peace',reason:'test'};const err=wfAncientCheckOrder(s,'UMM',o);
 const S=resolveTurn(structuredClone(s),[]);/* apply directly through the resolver path used by rivals */
 s.treaties.push({id:'PA-T',type:'pact',parties:['UMM','LAG'],proposedBy:'UMM',proposedTo:'LAG',createdTurn:t0,expiresTurn:t0+3,status:'proposed',reason:'it fears your levy'});const msgs=wfAncientRivalMessages([],t0,s);return {err,msg:msgs.find(m=>m.id==='UMM')?.text||'',aw:wfAncientFacts(s).awaitingAnswer.find(a=>a.from==='UMM')?.type}});
ok(!x.err,'a rival may offer the player an oath',x.err);
ok(/offers Lagash an oath of peace/.test(x.msg),'the offer arrives as a message in Chats',x.msg);
ok(x.aw==='pact','the offer waits for your answer',x.aw);
await p.evaluate(()=>{gameState.ui.chatTarget='UMM';openContextPanel('chats')});await p.waitForTimeout(300);
x=await p.evaluate(()=>({btn:!!document.querySelector('[data-ancient-treaty="accept"]'),txt:document.querySelector('#contextContent').innerText.slice(0,600)}));
ok(x.btn,'Chats shows an accept button for the oath',x.txt.slice(0,300));
x=await p.evaluate(async()=>{const pl=await wfAncientMakePlan('We accept','chat:UMM');return pl.checked.map(c=>c.order.type+':'+c.order.decision+(c.err?'!'+c.err:''))});
ok(x.join()==='respond_treaty:accept','"we accept" answers the oath',JSON.stringify(x));
x=await p.evaluate(()=>{const S=resolveTurn(structuredClone(gameState),[{type:'respond_treaty',treatyId:'PA-T',decision:'accept',nationId:'LAG'}]);const tc=wfAncientTruce(S,'LAG','UMM');return {tc,text:S.lastTurnEvents.filter(e=>/oath of peace/.test(e.text)).map(e=>e.text).join(' '),m:wfAncientWarMotive(S,'UMM','LAG')}});
ok(x.tc?.pact&&x.tc.until-x.tc.since===24&&/swear an oath of peace/.test(x.text),'accepting swears the 24-month oath',JSON.stringify(x.tc));
ok(x.m===null,'Umma then has no reason to attack you',JSON.stringify(x.m));
x=await p.evaluate(()=>{const s=structuredClone(gameState);s.settings.stewards=true;const sp=wfAncientStewardSplit(s);closeContextPanel();wfAncientSyncDockWarning();return {big:sp.big.find(o=>o.offerType==='pact'),routine:sp.routine.some(o=>o.offerType==='pact'),dock:document.getElementById('wfDockWarn')?.textContent||''}});
ok(x.big&&!x.routine&&/oath of peace offered by Umma/.test(x.big.label),'with stewards on, an oath offer pauses time and asks you',JSON.stringify(x.big));
ok(/Umma offers an oath of peace/.test(x.dock),'the dock reminds you the offer is waiting',x.dock);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM60 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
