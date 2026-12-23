// G199: with the AI voice off, rulers answer everyday chat lines sensibly, and never let a gift look like a bought war.
// Run: node dev-tests/wf_g199_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=(sc,id)=>p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id)},[sc,id]);
const say=(to,t)=>p.evaluate(async([to,t])=>{const q=await wfAncientMakePlan(t,'chat:'+to),fig=()=>JSON.stringify([gameState.nations[to].economy,gameState.nations[to].diplomacy]),f0=fig(),r=wfAncientChatReply(to,q);return {o:q.orders.map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(' '),r,same:f0===fig()}},[to,t]);
const is=async(to,t,o,re)=>{const g=await say(to,t);ok(g.o===o&&re.test(g.r)&&g.same&&!/speak only of grain/.test(g.r),to+': '+t,JSON.stringify(g).slice(0,400))};
await start('greece','ATH');
await is('CRC','Wanna team up against Sparta?','call_to_arms:SPA',/Ask Corcyra for help against Sparta/);
await is('CRC','Attack Corinth for me','call_to_arms:COR',/Ask Corcyra for help against Corinth/);
await is('CRC',"Let's join forces against Thebes",'call_to_arms:THE',/help against Thebes/);
await is('CRC',"I'll give you 5 silver if you attack Sparta",'give_gift:CRC',/gift does not bind us.*as your ally/);
await is('MAC',"I'll give you 5 silver if you attack Sparta",'give_gift:MAC',/gift does not bind us.*not allied/);
await is('MAC','Give Macedon 5 silver','give_gift:MAC',/^(?!.*does not bind).*gladly/);
await is('MAC','Can I have some money','',/silver only as a gift of our own choosing/);
await is('MAC','Give me your land','',/not given away for the asking/);
await is('MAC','Join my empire','',/our own masters/);
await is('MAC','Whats up','',/here, and listening/);
await is('MAC','Ok deal','',/nothing is waiting between us/);
await is('MAC','You suck','',/our envoys will leave/);
await is('MAC','You are useless','',/will hear no more words/);
await is('ARG','Why do you hate us?','',/^(?!.*envoys will leave)/);
await is('THE','Whats up','',/at war with you/);
await start('greece','QIN');await is('JIN','Whats up','',/listening/);
await start('sumer','LAG');await is('UR','Give me your land','',/not given away/);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G199 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
