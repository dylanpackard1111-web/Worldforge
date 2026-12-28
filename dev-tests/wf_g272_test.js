/* G272: small talk with other rulers gets an answer that fits, starts no war and leaves no empty draft box (relief/voice.js) */
const {chromium}=require("playwright");const assert=require("assert");const path=require("path");
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto("file://"+path.resolve(__dirname,"..","index.html"));await p.waitForTimeout(700);
 const start=(s,P,X)=>p.evaluate(([s,P,X])=>{persist=()=>{};wfAncientChooseScenario(s);wfAncientCreateCampaign(P);gameState.ui.guideOff=true;enterGameplay();gameState.ui.chatTarget=X;openContextPanel("chats");WFChatView="talk";renderActivePanel()},[s,P,X]);
 const say=t=>p.evaluate(async t=>{const i=document.getElementById("ancientChatText");i.value=t;const before=JSON.stringify(gameState.nations,(k,v)=>k==="men"?undefined:v);await wfAncientSendChat();return{a:gameState.chats[gameState.ui.chatTarget].at(-1).text,box:!!document.querySelector(".wf-chat-draft"),plan:!!WFAncientPlan,same:before===JSON.stringify(gameState.nations,(k,v)=>k==="men"?undefined:v)}},t);
 let n=0;const ok=(c,m)=>{assert(c,m);n++};
 const TALK=["good night","are you scared of me","you betrayed me","you are my best friend","whats the weather like","what do your people eat","do you believe in gods","what happened last year","can you help me fight","lets attack someone together","promise me you wont attack","i need food","lol","no","ok",
  "how old are you","are you married","who won the last war","what should i do","give me advice","who should i attack","how do i beat you","how strong am i","what do you think about the war","congratulations","happy new year","where are you","what is your land like","i am sad","im bored","tell me a joke","tell me a story","what are you doing","are you a robot","can you teach me something","really","please","i will be back","what is your religion","what is your favourite food"];
 const seen={};
 for(const [s,P,X] of [["greece","ATH","SPA"],["vikings","WES","MCI"],["samurai","ODA","IMA"]]){await start(s,P,X);seen[s]=[];
  for(const t of TALK){const r=await say(t);seen[s].push(r.a);
   assert(!r.box&&!r.plan,s+": a draft box is left after “"+t+"”: "+r.a);assert(r.same,s+": talk changed a land: "+t);
   assert(!/envoys ask|start a war|undefined|NaN|temple works stand|Say it more plainly|not told to answer|would sooner not say|passing the time|wondering what you meant|another evening. What/.test(r.a),s+": "+t+" -> "+r.a)}n++}
 ok(TALK.filter((t,i)=>seen.greece[i]!==seen.vikings[i]).length>=24,"an enemy and an ally speak differently");
 await start("vikings","WES","MCI");
 const g1=await say("good night"),g2=await say("good night");ok(g1.a!==g2.a,"not the same words twice");
 ok(/God and Saint Chad/.test((await say("do you believe in gods")).a),"names the god of the land");
 /* envoys who have left after insults stay away */
 await start("greece","ATH","SPA");for(const t of ["i hate you","you are ugly","you are stupid","i hate you"])await say(t);ok(/does not answer|^No answer/.test((await say("tell me a joke")).a),"insulted envoys stay away from small talk too");
 /* real orders still become orders */
 const tr=await say("do you want to trade");ok(tr.box,"an offer is still drafted");
 await start("vikings","WES","MCI");const w=await say("i will destroy you");ok(/start a war/i.test(w.a)&&w.box,"a threat still asks first: "+w.a);
 await start("samurai","ODA","IMA");ok(/trade|grain|peace/i.test((await say("we need food")).a),"food");
 /* words about wanting to die get a kind answer in every box, and no order */
 for(const t of ["i want to die","I don't want to live anymore","i want to kill myself"]){const r=await say(t);ok(/116 123/.test(r.a)&&!r.box&&!r.plan,t+": "+r.a)}
 const care=await p.evaluate(async()=>{const o=[];for(const f of [()=>wfAncientDoIt("i want to die"),()=>wfAncientTranslatePanelInput("i want to end my life"),()=>wfAncientAdvisorAsk("i feel suicidal, i am suicidal")]){gameState.ui.advisorLog=[];openContextPanel("actions");await f();o.push(JSON.stringify(gameState.ui.advisorLog).includes("116 123")&&!gameState.pendingOrders.length)}
  return o.concat(["kill the king of Persia","our men want to die for the city","I want to kill Pericles","raid the coast","take my army to Corinth"].map(t=>!wfCareFor(t)))});ok(care.every(Boolean),"care everywhere: "+care);
 const life=await p.evaluate(()=>{wfAncientChooseScenario("vikings");wfAncientCreateCampaign("WES");const L=gameState.life=wfLifeNew({land:"WES",sex:"m",name:"Leof",age:30,work:"farmer"});L.c=5;wfLifeBody();return wfLifeRead("I dont want to live anymore",L).say||""});ok(/116 123/.test(life),"in a life too: "+life);
 ok(!errs.length,errs.join());console.log("G272 passed: "+n+" checks");await b.close()})().catch(e=>{console.error(e);process.exit(1)})
