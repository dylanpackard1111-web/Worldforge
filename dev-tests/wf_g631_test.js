/* G631 (relief/newer.js): seven more orders are understood, every offered choice as well */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>/^seven more/.test(m.text())&&errs.push(m.text()));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(700);
for(const [K,P] of [["greece","SPA"],["samurai","ODA"],["caesar","SEQ"],["samurai","MOR"],["vikings","PUE"],["sumer","LAG"]]){const r=await p.evaluate(async([K,P])=>{persist=()=>{};wfAncientChooseScenario(K);wfAncientCreateCampaign(P);enterGameplay();const o={bad:[],adv:[]},plan=q=>wfAncientMakePlan(q,"orders");
 for(const q of ["Make the river our border","Give every farmer a plough","Send my brother to rule the new land","Make a secret deal with our enemy","Invite all rulers to a great meeting","Send a doctor to the sick village","Double the price of grain"]){const x=await plan(q);if(!x.orders?.length&&!x.choices?.length||x.notUnderstood?.length)o.bad.push(q);for(const c of x.choices||[]){const y=await plan(c.text);if(!y.orders?.length&&!y.choices?.length&&!y.question||y.notUnderstood?.length)o.bad.push(q+" > "+c.text)}}
 return o},[K,P]);
 ok(!r.bad.length,P+": understood "+r.bad.join(" | "));}
ok(!errs.length,"no errors "+errs.slice(0,3));console.log(bad+" failed");await b.close();process.exit(bad?1:0)})();
