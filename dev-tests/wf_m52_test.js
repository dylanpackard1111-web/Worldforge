// Milestone 52: rulers talk about themselves in chats: their ruler, their friends and enemies, why they feel as they do about you, other cities, and grain to spare.
// "Join us against Umma" outside a war gets the ally rule's answer; an apology or a wish for lasting peace drafts envoys.
// Run: node dev-tests/wf_m52_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const ask=(t,id)=>p.evaluate(async([t,id])=>{const pl=await wfAncientMakePlan(t,'chat:'+id);return {orders:pl.checked.map(x=>x.order.type+(x.err?'!':'')),talk:pl.talk,q:pl.question,reply:wfAncientChatReply(id,pl)}},[t,id]);
let r=await ask("Tell me about your king","UR");ok(r.talk&&/do not securely name the ruler of Ur/.test(r.reply)&&/reigned/.test(r.reply)&&/game persona/.test(r.reply),'a ruler not named in the sources is not given a made-up name',r.reply);
await p.evaluate(()=>{gameState.ui.chatTarget='UMM'});
r=await ask("Why do you hate us?","UMM");ok(/we see you as/.test(r.reply)&&/Gu'edena/.test(r.reply),'"why do you hate us" names the shared border fields',r.reply);
r=await ask("Who are you at war with?","UR");ok(/at war with no one/.test(r.reply)&&/allies/.test(r.reply),'"who are you at war with" lists wars and allies',r.reply);
await p.evaluate(()=>{const s=gameState;s.nations.UR.diplomacy.relations.ERI=30;s.nations.UR.diplomacy.relations.URK=-20});
r=await ask("Who do you trust?","UR");ok(/best of Eridu \(relations 30\)/.test(r.reply)&&/worst of Uruk \(relations -20\)/.test(r.reply),'"who do you trust" names the warmest and coldest cities',r.reply);
r=await ask("Do you fear Umma?","UR");ok(/Of Umma: its levy strength is/.test(r.reply)&&/our relations with it stand at/.test(r.reply),'asking about another city compares strengths',r.reply);
r=await ask("Can we borrow some grain?","UR");ok(/grain/.test(r.reply)&&/not as loans/.test(r.reply),'asking to borrow grain says what the city can spare and how grain moves',r.reply);
r=await ask("Join us against Umma","UR");ok(r.orders.join()==='call_to_arms!'&&/you are not at war with Umma/.test(r.reply)&&/would likely (march with you|stay out)/.test(r.reply),'"join us against Umma" outside a war gets the ally rule\'s answer',r.reply);
r=await ask("Lend us your levy","UR");ok(/against whom/.test(r.reply),'"lend us your levy" with no war asks against whom',r.reply);
r=await ask("Sorry for the insult","UMM");ok(r.orders.join()==='improve_relations','an apology drafts envoys with gifts',JSON.stringify(r));
r=await ask("Let us have peace forever","UMM");ok(r.orders.join()==='propose_pact','a wish for lasting peace with a city you are not fighting drafts an oath of peace (M56)',JSON.stringify(r));
r=await ask("We are friends, aren't we?","UR");ok(/we see you as/.test(r.reply),'"we are friends, aren\'t we?" is answered with the attitude',r.reply);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM52 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
