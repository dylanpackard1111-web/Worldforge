/* G468: a second list of such orders (last block before WFLandPlan in relief/short.js), in peace and in war */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];let bad=0;const ok=(c,t)=>{console.log((c?"PASS ":"FAIL ")+t);if(!c)bad++};p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{persist=()=>{};const o=[],C=new Set(),miss=/couldn't turn that|no fixed rule/i;
 const T=[["name a new capital",/stays where history had it/],["copy the roman legions",/from abroad drill/],["ban foreign ships from our ports",/closed harbour/],["hide in the hills",/no ruler/],["offer a reward for the enemy leader",/do not fall for a reward/],["free the slaves of the enemy",/door open|under another ruler/],["claim the throne of the neighbours",/piece of paper/],["fight like the spartans",/from abroad drill/],["close the harbour",/closed harbour/]];
 for(const [K,P] of [["alexander","MAC"],["vikings","WES"],["samurai","ODA"]]){wfAncientChooseScenario(K);wfAncientCreateCampaign(P);await new Promise(r=>setTimeout(r,300));
  for(const [t,re] of T){const q=await wfAncientMakePlan(t,"actions"),x=(q.orders||[]).map(z=>z.label).join("+")+" "+(q.question||"")+" "+(q.advice||[]).join(" ");o.push([P+": "+t+" → "+x.slice(0,150),re.test(x)&&!(q.notUnderstood||[]).length&&!(q.checked||[]).some(z=>z.err)]);for(const c of q.choices||[])C.add(P+"|"+K+"|"+c.text)}
  for(const c of C){const [a,k,t]=c.split("|");if(a!==P)continue;const q=await wfAncientMakePlan(t,"actions");if(miss.test(q.question||""))o.push(["offered but not understood: "+c,false])}}
 return o});
for(const [t,c] of r)ok(c,t);ok(!errs.length,"no errors "+errs);await b.close();process.exit(bad?1:0)})();
