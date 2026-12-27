// G251: the words of the monthly reports (relief/polish.js): two years in each newer period, no broken grammar, no "0.0 grain", names with the right article
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch();let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await Promise.all([["samurai","ODA"],["caesar","ARV"],["alexander","THE"],["vikings","NHU"]].map(async([k,P])=>{const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(900);
 const r=await p.evaluate(([k,P])=>{persist=()=>{};wfAncientChooseScenario(k);wfAncientCreateCampaign(P);const bad=[],pl=Object.keys(gameState.nations).filter(wfWorldPlural).map(i=>wfShort(i)).filter(x=>x.length>2&&!/^(Neapolis|Phocis|Akragas|Calicut|Kartli|Allada|Brunswick|Vidisha|Gojoseon)$/.test(x)); /* G305: one place in a headline takes one verb; wf_g305 checks these */let s=structuredClone(gameState),n=0;
  for(let i=0;i<20;i++){const z=wfAncientResolveTurn(s,[]);s=z.state||z;for(const e of s.lastTurnEvents||[]){if(/\(Historical event/.test(e.text))continue;n++;const h=e.headline||"";
   if(/\b0\.0 grain a month lost|carry off 0\.0|label only|place uncertain|falls by 0%|ate 0\.0 grain.*no change since|0\.0 level of wall| lose [\d.]+ grain and its |only 0% of|an alliance agreement|\. (its|the|their) /.test(e.text))bad.push(e.text.slice(0,160));
   if(pl.some(x=>new RegExp("^"+x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+" (beats|lifts|prepares|marches|raids|is|has|sends|offers) ").test(h)))bad.push(h)}}
  return {n,bad,the:["EIR","UPL","SML","RGL"].filter(x=>s.nations[x]).map(wfTheShort).concat(["PRM","VLG"].filter(x=>s.nations[x]).map(wfTheShort))}},[k,P]);
 t(r.n>40&&!r.bad.length,k+": "+r.n+" report lines read well "+r.bad.slice(0,4).join(" || "));if(k==="vikings")t(r.the.join()==="Tara,Oppland,Småland,Rogaland","kingdoms and districts take no article "+r.the);if(k==="caesar")t(r.the.every(x=>/^the forest/.test(x)),"peoples without a name are written small "+r.the);
 t(!errs.length,k+": no page errors "+errs.join("; "))}));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
