// Milestone 59: chat phrases. "Why did you attack us?" is a question, never a war; rulers answer about peace terms, the strongest city, farewells and a yes with nothing to answer;
// "you will regret this" is a warning; "pay tribute or face our army" is a demand; "let's sign a treaty" asks which kind; "join me and we will crush Umma" asks for help; "ally with us against Umma" proposes the alliance to the city you are talking to.
// Run: node dev-tests/wf_m59_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const ask=(id,t)=>p.evaluate(async([id,t])=>{const pl=await wfAncientMakePlan(t,'chat:'+id);return {orders:pl.checked.map(x=>x.order.type+(x.order.targetNation||'')),q:pl.question||'',reply:wfAncientChatReply(id,pl)}},[id,t]);
let r=await ask('UMM',"Why did you attack us?");ok(!r.orders.length&&/have not attacked you/.test(r.reply),'"why did you attack us?" is answered, never drafted as war',JSON.stringify(r));
r=await ask('UMM',"You will regret this");ok(r.orders.join()==='issue_warningUMM','"you will regret this" is a warning',JSON.stringify(r));
r=await ask('UMM',"Pay tribute or face our army");ok(r.orders.join()==='demand_tributeUMM','"pay tribute or face our army" is a demand',JSON.stringify(r));
r=await ask('UR',"Let's sign a treaty");ok(/Which kind of treaty with Ur/.test(r.q),'"let\'s sign a treaty" asks which kind',JSON.stringify(r));
r=await ask('UR',"Join me and we will crush Umma together");ok(r.orders.join()==='call_to_armsUMM'&&/not at war with Umma/.test(r.reply),'"join me and we will crush Umma" asks Ur for help and gets the ally rule\'s answer',JSON.stringify(r));
r=await ask('UR',"Ally with us against Umma");ok(r.orders.join()==='propose_treatyUR','"ally with us against Umma" proposes the alliance to Ur',JSON.stringify(r));
r=await ask('UR',"Who is the strongest city?");ok(/the strongest city is/.test(r.reply),'"who is the strongest city?" is answered from levy strength',r.reply);
r=await ask('UR',"Goodbye");ok(/farewell/.test(r.reply),'"goodbye" gets a farewell',r.reply);
r=await ask('UMM',"We accept");ok(/nothing from Umma is waiting/.test(r.reply),'"we accept" with nothing pending says so',r.reply);
r=await ask('UMM',"How much would it take for peace?");ok(!r.orders.length&&/not at war with you/.test(r.reply),'asking about peace with no war says so',JSON.stringify(r));
await p.evaluate(()=>{wfAncientStartWar(gameState,'LAG','UMM','test',()=>{})});
r=await ask('UMM',"What terms would you accept for peace?");ok(/would accept peace on these terms|will not make peace yet|would probably (accept|refuse)/.test(r.reply),'at war, the ruler names the terms it would accept',r.reply);
r=await ask('UR',"Would you sell us grain?");ok(/spare/.test(r.reply),'"would you sell us grain?" says what Ur can spare',r.reply);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM59 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
