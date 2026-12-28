// G409: a ruler does not say the same thing twice in one conversation; the yearly raid question changes its words.
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();let bad=0;const ok=(n,c,x="")=>{console.log((c?"PASS ":"FAIL ")+n,c?"":x);if(!c)bad++};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("HEL");gameState.chats??={};const L=gameState.chats.AED=[],o=[];
 for(const q of ["hello","how are you","hello again","do you like me","do you trust me","what do you want","hi","what do you want from me","why not","good morning"]){const x=wfAncientChatReply("AED",await wfAncientMakePlan(q,"chat:AED"));o.push([q,x]);L.push({speaker:"player",text:q},{speaker:"AED",text:x})}return o});
const T=r.map(x=>x[1]);
ok("each answer has words",T.every(t=>typeof t==="string"&&t.length>3),JSON.stringify(r));
ok("no answer comes back whole",new Set(T).size===T.length,JSON.stringify(r));
ok("greetings differ",new Set([0,2,6,9].map(i=>T[i])).size===4,JSON.stringify(r));
ok("the state of relations is said at most once",T.filter(t=>/The court remains guarded/.test(t)).length<=1,JSON.stringify(r));
ok("still tells what it wants when asked again",/Suebi/.test(T[7]),T[7]);
ok("no empty joins",!T.some(t=>/  |undefined|\.\.(?!\.)/.test(t)),JSON.stringify(T));
const w=await p.evaluate(async()=>{wfAncientChooseScenario("vikings");wfAncientCreateCampaign("DAN");gameState.ui.guideOff=true;(gameState.settings??={}).stewards=false;enterGameplay();const o=[];for(let i=0;i<32;i++){await wfAncientAdvance({force:true});for(const e of gameState.ui.eventPlayback?.events||[])if(e.type==="matter")o.push(e.headline);wfAncientDismissEvents()}return o});
ok("matters of the Danes do not repeat",w.length>8&&new Set(w).size>=w.length-1,JSON.stringify(w));
console.log(bad?"FAILED "+bad:"all good");await b.close();process.exit(bad?1:0)})()
