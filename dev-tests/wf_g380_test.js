/* G380: the people of a life are found by name: a rare name is not "corrected", and "alfred" finds Ælfred (relief/spell.js, relief/life/acts.js) */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[],p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();p.on("pageerror",e=>errs.push(e.message));let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(700);
const r=await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("vikings");wfAncientCreateCampaign("WES");enterGameplay();const L=gameState.life=wfLifeNew({land:"WES",sex:"m",name:"Test",age:30,work:"farmer"}),o={};L.people=L.people.filter(x=>x.rel!=="friend");wfLifeAdd(L,"friend","m",30);const f=wfLifeOne(L,"friend");
for(const [n,q] of [["Alred","visit Alred"],["Ælfred","visit alfred"],["Ælfred","visit aelfred"],["Æthelwulf","talk to ethelwulf"],["Þorgrímur","visit thorgrimur"],["Søren","visit soren"],["Harrold","visit Harrold"]]){f.name=n;o[n+" / "+q]=[wfLifeFind(L,wfSpell(q).text.toLowerCase())?.name===n,wfSpell(q).text]}
o["still corrected"]=[wfSpell("visit my freind").text==="visit my friend",wfSpell("visit my freind").text];o["nobody"]=[wfLifeFind(L,"go to the market")==null,""];return o});
for(const k in r)ok(r[k][0],k+" → "+r[k][1]);ok(!errs.length,"no page errors "+errs.slice(0,3).join("; "));console.log(bad?bad+" failed":"all passed");await b.close();process.exit(bad?1:0)})();
