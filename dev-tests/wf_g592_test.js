/* G592 (end of relief/fresh.js): the harvest, lean rations, the levy and works that come back every year have enough scenes that no year repeats the last ones; farming lands of the Americas have some too */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),errs=[];let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(700);
const r=await p.evaluate(()=>{persist=()=>{};const o={n:{},far:[],same:true,short:[]};
 const run=(P,h,y0,N)=>{const S=new Set();for(let y=0;y<N;y++){const e={type:"economy",nationId:P,headline:h,text:h+".",date:{year:y0+y,month:7}},t=wfOutcomeText(e);if(wfOutcomeText(e)!==t)o.same=false;if(t){S.add(t);if(t.length<250)o.short.push(h+" "+t.length)}}return S.size};
 wfAncientChooseScenario("vikings");wfAncientCreateCampaign("MCI");enterGameplay();for(const [k,h,N] of [["harvest","Mercia's harvest: 70 grain",6],["lean","Mercia goes on lean rations",6],["levy","Mercia raises its levy",5],["wall","Mercia strengthens its walls",4],["fields","Mercia clears and drains new farmland",4]])o.n[k]=run("MCI",h,866,N)+"/"+N;
 for(const [P,N] of [["MAY",4],["PUE",2]]){wfAncientChooseScenario("vikings");wfAncientCreateCampaign(P);enterGameplay();const n=wfShort(P),T=[];for(const h of [n+"'s harvest: 60 grain",n+" goes on lean rations"]){const k=run(P,h,866,N);if(k<N)o.far.push(n+" "+h+" "+k);for(let y=0;y<N;y++)T.push(wfOutcomeText({type:"economy",nationId:P,headline:h,text:"",date:{year:890+y,month:7}}))}o.far.push(...(T.join(" ").match(/\b(horses?|ox(en)?|carts?|bread|iron|silver|sheep|goats?|metal|streets?)\b/gi)||[]).filter(w=>P==="PUE"||!/street/i.test(w)));o.count=(o.count||0)+1}
 return o});
ok(Object.values(r.n).every(x=>x.split("/")[0]===x.split("/")[1]),"every year another scene: "+JSON.stringify(r.n));ok(r.same,"the same card keeps its scene");ok(!r.short.length,"long enough "+r.short);
ok(r.count===2&&!r.far.length,"farming lands of the Americas: "+r.count+" "+r.far.join(" ; "));
ok(!errs.length,"no page errors "+errs.slice(0,2));console.log(bad+" failed");await b.close();process.exit(bad?1:0)})();
