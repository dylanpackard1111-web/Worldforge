// Milestone 56: oaths of peace. "Let us swear not to attack each other" drafts an oath; the other city swears if it is not hostile and has no reason for war, or if your levy overawes it.
// Neither side may start a war for 24 months; breaking the oath costs stability and standing with every city. Negated war words ("we will not attack Umma") are never read as war.
// Run: node dev-tests/wf_m56_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const ask=(t,id)=>p.evaluate(async([t,id])=>{const pl=await wfAncientMakePlan(t,id?'chat:'+id:'actions');return {orders:pl.checked.map(x=>x.order.type+(x.order.targetNation||'')),q:pl.question,reply:id?wfAncientChatReply(id,pl):''}},[t,id]);
let r=await ask("Let us swear not to attack each other","UR");ok(r.orders.join()==='propose_pactUR'&&/likely swear/.test(r.reply),'"let us swear not to attack each other" drafts an oath, and Ur says it would swear',JSON.stringify(r));
r=await ask("Non-aggression pact with Umma",null);ok(r.orders.join()==='propose_pactUMM','"non-aggression pact with Umma" works in the order box',JSON.stringify(r));
r=await ask("Swear an oath of peace",null);ok(/With which city/.test(r.q||''),'an oath with no city asks which',JSON.stringify(r));
for(const t of ["We will not attack Umma","Never declare war on Ur","Don't attack Ur"]){r=await ask(t,null);ok(!r.orders.some(o=>/declare_war|march_levy/.test(o))&&/No war with/.test(r.q||''),'"'+t+'" is not read as war',JSON.stringify(r))}
r=await ask("I promise we won't attack you","UMM");ok(r.orders.join()==='propose_pactUMM','"I promise we won\'t attack you" in a chat offers an oath',JSON.stringify(r));
r=await ask("Declare war on Umma",null);ok(r.orders.join()==='declare_warUMM','declaring war still works',JSON.stringify(r));
let x=await p.evaluate(()=>{const s=structuredClone(gameState);let S=resolveTurn(s,[{...wfAncientFinishOrder({type:'propose_pact',targetNation:'UR'},s),nationId:'LAG'}]);const tc=wfAncientTruce(S,'LAG','UR');const sworn=S.lastTurnEvents.some(e=>/swear an oath of peace/.test(e.text));
 const ai=!!wfAncientWarMotive(Object.assign(structuredClone(S),{}),'UR','LAG'),again=wfAncientCheckOrder(S,'LAG',{type:'propose_pact',targetNation:'UR',nationId:'LAG'}),fx=wfAncientOrderEffect.call(null,{...wfAncientFinishOrder({type:'declare_war',targetNation:'UR'},S),nationId:'LAG'},[]);
 const st=S.nations.LAG.stats.stability,rk=wfRel(S,'KIS','LAG');S=resolveTurn(S,[{...wfAncientFinishOrder({type:'declare_war',targetNation:'UR'},S),nationId:'LAG'}]);
 return {tc,sworn,ai,again,dst:st-S.nations.LAG.stats.stability,drk:rk-wfRel(S,'KIS','LAG'),war:wfAtWar(S,'LAG','UR'),broke:S.lastTurnEvents.some(e=>/breaks the oath of peace/.test(e.text)),led:(S.ledger||[]).find(l=>l.kind==='pact')?.status}});
ok(x.sworn&&x.tc?.pact&&x.tc.until-x.tc.since===24,'Ur swears; an oath truce holds for 24 months',JSON.stringify(x.tc));
ok(/already holds/.test(x.again||''),'a second oath while one holds is refused',x.again);
ok(x.war&&x.broke&&x.dst>=7.5&&x.drk>=9,'you can break the oath, at a cost in stability and standing with every city',JSON.stringify(x));
ok(x.led==='broken','the ledger records the broken oath',x.led);
x=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.UMM.diplomacy.relations.LAG=-60;s.nations.UMM.economy.levy=8;return wfAncientPactDecision(s,'LAG','UMM')});
ok(!x.accept&&/reason to fight you/.test(x.why.join(' ')),'a city with a reason to fight you refuses an oath',JSON.stringify(x));
x=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.UMM.diplomacy.relations.LAG=-60;s.nations.LAG.economy.levy=20;return wfAncientPactDecision(s,'LAG','UMM')});
ok(x.accept&&x.fear,'a much stronger levy overawes a hostile city into swearing',JSON.stringify(x));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM56 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
