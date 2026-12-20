// M63: chat phrases, round 2. Greetings, news, taunts and flattery get answers from the figures; "send us grain", "settle the border",
// "give us the Gu'edena", "can we be allies", "lets trade", "join our war", mediation and offerings in a chat.
// Run: node dev-tests/wf_m63_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true});
const ask=(id,t)=>p.evaluate(async([id,t])=>{const pl=await wfAncientMakePlan(t,'chat:'+id);return {orders:pl.checked.map(x=>x.order.type+(x.order.targetNation?':'+x.order.targetNation:'')),q:pl.question||'',reply:wfAncientChatReply(id,pl)}},[id,t]);
const nq=x=>!/couldn't turn/.test(x.q+x.reply);
let r=await ask('UMM','how are you');ok(/storehouses hold/.test(r.reply)&&!r.orders.length,'"how are you" gets the city\'s figures',JSON.stringify(r));
r=await ask('UR','any news');ok(/in Sumer, no cities are at war/.test(r.reply)&&!/  /.test(r.reply),'"any news" reports wars and alliances in Sumer',JSON.stringify(r));
r=await ask('UMM','you are weak');ok(/words do not move the council/.test(r.reply)&&!r.orders.length,'a taunt is answered with levy strengths and drafts nothing',JSON.stringify(r));
r=await ask('KIS','we honor the great king of kish');ok(/courtesy is noted/.test(r.reply),'flattery changes nothing',JSON.stringify(r));
r=await ask('UMM','we come in peace');ok(nq(r)&&!r.orders.length,'"we come in peace" is conversation',JSON.stringify(r));
r=await ask('UR','send us grain');ok(/part with grain/.test(r.q),'"send us grain" asks how (trade, gift or tribute)',JSON.stringify(r));
r=await ask('UR','we are starving please help');ok(/part with grain/.test(r.q),'"we are starving" asks how',JSON.stringify(r));
r=await ask('UMM',"let's settle the border");ok(/Mesalim/.test(r.q),'"settle the border" offers arbitration',JSON.stringify(r));
r=await ask('UMM',"give us the gu'edena");ok(/already hold/.test(r.q),'"give us the Gu\'edena" is a field claim',JSON.stringify(r));
r=await ask('UR','can we be allies');ok(r.orders.includes('propose_treaty:UR'),'"can we be allies" drafts an alliance',JSON.stringify(r));
r=await ask('UR','lets trade');ok(r.orders.includes('propose_treaty:UR'),'"lets trade" drafts a trade agreement',JSON.stringify(r));
r=await ask('UR','join our war against umma');ok(/not at war with Umma/.test(r.reply)&&/would likely stay out/.test(r.reply),'"join our war" outside a war gives the ally rule',JSON.stringify(r));
r=await ask('KIS','will you mediate between us and umma');ok(r.orders.includes('custom_action:KIS'),'"will you mediate" asks the city you are talking to',JSON.stringify(r));
r=await ask('NIP','we bring offerings to enlil');ok(r.orders.includes('custom_action:NIP'),'offerings to the chat city\'s god are drafted in the chat',JSON.stringify(r));
const box=await p.evaluate(()=>{const x=wfAncientRulesInterpret("Let's settle the border with Umma",wfAncientFacts(gameState));return x.question||''});ok(/Mesalim/.test(box),'the order box also offers arbitration');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM63 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
