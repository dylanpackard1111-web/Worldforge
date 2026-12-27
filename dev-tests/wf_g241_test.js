// G241: later history of the Alexander, Caesar, Viking and samurai games (relief/later.js), and wars that stay within reach
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto(file);await p.waitForTimeout(900);
const d=await p.evaluate(()=>{persist=()=>{};const o={};for(const k of ["alexander","caesar","vikings","samurai"]){wfAncientChooseScenario(k);const H=WF_WORLD_HISTORY,ids=H.map(h=>h.id),B=new Set([...Object.keys(WF_ANCIENT.polities),...(WF_ANCIENT.world||[]).map(x=>x.id||x)]);
 const refs=e=>[e.target,...(e.involved||[]),...(e.notPlayer||[]),...Object.keys({...e.stability,...e.fallen,...e.ships,...e.prestige,...e.silver}),...(e.rel||[]).flatMap(r=>r.slice(0,2)),...(e.requires?.exists||[]),...(e.requires?.atWar||[]).flat(),...(e.war?[...e.war.A,...e.war.B]:[]),...Object.values(e.conquer||{}).slice(0,2),...Object.values(e.vassal||{}).slice(0,2)];
 o[k]={n:H.length,dup:ids.filter((x,i)=>ids.indexOf(x)!==i),bad:H.filter(e=>!refs(e).every(r=>B.has(r))||e.month<0||e.month>11||!e.text||(e.requires?.happened||[]).some(x=>!ids.includes(x))).map(e=>e.id),last:Math.max(...H.map(e=>e.year)),open:H.filter(e=>(e.conquer||e.vassal||e.war)&&!(e.notPlayer||[]).includes(e.target)&&!["league336"].includes(e.id)).map(e=>e.id).filter(x=>!/3[3-9]\d$|32\d$/.test(x)).slice(0,5)}}
 wfAncientChooseScenario("greece");o.greece=WF_WORLD_HISTORY.concat(WF_ANCIENT.history).some(h=>h.id==="ipsus301");return o});
t(["alexander","caesar","vikings","samurai"].every(k=>!d[k].dup.length&&!d[k].bad.length)&&d.alexander.n>110&&d.caesar.n>110&&d.vikings.n>160&&d.samurai.n>200&&d.alexander.last===-272&&d.caesar.last===-1&&d.vikings.last===919&&d.samurai.last===1615&&!d.greece,"every event names lands of its own age, no id twice "+JSON.stringify(d));
// only the dated events run, watched from a land far away
const play=(k,P,y,months,pre)=>p.evaluate(([k,P,y,months,pre])=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(P);for(const r of Object.keys(WF_ANCIENT.worldRegions))if(!/americas|oceania/.test(r))wfAncientOpenRegion(r);let s=gameState;s.date.year=y;s.date.month=0;for(const w of s.wars)w.ended=1;s.wars=[];for(const i of WFAncientIds)s.nations[i].diplomacy.atWarWith=[];s.truces=[];new Function("s",pre||"")(s);const L=[];for(let i=0;i<months;i++){wfAncientHistoryEvents(s,(x,n,pr,ty,a,e)=>L.push([s.date.year,e.headline,x]));s.date.turn++;if(++s.date.month>11){s.date.month=0;s.date.year++}}
 return {L:L.map(x=>x[0]+" "+x[1]).join("\n"),txt:L.map(x=>x[2]).join("\n"),n:Object.fromEntries(WFAncientIds.map(i=>[i,{by:s.nations[i].governedBy,over:s.nations[i].overlord,lead:s.nations[i].government.leader,ships:s.nations[i].economy.ships}])),wars:s.wars.filter(w=>!w.ended).map(w=>w.sides.A+">"+w.sides.B)}},[k,P,y,months,pre]);
