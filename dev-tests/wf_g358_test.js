/* G358: "Elsewhere in the world" tells wars, sieges, alliances and hunger, not who shipped grain or sent gifts; in a month without news from abroad a traveller tells of a land that can be known. */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file=path.resolve(__dirname,process.argv[2]||"../index.html"),b=await chromium.launch(),errs=[];let bad=0;const ok=(c,t)=>{console.log((c?"PASS ":"FAIL ")+t);if(!c)bad++};
 await Promise.all([["caesar","PTH"],["vikings","WES"],["samurai","SPA"],["alexander","MAC"]].map(async([sc,id])=>{const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+file);await p.waitForTimeout(700);
  await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM")});await p.waitForTimeout(1200);
  const r=await p.evaluate(async([sc,id])=>{wfAncientChooseScenario(sc);wfAncientCreateCampaign(id);(gameState.settings??={}).stewards=false;gameState.ui.guideOff=true;enterGameplay();const H=[],T=[];let both=0,last=-9,close=0,card=null;
   for(let i=0;i<12;i++){wfAncientDismissEvents();wfAncientAdvance({force:true});await new Promise(r=>setTimeout(r,40));const E=gameState.ui.eventPlayback?.events||[],z=E.find(e=>e.type==="summary"),j=E.findIndex(e=>e.tale);H.push(...(z?.headlines||[]));if(z&&!z.headlines.length)H.push("EMPTY");
    if(j>=0){if(z)both++;if(i-last<2)close++;last=i;const t=E[j];T.push({id:t.nationId,h:t.headline,t:t.text,km:wfWorldKm(id,t.nationId),far:WF_WORLD_FAR_KM});if(!card){wfAncientStopAuto();wfAncientShowEvent(j);await new Promise(r=>setTimeout(r,300));card=document.querySelector("#eventSequence .eyebrow").textContent+" | "+$("wfTldr").textContent+" | "+$("eventCopy").innerText.slice(0,120)}}}
   return {H,T,both,close,card,all:Object.keys(gameState.nations).filter(x=>x!==id&&WF_ANCIENT.polities[x]).map(x=>[x,wfTaleText(x)])}},[sc,id]);
  const dull=r.H.filter(h=>/ships? grain|sends? gifts|proposes? trade|trade agreement|harvest: |EMPTY/.test(h));
  ok(!dull.length,`${sc} ${id}: ${r.H.length} headlines from abroad, none about routine ${dull.slice(0,4).join(" | ")}`);
  ok(r.both===0&&r.close===0&&new Set(r.T.map(t=>t.id)).size===r.T.length&&r.T.every(t=>t.km<=t.far),`${sc} ${id}: ${r.T.length} tales, each of another land within reach, never two months running, never beside news: ${r.T.map(t=>t.h).join(" | ")}`);
  const w=r.all.filter(([x,t])=>/\b(?:your?|will|later|undefined|null)\b|\*\*|\(\s*\)|  /i.test(t));ok(!w.length,`${sc}: ${r.all.length} lands' tales have nothing for the player only and nothing still to come ${w.slice(0,3).join(" || ")}`);
  if(sc==="samurai")ok(/^A TRAVELLER’S TALE/.test(r.card||"")&&!/not involved/.test(r.card),"the card: "+r.card)}));
 ok(!errs.length,"no page errors "+errs.join("; "));await b.close();console.log(bad?bad+" failed":"all passed");process.exit(bad?1:0)})();
