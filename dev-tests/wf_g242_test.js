// G242: the Greek game after Leuctra: Epaminondas, Philip and Alexander (relief/later.js)
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto(file);await p.waitForTimeout(900);
const d=await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("greece");const H=[...WF_ANCIENT.history,...WF_WORLD_HISTORY],ids=H.map(h=>h.id),B=new Set([...Object.keys(WF_ANCIENT.polities),...WF_ANCIENT.world.map(x=>x.id||x)]);
 const refs=e=>[e.target,...(e.involved||[]),...(e.notPlayer||[]),...Object.keys({...e.stability,...e.fallen,...e.ships,...e.prestige}),...(e.rel||[]).flatMap(r=>r.slice(0,2)),...(e.requires?.exists||[]),...(e.requires?.atWar||[]).flat(),...(e.war?[...e.war.A,...e.war.B]:[]),...Object.values(e.conquer||{}).slice(0,2),...Object.values(e.vassal||{}).slice(0,2)];
 return {n:H.length,late:H.filter(h=>h.year>-371).length,dup:ids.filter((x,i)=>ids.indexOf(x)!==i),bad:H.filter(e=>!refs(e).every(r=>B.has(r))||(e.requires?.happened||[]).some(x=>!ids.includes(x))).map(e=>e.id)}});
t(!d.dup.length&&!d.bad.length&&d.late>=55,"every event names lands of this game, no id twice "+JSON.stringify(d));
// only the dated events run, watched from a land far away
const play=(k,P,y,months,pre)=>p.evaluate(([k,P,y,months,pre])=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(P);for(const r of Object.keys(WF_ANCIENT.worldRegions))if(!/americas|oceania/.test(r))wfAncientOpenRegion(r);let s=gameState;s.date.year=y;s.date.month=0;for(const w of s.wars)w.ended=1;s.wars=[];for(const i of WFAncientIds)s.nations[i].diplomacy.atWarWith=[];s.truces=[];new Function("s",pre||"")(s);const L=[];for(let i=0;i<months;i++){wfAncientHistoryEvents(s,(x,n,pr,ty,a,e)=>L.push([s.date.year,e.headline,x]));s.date.turn++;if(++s.date.month>11){s.date.month=0;s.date.year++}}
 return {L:L.map(x=>x[0]+" "+x[1]).join("\n"),txt:L.map(x=>x[2]).join("\n"),n:Object.fromEntries(WFAncientIds.map(i=>[i,{by:s.nations[i].governedBy,over:s.nations[i].overlord,lead:s.nations[i].government.leader,ships:s.nations[i].economy.ships}])),wars:s.wars.filter(w=>!w.ended).map(w=>w.sides.A+">"+w.sides.B)}},[k,P,y,months,pre]);
const a=await play("greece","SCY",-418,1200),N=a.n;
t(/-362 Epaminondas wins and dies/.test(a.L)&&/-359 Philip/.test(a.L)&&/-338 Chaeronea/.test(a.L)&&N.THS.over==="MAC"&&N.THE.by==="MAC"&&N.PHO.over==="MAC","Epaminondas falls, Philip becomes lord of Greece "+[N.THS.over,N.THE.by,N.PHO.over]);
t(/-331 Gaugamela/.test(a.L)&&/Alexander now rules|Macedon now rules Persia/.test(a.txt)&&!N.PER.by&&/Arrhidaeus/.test(N.MAC.lead)&&/throws off the rule of Macedon/.test(a.txt)&&N.PNJ,"Alexander takes Persia, and the generals share it out "+[N.PER.by,N.PER.lead,N.MAC.lead]);
t(/Chandragupta/.test(N.MAG.lead)&&/Huiwen/.test(N.QIN.lead)&&N.YUE.by==="CHU"&&N.VLS.by==="ROM"&&N.NEA.over==="ROM"&&/Timoleon/.test(N.SYR.lead),"Magadha, Qin, Chu, Rome and Syracuse move on too "+[N.MAG.lead,N.QIN.lead,N.SYR.lead]);
const m=await play("greece","MAC",-360,480),q=await play("greece","PER",-360,480);
t(!/Philip is stabbed|Gaugamela|Alexander dies/.test(m.L)&&!m.n.PER.by&&!q.n.PER.by&&!/Gaugamela/.test(q.L),"playing Macedon or Persia, history leaves the choice to the player");
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
