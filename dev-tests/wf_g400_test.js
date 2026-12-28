/* G400: herders, hunters and the Americas have scenes of their own; marches, battles, sieges, gifts and offers have a scene on the ruler's card; scenes take turns (relief/outcome.js) */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file=path.resolve(__dirname,process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage(),errs=[];let bad=0;const ok=(c,t)=>{console.log((c?"PASS ":"FAIL ")+t);if(!c)bad++};p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+file);await p.waitForTimeout(700);
 await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM")});await p.waitForTimeout(1000);
 const r=await p.evaluate(()=>{const o=[];for(const id of ["SCY","PLN","BRA","JOM"]){wfAncientChooseScenario("greece");wfAncientCreateCampaign(id);enterGameplay();const me=wfShort(id),x=WFAncientIds.find(q=>q!==id&&gameState.nations[q]?.economy),n=wfShort(x),ev=(h,type,by)=>({headline:h,type,nationId:by,actors:[id,x],text:h+".",date:{year:-431,month:5}});
   for(const [h,t,by,k] of [[me+"'s levy marches on "+n,"march",id,"march"],[me+" defeat "+n,"battle",id,"win"],[n+" defeats "+me,"battle",x,"lose"],[n+" offers you peace","diplomacy",x,"peaceoffer"],[n+" declares war on "+me,"war",x,"warme"]]){const g=wfOutcomeText(ev(h,t,by));o.push([id,h,k,(WF_OUTCOME_CAMP[k]||[]).includes(g),/\b(ovens?|silver|street|gate|clerk|steward|market)\b/.test(g)])}}
  return {o,short:Object.values(WF_OUTCOME_CAMP).flat().filter(t=>t.length<300).length}});
 for(const [id,h,k,y,odd] of r.o)ok(y&&!odd,id+" "+h+" → "+k);ok(!r.short,"none short");
 ok(!errs.length,"no errors "+errs);await b.close();process.exit(bad?1:0)})();
