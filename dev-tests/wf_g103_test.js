// G103: chats with the wider world: offering goods to the land you are talking to proposes trade with it; rulers name their gods where
// the sources do (Uni, Amun, Heaven and the ancestors); the Etruscan league answers through its city councils, with plural verbs.
// Run: node dev-tests/wf_g103_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const chat=(id,to,lines)=>p.evaluate(async([id,to,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);const o={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'chat:'+to);const r=wfAncientChatReply(to,pl);o[t]={orders:(pl.orders||[]).map(x=>x.type+(x.targetNation?':'+x.targetNation:'')+(x.treatyType?':'+x.treatyType:'')).join(),reply:String(typeof r==='string'?r:JSON.stringify(r))}}return o},[id,to,lines]);
const e=await chat('CEL','ETR',['we offer furs and amber for your wine','what gods do you worship?','let our children marry']);
ok(e['we offer furs and amber for your wine'].orders==='propose_treaty:ETR:trade','offering goods to the land you talk to proposes trade with it',JSON.stringify(e['we offer furs and amber for your wine']).slice(0,200));
ok(/honour Uni\b/.test(e['what gods do you worship?'].reply),'the Etruscans honour Uni',e['what gods do you worship?'].reply);
ok(/city councils/.test(e['let our children marry'].reply)&&!/\bthe chiefs\b/i.test(e['let our children marry'].reply),'the Etruscan league answers through its city councils',e['let our children marry'].reply.slice(0,300));
ok(!/The leaders of [^(:]+ \(game persona: \w+\) answers\b/.test(Object.values(e).map(x=>x.reply).join(' ')),'plural leaders answer, not answers');
const k=await chat('PER','KUS',['what gods do you honour?']);
ok(/honour Amun/.test(k['what gods do you honour?'].reply),'Kush honours Amun (a question about gods is not mere courtesy)',k['what gods do you honour?'].reply);
const j=await chat('QIN','JIN',['tell me of your gods']);
ok(/Heaven and the ancestors/.test(j['tell me of your gods'].reply),'Jin honours Heaven and the ancestors',j['tell me of your gods'].reply);
const c=await chat('ETR','CEL',['what gods do you worship?']);
ok(/their gods/.test(c['what gods do you worship?'].reply)&&!/its god\b/.test(c['what gods do you worship?'].reply),'a people whose gods no source names keeps "their gods"',c['what gods do you worship?'].reply);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG103 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
