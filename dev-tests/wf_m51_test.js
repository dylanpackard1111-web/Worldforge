// Milestone 51: rulers bargain in chats. A gift offered with a proposal ("5 grain if you sign a trade deal") becomes both orders and the ruler says if it is enough;
// rulers say what they want and whether they would stand with you, from the game's rules.
// Run: node dev-tests/wf_m51_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const ask=t=>p.evaluate(async t=>{const pl=await wfAncientMakePlan(t,'chat:UR');return {orders:pl.checked.filter(x=>!x.err).map(x=>x.order.type),reply:wfAncientChatReply('UR',pl)}},t);
let r=await ask("I'll give you 5 grain if you sign a trade deal");
ok(r.orders.join()==='give_gift,propose_treaty','a gift offered on a condition becomes the gift and the proposal',JSON.stringify(r.orders));
ok(/Your gift would raise relations by about/.test(r.reply)&&/likely agree|fall short/.test(r.reply),'the ruler says whether the gift is enough',r.reply);
r=await ask("We will send 10 grain in return for an alliance");ok(r.orders.join()==='give_gift,propose_treaty','"in return for an alliance" proposes the alliance',JSON.stringify(r.orders));
ok(/an alliance at 25/.test(r.reply)&&/fall short by/.test(r.reply),'a gift too small for an alliance says by how much',r.reply);
r=await ask("What do you want from us?");ok(/we seek/.test(r.reply)&&/alliance/.test(r.reply)&&!r.orders.length,'"what do you want" gets an answer from the ruler\'s needs',r.reply);
await p.evaluate(()=>{gameState.nations.UR.economy.grain=1});r=await ask("What do you need?");ok(/grain above all/.test(r.reply),'a hungry city asks for grain first',r.reply);
r=await ask("Will you help us if Umma attacks?");ok(/if Umma attacked you, we would likely stay out/.test(r.reply)&&/our relations with Lagash/.test(r.reply),'"will you help us" is answered from the ally rules',r.reply);
await p.evaluate(()=>{const s=gameState;s.nations.UR.diplomacy.relations.LAG=60;s.nations.LAG.diplomacy.relations.UR=60;s.nations.UR.economy.grain=60;s.treaties.push({id:'AL',type:'alliance',parties:['LAG','UR'],status:'accepted'});wfAncientSetTreatyMembership(s.nations.LAG,s.nations.UR,'alliance')});
r=await ask("Will you defend us against Umma?");ok(/would likely (stand with you|stay out)/.test(r.reply)&&!/no alliance with you/.test(r.reply),'an ally answers without the "no alliance" note',r.reply);
r=await p.evaluate(()=>wfAncientSplitClauses('if Umma attacks, raise the levy').length);ok(r>=1,'standing orders with "if" are left alone',r);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM51 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
