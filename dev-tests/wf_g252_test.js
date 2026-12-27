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
const w=await p.evaluate(()=>{const say=(k,P,text,...a)=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(P);return wfPolishNames(text,a)};return [say("vikings","NHU","Wessex offers Kingdom of the Danes an oath. Kingdom of the Danes has not answered.","DAN"),say("caesar","ARV","Bituriges' trade proposal to Arverni lapses.","ARV"),say("samurai","ODA","Oda Clan lose 2 grain. Oda Nobunaga rides out. Oda lose heart, and the Oda Clan's young men leave.","ODA"),say("greece","ATH","Athens's fleet raids Sparta's coast.","ATH","SPA"),say("sumer","LAG","Lagash raids Umma.","LAG")]});
t(w[0]==="Wessex offers the Kingdom of the Danes an oath. The Kingdom of the Danes has not answered."&&w[1].endsWith("to the Arverni lapses.")&&w[2]==="The Oda Clan lose 2 grain. Oda Nobunaga rides out. The Oda lose heart, and the Oda Clan's young men leave."&&w[3]==="Athens's fleet raids Sparta's coast."&&w[4]==="Lagash raids Umma.","names take their article on a card, a person's name does not: "+w.join(" | "));
const bt=await p.evaluate(()=>{wfAncientChooseScenario("samurai");wfAncientCreateCampaign("ODA");const e=[{type:"battle",nationId:"IMA",actors:["IMA","ODA"],headline:"Imagawa defeat Oda near Oda",text:"Battle at Kiyosu Castle: Imagawa Clan defeat Oda Clan."}];wfWorldPolishEvents(gameState,e);return e[0].headline});t(bt==="Imagawa defeat Oda at Kiyosu Castle","a battle names its place: "+bt);
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
