/* G368: rulers of 865 and 1560 live as long as the sources say and are followed by the real heirs (relief/later.js); three wars nobody fought (relief/rules.js) */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[],p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();p.on("pageerror",e=>errs.push(e.message));let good=0,bad=0;const ok=(c,m)=>{c?good++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
await p.evaluate(async()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM");await new Promise(r=>setTimeout(r,1200))});
const run=(key,me,months,ids)=>p.evaluate(([key,me,months,ids])=>{wfAncientChooseScenario(key);wfAncientCreateCampaign(me);(gameState.settings??={}).stewards=false;
 const o={seen:{},bad:[]};for(const h of WF_WORLD_HISTORY){if(!gameState.nations[h.target]&&!wfWorldEntry(h.target))o.bad.push(h.id)}for(const id in WF_ANCIENT.reignHold)if(id!=="NVR"&&!gameState.nations[id]&&!wfWorldEntry(id))o.bad.push("hold "+id);
 const d=WF_WORLD_HISTORY.map(h=>h.id);o.twice=d.filter((x,i)=>d.indexOf(x)!==i);
 o.calm=key==="samurai"?[wfHistCalm(gameState,"BNG","ORI"),wfHistCalm(gameState,"VIJ","CAL")]:[wfHistCalm(gameState,"BYZ","ABK")];
 for(let i=0;i<months;i++){wfAncientAdvance({force:true});wfAncientDismissEvents();for(const id of ids){const l=gameState.nations[id]?.government?.leader;const a=o.seen[id]??=[];if(a[a.length-1]!==l)a.push(l)}}
 o.year=gameState.date.year;return o},[key,me,months,ids]);
const s=await run("samurai","IRL",72,["MOL","BAV","HRE","CLV"]),i=await run("samurai","MUG",72,["BNG","KSM","AHO","KCH","GOA"]);console.log(JSON.stringify(i.seen));console.log(s.year,JSON.stringify(s.seen));
ok(!s.bad.length&&!s.twice.length,"1560: every land and id is right "+s.bad+" "+s.twice);
ok(i.seen.BNG.some(x=>/Jalal/.test(x))&&/Sulaiman/.test(i.seen.BNG.at(-1)),"Bengal: Jalal Shah, then the Karranis");ok(s.seen.MOL.some(x=>/Despot/.test(x))&&/Lăpușneanu/.test(s.seen.MOL.at(-1)),"Moldavia loses and regains its prince");
ok(/Husain/.test(i.seen.KSM.at(-1))&&/Noronha/.test(i.seen.GOA.at(-1)),"Kashmir and Goa");
ok(["BAV","HRE","CLV"].every(id=>s.seen[id].length===1)&&["AHO","KCH"].every(id=>i.seen[id].length===1),"rulers who lived on are still there");ok(s.calm.every(Boolean),"no invented war "+JSON.stringify(s.calm));
const v=await run("vikings","WES",72,["PMP","OSR","CNN","SRB"]),t=await run("vikings","CHO",72,["PLV","WGA","NZH"]);console.log(JSON.stringify(t.seen));console.log(v.year,JSON.stringify(v.seen));
ok(!v.bad.length&&!v.twice.length,"865: every land and id is right "+v.bad+" "+v.twice);ok(/Nripatunga/.test(t.seen.PLV.at(-1))&&/Fortún/.test(v.seen.PMP.at(-1))&&/Rachamalla/.test(t.seen.WGA.at(-1)),"Pallavas, Pamplona, Gangas");
ok(["OSR","CNN","SRB"].every(id=>v.seen[id].length===1)&&t.seen.NZH.length<2,"kings who lived on are still there");ok(v.calm[0],"Byzantium and Abkhazia");
ok(!errs.length,"no page errors "+errs.slice(0,3).join("; "));console.log(good+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
