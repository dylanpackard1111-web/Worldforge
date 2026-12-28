// G200: plain questions, with or without a question mark, reach the Advisor from the order box and get a real answer from the figures.
// Run: node dev-tests/wf_g200_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=(sc,id)=>p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay()},[sc,id]);
const ask=t=>p.evaluate(async t=>{const n=gameState.pendingOrders.length,r=await wfAncientDoIt(t);const m=(gameState.ui.advisorLog||[]).at(-1)||{};return {adv:!!r.advisor,q:m.q,t:m.title,l:(m.lines||[]).join(' | '),n:gameState.pendingOrders.length-n}},t);
const is=async(t,title,re=/./)=>{const g=await ask(t);ok(g.adv&&g.n===0&&g.q===t&&title.test(g.t)&&re.test(g.l),t,JSON.stringify(g).slice(0,400))};
await start('greece','ATH');
await is('who should I attack first',/^Who could we attack/,/Corinth \(at war with you\): .*%.*Thebes/);
await is('how do i win',/^How to win$/,/ambitions/);
await is('am i winning',/^Are we winning/,/war score/); /* G221: the state of the war first */
await is('im losing what do i do',/^How to win the war/);
await is('what do i do',/^Strategic advice/);
await is('how do i get more money',/^More silver/,/trade agreement/);
await is('why is my stability low',/^(More stability|Why stability falls)/,/festival/);
await is('how do i make people happy',/^More stability/);
await is('who likes me',/^Who likes you/,/Corcyra: relations \d+ · your ally/);
await is('Who hates me?',/^Who dislikes you/,/^Corinth: relations -\d+ · at war/);
await is('how do i get allies',/^Making friends/,/Corcyra/); // G273: how to win a friend, and who is one already
await is('what does the levy do',/^What the levy is/,/missing at the harvest/);
await is('how do i take over Sparta',/^War with Sparta/);
await is('what year is it',/^The time of year/,/April 431 BCE/);
await is('who am i',/^Who you are/,/Athens.*Pericles/);
/* an order phrased as a request is still an order */
const o=await p.evaluate(async()=>(await wfAncientDoIt('can you raise the levy')).direct===true&&gameState.pendingOrders.some(x=>x.type==='raise_levy'));ok(o,'"can you raise the levy" still raises the levy');
await start('greece','QIN');await is('who should I attack',/^Who could we attack/,/Rong.*at peace/);await is('who hates me',/^Who dislikes you/,/Rong/);
await start('sumer','LAG');await is('how do i get more money',/^More silver/);await is('who am i',/^Who you are/);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G200 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
