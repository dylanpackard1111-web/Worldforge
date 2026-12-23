// G224: map views (how they see you, wars, levies), names earned by ruling, chats taken off the list, and ruling another nation in the same game.
// Run: node dev-tests/wf_g224_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=async(sc,id)=>{await p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay()},[sc,id]);await p.waitForTimeout(700)};
const fill=id=>p.evaluate(id=>document.querySelector(`[data-control="${id}"]`)?.getAttribute('fill'),id);
/* map views */
await start('greece','ATH');const own=await fill('SPA');await p.click('.map-hint');
let r=await p.evaluate(()=>[...document.querySelectorAll('[data-map-view]')].map(x=>{const q=x.getBoundingClientRect();return {t:x.innerText,h:q.height,in:q.left>=0&&q.right<=innerWidth}}));
ok(r.length===4&&r.every(x=>x.h>=43&&x.in),'The map key offers four views with finger-sized buttons',JSON.stringify(r));
await p.click('[data-map-view=mood]');await p.waitForTimeout(200);
r=await p.evaluate(()=>({C:WF_VIEW_COLOURS,key:document.querySelector('.map-hint').innerText,open:!!document.querySelector('.map-hint.open'),dot:document.querySelector('.ancient-map-city[data-territory="'+wfHome('SPA')+'"] .city-core').getAttribute('fill')}));
ok(await fill('SPA')===r.C.war&&r.dot===r.C.war&&await fill('ATH')===r.C.me,'How they see you: Sparta red, your own land gold');
ok(!r.open&&/HOW THEY SEE YOU/i.test(r.key)&&/At war with you/.test(r.key),'The colours are explained on the map',r.key);
await p.evaluate(()=>{gameState.nations.MAC.diplomacy.relations.ATH=60;renderMap()});ok(await fill('MAC')===r.C.good,'A land that grows friendly turns green');
await p.evaluate(()=>wfSetMapView('sides'));ok(await fill('SPA')===r.C.war&&await fill('PER')!==r.C.war,'Wars and allies: only enemies are red');
await p.evaluate(()=>{gameState.nations.MAC.economy.levy=100;wfSetMapView('power')});ok(await fill('MAC')===r.C.war,'A far larger levy shows red');
await p.evaluate(()=>wfSetMapView('lands'));ok(await fill('SPA')===own,'The ordinary colours come back');
/* names */
r=await p.evaluate(()=>{const s=gameState;wfAncientEnsureAmbitions(s);const A=s.ambitions;A.months.peace=59;for(const id of Object.keys(s.nations)){s.nations[id].diplomacy.atWarWith=[]}s.wars=[];const before=wfEarnedName(s),out=[];const rec=(t,a,b2,c,d,x)=>out.push(x.headline);wfAncientAmbitionTick(s,rec);const once=out.length;wfAncientAmbitionTick(s,rec);return {before,name:wfEarnedName(s),out,once,text:wfAncientReignText(s)}});
ok(r.before===''&&r.name==='the Peacemaker'&&r.out[0]==='They call you the Peacemaker'&&r.out.filter(x=>/Peacemaker/.test(x)).length===1,'Five years of peace earn a name, once',JSON.stringify(r));
ok(/Your people call you the Peacemaker/.test(r.text),'The reign summary tells it',r.text);
await p.evaluate(()=>{gameState.ui.selectedNationId='ATH';openContextPanel('country')});await p.waitForTimeout(400);ok(/Your people call you the Peacemaker/.test(await p.innerText('#contextContent')),'Your own page shows it');
/* chats off the list */
r=await p.evaluate(()=>{const s=gameState;s.chats={THE:[{speaker:'player',text:'Hello',date:{...s.date}},{speaker:'THE',text:'Greetings.',date:{...s.date}}]};s.ui.chatTarget='THE';WFChatView='talk';openContextPanel('chats');return true});await p.waitForTimeout(400);
await p.click('#wfTalkAdd');await p.waitForTimeout(200);await p.click('#wfChatOff');await p.waitForTimeout(200);
r=await p.evaluate(()=>{const n=document.querySelectorAll('[data-chat-pick="THE"]').length;gameState.chats.THE.push({speaker:'THE',text:'One more word.',date:{...gameState.date}});renderActivePanel();return {n,back:document.querySelectorAll('[data-chat-pick="THE"]').length}});
ok(r.n===0&&r.back===1,'A chat can be taken off the list and returns with the next word',JSON.stringify(r));
/* rule another nation */
for(const [sc,a,to] of [['greece','ATH','SPA'],['greece','MAC','PER'],['sumer','LAG','UR']]){await start(sc,a);await p.evaluate(()=>{Object.assign(gameState,resolveTurn(gameState,[]));Object.assign(gameState,resolveTurn(gameState,[]))});
 r=await p.evaluate(to=>{const s=gameState,turn=s.date.turn,wars=JSON.stringify(s.wars);s.ui.selectedNationId=to;openContextPanel('country');const b=document.querySelector('#wfTakeOver');b.click();const asked=b.textContent,still=s.playerNation;b.click();return {asked,still,now:gameState.playerNation,same:gameState.date.turn===turn&&JSON.stringify(gameState.wars)===wars}},to);
 ok(r.still===a&&/Tap again/.test(r.asked)&&r.now===to&&r.same,`From ${a} to ${to}: asked first, and the world is unchanged`,JSON.stringify(r));
 r=await p.evaluate(async([a,to])=>{for(let i=0;i<14;i++)Object.assign(gameState,resolveTurn(gameState,i===1?(await wfAncientMakePlan('raise the levy','actions')).orders.map(o=>({...o,nationId:to})):[]));renderMap();renderLedger();const seen=[];for(const k of ['country','economy','military','diplomacy','actions','chats','advisor','history']){openContextPanel(k);seen.push($('contextContent').innerText.length>20)}closeContextPanel();return {ok:seen.every(Boolean),amb:!!gameState.ambitions,persona:!!wfAncientPersonaKey(gameState,a),mine:wfAncientPersonaKey(gameState,to),head:document.querySelector('.top-country').innerText,sh:wfShort(to),raw:!/undefined|NaN/.test(JSON.stringify(gameState.chronicle.map(c=>c.text)))}},[a,to]);
 ok(r.ok&&r.amb&&r.persona&&r.mine===null&&r.raw&&r.head.toLowerCase().includes(r.sh.toLowerCase()),`${to} plays on for 14 months, and ${a} is run by its own ruler`,JSON.stringify(r))}
