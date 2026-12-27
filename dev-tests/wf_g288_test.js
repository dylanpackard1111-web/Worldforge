// G288 (relief/rules.js, relief/polish.js, relief/life/place.js): allies at the other end of the world are not called to war; small wording faults; town cards stay in towns
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch();let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(()=>{persist=()=>{};const o={};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("JUD");const s=gameState,call=(ally,caller,enemy)=>{const w={id:"T",sides:{A:[caller],B:[enemy]},leaders:{A:caller,B:enemy}},ev=[],rel=wfRel(s,caller,ally);wfAncientCallToArms(s,w,ally,caller,enemy,"A",(...a)=>ev.push(a[0]));return {n:ev.length,same:wfRel(s,caller,ally)===rel}};
 o.egy=call("EGY","ROM","SEQ");o.aed=call("AED","ROM","SEQ");o.far=wfCallTooFar(s,"EGY","SEQ");o.near=wfCallTooFar(s,"AED","SEQ");
 wfAncientChooseScenario("greece");wfAncientCreateCampaign("ODR");o.gr=[["ATH","SYR"],["SPA","ATH"],["PER","ATH"],["COR","CRC"]].map(([a,e])=>wfCallTooFar(gameState,a,e));
 o.head=wfPolishBits("Sickness in Peoples of the Amazon")+"|"+wfPolishBits("News from Kush: King of Kush dies after 8 years");
 wfAncientChooseScenario("samurai");wfAncientCreateCampaign("ODA");const c=WF_LIFE_CARDS.find(c=>c.k==="wise"),L=wfLifeNew({land:"INU",sex:"m",name:"T",age:30,work:"hunter"});o.wise=wfLifeFits(L,c,{war:[]},{});
 o.tree=wfPlaceWords("a young tree is broken off at the height of your chest","INU");return o});
t(r.egy.n===0&&r.egy.same&&r.far,"Egypt is not called to a war in Gaul, and nobody is offended "+JSON.stringify(r.egy));t(r.aed.n===1&&!r.near,"the Aedui next door are called "+JSON.stringify(r.aed));t(r.gr.every(x=>!x),"the Greek alliances still work "+r.gr);
t(r.head==="Sickness among the peoples of the Amazon|News from Kush: The king of Kush dies after 8 years",r.head);t(!r.wise&&/snow/.test(r.tree),"no street teacher and no tree on the ice");t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})()
