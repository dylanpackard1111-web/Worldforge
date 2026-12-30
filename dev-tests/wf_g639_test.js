/* G639, G640 (relief/newer.js): what children do every day has several texts, and whoever has learnt to swim goes swimming */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(700);
const r=await p.evaluate(()=>{persist=()=>{};const o={thin:[],same:[],swim:[]},say=x=>x?.say==null?[]:[].concat(x.say);
 for(const k of "play dog mud water fishing frog flowers dance wood feedanimals speak song signs holy toy pebbles bedtime footrace kincousin stick tinysleep tinysing throw errand".split(" ")){const c=WF_CHILD_DO.find(c=>c.k===k),n=c.r.p==null?say(c.r).length:say(c.r.yes).length+say(c.r.no).length;if(n<(c.r.p==null?2:3))o.thin.push(k+n)}
 for(const [K,P] of [["greece","ATH"],["vikings","MAY"]]){wfAncientChooseScenario(K);wfAncientCreateCampaign(P);enterGameplay();
  for(const q of ["play with my friends","play in the mud","play with the dog","pick flowers"]){const L=gameState.life=wfLifeNew({land:P,sex:"male",name:"Test",age:8,work:"farmer"}),S=[];for(let i=0;i<3;i++){L.c=6;const A=wfLifeRead(q);if(A.run){A.run();S.push(L.told?.say||"")}gameState.date.turn++}if(S.length===3&&new Set(S).size<3)o.same.push(P+" "+q)}
  const L=gameState.life=wfLifeNew({land:P,sex:"male",name:"Test",age:8,work:"farmer"}),S=[];for(const q of ["swim","swim","go swimming","swim"]){L.c=6;const A=wfLifeRead(q);if(A.run){A.run();S.push(A.head+": "+L.told?.say)}else S.push("SAY "+A.say);gameState.date.turn++}
  if(!/^Learn to swim: (First you hold|You swallow half)/.test(S[0]))o.swim.push(P+" first "+S[0].slice(0,80));for(const t of S.slice(1))if(!/^Go swimming/.test(t)||/First you hold|You swallow half/.test(t))o.swim.push(P+" "+t.slice(0,80));gameState.life=null}
 return o});
ok(!r.thin.length,"every one of these has several texts "+r.thin);ok(!r.same.length,"three times the same wish, three texts "+r.same);ok(!r.swim.length,"first a lesson, afterwards swimming "+r.swim.join(" | "));
ok(!errs.length,"no errors "+errs.slice(0,3));console.log(bad+" failed");await b.close();process.exit(bad?1:0)})();
