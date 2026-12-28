// G144: answering an enemy's offer in Chats, as Qin at war with the Rong. "we accept your terms" is an answer, not "a formal proposal",
// and the answer names the terms. A plural people's name takes "peoples'" (not "peoples's"). At war the ruler speaks of the war, not
// of alliance thresholds. "we will pay grain but never be your tributary" is a peace offer with grain (it was read as defiance), and
// a grain offer with no amount offers what we can spare, not 10 grain we do not have.
// Run: node dev-tests/wf_g144_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('QIN');Object.assign(gameState.nations.RON.economy,{population:74,basePopulation:74,levy:6,silver:6,labour:12.4,grain:53.9});Object.assign(gameState.nations.QIN.economy,{population:40,basePopulation:40,levy:3,silver:10,labour:6.8,grain:29.1});gameState.nations.QIN.stats.prestige=43; /* G351: lands have other sizes now; this test keeps the war it was written for */
 const orders={0:['declare war on the Rong','raise the levy'],1:['march on the Rong'],3:['march on the Rong']};
 for(let m=0;m<5;m++){const os=[];for(const t of orders[m]||[]){const pl=await wfAncientMakePlan(t,'actions');for(const o of pl.orders||[])os.push(wfAncientFinishOrder(o))}
  const S=resolveTurn(gameState,os);Object.assign(gameState,S)}
 const offer=(gameState.treaties||[]).find(t=>t.proposedTo==='QIN'&&t.proposedBy==='RON'&&t.type==='peace'&&t.status==='proposed');
 const say=async t=>{const pl=await wfAncientMakePlan(t,'chat:RON');return {orders:pl.orders.map(o=>o.type+(o.decision?':'+o.decision:'')),terms:pl.orders[0]?.terms||null,label:pl.orders[0]?.label||'',reply:String(wfAncientChatReply('RON',pl))}};
 const acc=await say('we accept your terms'),pay=await say('we will pay grain but never be your tributary'),nev=await say('we will never submit'),two=await say('we can give 2 grain, but we will never submit');
 const grain=gameState.nations.QIN.economy.grain;
 return {offer:!!offer,acc,pay,nev,two,grain,poss:[wfPoss('Rong and Di peoples'),wfPoss('Sparta'),wfPoss('Thebes'),wfPoss('Scythians')]}});
ok(r.offer,'the Rong offer Qin peace terms during the war');
ok(r.acc.orders.join()==='respond_treaty:accept'&&/^Your envoys will carry your answer: accept /.test(r.acc.reply)&&/The terms: [^;]*; captives are returned(; Qin becomes a tributary of Rong)?\./.test(r.acc.reply)&&!/formal proposal/.test(r.acc.reply),'accepting their terms is an answer that names the terms',r.acc.reply.slice(0,260));
ok(/the Rong and Di peoples' peace offer/.test(r.acc.reply)&&!/peoples's/.test(r.acc.reply),'plural possessive: "the Rong and Di peoples\' peace offer"',r.acc.reply.slice(0,160));
ok(r.poss.join('|')==="the Rong and Di peoples'|Sparta's|Thebes's|Scythians'",'wfPoss keeps city names ending in s as "Thebes\'s"',r.poss.join('|'));
ok(/answer stiffly: we have been at war with you for 5 months\. Our levy strength is [\d.]+ against your [\d.]+, and the war goes our way \(war score \+\d+\)/.test(r.acc.reply)&&!/An alliance needs/.test(r.acc.reply),'at war the ruler speaks of the war, not alliance thresholds',r.acc.reply.slice(-260));
ok(r.pay.orders.join()==='make_peace'&&r.pay.terms?.tribute?.from==='QIN'&&!r.pay.terms?.tributary&&r.pay.terms.tribute.amount<=r.grain&&r.pay.terms.tribute.amount>=1,'"we will pay grain but never be your tributary" offers peace with grain we can spare',JSON.stringify(r.pay.terms)+' grain '+r.grain);
ok(r.two.orders.join()==='make_peace'&&r.two.terms?.tribute?.amount===2&&!r.two.terms?.tributary,'"we can give 2 grain, but we will never submit" offers 2 grain',JSON.stringify(r.two.terms));
ok(!r.nev.orders.length&&/the war goes on/.test(r.nev.reply),'"we will never submit" alone is still defiance',r.nev.reply.slice(0,120));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G144 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
