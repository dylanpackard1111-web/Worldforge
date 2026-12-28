// G410: several armies before one town are one card in a life, and a siege that comes back says so.
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();let bad=0;const ok=(n,c,x="")=>{console.log((c?"PASS ":"FAIL ")+n,c?"":x);if(!c)bad++};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(800);
const r=await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("greece");wfAncientCreateCampaign("COR");enterGameplay();gameState.life=wfLifeNew({land:"COR",sex:"m",name:"Test",age:25,work:"farmer"});gameState.life.c=6;
 const ev=(a,t)=>({type:"siege",nationId:a,actors:[a,t],headline:wfShort(a)+" besieges "+wfShort(t),text:wfShort(a)+"'s levy lays siege to "+wfShort(t)+"."}),peace={type:"peace",actors:["MAC"],headline:"Peace",text:"Peace."},n=x=>x.map(e=>[e.headline,e.text]);
 const one=n(wfLifeSieges([ev("SPA","ATH"),peace,ev("COR","ATH"),ev("THE","ATH")])),d=gameState.date;d.month+=7;while(d.month>11){d.month-=12;d.year++}const two=n(wfLifeSieges([ev("SPA","ATH")])),single=n(wfLifeSieges([ev("SPA","ARG")])),none=n(wfLifeSieges([peace]));return{one,two,single,none}});
const s=JSON.stringify(r);
ok("three armies are one card",r.one.length===2&&/Corinth, Sparta and Thebes besiege Athens$/.test(r.one.map(x=>x[0]).join("\n").replace("Peace\n","")),s);
ok("the others are named in the text",r.one.some(x=>/The men of Sparta and Thebes stand there too\./.test(x[1])),s);
ok("next time it says again",r.two[0][0]==="Sparta besieges Athens again"&&/^They were there before/.test(r.two[0][1]),s);
ok("another town is told as before",r.single[0][0]==="Sparta besieges Argos",s);
ok("other news stays",r.none[0][0]==="Peace",s);
console.log(bad?"FAILED "+bad:"all good");await b.close();process.exit(bad?1:0)})()
