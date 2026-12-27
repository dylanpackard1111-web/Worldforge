/* G306: peace between two others (broker_peace) and ten everyday orders. */
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices[process.argv[3]||'iPhone 13']}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+path.resolve(__dirname,process.argv[2]||'../index.html'));await p.waitForTimeout(900);let fail=0;const ok=(n,v,x)=>{console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+JSON.stringify(x)));if(!v)fail++};
const r=await p.evaluate(async()=>{persist=()=>{};const o={},plan=async t=>{const p=await wfAncientMakePlan(t,'actions');return {o:p.checked.map(x=>[x.order.type,x.order.title||x.order.targetNation,x.order.other,x.err||'']),l:p.checked.map(x=>x.order.label+' '+x.order.explanation),q:p.question,c:(p.choices||[]).map(x=>x.text),a:p.advice||[],raw:p.checked.map(x=>x.order)}};
 const start=(K,P)=>{wfAncientChooseScenario(K);wfAncientCreateCampaign(P);enterGameplay();(gameState.settings??={}).stewards=false};
 start('greece','ACH');o.read=await plan('make peace between Athens and Sparta');o.read2=await plan('help Sparta and Athens make peace');o.two=await plan('mediate between Athens and Sparta and raise the levy');o.none=await plan('make peace between Corinth and Rome');o.own=await plan('make peace with Sparta');
 const run=()=>{wfAncientAdvance({force:true});const e=(gameState.lastTurnEvents||[]).map(x=>(x.headline||'')+' ~ '+x.text);wfAncientDismissEvents();return e};
 gameState.pendingOrders=o.read.raw;o.no=run().filter(x=>/No peace yet/.test(x));o.warOn=wfAtWar(gameState,'ATH','SPA');o.again=await plan('make peace between Athens and Sparta');
 start('greece','ACH');{const w=wfAncientWarOf(gameState,'ATH','SPA');w.startTurn-=14;w.resolve={};w.losses={...w.losses,ATH:20,SPA:20};for(const x of ['ATH','SPA'])gameState.nations[x].diplomacy.relations.ACH=60;WF_ANCIENT.fatedWars_=WF_ANCIENT.fatedWars;WF_ANCIENT.fatedWars=[]}
 o.ready=await plan('make peace between Athens and Sparta');gameState.pendingOrders=o.ready.raw;const s0=gameState.nations.ACH.stats.prestige;o.yes=run().filter(x=>/peace between/.test(x));o.warOff=!wfAtWar(gameState,'ATH','SPA');o.pr=gameState.nations.ACH.stats.prestige-s0;WF_ANCIENT.fatedWars=WF_ANCIENT.fatedWars_;
 start('greece','ATH');o.self=await plan('make peace between Athens and Sparta');o.near=await plan('make peace between my neighbours');
 start('caesar','NAB');o.ev=[];for(const t of ['ban the export of weapons','hire a doctor for the army','make the army faster','burn the bridges','stop the feud between two clans','copy the weapons of our neighbours','tell the people to have more children','give the poor free grain for a month','feed the poor'])o.ev.push([t,(await plan(t)).o]);
 o.bro=await plan('put my brother in charge of the army');o.pick=await plan(o.bro.c[0]);o.mar=await plan('marry my son to the daughter of a neighbour');o.list=WF_ANCIENT_PLAYER_ORDER_TYPES.includes('broker_peace');return o});
ok('"make peace between A and B" is an order of its own',r.read.o[0]?.[0]==='broker_peace'&&r.read.o.length===1&&!r.read.o[0][3],r.read);
ok('other wordings do the same',r.read2.o[0]?.[0]==='broker_peace',r.read2);
ok('a second order in the sentence is kept',r.two.o.map(x=>x[0]).join()==='broker_peace,raise_levy',r.two);
ok('two lands at peace: the game says so',!r.none.o.length&&/not at war with each other/.test(r.none.a.join()),r.none);
ok('peace with one land stays your own offer',r.own.o[0]?.[0]!=='broker_peace',r.own.o);
ok('fresh war: both refuse and say why',r.no.length===1&&/not ready to stop \(/.test(r.no[0])&&r.warOn,r.no);
ok('envoys cannot go again at once',/Try again in \d month/.test(r.again.o[0]?.[3]||''),r.again.o);
ok('tired of war and fond of you: peace is made',r.warOff&&r.yes.some(x=>/swear peace/.test(x)),[r.ready.l,r.yes]);
ok('the go-between gains a name',r.pr>=2.5,r.pr);
ok('your own war is not brokered by you',!r.self.o.some(x=>x[0]==='broker_peace'),r.self);
ok('nine everyday orders are known',r.ev.every(x=>x[1].length===1&&x[1][0][0]==='custom_action'&&!x[1][0][3]),r.ev);
ok('a kinsman as commander: asks for a name, and the choice works',/name/.test(r.bro.q||'')&&r.pick.o.length+(r.pick.q?1:0)>0,[r.bro,r.pick]);
ok('marriage names near lands first',r.mar.c.length===3&&!r.mar.c.some(x=>/Aedui|Arverni/.test(x)),r.mar.c);
ok('the AI order list is unchanged',!r.list);ok('no page errors',!errs.length,errs);await b.close();process.exit(fail?1:0)})();
