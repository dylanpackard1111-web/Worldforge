// G92: courts and chiefs of the wider world speak as themselves in chats: "the court" or "the chiefs" (not a Sumerian council),
// "our people honour their gods", a ruler whose name is uncertain says so, a marriage proposed in a chat is with that court,
// and a neighbour named by another name (Kosala) is understood. Run: node dev-tests/wf_g92_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const chat=(id,to,lines)=>p.evaluate(async([id,to,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);const o={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'chat:'+to);o[t]={orders:(pl.orders||[]).map(x=>x.type+(x.targetNation?':'+x.targetNation:'')+(x.title?'('+x.title+')':'')),reply:String(wfAncientChatReply(to,pl))}}return o},[id,to,lines]);
const a=await chat('MAG','AVA',['who rules you','tell me about your land','we should marry our houses','will you help us if Kosala attacks','your elephants are weak']);
ok(/our ruler is (the )?King of Avanti \(name uncertain\)/.test(a['who rules you'].reply)&&/The court remains guarded/.test(a['who rules you'].reply),'Avanti: ruler "(name uncertain)", "the court"',a['who rules you'].reply);
ok(/our people honour their gods/.test(a['tell me about your land'].reply)&&!/the city honours/.test(a['tell me about your land'].reply),'"our people honour their gods"',a['tell me about your land'].reply);
ok(a['we should marry our houses'].orders.some(x=>/custom_action:AVA\(Diplomatic marriage with Avanti\)/.test(x)),'a marriage proposed in the chat is with Avanti',JSON.stringify(a['we should marry our houses'].orders));
ok(/if Peoples of the Ganges attacked you/.test(a['will you help us if Kosala attacks'].reply),'"Kosala" is understood as the Ganges peoples',a['will you help us if Kosala attacks'].reply);
ok(/words do not move the court/.test(a['your elephants are weak'].reply)&&!/council/.test(JSON.stringify(a)),'no "council" anywhere in Avanti\'s replies');
const r=await chat('QIN','RON',['who leads you','we demand 5 grain']);
ok(/The chiefs remain guarded/.test(r['who leads you'].reply),'the Rong speak of their chiefs',r['who leads you'].reply);
ok(/The chiefs hear your demand/.test(r['we demand 5 grain'].reply)&&/only to a power at least [\d.]+ times as strong as our defences/.test(r['we demand 5 grain'].reply),'a demand to the Rong: chiefs, powers and defences',r['we demand 5 grain'].reply);
const g=await chat('ATH','COR',['will you help us if Sparta attacks']);ok(!/\bwe is\b/.test(g['will you help us if Sparta attacks'].reply),'no "we is"',g['will you help us if Sparta attacks'].reply);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG92 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
