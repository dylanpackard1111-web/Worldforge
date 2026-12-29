// G480: a council of four voices in the Advisor; every figure from the running game, nothing ordered.
const {chromium,devices}=require("playwright");const path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),dev=process.argv[3]||"iPhone 13";let bad=0;const ok=(n,c,x="")=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+n+(c?"":" "+x))};
const b=await chromium.launch(),c=await b.newContext({...devices[dev]}),p=await c.newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=(k,l)=>p.evaluate(async([k,l])=>{persist=()=>{};wfAncientChooseScenario(k);wfAncientCreateCampaign(l);enterGameplay();await new Promise(r=>setTimeout(r,400))},[k,l]);
const ask=q=>p.evaluate(q=>{const a=JSON.stringify(gameState.nations),r=wfAncientAdvisorPlain(q);return {t:r?.entry?.title||"",l:r?.entry?.lines||[],a:r?.entry?.ask||[],none:!!r?.none,q:r?.q||"",same:a===JSON.stringify(gameState.nations)}},q);
await start("vikings","WES");
let r=await ask("What does my council think?");ok("four voices",r.l.length===4&&r.t==="What the council wants",JSON.stringify(r));ok("nothing changes",r.same);
r=await ask("what does my council say about war with the welsh");ok("a named land",r.t==="A war with the Welsh",r.t);ok("they do not agree, and are counted",r.l.length===5&&/for it/.test(r.l.join())&&/against it/.test(r.l.join())&&/for you to decide/.test(r.l[4]),r.l.join("|"));
const f=await p.evaluate(()=>wfFmt(wfAncientFieldPower(gameState,"WES",{})));ok("the figure is the game's own",r.l[0].includes(f),r.l[0]);
r=await ask("what does my general think");ok("one alone",r.l.length===1&&/^Your captain/.test(r.l[0]),r.l.join("|"));
r=await ask("does my council agree with raising taxes");ok("taxes",r.t==="Silver",r.t);
for(const q of ["ask my council about the zorgs","ask my council about attacking the zorgs","what does my council say about an alliance with the zorgs"]){r=await ask(q);ok("no answer about another land: "+q,!/^(?:A war|The war|A bond)/.test(r.t),r.t)}
for(const q of ["what does my council think","what does my council say about war","what does my council say about peace","what does my council say about an alliance"]){r=await ask(q);for(const a of r.a){const x=await ask(a);const o=x.t||await p.evaluate(async a=>{gameState.ui.advisorLog=[];await wfAncientAdvisorAsk(a);const m=gameState.ui.advisorLog.at(-1);return m&&!/no ready answer/.test((m.lines||[]).join())||!!(await wfAncientMakePlan(a,"")).orders?.length},a);ok("the next question is understood: "+a,!!o)}}
r=await ask("are we short of food");ok("short of food",r.t==="Your food",r.t);
await p.evaluate(()=>openContextPanel("advisor"));await p.waitForTimeout(300);await p.click('.wf-adv-chips [data-adv-ask="council"]');await p.waitForTimeout(300);
r=await p.evaluate(()=>{const c=document.querySelector(".wf-adv-chips"),w=c.getBoundingClientRect();return {t:document.querySelector("#contextContent").innerText,in:[...c.querySelectorAll("button")].every(x=>{const q=x.getBoundingClientRect();return q.left>=w.left-1&&q.right<=w.right+1&&q.height>=43})}});ok("the button shows them",/The keeper of the stores/.test(r.t),r.t.slice(0,300));ok("buttons fit",r.in);
if(process.argv[4])await p.screenshot({path:process.argv[4]});
await start("caesar","KHS");r=await ask("what does my council think");ok("hunters have no captain, walls or silver",/^The best of the hunters/.test(r.l[0])&&!/wall|silver|captain/i.test(r.l.join()),r.l.join("|"));
await start("greece","ATH");r=await ask("what do my advisors think about peace");ok("peace with an enemy",/^Peace with /.test(r.t),r.t);
await start("caesar","ROM");for(const [t,re] of [["send the levy home",/^release_levy/],["send men at night to burn the stores of the helvetii",/^raid|^burn/],["burn the granaries of egypt",/^\?You are at peace with/],["take hostages from the aedui",/Hostages from/]]){const o=await p.evaluate(async t=>{const q=await wfAncientMakePlan(t,"actions");return q.orders.length?q.orders.map(x=>x.type+" "+(x.title||"")).join("+"):"?"+(q.advice||[]).join(" ")},t);ok("order: "+t,re.test(o),o)}
ok("no page errors",!errs.length,errs.join());await b.close();console.log((bad?"":"ALL PASS ")+bad+" failed");process.exit(bad?1:0)})();
