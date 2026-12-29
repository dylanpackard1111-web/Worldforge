/* G312 (relief/words.js): stopping something is never read as doing it; ten more typed orders */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let good=0,bad=0;const ok=(c,m)=>{c?good++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{persist=()=>{};(gameState.settings??={}).stewards=false;const o={stop:[],own:{},un:[]};
 const plan=async t=>{const x=await wfAncientMakePlan(t,"actions");return {o:(x.checked||[]).map(c=>c.order),err:(x.checked||[]).map(c=>c.err).filter(Boolean),q:x.question,ch:(x.choices||[]).map(c=>c.text||c.label),a:(x.advice||[]).join(" ")}};
 const S=["cancel the festival","no festival this year","end the feast","no more games","stop building walls","stop the temple","stop digging canals","stop raiding","stop sending gifts","call off the celebrations"];
 const T={"hold a trial":/judgement|trial/i,"grant an amnesty":/pardon/,"forgive the rebels":/pardon/,"double the guards at the palace":/guards/,"send a doctor to our ally":/Healers/};
 for(const [K,P] of [["sumer","LAG"],["greece","ATH"],["alexander","MAC"],["caesar","ROM"],["vikings","RUS"],["samurai","MNG"]]){wfAncientChooseScenario(K);wfAncientCreateCampaign(P);gameState.settings.stewards=false;
  for(const q of S){const x=await plan(q);if(x.o.length||x.q||!/nothing to stop/.test(x.a))o.stop.push(P+": "+q+" "+JSON.stringify(x))}
  for(const q in T){const x=await plan(q);if(x.o.length!==1||x.err.length||!T[q].test(x.o[0].title||""))o.un.push(P+": "+q+" "+JSON.stringify(x))}
  const two=await plan("cancel the festival and raise the levy");if(two.o.length!==1||two.o[0].type!=="raise_levy")o.stop.push(P+" two "+JSON.stringify(two.o));
  const yes=await plan("hold a festival");if(!/Festival/.test(yes.o[0]?.title||""))o.un.push(P+" festival");o.own[P]={home:(await plan("retreat home")).a,sell:await plan("offer peace for gold"),burn:await plan("burn the crops"),ask:(await plan("ask my council what to do")).a,trib:(await plan("stop the tribute"))}}
 wfAncientChooseScenario("greece");wfAncientCreateCampaign("ATH");gameState.pendingOrders=(await plan("hold a festival")).o;o.pend=(await plan("cancel the festival")).a;gameState.pendingOrders=[];o.foe=(await plan("stop the raids")).a+(await plan("stop the spies")).a;o.not=(await plan("don't build a temple")).a;o.peace=[];for(const t of (await plan("offer peace for gold")).ch){const x=await plan(t);o.peace.push(x.o[0]?.type+(x.err[0]||""))}
 return o});
ok(!r.stop.length,"stopping a festival, a building or a raid gives no order in six periods "+r.stop.slice(0,3).join(" | "));ok(!r.un.length,"trials, pardons, guards and healers become orders "+r.un.slice(0,3).join(" | "));
ok(/stands in this month/.test(r.pend),"one that stands in the list is pointed out: "+r.pend);ok(!/nothing to stop/.test(r.foe),"raids and spies of others are another matter");ok(/no order for “Temple works”/.test(r.not),"a refused order is named properly");
ok(Object.values(r.own).every(x=>/at home/.test(x.home)&&/Advisor/.test(x.ask)),"retreat and council");ok(/nobody/.test(r.own.RUS.sell.a)&&r.own.ATH.sell.ch.length===4&&r.peace.length===4&&r.peace.every(x=>/^make_peace$/.test(x)),"peace for silver asks who pays "+r.peace);
ok(r.own.ATH.burn.ch.length>1&&r.own.MAC.burn.o[0]?.type==="raid_fields","burning crops asks whose "+JSON.stringify(r.own.ATH.burn.ch));ok(/nobody/.test(r.own.ATH.trib.a),"tribute that is not paid");ok(!errs.length,"no page errors "+errs.join("; "));
console.log(good+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
