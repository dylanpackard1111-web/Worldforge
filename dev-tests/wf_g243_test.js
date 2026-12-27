// G243: the Sumerian game after 2500 BCE: Eannatum, Enmetena, Urukagina, Lugalzagesi, Sargon (relief/later.js)
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto(file);await p.waitForTimeout(900);
const run=(P,months)=>p.evaluate(([P,months])=>{persist=()=>{};wfAncientChooseScenario("sumer");wfAncientCreateCampaign(P);let s=gameState;const L=[];for(let i=0;i<months;i++){wfAncientHistoryEvents(s,(x,n,pr,ty,a,e)=>L.push([s.date.year,e.headline,x]));s.date.turn++;if(++s.date.month>11){s.date.month=0;s.date.year++}}
 return {L:L.map(x=>x[0]+" "+x[1]).join("\n"),txt:L.map(x=>x[2]),n:Object.fromEntries(WFAncientIds.map(i=>[i,{by:s.nations[i].governedBy||s.nations[i].overlord,lead:s.nations[i].government.leader}]))}},[P,months]);
const d=await p.evaluate(()=>{wfAncientChooseScenario("sumer");const H=WF_ANCIENT.history,ids=H.map(h=>h.id),B=new Set(WFAncientIds),refs=e=>[e.target,...e.notPlayer,...Object.keys({...e.stability,...e.fallen,...e.prestige}),...(e.rel||[]).flatMap(r=>r.slice(0,2)),...(e.requires?.exists||[])];return {n:H.length,dup:ids.filter((x,i)=>ids.indexOf(x)!==i),bad:H.filter(e=>!refs(e).every(r=>B.has(r))||!/guess/.test(e.text)||(e.requires?.happened||[]).some(x=>!ids.includes(x))).map(e=>e.id)}});
t(d.n===37&&!d.dup.length&&!d.bad.length,"every event names cities of this game and says that its year is a guess "+JSON.stringify(d));
const a=await run("ERI",170*12);
t(/-2453 The battle of the Stele of the Vultures/.test(a.L)&&/-2354 Lagash is burned/.test(a.L)&&/-2334 Sargon leads/.test(a.L)&&["LAG","UMM","URK","UR","NIP","ADA"].every(x=>a.n[x].by==="KIS")&&/Sargon/.test(a.n.KIS.lead),"from the border war to the empire of Sargon "+JSON.stringify(a.n));
const l=await run("LAG",170*12),k=await run("URK",170*12);
t(!l.n.LAG.by&&!/Eannatum rules|Lagash is burned|Stele of the Vultures/.test(l.L)&&/Ur-Nanshe/.test(l.n.LAG.lead)&&!k.n.URK.by&&!/in a collar/.test(k.L),"your own city's fate is left to you");
const s=await p.evaluate(()=>{wfAncientChooseScenario("sumer");wfAncientCreateCampaign("ERI");const s=gameState;s.nations.LAG.government.leader="Lugalanda (son of Enentarzi)";s.date.year=-2270;s.rulers={LAG:{since:-2000,n:0}};wfAncientSuccession(s,()=>{},()=>true);const x=s.nations.LAG.government.leader;wfAncientCreateCampaign("LAG");const g=gameState;g.rulers={LAG:{since:-2000,n:0}};wfAncientSuccession(g,()=>{},()=>true);return [x,g.nations.LAG.government.leader]});
t(/^Urukagina/.test(s[0])&&/^Akurgal/.test(s[1]),"after Lugalanda comes Urukagina, not Akurgal again; the player's Lagash keeps its own line "+s);
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
