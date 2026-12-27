// G161: Rome and Carthage chats. Fidenae (Livy 4.17-19, 4.31-34) is a marker town that stands with Veii; "give us Fidenae" / "hand over
// Fidenae" reach the town answer. A chat line the game cannot read is answered by the ruler as talk, not "The envoys ask: I couldn't
// turn that into an order". "We will drive you from the island" is a threat answered like an insult. Town answers use short names
// ("It stands with Veii", not "Veii (Etruscans)").
// Run: node dev-tests/wf_g161_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const chat=async(to,t)=>{const pl=await wfAncientMakePlan(t,'chat:'+to);return String(wfAncientChatReply(to,pl))};const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type).join(','),q:String(pl.question?.text||pl.question||'')}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ROM');
 const out={take:await plan('take Fidenae'),give:await chat('VEI','give us Fidenae and we will have peace'),odd:await chat('VEI','blorp the wibble')};
 wfAncientCreateCampaign('SYR');out.thr=await chat('CAR','we will drive you from the island');return out});
ok(r.take.o===''&&/^Fidenae is a place on the map.*ally of Veii.*Livy 4\.17\u201319, 4\.31\u201334\)\. It stands with Veii, so the power you can act on is Veii\./.test(r.take.q),'"take Fidenae": a town standing with Veii (Livy)',r.take.q);
ok(/Fidenae is a place on the map/.test(r.give),'chat "give us Fidenae" reaches the town answer',r.give.slice(0,160));
ok(!/I couldn't turn that into an order/.test(r.odd)&&/(answers?: |We hear you|Our envoys wrote that down|Say it more plainly)/.test(r.odd),'an unreadable chat line gets the ruler\'s talk reply',r.odd);
ok(/words do not move the council/.test(r.thr),'"we will drive you from the island" is a threat',r.thr.slice(0,160));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G161 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
