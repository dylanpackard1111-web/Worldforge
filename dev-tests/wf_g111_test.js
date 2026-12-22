// G111: chats as a far-off ruler: a plea for grain is answered by the ruler from its own stores, goods offered in a chat go as gifts to that
// ruler, a sworn friendship is an oath of peace, the gods replace "the city god" outside Sumer, and a ruler whose name no source gives says
// so ("the ruler of Aśmaka", not "the Ruler of Aśmaka"). Run: node dev-tests/wf_g111_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const chat=(sc,me,to,lines,persona)=>p.evaluate(async([sc,me,to,lines,persona])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);enterGameplay();if(persona)gameState.personas[to]=persona;const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'chat:'+to);out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),q:pl.question||'',reply:String(wfAncientChatReply(to,pl)||'')}}return out},[sc,me,to,lines,persona||null]);
const a=await chat('greece','AVA','ASM',['we are starving, can you send us grain?','send us grain','we offer you our finest elephants','let us swear eternal friendship','who rules you?','what do you want?'],'pious');
ok(!a['we are starving, can you send us grain?'].q&&/^The ruler of Aśmaka answers: we (have no grain to spare|could spare about)/.test(a['we are starving, can you send us grain?'].reply),'a plea for grain is answered by the ruler from its stores',JSON.stringify(a['we are starving, can you send us grain?']));
ok(!a['send us grain'].q&&/^The ruler of Aśmaka answers: we/.test(a['send us grain'].reply),'"send us grain" in a chat is answered too',JSON.stringify(a['send us grain']));
ok(a['we offer you our finest elephants'].o==='improve_relations:ASM','elephants offered in the chat go as gifts to Aśmaka',JSON.stringify(a['we offer you our finest elephants']));
ok(a['let us swear eternal friendship'].o==='propose_pact:ASM','a sworn friendship is an oath of peace',JSON.stringify(a['let us swear eternal friendship']));
ok(/the sources do not securely name the ruler of Aśmaka/.test(a['who rules you?'].reply)&&!/the Ruler of|our ruler is the ruler/.test(a['who rules you?'].reply),'Aśmaka says its ruler is not named in the sources',a['who rules you?'].reply);
ok(!/city god/.test(JSON.stringify(a)),'no "city god" outside Sumer',JSON.stringify(a).match(/.{60}city god.{20}/)?.[0]);
const q=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('QIN');const r=await wfAncientMakePlan('swear eternal friendship with Jin','actions');const g=await wfAncientMakePlan('please the gods','actions');return {o:(r.orders||[]).map(o=>o.type+':'+o.targetNation).join(','),g:JSON.stringify(g.choices||g.orders||[])}});
ok(q.o==='propose_pact:JIN','"swear eternal friendship with Jin" is an oath of peace',JSON.stringify(q));
ok(!/city god/.test(q.g),'honouring the gods outside Sumer never says "the city god"',q.g);
const s=await chat('sumer','LAG','UMM',['hello'],'pious');
const sv=await p.evaluate(()=>String(wfAncientPersonaVoice(gameState,'UMM','LAG')||''));
ok(/Shara|city god/.test(sv),'Sumer\'s pious rulers still speak of their city god',sv);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG111 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
