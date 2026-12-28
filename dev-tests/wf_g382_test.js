/* G382: a kiss for your own husband or wife, and four short answers in a life that say more (relief/life/after.js) */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file=path.resolve(__dirname,process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage(),errs=[];let bad=0;const ok=(c,t)=>{console.log((c?"PASS ":"FAIL ")+t);if(!c)bad++};p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+file);await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM");enterGameplay();
  const L=gameState.life=wfLifeNew({land:"ROM",sex:"m",name:"Test",age:28,work:"farmer"}),sp=wfLifeOne(L,"spouse"),ask=q=>{const A=wfLifeRead(q);return A.head||A.say||""};
  const o={sp:sp.name,kiss:ask("kiss my wife"),name:ask("kiss "+sp.name),love:ask("make love to my wife"),other:ask("kiss the neighbour"),baby:ask("have a baby")};
  L.people=L.people.filter(p=>p.rel!=="brother");o.none=ask("write to my brother");const m=L.people.find(p=>p.rel==="mother");m.alive=false;L.people=L.people.filter(p=>p===m||p.rel!=="mother");o.dead=ask("hug my mum");
  gameState.life.age=undefined;const K=gameState.life=wfLifeNew({land:"ROM",sex:"m",name:"Kid",age:9,work:"farmer"});o.kid=ask("kiss a girl");return o});
 for(const k of ["kiss","name","love"])ok(r[k].includes("arms round "+r.sp),k+": "+r[k]);ok(/have an affair/.test(r.other),"somebody else: what to write");ok(r.baby.length>200,"a child hoped for: "+r.baby.length);ok(/near you/.test(r.none),"no brother: "+r.none);ok(/is dead\..{100}/.test(r.dead),"a dead mother: "+r.dead);ok(!/affair|arms round/.test(r.kid),"a child: "+r.kid);
 ok(!errs.length,"no errors "+errs);await b.close();process.exit(bad?1:0)})();