const free="for(const x of ['PER','EGY','ODR','SYR','ATH','SAM','ETR'])if(s.nations[x]){s.nations[x].governedBy=null;s.nations[x].overlord=null}";
const a=await play("alexander","SCY",-320,600,free);
t(/-301 Antigonus falls at Ipsus/.test(a.L)&&/Antiochus I/.test(a.n.PER.lead)&&/Gonatas/.test(a.n.MAC.lead)&&/Ptolemy II/.test(a.n.EGY.lead)&&a.n.SAM.over==="ROM"&&a.n.TAR.over==="ROM"&&a.n.TAX.by==="MAG"&&a.n.ZSH.by==="ZHA","Alexander's generals fight it out, Rome wins Italy "+[a.n.PER.lead,a.n.MAC.lead,a.n.EGY.lead,a.n.SAM.over,a.n.TAR.over,a.wars]);
const c=await play("caesar","DAC",-41,490);
t(/-31 Actium/.test(c.L)&&c.n.EGY.by==="ROM"&&/Gallus/.test(c.n.EGY.lead)&&/Augustus/.test(c.n.ROM.lead)&&c.n.JUD.over==="ROM"&&c.n.SYA.over==="ROM"&&c.n.CTB.by==="ROM"&&!/Teutoburg/.test(c.L),"Actium, Egypt Roman, Augustus emperor "+[c.n.EGY.lead,c.n.ROM.lead,c.n.JUD.lead,c.wars]);
const v=await play("vikings","STC",887,396);
t(/907 The Tang dynasty ends/.test(v.L)&&/911 Rollo gets Normandy/.test(v.L)&&v.n.PNN.by==="MGY"&&v.n.CLB.by==="AGL"&&/Fatimid/.test(v.n.AGL.lead)&&/Henry I/.test(v.n.FRE.lead)&&v.n.GHA.by==="WES","Normandy, Magyars, Fatimids, end of the Tang "+[v.n.TNG.lead,v.n.FRE.lead,v.n.AGL.lead,v.wars]);
const vassal="s.nations.AYU.governedBy='TGU';s.nations.MTD.overlord=null;for(const x of WFAncientIds)if(s.nations[x].governedBy==='ODA')s.nations[x].governedBy=null;";
const j=await play("samurai","ROK",1583,400,vassal);
t(/1592 Hideyoshi invades Korea/.test(j.L)&&/1600 Sekigahara/.test(j.L)&&j.n.ODA.by==="MTD"&&j.n.HOJ.by==="MTD"&&/Hidetada/.test(j.n.MTD.lead)&&!j.n.MTD.over&&/1584 Siam throws off/.test(j.L),"Korea, Sekigahara, the Tokugawa shoguns "+[j.n.ODA.by,j.n.HOJ.by,j.n.MTD.lead,j.wars]);
t(!j.n.AYU.by&&/throws off the rule of/.test(j.txt)&&/Naresuan|Ekathotsarot|Songtham/.test(j.n.AYU.lead)&&j.n.SON.by==="SAD"&&j.n.SPA&&!/\+-/.test(a.txt+c.txt+v.txt+j.txt),"Siam comes free even from direct rule; Songhai falls "+[j.n.AYU.by,j.n.AYU.lead,j.n.SON.by]);
// the player's own land is never decided for him
const me=await play("samurai","MTD",1583,400),eg=await play("caesar","EGY",-41,150);
t(!/Ieyasu bows at last|Ieyasu is shogun|Sekigahara/.test(me.L)&&me.n.MTD.over!=="ODA"&&!eg.n.EGY.by&&!/Egypt becomes Roman/.test(eg.L),"the player's own land keeps its fate in the player's hands");
// armies stay within reach
const f=await p.evaluate(()=>{wfAncientChooseScenario("samurai");wfAncientCreateCampaign("ROK");for(const r of Object.keys(WF_ANCIENT.worldRegions))if(!/americas|oceania/.test(r))wfAncientOpenRegion(r);const s=gameState;return {mz:wfTooFar(s,"MZB","SPA"),er:wfTooFar(s,"ENG","RUS"),re:wfTooFar(s,"RUS","ENG"),fr:wfTooFar(s,"FRA","SPA"),pr:wfTooFar(s,"POL","RUS"),jos:WF_ANCIENT.homeWarOnly.includes("JOS"),so:wfTooFar(s,"SAF","OTT")}});
t(f.mz&&f.er&&f.re&&!f.fr&&!f.pr&&!f.so&&f.jos,"no army from Mozambique in Madrid, none from Moscow in London "+JSON.stringify(f));
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
