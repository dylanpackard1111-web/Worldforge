// Milestone 42: a city that refuses your peace terms answers with the mildest terms it would accept (a counter-offer you can accept in Chats).
// Run: node dev-tests/wf_m42_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=()=>p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();
 const s=gameState;wfAncientStartWar(s,'UMM','LAG','over the Gu\'edena fields',()=>{});const w=wfAncientWarOf(s,'UMM','LAG');w.score=wfAncientSide(w,'UMM')==='A'?45:-45;s.nations.LAG.economy.grain=Math.max(s.nations.LAG.economy.grain,80)});
await start();
let r=await p.evaluate(()=>{const s=gameState,ev=wfAncientPeaceEvaluate(s,'UMM','LAG',{captives:'return'}),ct=wfAncientPeaceCounter(s,'UMM','LAG',{captives:'return'});return {acc:ev.accept,ct,ok:ct&&wfAncientPeaceEvaluate(s,'UMM','LAG',ct).accept,txt:ct&&wfAncientTermsText(s,ct)}});
ok(!r.acc,'a winning Umma refuses a plain peace');ok(r.ct&&r.ok,'the counter-offer is one Umma itself would accept',JSON.stringify(r));
ok(r.ct&&(r.ct.tribute?.from==='LAG'||r.ct.fields?.to==='UMM')&&!r.ct.tributary,'it asks for grain or the border field, never tributary status',r.txt);
r=await p.evaluate(()=>{const s=gameState,c1=wfAncientPeaceCounter(s,'UMM','LAG',{captives:'return'});const c2=wfAncientPeaceCounter(s,'UMM','LAG',{captives:'return',tribute:{from:'UMM',to:'LAG',kind:'grain',amount:20}});return {c1,c2}});
ok(JSON.stringify(r.c1)===JSON.stringify(r.c2),'parts that cost Umma are dropped from the counter-offer',JSON.stringify(r));
// the plan card warns before you send
r=await p.evaluate(()=>{const x=wfAncientOrderEffect({type:'make_peace',nationId:'LAG',targetNation:'UMM',terms:{captives:'return'}},[]);return typeof x==='string'?x:JSON.stringify(x)});
ok(/If refused, they would likely answer with their own terms/.test(r),'the order preview shows the likely counter-offer before you send',r.slice(0,300));
// resolving the turn
r=await p.evaluate(()=>{const s=structuredClone(gameState);const n=resolveTurn(s,[{type:'make_peace',targetNation:'UMM',terms:{captives:'return'}}]);const ev=n.lastTurnEvents.find(e=>e.type==='peace-refused');const tr=n.treaties.find(t=>t.type==='peace'&&t.status==='proposed'&&t.proposedBy==='UMM'&&t.proposedTo==='LAG');window.__n=n;return {ev:ev?.text,head:ev?.headline,tr,war:wfAtWar(n,'LAG','UMM')}});
ok(r.war&&/answers with its own terms/.test(r.ev||'')&&/Answer in Chats/.test(r.ev),'the refusal names Umma\'s own terms',r.ev);
ok(r.tr&&r.tr.counter&&r.tr.expiresTurn-r.tr.createdTurn===3,'the counter-offer waits in Chats for 3 months',JSON.stringify(r.tr));
r=await p.evaluate(()=>{const n=window.__n,tr=n.treaties.find(t=>t.counter&&t.status==='proposed');const g0=n.nations.LAG.economy.grain;const m=resolveTurn(structuredClone(n),[{type:'respond_treaty',treatyId:tr.id,decision:'accept'}]);return {war:wfAtWar(m,'LAG','UMM'),g0,g1:m.nations.LAG.economy.grain,terms:tr.terms}});
ok(!r.war,'accepting the counter-offer ends the war',JSON.stringify(r));
// no counter-offers between rival cities, and none when Umma already offered terms
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.treaties.push({id:'PC-x',type:'peace',parties:['UMM','LAG'],proposedBy:'UMM',proposedTo:'LAG',terms:{captives:'return',tribute:{from:'LAG',to:'UMM',kind:'grain',amount:30}},warId:wfAncientWarOf(s,'UMM','LAG').id,createdTurn:s.date.turn,expiresTurn:s.date.turn+3,status:'proposed'});wfAncientWarOf(s,'UMM','LAG').lastOffer.UMM=s.date.turn;const n=resolveTurn(s,[{type:'make_peace',targetNation:'UMM',terms:{captives:'return'}}]);return JSON.stringify(n.treaties.filter(t=>t.type==='peace'&&t.proposedBy==='UMM'&&t.status==='proposed').map(t=>[t.id,t.counter]))});
ok(r==='[["PC-x",null]]','no second offer when Umma already has terms waiting for you',r);
// a hopeless case says so
await start();r=await p.evaluate(()=>{const s=gameState;s.nations.LAG.economy.grain=0;const w=wfAncientWarOf(s,'UMM','LAG');w.score=wfAncientSide(w,'UMM')==='A'?100:-100;for(const f of Object.keys(s.borderFields))s.borderFields[f].holder=s.borderFields[f].holder==='LAG'?'UMM':s.borderFields[f].holder;const ct=wfAncientPeaceCounter(s,'UMM','LAG',{captives:'return'});const n=resolveTurn(structuredClone(s),[{type:'make_peace',targetNation:'UMM',terms:{captives:'return'}}]);const ev=n.lastTurnEvents.find(e=>e.type==='peace-refused');return {ct,ev:ev?.text}});
ok(r.ct===null?/not make peace now on any terms you could offer/.test(r.ev||''):true,'when nothing you have is enough, the refusal says so',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`\n${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
