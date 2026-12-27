/* G308: rulers and the Advisor speak about wars between others: who fights, why, and how it could end. */
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices[process.argv[3]||'iPhone 13']}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+path.resolve(__dirname,process.argv[2]||'../index.html'));await p.waitForTimeout(900);let fail=0;const ok=(n,v,x)=>{console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+JSON.stringify(x).slice(0,900)));if(!v)fail++};
const r=await p.evaluate(async()=>{persist=()=>{};const o={bad:[]};const start=(K,P)=>{wfAncientChooseScenario(K);wfAncientCreateCampaign(P);gameState.ui.guideOff=true;enterGameplay()};
 const ask=async q=>{let g=null;const w=wfAncientAdvisorPush;wfAncientAdvisorPush=e=>{g=e;return w(e)};try{await wfAncientAdvisorAsk(q)}finally{wfAncientAdvisorPush=w}return '['+g?.title+'] '+(g?.lines||[]).map(l=>typeof l==='string'?l:l.text||'').join(' / ')};
 const say=async(id,t)=>{const pl=await wfAncientMakePlan(t,'chat:'+id);return {t:String(wfAncientChatReply(id,pl)),n:pl.checked.length,q:pl.question}};
 start('greece','ACH');o.who=await ask('who is at war');o.why=await ask('why is Sparta at war with Athens');o.end=await ask('how do i end the war between Athens and Sparta');o.none=await ask('why am i at war');o.no=await ask('how do i end the war between Corinth and Rome');o.others=await ask('how can i help make peace');
 const quoted=(o.others.match(/“([^”]+)”/)||[])[1];const pl=await wfAncientMakePlan(quoted||'x','actions');o.works=pl.checked.map(x=>x.order.type+(x.err||'')).join();
 o.c1=await say('ATH','why are you at war with Sparta?');o.c2=await say('SPA','please stop fighting Athens');o.c3=await say('COR','stop the war with Athens');o.c4=await say('SPA','what would it take to end the war with Athens?');gameState.nations.SPA.diplomacy.relations.ACH=-60;o.c5=await say('SPA','make peace with Athens');o.c6=await say('ELI','why are you at war?');
 start('greece','ATH');o.own=await ask('why am i at war');o.ownEnd=await ask('how do i end my war');o.mine=await say('SPA','why are you at war with us?');o.peace=(await wfAncientMakePlan('make peace','chat:SPA')).checked.map(x=>x.order.type).join();
 for(const [K,P] of [['sumer','LAG'],['alexander','CRE'],['caesar','NOR'],['vikings','BRT'],['samurai','TAK'],['samurai','INC']]){start(K,P);for(const q of ['who is at war','why is there a war','can i make peace between others']){const a=await ask(q);if(/undefined|NaN|\[Game summary\]|\bnull\b/.test(a)&&!(q==='why is there a war'&&!gameState.wars.some(w=>!w.ended)))o.bad.push(K+' '+q+' => '+a.slice(0,140))}}
 start('caesar','NOR');o.rome=await ask('who is at war');return o});
ok('who is at war: the war, its length and its cause with the source',/Sparta.* against Athens, since this month\. The cause: .*Thucydides/.test(r.who),r.who);
ok('why two others fight, and what you could do',/\[Why they fight\]/.test(r.why)&&/Make peace between/.test(r.why),r.why);
ok('how to end it: both sides are weighed',/Sparta is not ready/.test(r.end)&&/Athens is not ready/.test(r.end),r.end);
ok('at peace the Advisor says so',/not at war with anybody/.test(r.none),r.none);ok('no war there, no advice on it',/not at war with each other/.test(r.no),r.no);
ok('the suggested order works',r.works==='broker_peace',[r.others,r.works]);
ok('a ruler tells the cause',/We did not begin it.*Thucydides/.test(r.c1.t)&&!r.c1.n&&!r.c1.q,r.c1);
ok('a ruler weighs peace with its enemy',/^Peace with Athens\? Not now: we/.test(r.c2.t)&&!r.c2.n,r.c2);ok('an ally points to the leader of its side',/Sparta leads this war/.test(r.c3.t),r.c3);
ok('"what would it take" is about peace',/Peace with Athens/.test(r.c4.t),r.c4);ok('no advice from an enemy',/last one from whom/.test(r.c5.t),r.c5);ok('a land at peace gives no cause of war',!/cause/.test(r.c6.t),r.c6);
ok('your own war: cause and way out',/\[Why you are at war\]/.test(r.own)&&/Propose peace to/.test(r.ownEnd),[r.own,r.ownEnd]);
ok('asked about the war with you, the older answers stay',!/The cause/.test(r.mine.t)&&r.peace==='make_peace',[r.mine,r.peace]);
ok('all periods answer cleanly',!r.bad.length,r.bad);ok('Rome and the Helvetii in 58',/Rome against the Helvetii/.test(r.rome),r.rome);
ok('no page errors',!errs.length,errs);await b.close();process.exit(fail?1:0)})();
