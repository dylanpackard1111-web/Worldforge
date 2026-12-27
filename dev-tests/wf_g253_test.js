// G253: wars nobody in these years started (WF_CALM): the League of Corinth keeps its common peace, no Frankish army crosses the Channel
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch();let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(900);
const r=await p.evaluate(()=>{persist=()=>{};const o={wars:[],ids:[]},go=(k,P)=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(P)};
 for(const [k,P] of [["alexander","PER"],["vikings","WES"],["greece","ATH"]]){go(k,P);const ids=new Set([...Object.keys(gameState.nations),...WF_ANCIENT.world.map(w=>w.id)]);for(const c of WF_CALM[k])for(const i of [...(c.all||[]),...(c.from||[]),...(c.to||[])])if(!ids.has(i))o.ids.push(k+":"+i)}
 go("alexander","PER");const s=structuredClone(gameState),at=(y,f)=>{const z=structuredClone(s);z.date.year=y;if(f)f(z);return z};
 o.calm=[wfHistCalm(s,"COR","ARG"),wfHistCalm(at(-322),"COR","ARG"),wfHistCalm(at(-336,z=>z.nations.MAC.governedBy="PER"),"COR","ARG"),wfHistCalm(s,"SPA","ARK"),wfHistCalm(at(-330),"SPA","ARK"),wfHistCalm(s,"MAC","PER")].map(x=>!!x);
 o.player=wfAncientCheckOrder(gameState,"PER",{nationId:"PER",type:"declare_war",targetNation:"MAC"});
 for(const [k,P,n] of [["alexander","PER",40],["alexander","ATH",40],["vikings","DAN",36]]){go(k,P);let g=structuredClone(gameState);for(let i=0;i<n;i++){const before=g,z=wfAncientResolveTurn(g,[]);g=z.state||z;for(const e of g.lastTurnEvents||[])if(e.type==="war"&&/declares? war/.test(e.headline||"")&&!/Historical event/.test(e.text)&&wfHistCalm(before,...e.actors.slice(0,2)))o.wars.push(k+" "+e.headline)}}
 go("greece","ATH");o.greece=wfHistCalm(gameState,"SPA","ATH");return o});
t(!r.ids.length,"every land named is on its map "+r.ids);
t(r.calm.join()==="true,false,false,true,false,false","the peace ends with its date or with Macedon's rule "+r.calm);
t(!r.wars.length,"about ten years of play: none of these wars starts by itself "+r.wars);t(r.greece===null,"other periods keep their wars");
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
