// G132: chats as world lands. Peoples are named properly ("The leaders of the peoples of the eastern Punjab answer", not "of Peoples of the
// Ganges"). "Give us horses" sent OUR gifts to Jin; asking for goods now proposes trade (one agreement covers all goods), or is answered
// by the ruler when you already trade. "The Rong threaten us both" is answered with where the ruler stands with that land.
// Run: node dev-tests/wf_g132_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const chat=(me,to,lines,trade)=>p.evaluate(async([me,to,lines,trade])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(me);const s=gameState;
 if(trade){s.treaties.push({id:'tt',type:'trade',status:'accepted',parties:[me,to],proposedBy:me,proposedTo:to,terms:{}});wfAncientSetTreatyMembership(s.nations[me],s.nations[to],'trade')}
 const out={};for(const t of lines){const pl=await wfAncientMakePlan(t,'chat:'+to);out[t]={o:pl.orders.map(o=>o.type).join(','),reply:String(wfAncientChatReply(to,pl))}}return out},[me,to,lines,trade]);
let r=await chat('MAG','PNJ',['greetings']);
ok(/^The leaders of the peoples of the eastern Punjab answer/.test(r['greetings'].reply),'peoples are named with "the" and a small letter',JSON.stringify(r['greetings']));
r=await chat('QIN','JIN',['give us horses','we offer you horses','the Rong threaten us both']);
ok(r['give us horses'].o==='propose_treaty','"give us horses" proposes trade (it used to send our gifts)',JSON.stringify(r['give us horses']));
ok(r['we offer you horses'].o==='improve_relations','"we offer you horses" still sends gifts',JSON.stringify(r['we offer you horses']));
ok(/we do not trust the Rong either/.test(r['the Rong threaten us both'].reply)&&/propose an alliance/.test(r['the Rong threaten us both'].reply),'"the Rong threaten us both" is answered with where Jin stands',JSON.stringify(r['the Rong threaten us both']));
r=await chat('QIN','JIN',['give us horses'],true);
ok(!r['give us horses'].o&&/trade agreement already carries/.test(r['give us horses'].reply),'with trade already agreed, the ruler says it already carries the goods',JSON.stringify(r['give us horses']));
const a=await p.evaluate(async()=>{wfAncientCreateCampaign('QIN');const pl=await wfAncientMakePlan('give us horses','actions');return {q:pl.question||'',o:(pl.orders||[]).length}});
ok(/one agreement for all goods/.test(a.q),'in the order box "give us horses" asks with whom to trade',JSON.stringify(a));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G132 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
