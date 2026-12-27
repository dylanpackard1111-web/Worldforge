// G245: a long jump shows the months going by and can be stopped (relief/pace.js)
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto(file);await p.waitForTimeout(900);
const start=(k,P)=>p.evaluate(([k,P])=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(P);gameState.worldState.randomSeed=7919;gameState.settings={...gameState.settings,stewards:false};enterGameplay();wfAncientSetStep({kind:"year"});const f=window.__real??=wfAncientStopReason;wfAncientStopReason=()=>null;window.__ask??=wfAncientAskDue;wfAncientAskDue=()=>null},[k,P]);
// the same year, straight through and shown month by month
const hash=()=>p.evaluate(()=>{const s=JSON.parse(JSON.stringify(gameState));delete s.ui;return JSON.stringify([s.date,s.nations,s.wars,s.treaties])});
await start("samurai","ODA");await p.evaluate(()=>wfAncientAdvance({force:true}));const a=await hash();await p.evaluate(()=>wfAncientDismissEvents());
await start("samurai","ODA");const seen=await p.evaluate(async()=>{const base=wfAncientOneStep;wfAncientOneStep=function(...x){const u=performance.now()+70;while(performance.now()<u);return base(...x)};const L=new Set();wfAncientAdvance({force:true,live:true});const early=gameState.ui.eventPlayback?.active||false;let covered=false,box=null;
 while(WFAncientBusy){const e=document.getElementById("wfPace");if(e.classList.contains("on")){L.add(e.querySelector("b").textContent+" | "+e.querySelector("span").textContent);covered=document.elementFromPoint(40,innerHeight-30).id==="wfPace";box=e.querySelector("div").getBoundingClientRect().width}await new Promise(r=>setTimeout(r,8))}wfAncientOneStep=base;return {L:[...L],early,covered,box,hidden:document.getElementById("wfPace").hidden,card:gameState.ui.eventPlayback.active}});
const c=await hash();
t(a===c,"a year shown month by month ends in the same world as a year played straight through");
t(seen.L.length>=5&&/1560 CE \| Month \d+ of 12|1561/.test(seen.L.join())&&!seen.early&&seen.covered&&seen.hidden&&seen.card,"the date moves on screen, taps do not reach the game, then the first card opens "+JSON.stringify(seen));
await p.evaluate(()=>wfAncientDismissEvents());await start("samurai","ODA");
await p.evaluate(()=>{const base=window.__one=wfAncientOneStep;wfAncientOneStep=function(...x){const u=performance.now()+120;while(performance.now()<u);return base(...x)};window.__t=gameState.date.turn;$("ancientAdvance").click()});
if(await p.evaluate(()=>!WFAncientBusy))await p.evaluate(()=>{wfAncientAdvance({force:true,live:true})});
await p.click("#wfPace button");await p.waitForFunction(()=>!WFAncientBusy);
const s=await p.evaluate(()=>{wfAncientOneStep=window.__one;const ev=gameState.ui.eventPlayback.events;return {months:gameState.date.turn-window.__t,left:gameState.ui.jump?.remaining,stop:ev.at(-1).stop?.text,saved:JSON.parse(localStorage.getItem("worldforge-country-1914")).date.turn===gameState.date.turn}});
t(s.months>0&&s.months<12&&s.left===12-s.months&&/asked to stop/.test(s.stop)&&s.saved,"Stop here keeps the months already played and offers the rest "+JSON.stringify(s));
await p.evaluate(()=>{wfAncientStopReason=window.__real;wfAncientAskDue=window.__ask;wfAncientDismissEvents()});
const l=await p.evaluate(async()=>{wfAncientChooseScenario("greece");wfLifeOpen("ATH");wfLifeBegin();await new Promise(r=>setTimeout(r,900));try{wfAncientDismissEvents()}catch(e){}gameState.ui.lifeStep="year";const t0=gameState.date.turn;advance();while(WFAncientBusy)await new Promise(r=>setTimeout(r,10));return {life:!!wfL(),moved:gameState.date.turn-t0,card:gameState.ui.eventPlayback.active,shut:document.getElementById("wfPace").hidden}});
t(l.life&&l.moved>=1&&l.card&&l.shut,"a life moves on the same way "+JSON.stringify(l));
const tap=await p.evaluate(async()=>{try{wfAncientDismissEvents()}catch(e){}wfAncientChooseScenario("sumer");wfAncientCreateCampaign("LAG");enterGameplay();closeContextPanel();await new Promise(r=>setTimeout(r,400));const shut=getComputedStyle($("contextPanel")).visibility;openContextPanel("actions");const x=()=>$("wfCommandSend").getBoundingClientRect().left,a=x();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const m=x();await new Promise(r=>setTimeout(r,400));return {shut,a,m,z:x()}});
t(tap.shut==="hidden"&&Math.abs(tap.a-tap.z)<1&&Math.abs(tap.m-tap.z)<1,"a panel opens in place: its buttons do not move under the finger "+JSON.stringify(tap));
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
