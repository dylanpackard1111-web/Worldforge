// G418: a person who is called up for a second, third and fourth war reads another card each time, with the same answers.
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();let bad=0;const ok=(n,c,x="")=>{console.log((c?"PASS ":"FAIL ")+n,c?"":x);if(!c)bad++};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{persist=()=>{};wfAncientChooseScenario("alexander");wfAncientCreateCampaign("MAC");gameState.ui.guideOff=true;enterGameplay();const L=gameState.life=wfLifeNew({land:"MAC",sex:"m",name:"Test",age:20,work:"farmer"});L.c=30;const o=[];
 for(let i=0;i<60&&o.length<4;i++){L.h=90;L.c=30;L.levy=false;await wfAncientAdvance({force:true});if(!gameState.life||gameState.life.dead)break;const E=gameState.ui.eventPlayback?.events||[],j=E.findIndex(e=>e.life==="call");if(j>=0){wfAncientShowEvent(j);o.push({h:eventTitle.innerText,t:eventCopy.innerText.replace(/\s+/g," "),n:E[j].opts.length});wfLifePickAnswer(1)}wfAncientDismissEvents()}
 return o});
ok("called up "+r.length+" times",r.length>=2,JSON.stringify(r));ok("another heading each time",new Set(r.map(x=>x.h)).size===r.length,r.map(x=>x.h).join("|"));ok("the enemy is named, no holes",r.every(x=>!/(with|against|is) someone\b|undefined|\{/.test(x.t)&&x.t.length>300),JSON.stringify(r));ok("three answers each",r.every(x=>x.n===3),r.map(x=>x.n).join());
await b.close();process.exit(bad?1:0)})()
