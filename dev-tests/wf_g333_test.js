/* G333 (relief/life/dry.js): no rain cards on the Nile; news of a plague without figures */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch();let good=0,bad=0;const errs=[],ok=(c,m)=>{c?good++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(800);
await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("caesar")});await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const o={};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("EGY");
 o.map=Object.fromEntries(["EGY","AED","GAR","JUD","ROM","MCE","AFV"].filter(i=>WF_ANCIENT.polities[i]).map(i=>[i,wfPlaceDry(i)]));o.alldry=WFAncientIds.filter(wfPlaceDry).map(i=>wfShort(i)).join(", ");
 const src=[];const walk=(x,d=0)=>{if(d>9)return;if(typeof x==="string"){if(/\brain/i.test(x))src.push(x)}else if(Array.isArray(x))x.forEach(y=>walk(y,d+1));else if(x&&typeof x==="object")Object.entries(x).forEach(([k,y])=>k!=="on"&&walk(y,d+1))};
 for(const X of [WF_LIFE_CARDS,WF_LIFE_MORE,WF_LIFE_THEN,WF_YEAR,WF_LIFE_CRAFT,WF_CHILD_DO,WF_GROWN_DO])walk(X);o.n=src.length;o.left=src.map(t=>wfPlaceWords(t,"EGY")).filter(t=>/\brain/i.test(t)).map(t=>(t.match(/[^.]{0,120}\brain[^.]{0,80}/ig)||[]).join(" ## "));o.same=src.filter(t=>wfPlaceWords(t,"AED")!==wfAncientCap("")+WFDryWords(t,"AED")).length;
 gameState.life=wfLifeNew({land:"EGY",sex:"m",name:"T",age:40,work:"farmer"});const L=gameState.life;
 o.pl=wfLifeNewsTell({type:"politics",headline:"Plague breaks out in Athens",nationId:"ATH",actors:["ATH"],date:gameState.date,text:"A plague breaks out (Thucydides 2.47–54). Athens loses 6.4 population at once, and the sickness lingers for 18 months (worse while the city is besieged and crowded). Stability −8. (Historical event; the size of the losses is a game estimate.)"},L);
 const q=WFAncientIds.find(i=>/^Desert peoples/.test(wfShort(i)));o.h=[q?wfPolishBits("Sickness in "+wfShort(q)):"",wfPolishBits("Sickness in Athens")];return o});
console.log(JSON.stringify(r.map),r.alldry);ok(r.map.EGY&&r.map.GAR&&!r.map.AED&&!r.map.JUD&&!r.map.ROM,"Egypt and the Garamantes are dry, Gaul, Judea and Rome are not");ok(r.n>8&&r.left.length<=9&&!r.left.some(x=>/nine days|heavy rain|Outside, it|birds and the rain|when it will rain|into the rain/.test(x)),r.n+" texts about rain, left in Egypt: "+r.left.join(" | "));ok(!r.same,"Gaul keeps its rain "+r.same);
ok(!/6\.4|−8|18 months/.test(r.pl)&&/2\.47/.test(r.pl),r.pl);ok(/^Sickness among the Desert|^Sickness among the desert|^$/.test(r.h[0])&&r.h[1]==="Sickness in Athens",r.h.join(" / "));
ok(!errs.length,"no page errors "+errs.join("; "));console.log(good+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
