// G255 (relief/signs.js): a hint before a neighbour turns on you, and a look back once you have had to submit
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch();let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(/^signs/.test(m.text()))errs.push(m.text())});await p.goto(file);await p.waitForTimeout(900);
const run=(k,P,n)=>p.evaluate(([k,P,n])=>{persist=()=>{};wfAncientChooseScenario(k);wfAncientCreateCampaign(P);let r=structuredClone(gameState);const o={signs:[],back:[],bad:[]};for(let i=0;i<n;i++){const z=wfAncientResolveTurn(r,[]);r=z.state||z;for(const e of r.lastTurnEvents||[]){if(e.sign){const id=e.nationId;o.signs.push({i,id,h:e.headline,w:e.why[0],near:wfAncientNeighbours(r,id).includes(P),war:wfAtWar(r,id,P),calm:!!wfHistCalm(r,id,P)})}if(e.lookBack)o.back.push({i,t:e.text,w:e.why,over:r.nations[P].overlord,by:e.actors[1]})}}
 const X=o.back[0]?.by;if(X){Object.assign(gameState,r);o.rise=(wfAncientRulesInterpret("Refuse tribute and rise against "+wfShort(X),wfAncientFacts(gameState)).orders||[]).map(x=>x.type+":"+x.targetNation+":"+!!x.rise).join()}return o},[k,P,n]);
const n=await run("vikings","NHU",30);t(n.signs.length>0&&n.signs[0].id==="GHA"&&n.signs[0].i===0,"Northumbria hears of the Great Army before it demands anything");
t(n.back.length>0&&n.back[0].by==="GHA"&&n.back[0].over==="GHA","after submitting, a card looks back on that war");t(/What the Great Army wanted: your grain and silver/.test(n.back[0].w.join(" "))&&/Where it turned: \w+ 86\d CE/.test(n.back[0].w.join(" ")),"it says what they wanted and where it turned: "+n.back[0].w.slice(0,2).join(" / ").slice(0,300));
t(/What now/.test(n.back[0].w.at(-1)),"it ends with what you can do now");
const o=await run("samurai","ODA",20);t(o.back.length===1&&/siege began/.test(o.back[0].w.join())&&/battles lost/.test(o.back[0].w.join()),"the record of the war is kept with the war: "+(o.back[0]?.w[1]||""));t(/declare_war:IMA/.test(o.rise),"the words it suggests are understood: "+o.rise);
const all=[...n.signs,...o.signs,...(await run("samurai","TAK",60)).signs,...(await run("sumer","UMM",40)).signs];
t(all.every(x=>x.near&&!x.war&&!x.calm),"hints come only from neighbours at peace that could attack: "+all.length);t(all.every((x,i)=>!i||x.i<all[i-1].i||x.i-all[i-1].i>=3),"never more than one in three months");t(all.length>=3&&all.length<=8,"they stay rare: "+all.length+" in 150 months");
const c=await run("alexander","ATH",30);t(!c.signs.some(x=>["SPA","COR","ARG"].includes(x.id)),"no false hints from lands that keep the common peace");
t(!errs.length,"no errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
