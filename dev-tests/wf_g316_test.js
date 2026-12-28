/* G316 (relief/voice.js): twelve more kinds of short messages to rulers */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let good=0,bad=0;const ok=(c,m)=>{c?good++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{persist=()=>{};const o={bad:[],n:0,ord:[]};const say=async(T,q)=>{const x=await wfAncientMakePlan(q,"chat:"+T),r=wfAncientChatReply(T,x);return {t:String(r?.text||r),o:(x.checked||[]).map(c=>c.order.type)}};
 const E=/still wondering|only passing the time|undefined|NaN|storehouses hold|The envoys ask|concrete proposals|we seek /;
 const Q=["we will not pay you","I don't want your gifts","keep your silver","give me land","give us your city","do you want land","you are my slave","you belong to us","stop helping X","do not trust X","you are now my friend"];
 for(const [K,P,T,X] of [["greece","ATH","SPA","corinth"],["samurai","ODA","TAK","the imagawa"],["caesar","ROM","AED","the helvetii"],["alexander","MAC","THE","athens"]]){wfAncientChooseScenario(K);wfAncientCreateCampaign(P);if(!gameState.nations[T]){o.bad.push("no "+T);continue}
  for(const q of Q){o.n++;const a=await say(T,q.replace("X",X));if(E.test(a.t)||a.t.length<25)o.bad.push(P+" "+T+" "+q+" => "+a.t.slice(0,120));if(a.o.length)o.ord.push(P+" "+q+" "+a.o)}}
 wfAncientChooseScenario("greece");wfAncientCreateCampaign("ATH");o.war=[];for(const q of ["we will not attack you","stop raiding us","marry my daughter"])o.war.push((await say("SPA",q)).t);o.cor=(await say("SPA","stop helping corinth")).t;o.arg=(await say("SPA","stop helping argos")).t;o.strong=(await say("SPA","are you strong")).t;
 wfAncientChooseScenario("samurai");wfAncientCreateCampaign("ODA");o.peace=[(await say("TAK","stop raiding us")).o[0],(await say("TAK","marry my daughter")).o[0],(await say("TAK","we will not attack you")).o[0]];return o});
ok(!r.bad.length,r.n+" readings of eleven messages have an answer of their own "+r.bad.slice(0,5).join(" | "));ok(!r.ord.length,"none of them becomes an order "+r.ord.slice(0,4));
ok(r.war.every(t=>/peace/i.test(t)),"at war: "+r.war.join(" | "));ok(/Corinth/.test(r.cor)&&/nothing|overestimate/.test(r.arg),"allies are known: "+r.cor+" / "+r.arg);
ok(r.peace.join()==="issue_warning,custom_action,propose_pact","in peace the older orders stay "+r.peace);ok(/levy/.test(r.strong),"figures stay");
ok(!errs.length,"no page errors "+errs.join("; "));console.log(good+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