/* actions told as news, named buildings, officials keep the levy you called */
const play=(sc,id,ords)=>p.evaluate(async([sc,id,ords])=>{wfAncientChooseScenario(sc);gameState.settings.useAI=false;gameState.settings.stewards=true;wfAncientCreateCampaign(id);const out=[];for(const o of ords){const q=o?(await wfAncientMakePlan(o,'actions')).orders:[];const n0=gameState.chronicle.length;Object.assign(gameState,resolveTurn(gameState,q.map(x=>({...x,nationId:id}))));out.push(wfAncientPlaybackEvents(gameState.chronicle.slice(n0),id).map(e=>({h:e.headline||'',t:e.text||'',tl:wfCardTldr(e),tale:wfCardTale(e)})))}return {out,works:gameState.nations[id].works,levy:gameState.nations[id].economy.levy}},[sc,id,ords]);
r=await play('greece','KUS',['hold a festival','build a great pyramid','spy on Saba']);
const tale=x=>p.evaluate(x=>{const e={type:'custom',nationId:gameState.playerNation,actors:[gameState.playerNation],date:{...gameState.date},text:x};return {...wfCardTale(e),tl:wfCardTldr(e)}},x);
let T=await tale('Kingdom of Kush: “Festival for Amun” (religion, medium). Cost 4.0 grain, 2.0 labour, 2.0 silver. It goes well (chance 77%, a seeded roll). stability 60.0 → 64.0; prestige 48.0 → 49.0. Done 1 time in the last 12 months: 50% of the effect. Game action: rites were part of life.');
ok(/The people are more content \(stability 60.0 → 64.0\)\. Other lands think more of you/.test(T.say)&&!/chance|Cost/.test(T.say)&&/^Cost 4.0 grain.*Game action/.test(T.figs)&&/goes well\. The people are more content\./.test(T.tl),'A festival is told as news, with the figures in small print',JSON.stringify(T));
T=await tale('Kingdom of Kush: “Spies in Saba” (intelligence, medium). Cost 2.0 silver. It goes badly (chance 78%, a seeded roll). the agents are caught: relations with Saba 0 → -5. Game action: not attested for this period.');
ok(/found out/.test(T.say)&&/Saba thinks worse of you \(relations 0 → -5\)/.test(T.say),'Caught spies cost goodwill, in words',JSON.stringify(T));
ok(r.out[1].some(e=>e.h==='Kush builds a great pyramid')&&r.works?.[0]?.name==='a great pyramid','A building keeps the name you gave it',JSON.stringify(r.out[1].map(e=>e.h)));
const spy=r.out[2].find(e=>/Spies/.test(e.h));ok(spy?.tale&&/goes (well|badly)/.test(spy.tl),'Spies report in plain words',JSON.stringify(spy));
/* a longer card shown on screen */
await start('greece','KUS');await p.evaluate(async()=>{await wfAncientDoIt('hold a festival');await wfAncientAdvance(1)});await p.waitForTimeout(1500);
r=await p.evaluate(()=>({t:$('eventCopy').innerText,f:document.querySelector('#eventCopy .wf-figs')?.innerText||''}));ok(/goes (well|badly)/.test(r.t)&&/Cost/.test(r.f),'The card shows the tale and the small print',JSON.stringify(r).slice(0,300));
/* orders the way people type them */
await start('greece','SPA');const say=o=>p.evaluate(async o=>{gameState.pendingOrders=[];closeContextPanel();WFAncientPlan=null;await wfAncientDoIt(o);const l=WFAncientPlan;return {panel:gameState.ui.activePanel,chat:gameState.ui.chatTarget,ids:/^group/.test(gameState.ui.chatTarget||'')?wfGroupIds(gameState.ui.chatTarget).join():'',box:$('ancientChatText')?.value||'',q:gameState.pendingOrders.map(x=>x.type).join(),ask:l?.question||'',ch:(l?.choices||[]).map(c=>c.label).join('|')}},o);
r=await say('talk to athens');ok(r.panel==='chats'&&r.chat==='ATH','"talk to athens" opens that chat',JSON.stringify(r));
r=await say('chat with corinth and thebes about the war');ok(r.panel==='chats'&&r.ids==='COR,THE'&&/about the war/.test(r.box),'"chat with corinth and thebes" opens a shared chat',JSON.stringify(r));
r=await say('build a big army and a navy');ok(r.q==='raise_levy,build_ships','An army and a navy are two orders',JSON.stringify(r));
r=await say('tell corinth to build ships');ok(!r.q&&/Corinth rules itself/.test(r.ask),'Another land\'s shipyards are not yours to order',JSON.stringify(r));
r=await say('make the allies pay money');ok(/Allies are not subjects/.test(r.ask),'Allies send fighters, not silver',JSON.stringify(r));
r=await say('find us a good general');ok(/Who should it be/.test(r.ask)&&/best captain/.test(r.ch),'A general without a name can be chosen by the fighters',JSON.stringify(r));
await start('greece','PER');r=await say('ask athens to surrender');ok(/tribute/.test(r.ask),'Asking a land at peace to submit asks how much tribute',JSON.stringify(r));
await start('greece','MAY');r=await say('make chocolate');ok(r.q==='custom_action','Chocolate for the people',JSON.stringify(r));r=await say('expand to the west');ok(/west of you/.test(r.ask),'Expanding west names the lands there',JSON.stringify(r));
r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');gameState.settings.stewards=true;wfAncientCreateCampaign('KUS');Object.assign(gameState,resolveTurn(gameState,[{type:'raise_levy',nationId:'KUS'}]));const a=gameState.nations.KUS.economy.levy;let rel=0;for(let i=0;i<6;i++)rel+=wfAncientStewardOrders(gameState).filter(o=>o.type==='release_levy').length,Object.assign(gameState,resolveTurn(gameState,wfAncientStewardOrders(gameState)));return {a,rel,cover:wfAncientForecast(gameState,'KUS').cover}});ok(r.rel===0,'Officials do not send home the men you called up',JSON.stringify(r));
/* answered and lapsed offers stop asking */
r=await p.evaluate(async()=>{const s=gameState,P=s.playerNation,id=Object.keys(s.nations).find(x=>x!==P);s.treaties=[{id:'t1',type:'trade',status:'proposed',proposedBy:id,proposedTo:P,createdTurn:s.date.turn,expiresTurn:s.date.turn+3}];s.chats={};s.ui.chatUnread={};wfAncientRivalMessages([],s.date.turn,s);const open={un:s.ui.chatUnread[id],m:s.chats[id]?.at(-1)?.offer};s.treaties=[];s.nations[P].diplomacy.tradePartners=[id];wfAncientRivalMessages([],s.date.turn+1,s);return {open,un:s.ui.chatUnread[id]||0,c:s.chats[id].at(-1).closed}});
ok(r.open.un===1&&r.open.m==='trade'&&r.un===0&&r.c==='Agreed.','An offer that was accepted stops asking for attention',JSON.stringify(r));
/* a page opened during the news covers the card, and the card is back afterwards */
await start('greece','QIN');await p.evaluate(async()=>{gameState.pendingOrders=[];await wfAncientDoIt('hold a festival');wfAncientAdvance()});await p.waitForTimeout(1500);
const cardSeen=()=>p.evaluate(()=>!$('eventSequence').hidden&&getComputedStyle($('eventSequence')).visibility==='visible');const s1=await cardSeen();await p.click('#ancientDock [data-ancient-panel=actions]');await p.waitForTimeout(500);const s2=await cardSeen(),onTop=await p.evaluate(()=>!!document.elementFromPoint(innerWidth/2,innerHeight*.55)?.closest('#contextPanel'));await p.click('#closeContextPanel');await p.waitForTimeout(400);
ok(s1&&!s2&&onTop,'Orders opened during the news is not hidden behind the card',JSON.stringify([s1,s2,onTop]));ok(await cardSeen()||await p.evaluate(()=>$('eventSequence').hidden),'The card is back, or finished, when the page closes');
ok(!errs.length,'No page errors',errs.join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0)})();
