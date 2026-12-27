// G252: fleets raid only lands with a coast (WF_INLAND), and Macedon does not stand in Asia before the spring of 334 BCE when nobody plays it
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch();let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(900);
const r=await p.evaluate(()=>{persist=()=>{};const o={missing:[],coast:{},inland:{}};
 for(const k of Object.keys(WF_INLAND)){wfAncientChooseScenario(k);wfAncientCreateCampaign(k==="samurai"?"ODA":k==="caesar"?"ROM":k==="alexander"?"PER":"ATH");const ids=new Set([...Object.keys(gameState.nations),...WF_ANCIENT.world.map(w=>w.id)]);for(const i of WF_INLAND[k].split(" "))if(!ids.has(i))o.missing.push(k+":"+i);
  o.inland[k]=WF_INLAND[k].split(" ").length;o.coast[k]=["ATH","ROM","CAR","COR","SPA","MAC","PER","EGY","VEN","ODA","IMA"].filter(i=>gameState.nations[i]&&wfInland(i))}
 const go=(k,P,T)=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(P);let s=structuredClone(gameState);if(!wfAncientCheckOrder(s,P,{nationId:P,type:"declare_war",targetNation:T})){const z=wfAncientResolveTurn(s,[{nationId:P,type:"declare_war",targetNation:T}]);s=z.state||z}return wfAncientCheckOrder(s,P,{nationId:P,type:"sea_raid",targetNation:T})};
 o.hel=go("caesar","ROM","HEL");
 wfAncientChooseScenario("alexander");wfAncientCreateCampaign("PER");const f=(y,m,pl)=>{const s=structuredClone(gameState);s.date.year=y;s.date.month=m;if(pl)s.playerNation=pl;return wfTooFar(s,"MAC","PER")===true};
 o.mac=[f(-336,9),f(-335,5),f(-334,1),f(-334,3),f(-336,9,"MAC")];
 let s=structuredClone(gameState);const early=[];for(let i=0;i<14;i++){const z=wfAncientResolveTurn(s,[]);s=z.state||z;for(const e of s.lastTurnEvents||[])if(/^Maced\S* (besieges|storms|marches on|prepares to storm) (Persia|Sardis)/.test(e.headline||""))early.push(i+" "+e.headline)}
 o.early=early;return o});
t(!r.missing.length,"every land on the inland lists is on its map "+r.missing);
t(Object.values(r.coast).every(x=>!x.length),"no sea power is on an inland list "+JSON.stringify(r.coast));
t(/no coast/.test(JSON.stringify(r.hel)),"Rome's fleet cannot raid the Helvetii: "+JSON.stringify(r.hel));
t(r.mac.join()==="true,true,true,false,false","Macedon waits for the spring of 334 BCE unless you play it "+r.mac);
t(!r.early.length,"fourteen months as Persia: no Macedonian siege in Asia "+r.early.join("; "));
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
