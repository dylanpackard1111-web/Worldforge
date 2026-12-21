// G30 (Pax: a rival's buy-off offer): a city at war with your ally offers you silver to swear an oath of peace; the silver is paid when you swear.
// Run: node dev-tests/wf_g30_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('sumer');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('UR');gameState.ui.guideOff=true;const s=gameState;
 for(const [a,b] of [['UR','LAG'],['LAG','UR']])s.nations[a].diplomacy.allies=[...new Set([...(s.nations[a].diplomacy.allies||[]),b])];wfAncientStartWar(s,'UMM','LAG','test',()=>{});s.nations.UMM.economy.silver=20;s.nations.UR.economy.levy=4;
 const K=WF_ANCIENT_BUYOFF,c=K.chance;K.chance=1;const o=wfAncientAIBuyOff(s,'UMM');const none=wfAncientAIBuyOff(s,'KIS');K.chance=c;return {o,none}});
ok(r.o?.type==='propose_pact'&&r.o.targetNation==='UR'&&r.o.silver>=3&&r.o.silver<=8,'Umma, at war with your ally Lagash, offers silver for an oath of peace',JSON.stringify(r.o));
ok(/stay out of its war with your ally Lagash/.test(r.o?.reason||''),'it says why',r.o?.reason);
ok(r.none===null,'a city not at war with your ally offers nothing',JSON.stringify(r.none));
r=await p.evaluate(o=>{let S=gameState;const K=WF_ANCIENT_BUYOFF,c=K.chance;K.chance=1;S=resolveTurn(S,[]);K.chance=c;const tr=S.treaties.find(t=>t.type==='pact'&&t.proposedBy==='UMM'&&t.status==='proposed');
 Object.keys(gameState).forEach(k=>delete gameState[k]);Object.assign(gameState,S);const msgs=wfAncientRivalMessages(S.lastTurnEvents,S.date.turn-1);return {tr,msg:(msgs.find(m=>m.id==='UMM')||{}).text||'',topic:wfAncientChatTopic('UMM'),ev:(S.lastTurnEvents||[]).filter(e=>/UMM/.test((e.actors||[]).join())&&e.type==='diplomacy').map(e=>e.text.slice(0,120))}},r.o);
ok(r.tr&&r.tr.silver>=3,'the offer waits as an oath of peace with silver attached',JSON.stringify(r.tr));
ok(/will pay [\d.]+ silver when you swear it/.test(r.msg),'Chats: the ruler names the price',r.msg);
ok(r.topic==='Silver for peace','the chat list calls it "Silver for peace"',r.topic);
r=await p.evaluate(tr=>{let S=gameState;const u0=S.nations.UMM.economy.silver,p0=S.nations.UR.economy.silver;S=resolveTurn(S,[{type:'respond_treaty',treatyId:tr.id,decision:'accept',nationId:'UR'}]);const tc=wfAncientTruce(S,'UR','UMM');const ev=(S.lastTurnEvents||[]).find(e=>/swear an oath of peace/.test(e.text));
 return {paidTo:S.nations.UR.economy.silver-p0,paidBy:u0-S.nations.UMM.economy.silver,amt:tr.silver,pact:!!tc?.pact,ev:ev?.text||'',head:ev?.headline}},r.tr);
ok(r.pact,'swearing makes an ordinary oath of peace',JSON.stringify(r));
ok(r.paidBy>=r.amt-0.01&&/pays [\d.]+ silver for the oath/.test(r.ev)&&/for silver$/.test(r.head||''),'Umma pays the silver when you swear, and the event says so',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG30 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
