// G413: the ideas on "My day" change from month to month, and each of them has a scene of its own.
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();let bad=0;const ok=(n,c,x="")=>{console.log((c?"PASS ":"FAIL ")+n,c?"":x);if(!c)bad++};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(800);
const r=await p.evaluate(()=>{persist=()=>{};const o={},d=()=>gameState.date,step=()=>{const D=d();D.month+=3;if(D.month>11){D.month-=12;D.year++}D.turn++},mk=(k,l,age,sex="m")=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(l);enterGameplay();const L=gameState.life=wfLifeNew({land:l,sex,name:"Test",age,work:"farmer"});L.c=6;L.h=80;return L};
 for(const [k,l,a] of [["caesar","ROM",30],["samurai","ODA",40],["vikings","WES",8],["greece","ATH",6]]){const L=mk(k,l,a),all=[],same=[];for(let i=0;i<8;i++){const x=wfLifeIdeas(L),y=wfLifeIdeas(L);same.push(x.length===y.length&&x.every(t=>y.includes(t)));all.push(x);step()}const n={};all.flat().forEach(t=>n[t]=(n[t]||0)+1);o[k]={all,same:same.every(Boolean),max:Math.max(...Object.values(n)),kinds:Object.keys(n).length,len:Math.min(...all.map(x=>x.length))}}
 const L0=mk("samurai","ODA",40),no=[];for(const [t] of WF_IDEAS){const L=mk("caesar","ROM",35);L.house=1;const A=wfLifeRead(t);if(!A||A.say||!A.run||/^You set out to/.test(A.head||"")){no.push(t+" → "+(A?.say||A?.head));continue}A.run();const q=gameState.life.told||{},x=[q.open,q.say,q.after].filter(Boolean).join(" ");if(x.length<150)no.push(t+" "+x.length)}
 const S=mk("caesar","ROM",30);S.status="slave";o.slave=wfLifeIdeas(S);S.status="free";S.h=20;o.ill=wfLifeIdeas(S);return{o,no,n:WF_IDEAS.length}});
for(const k of ["caesar","samurai","vikings","greece"]){const x=r.o[k];ok(k+": ideas stay the same within a month",x.same,JSON.stringify(x.all));ok(k+": in eight steps none more than three times, at least 20 different",x.max<=3&&x.kinds>=20&&x.len>=5,x.max+" "+x.kinds+" "+JSON.stringify(x.all))}
ok("every idea has a scene",!r.no.length&&r.n>=40,JSON.stringify(r.no));
ok("a slave is offered freedom first",r.o.slave.includes("Buy my freedom")&&!r.o.slave.some(t=>/council|worker|bridge/.test(t)),r.o.slave.join("|"));
ok("the healer comes first in illness",r.o.ill.includes("Go to the healer"),r.o.ill.join("|"));
await b.close();process.exit(bad?1:0)})()
