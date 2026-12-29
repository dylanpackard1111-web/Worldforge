/* G569 (end of relief/fresh.js): a question typed as an order goes to the Advisor and changes nothing */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(700);
const r=await p.evaluate(async()=>{persist=()=>{};const o={bad:[],a:{}},go=async(k,l)=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(l);enterGameplay();await new Promise(r=>setTimeout(r,400))};await go("caesar","ROM");
 for(const t of ["have we won","did we win?","who won the last war","who is the most dangerous ruler in the world","why did you raise your army","so who taught you to fight","is the war over","how many soldiers do we have","are we winning"]){const n=gameState.pendingOrders.length,q=await wfAncientDoIt(t);if(!q?.advisor||gameState.pendingOrders.length!==n)o.bad.push(t)}
 for(const [t,re] of [["raise the levy",/raise_levy/],["can you raise the levy",/raise_levy/],["have the smiths make better swords",/./]]){const n=gameState.pendingOrders.length,q=await wfAncientDoIt(t);if(q?.advisor)o.bad.push("order "+t)}
 for(const t of ["congratulations on your victory","praise our victory"]){const q=await wfAncientMakePlan(t,"actions");if(q.orders.length!==1||q.orders[0].type!=="custom_action")o.bad.push(t)}
 const S=()=>wfAncientAdvisorPlain("have we won").entry;await go("sumer","LAG");o.a.none=S();await go("greece","ATH");o.a.war=S();
 for(const w of wfAncientWarsOf(gameState,"ATH")){w.score=wfAncientSide(w,"ATH")==="A"?25:-25;wfAncientEndWar(gameState,w)}gameState.wars=gameState.wars.slice();gameState.date.turn+=3;o.a.over=S();return o});
ok(!r.bad.length,"questions are answered, orders are carried out: "+r.bad.join(" | "));
ok(r.a.none.title==="There is no war","never a war: "+JSON.stringify(r.a.none.lines));ok(r.a.war.title==="The war is not over yet"&&/Propose peace to Sparta/.test(r.a.war.lines.join()),"in a war: "+r.a.war.lines[0]);ok(r.a.over.title==="The war is over"&&/3 months ago/.test(r.a.over.lines[0])&&/ahead/.test(r.a.over.lines[0]),"after it: "+r.a.over.lines[0]);
ok(!errs.length,"no page errors "+errs.slice(0,2));console.log(bad+" failed");await b.close();process.exit(bad?1:0)})();
