// G12 (from the Pax clips): an ally or an enemy opens a chat with a two-way question at the end of a jump.
// Answers are words only, or an ordinary order that goes through the confirm card and the rules check.
// Run: node dev-tests/wf_g12_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('SPA');const s=gameState;s.ui.guideOff=true;
 const first=wfAncientRivalMessages([],s.date.turn).filter(m=>m.ask).length;
 s.date.turn+=1;const out=wfAncientRivalMessages([],s.date.turn);const m=out.find(x=>x.ask);const again=(s.date.turn+=1,wfAncientRivalMessages([],s.date.turn).filter(x=>x.ask).length);
 const log=s.chats[m?.id]||[];return {first,id:m?.id,text:m?.text,q:m?.ask?.q,opts:m?.ask?.opts.map(o=>o.label),stored:!!log.at(-1)?.ask,again,ahead:wfAncientDecisionsAhead(s)}});
ok(r.first===0,'no question in the month the war begins');
ok(['COR','THE'].includes(r.id)&&/levy stands against Athens, and yours is still at home\. Will Sparta march on Athens with us, or keep your levy home/.test(r.text),'an ally at war asks Sparta to march on Athens or stay home',r.text);
ok(/^(Corinth|Thebes) sends word: /.test(r.text),'a city run by its leaders speaks as the city, not "the leaders of Corinth of Corinth"',r.text);
ok(JSON.stringify(r.opts)==='["March on Athens","Keep the levy home"]'&&r.stored,'two answers are stored on the chat message',JSON.stringify(r.opts));
ok(r.again===0,'the same war does not ask again within six months');
ok(r.ahead.some(x=>/asks: march on Athens with them, or keep the levy home\? Answer in Chats/.test(x)),'Decisions ahead points to the question',JSON.stringify(r.ahead));
r=await p.evaluate(async()=>{const s=gameState,id=Object.keys(s.chats).find(k=>s.chats[k].some(x=>x.ask));s.ui.chatTarget=id;openContextPanel('chats');await new Promise(r=>setTimeout(r,100));
 const btns=[...document.querySelectorAll('[data-ask-pick]')].map(b=>b.textContent);document.querySelector('[data-ask-pick="0"]').click();await new Promise(r=>setTimeout(r,100));
 const card=document.querySelector('#wfConfirmCard')?.textContent||'';const log=s.chats[id];return {btns,card,last:log.at(-1).text,asked:log.filter(x=>x.ask).at(-1).asked,left:document.querySelectorAll('[data-ask-pick]').length,queued:s.pendingOrders.length}});
ok(r.btns.length===2,'Chats shows the two answer buttons',JSON.stringify(r.btns));
ok(/March the levy on Athens/.test(r.card)&&r.queued===0,'"March" opens the usual confirm card and queues nothing by itself',r.card.slice(0,120));
ok(r.last==='We march on Athens.'&&r.asked==='March on Athens'&&r.left===0,'your answer appears in the chat and the buttons go away',JSON.stringify(r));
r=await p.evaluate(async()=>{const s=gameState;document.querySelector('#wfConfirmQuick')?.click();await new Promise(r=>setTimeout(r,100));return s.pendingOrders.map(o=>o.type)});
ok(r.includes('march_levy'),'confirming queues an ordinary march order',JSON.stringify(r));
// The enemy asks for peace talks after a long war; "Fight on" is words only.
r=await p.evaluate(async()=>{const s=gameState;s.pendingOrders=[];const w=s.wars[0];w.startTurn=s.date.turn-12;w.askTurn=s.date.turn;const out=wfAncientRivalMessages([],s.date.turn),m=out.find(x=>x.ask);
 const before=JSON.stringify(s.nations.SPA.stats)+JSON.stringify(s.nations.ATH.stats);s.ui.chatTarget=m.id;openContextPanel('chats');await new Promise(r=>setTimeout(r,100));document.querySelector('[data-ask-pick="1"]').click();await new Promise(r=>setTimeout(r,100));
 const log=s.chats[m.id];return {id:m.id,text:m.text,opts:m.ask.opts.map(o=>o.label),tail:log.slice(-2).map(x=>x.speaker+':'+x.text),same:before===JSON.stringify(s.nations.SPA.stats)+JSON.stringify(s.nations.ATH.stats),queued:s.pendingOrders.length}});
ok(r.id==='ATH'&&/12 months of war have cost both cities dearly\. Will Sparta talk peace, or fight on\?/.test(r.text),'after a year of war the enemy asks about peace',r.text);
ok(JSON.stringify(r.tail)==='["player:We fight on.","ATH:So be it. The war goes on."]'&&r.same&&r.queued===0,'"Fight on" is words only: no order, no change to the figures',JSON.stringify(r));
r=await p.evaluate(async()=>{const s=gameState;s.wars[0].peaceAskTurn=-99;s.date.turn+=1;const out=wfAncientRivalMessages([],s.date.turn),m=out.find(x=>x.ask&&x.id==='ATH');s.ui.chatTarget='ATH';openContextPanel('chats');await new Promise(r=>setTimeout(r,100));
 document.querySelector('[data-ask-pick="0"]').click();await new Promise(r=>setTimeout(r,150));return {got:!!m,panel:s.ui.activePanel,target:s.ui.peaceTarget}});
ok(r.got&&r.panel==='peace'&&r.target==='ATH','"Talk peace" opens the peace terms panel for that enemy',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');const s=gameState;s.date.turn+=3;return wfAncientRivalMessages([],s.date.turn).filter(x=>x.ask).length});
ok(r===0,'no questions in peacetime');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG12 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
