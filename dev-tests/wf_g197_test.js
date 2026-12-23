// G197: nothing typed in a list is silently lost. (1) Any two orders joined by "and", ",", "&", "+", "plus" or a new line are both kept;
// (2) an order naming several lands reaches each of them; (3) phrases that are one order stay one order.
// Run: node dev-tests/wf_g197_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=(sc,id)=>p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id)},[sc,id]);
const pairs=A=>p.evaluate(async A=>{const sig=o=>o.type+(o.targetNation?':'+o.targetNation:''),one={},lost=[];let n=0;for(const a of A){one[a]=(await wfAncientMakePlan(a,'actions')).orders.map(sig);if(!one[a].length)lost.push('alone: '+a)}
 const J=[' and ',', and ',', ',' & ',' + ',' plus ','\n'];for(let i=0;i<A.length;i++)for(let k=1;k<A.length;k++){const a=A[i],d=A[(i+k)%A.length],c=J[(i+k)%J.length];n++;const g=(await wfAncientMakePlan(a+c+d,'actions')).orders.map(sig);if([...one[a],...one[d]].some(v=>!g.includes(v)))lost.push(JSON.stringify(a+c+d)+' -> '+g)}return {n,lost}},A);
const list=(x,y)=>['raise the levy','improve the harvest','build a temple','fortify the city','trade with '+x,'send envoys to '+y,'make an alliance with '+x,'spy on '+y,'keep 3 months of grain','hold a festival','ration the grain','train the army','send a gift of silver to '+x,'build roads','hire mercenaries','warn '+y];
for(const [sc,id,x,y] of [['greece','ATH','Macedon','Persia'],['greece','QIN','Jin','Chu'],['sumer','LAG','Ur','Kish']]){await start(sc,id);const r=await pairs(list(x,y));ok(!r.lost.length,`${id}: ${r.n} pairs of orders, none lost`,r.lost.length+': '+r.lost.slice(0,6).join(' | '))}
await start('greece','ATH');
const plan=t=>p.evaluate(async t=>{const q=await wfAncientMakePlan(t,'actions');return q.orders.map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(' ')},t);
const is=async(t,w)=>{const g=await plan(t);ok(g===w,t+' -> '+w,g)};
await is('Spy on Macedon and Persia','custom_action:MAC custom_action:PER');
await is('Send envoys to Macedon, Persia, and Argos','improve_relations:MAC improve_relations:PER improve_relations:ARG');
await is('Declare war on Macedon and Persia','declare_war:MAC declare_war:PER');
await is('Make an alliance with both Macedon and Argos','propose_treaty:MAC propose_treaty:ARG');
await is('Invite Macedon and Persia to a feast','custom_action:MAC custom_action:PER');
await is('Raise 2 levies + 3 ships','raise_levy build_ships');
await is('Raise the levy, warn Macedon and Persia, and improve the harvest','raise_levy issue_warning:MAC issue_warning:PER improve_harvest');
await is('Make peace and trade with Corinth','make_peace:COR');
await is('Send gold and support for Argos','give_gift:ARG');
await is('Raid the coast of Sparta and burn their fields','sea_raid:SPA');
await is('Train the army and drill them','custom_action');
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G197 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
