// G130: chats with an enemy (Athens and Sparta in 431). "We will never surrender" drafted a peace making ATHENS a tributary; it is now
// defiance ("then the war goes on"). "Why do you fight us?" asked the war-odds question; the ruler now gives the war's reason. "You are my
// friend" (Archidamus was Pericles' guest-friend: Thucydides 2.13), "the gods favour Athens" and "your city will starve" (a threat, counted
// with insults) get answers. "Leave Attica now" asks the enemy to go home: an offer of peace. Run: node dev-tests/wf_g130_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const chat=(me,to,lines)=>p.evaluate(async([me,to,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'chat:'+to);out[t]={o:pl.orders.map(o=>o.type+(o.terms?.tributary?'+tributary:'+o.terms.tributary.vassal:'')).join(','),reply:String(wfAncientChatReply(to,pl)),ins:(gameState.insults?.[to]||[]).length}}return out},[me,to,lines]);
const r=await chat('ATH','SPA',['we will never surrender','why do you fight us?','Archidamus, you are my friend','the gods favour Athens','leave Attica now','your city will starve']);
ok(!r['we will never surrender'].o&&/then the war goes on/.test(r['we will never surrender'].reply),'"we will never surrender" is defiance, not a peace that makes Athens a tributary',JSON.stringify(r['we will never surrender']));
ok(!r['why do you fight us?'].o&&/we are at war over the Theban attack on Plataea/.test(r['why do you fight us?'].reply)&&!/envoys ask/.test(r['why do you fight us?'].reply),'"why do you fight us?" gives the war\'s reason',JSON.stringify(r['why do you fight us?']));
ok(/guest-friend of Pericles \(Thucydides 2\.13\)/.test(r['Archidamus, you are my friend'].reply)&&/Friends do not burn/.test(r['Archidamus, you are my friend'].reply),'"you are my friend" to Archidamus recalls the guest-friendship',JSON.stringify(r['Archidamus, you are my friend']));
ok(/the gods will judge between us/.test(r['the gods favour Athens'].reply)&&!/couldn't turn/.test(r['the gods favour Athens'].reply),'"the gods favour Athens" is answered',JSON.stringify(r['the gods favour Athens']));
ok(r['leave Attica now'].o==='make_peace','"leave Attica now" is an offer of peace',JSON.stringify(r['leave Attica now']));
ok(/words do not move the council/.test(r['your city will starve'].reply)&&r['your city will starve'].ins===1,'"your city will starve" is a threat and counts with insults',JSON.stringify(r['your city will starve']));
const a=await p.evaluate(async()=>{wfAncientCreateCampaign('ATH');const pl=await wfAncientMakePlan('we will never surrender','actions');return {o:(pl.orders||[]).length,adv:(pl.advice||[]).join(' ')}});
ok(a.o===0&&/Understood/.test(a.adv),'in the order box "we will never surrender" drafts nothing',JSON.stringify(a));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G130 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
