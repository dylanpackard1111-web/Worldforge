/* G313 (relief/life/not.js): what a person does not want is not done */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let good=0,bad=0;const ok=(c,m)=>{c?good++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(()=>{persist=()=>{};const o={be:[],x:{},kid:{},pos:{}};const mk=(K,P,age)=>{wfAncientChooseScenario(K);wfAncientCreateCampaign(P);const L=gameState.life=wfLifeNew({land:P,sex:"m",name:"Test",age});L.c=6;wfLifeBody();return L},say=q=>{const A=wfLifeRead(q);return A?.say?"say: "+A.say:"["+A?.head+"]"};
 for(const [K,P] of [["sumer","LAG"],["greece","ATH"],["vikings","WES"],["samurai","WRD"]]){mk(K,P,30);for(const q of ["don't get married","do not go to war","don't rob the neighbour","don't move away","I don't want children","leave my wife alone","I will not fight","don't sell my house","never go to sea","I don't love her","please don't build a house"]){const s=say(q);if(!/no time goes by|stay at home/i.test(s))o.be.push(P+" "+q+" "+s)}}
 mk("greece","ATH",30);for(const q of ["never steal again","stop drinking","stop gambling","don't pay taxes","I don't want to work","quit my job","never give up","I don't want to live","stop the thief","who rules here"])o.x[q]=say(q);
 let L=gameState.life;L.levy={};o.levy=say("I refuse to fight");L.levy=null;const s0=[];for(let i=0;i<6;i++){const M=mk("greece","ATH",30),A=wfLifeRead("stop drinking");s0.push(String(A.run()).length)}o.len=Math.min(...s0);
 for(const q of ["get married","steal some bread","go to war","move to Corinth"]){mk("greece","ATH",30);o.pos[q]=say(q)}
 mk("vikings","WES",9);for(const q of ["dont steal the apples","I don't want to help","stop crying","refuse to sleep"])o.kid[q]=say(q);return o});
ok(!r.be.length,"eleven refusals in four lands change nothing "+r.be.slice(0,4).join(" | "));
ok(["never steal again","stop drinking","stop gambling"].every(q=>/old habit/.test(r.x[q]))&&r.len>300,"breaking a habit has a scene of its own");
ok(/do not pay/.test(r.x["don't pay taxes"])&&/stay away/.test(r.x["I don't want to work"])&&/And what then/.test(r.x["quit my job"])&&/^say: Good/.test(r.x["never give up"])&&/thief/.test(r.x["stop the thief"])&&/rules/.test(r.x["who rules here"]),"older answers stay "+JSON.stringify(r.x));
ok(/Samaritans/.test(r.x["I don't want to live"]),"not wanting to live gets the kind answer");ok(/desert/.test(r.levy),"called up: refusing means running away");
ok(Object.values(r.pos).every(x=>!/let it be|old habit|stay at home/.test(x)),"the same words without a no still work "+JSON.stringify(r.pos));
ok(/promise/.test(r.kid["dont steal the apples"])&&/Stay away/.test(r.kid["I don't want to help"])&&/no time/.test(r.kid["stop crying"])&&/Stay awake/.test(r.kid["refuse to sleep"]),"children too "+JSON.stringify(r.kid));
ok(!errs.length,"no page errors "+errs.join("; "));console.log(good+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
