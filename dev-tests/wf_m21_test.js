// Milestones 20–21: the Map key pill, the gold New Game button, and everyday chat phrasing read by the built-in parser.
// Run: node dev-tests/wf_m21_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
/* M20 */
const ng=await p.evaluate(()=>{const c=getComputedStyle($('newGame'));return {bg:c.backgroundImage,color:c.color}});
ok(/rgb\(219, 162, 72\)/.test(ng.bg)&&ng.color==='rgb(42, 22, 4)','New Game is a gold button with dark text',JSON.stringify(ng));
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(300);
let k=await p.evaluate(()=>{const h=document.querySelector('#gameScreen .map-hint'),r=h.getBoundingClientRect();return {t:h.textContent,vis:getComputedStyle(h).opacity,w:r.width}});
ok(/Map key/.test(k.t)&&k.vis==='1'&&k.w<140,'map shows a small "Map key" pill',JSON.stringify(k));
await p.click('#gameScreen .map-hint');await p.waitForTimeout(150);
k=await p.evaluate(()=>{const h=document.querySelector('#gameScreen .map-hint'),r=h.getBoundingClientRect(),top=$('ancientDock').getBoundingClientRect().top;return {t:h.innerText,open:h.classList.contains('open'),bottom:r.bottom,top,right:r.right,vw:innerWidth}});
ok(k.open&&/Rivers/.test(k.t)&&/at war/.test(k.t)&&/tribute/.test(k.t)&&/ambitious/.test(k.t)&&/No borders are claimed/.test(k.t),'tapping it opens the full key',k.t);
ok(k.bottom<=k.top&&k.right<=k.vw,'the open key stays on screen above the dock',JSON.stringify(k));
await p.mouse.click(Math.round(k.vw*0.6),Math.round(k.top-60));await p.waitForTimeout(150);
ok(await p.evaluate(()=>!document.querySelector('#gameScreen .map-hint').classList.contains('open')),'touching the map closes the key');
/* M21: chat phrasing (built-in parser, chatting with Ur) */
const read=await p.evaluate(ph=>{const F=wfAncientFacts(gameState,{chatWith:'UR'});return ph.map(t=>{const x=wfAncientRulesInterpret(t,F);return {t,o:x.orders.map(o=>o.type+(o.treatyType?'/'+o.treatyType:'')+(o.targetNation?'@'+o.targetNation:'')+(o.ally?'+'+o.ally:'')+(o.amount?' '+o.amount+' '+o.kind:'')).join(','),q:x.question||'',talk:!!x.talk}})},
 ['Will you be my ally?','Let us be allies','Let us trade grain for silver','Give me 5 silver or face war','Send us 10 grain','Join us against Umma','How are your harvests?','Hello','I will send you 5 silver','Build canals and walls']);
const by=Object.fromEntries(read.map(x=>[x.t,x]));
ok(by['Will you be my ally?'].o==='propose_treaty/alliance@UR'&&by['Let us be allies'].o==='propose_treaty/alliance@UR','"will you be my ally?" and "let us be allies" propose an alliance to the city you are talking to',JSON.stringify(read.slice(0,2)));
ok(by['Let us trade grain for silver'].o==='propose_treaty/trade@UR','"let us trade grain for silver" proposes a trade agreement',by['Let us trade grain for silver'].o);
ok(by['Give me 5 silver or face war'].o==='demand_tribute@UR 5 silver'&&by['Send us 10 grain'].o==='demand_tribute@UR 10 grain','"give me 5 silver or face war" is a demand, not a gift',JSON.stringify([by['Give me 5 silver or face war'],by['Send us 10 grain']]));
ok(by['I will send you 5 silver'].o==='give_gift@UR 5 silver','"I will send you 5 silver" is still a gift',by['I will send you 5 silver'].o);
ok(by['Join us against Umma'].o==='call_to_arms@UMM+UR','"join us against Umma" calls Ur to arms against Umma',by['Join us against Umma'].o);
ok(by['How are your harvests?'].talk&&!by['How are your harvests?'].q&&!by['How are your harvests?'].o&&by['Hello'].talk,'questions and greetings are conversation: no order and no "did you mean"',JSON.stringify([by['How are your harvests?'],by['Hello']]));
ok(by['Build canals and walls'].o==='build_irrigation,fortify_city','ordinary orders are unchanged',by['Build canals and walls'].o);
await p.evaluate(()=>{gameState.ui.chatTarget='UR';openContextPanel('chats')});await p.waitForTimeout(200);
await p.fill('#contextPanel textarea','How are your harvests?');await p.click('#contextPanel button:has-text("Send message")');await p.waitForTimeout(600);
let c=await p.evaluate(()=>({last:gameState.chats.UR.at(-1).text,draft:!!document.querySelector('.wf-chat-draft'),grain:gameState.nations.UR.economy.grain,q:gameState.pendingOrders.length}));
ok(/storehouses hold/.test(c.last)&&c.last.includes(c.grain.toFixed(1))&&!c.draft&&c.q===0,'asking about harvests gets an answer from Ur\'s real stores and no draft',JSON.stringify(c));
await p.fill('#contextPanel textarea','Do you fear Umma?');await p.click('#contextPanel button:has-text("Send message")');await p.waitForTimeout(600);
c=await p.evaluate(()=>gameState.chats.UR.at(-1).text);ok(/levy stands at/.test(c)&&/at war with no one/.test(c),'asking about fear or war gets the levy and wars',c);
await p.fill('#contextPanel textarea','Will you be my ally?');await p.click('#contextPanel button:has-text("Send message")');await p.waitForTimeout(600);
c=await p.evaluate(()=>({draft:document.querySelector('.wf-chat-draft')?.innerText||''}));ok(/Propose alliance to Ur/.test(c.draft)&&/an alliance needs 25/.test(c.draft),'"will you be my ally?" drafts the alliance with correct grammar',c.draft);
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();console.log(`\nM20–21 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
