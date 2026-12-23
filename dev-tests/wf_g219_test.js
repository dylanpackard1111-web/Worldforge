// G219: more everyday wording (surprise at night, take all of China, starve a city, water in the desert), and questions typed as orders reach the Advisor.
// Run: node dev-tests/wf_g219_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=(sc,id)=>p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id)},[sc,id]);
const plan=t=>p.evaluate(async t=>{const q=await wfAncientMakePlan(t,'actions');return {o:q.orders.map(o=>o.type+(o.targetNation?':'+o.targetNation:'')+(o.ally?'<'+o.ally:'')).join(' '),q:q.question||'',a:(q.advice||[]).join(' '),c:(q.choices||[]).length,said:q.text}},t);
const is=async(t,w,q)=>{const g=await plan(t);ok(g.o===w&&(!q||q.test(g.q+' '+g.a))&&g.said===t,t+' -> '+(w||'no order')+(q?', explained':''),JSON.stringify(g).slice(0,400))};
await start('greece','SPA');
await is('Surprise Athens at night','march_levy:ATH');
await is('Attack Athens at dawn','march_levy:ATH');
await is('Starve Athens','raid_fields:ATH');
await is('Trap the Athenian fleet','sea_raid:ATH');
await is('Train every boy to fight','custom_action');
await is('Get Argos on our side','improve_relations:ARG');
await is('Make Thebes send more soldiers','',/already fights beside you/);
await start('greece','CHU');
await is('Make a deal with Yue against Qi','propose_treaty:YUE',/does not start a war with Qi/);
await is('Give the poor some land','custom_action');
await is('Take over all of China','',/one war at a time/);
await is('Kill the king of Yue','',/Assassination is not an order/);
await is('Make my army stronger and feed the people','raise_levy set_rations');
await start('greece','ARB');
await is('Find water in the desert','build_irrigation');
await is('Send camels to Saba','improve_relations:SAB');
await is('Get more camels','custom_action');
await is('Stop paying Persia','',/pay Persia no tribute/);
await is('Rob a caravan','',/act of war/);
await start('greece','EPI');
await is('Send envoys to Athens and ask about the war','improve_relations:ATH',/envoys will ask/);
await is('Raid Ambracia','',/Corinth/);
await is('Conquer the whole world','',/Nobody takes the world/);
await is('Protect our mountain passes','',/border/);
await start('greece','CAR');
await is('Take all of Sicily','',/Nobody takes Sicily/);
await is('Make purple dye','custom_action');
await start('greece','MAY');
await is('Find jade','custom_action');
await is('Win the ball game','custom_action');
/* a choice offered by these questions is itself an order the game reads */
await start('greece','CHU');
{const bad=await p.evaluate(async()=>{const out=[];for(const t of ['take over all of China','rob a caravan','conquer the whole world']){const q=await wfAncientMakePlan(t,'actions');if(!(q.choices||[]).length)out.push(t);for(const c of q.choices||[]){const r=await wfAncientMakePlan(c.text,'actions');if(!r.orders.length)out.push(c.text)}}return out});ok(!bad.length,'Every choice offered is an order',bad.join(' | '))}
/* questions typed in the order box open the Advisor with an answer */
await start('greece','EPI');
for(const t of ['why does everyone hate me','what should I do next']){const r=await p.evaluate(async t=>{const x=await wfAncientDoIt(t);await new Promise(r=>setTimeout(r,300));return {x,h:document.getElementById('contextPanel').innerText}},t);ok(r.x?.advisor&&!/could not|couldn't/.test(r.h),t+' -> Advisor',JSON.stringify(r).slice(0,300))}
ok(await p.evaluate(()=>typeof WF_LAND_INFO==='object'&&!!WF_LAND_INFO.greece.ATH&&!!WF_LAND_INFO.sumer.LAG),'The land texts load from their own file');
ok(!errs.length,'No page errors',errs.join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0)})();
