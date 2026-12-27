/* G309: eight more kinds of talk in chats: what a ruler thinks of others, whom it fears, "sorry about the war" and others. */
const {chromium,devices}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices[process.argv[3]||'iPhone 13']}),p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+path.resolve(__dirname,process.argv[2]||'../index.html'));await p.waitForTimeout(900);let fail=0;const ok=(n,v,x)=>{console.log((v?'PASS ':'FAIL ')+n+(v?'':' '+JSON.stringify(x).slice(0,900)));if(!v)fail++};
const r=await p.evaluate(async()=>{persist=()=>{};const o={bad:[]};const start=(K,P)=>{wfAncientChooseScenario(K);wfAncientCreateCampaign(P);gameState.ui.guideOff=true;enterGameplay()};
 const say=async(id,t)=>{const pl=await wfAncientMakePlan(t,'chat:'+id);return {t:String(wfAncientChatReply(id,pl)),n:pl.checked.length,q:pl.question}};
 const Q=['can we share the harvest','who do you fear most','i will protect you','send me your best craftsmen','is your land rich','sorry about the war','what should we do together'];
 for(const [K,P,T] of [['sumer','LAG','UMM'],['greece','ATH','SPA'],['greece','ATH','ARG'],['alexander','MAC','PER'],['caesar','NAB','JUD'],['vikings','WES','MER'],['samurai','SAT','HOJ'],['samurai','TAK','IMA']]){start(K,P);if(!gameState.nations[T]){continue}for(const q of Q){const a=await say(T,q);if(a.n||a.q||/ answers|undefined|null|NaN|remains guarded|Relations stand/.test(a.t)||a.t.length<25)o.bad.push(K+' '+T+' '+q+' => '+JSON.stringify(a).slice(0,160))}}
 start('caesar','NAB');o.rome=await say('JUD','do you like rome');o.ath=await say('JUD','what do you think of Athens');o.friends=await say('JUD','who are your friends');
 start('samurai','SAT');o.tak=await say('HOJ','do you trust Takeda');o.ues=await say('HOJ','what do you think of the Uesugi');o.fear=await say('HOJ','who do you fear most');
 start('greece','ATH');o.arg=await say('ARG','what do you think of Sparta');o.war=await say('SPA','what do you think of us');o.me=await say('ARG','do you like me');o.trade=await say('ARG','offer trade');return o});
ok('seven kinds of talk have their own words in all periods, and none becomes an order',!r.bad.length,r.bad);
ok('a tributary speaks carefully of its lord',/We pay Rome tribute/.test(r.rome.t)&&!r.rome.n,r.rome);
ok('a friend, a rival and a threat are told apart',/Takeda/.test(r.tak.t)&&/allies/.test(r.tak.t)&&/Uesugi/.test(r.ues.t)&&/do not trust/.test(r.ues.t)&&/Uesugi/.test(r.fear.t),[r.tak,r.ues,r.fear]);
ok('Argos speaks about Sparta',/Sparta/.test(r.arg.t),r.arg);
ok('nobody is "worst" at relations 0',!/worst of [^(]*\(relations 0\)|best of [^(]*\(relations -/.test(r.friends.t),r.friends);
ok('a place that is no power, and questions about yourself, stay with the older answers',r.ath.t.length>20&&r.me.t.length>10,[r.ath,r.me]);
ok('an order in a chat is still an order',r.trade.n===1,r.trade);ok('no page errors',!errs.length,errs);await b.close();process.exit(fail?1:0)})();
