// G244: time passes faster: each land's own treaty list, the map drawn once per step, every name measured once
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto(file);await p.waitForTimeout(900);
const a=await p.evaluate(()=>{const keep=persist;persist=()=>{};wfAncientChooseScenario("samurai");wfAncientCreateCampaign("ODA");let s=gameState,wrong=0,seen=0;
 const check=()=>{for(const id of WFAncientIds){const x=s.treaties.filter(t=>t.parties.includes(id)),y=wfTreatiesOf(s,id);seen+=y.length;if(x.length!==y.length||x.some((t,i)=>t!==y[i]))wrong++}};
 for(let i=0;i<18;i++){check();s=wfAncientResolveTurn(s,[],{});check()}
 s.treaties.push({id:"x",type:"trade",status:"accepted",parties:["ODA","TOK"]});check();s.treaties=s.treaties.filter(t=>t.id!=="x");check();persist=keep;return {wrong,seen}});
t(a.wrong===0&&a.seen>100,"each land's treaty list is the same as reading the whole list, also after adding and removing "+JSON.stringify(a));
const m=await p.evaluate(async()=>{wfAncientChooseScenario("greece");wfAncientCreateCampaign("ATH");enterGameplay();await new Promise(r=>setTimeout(r,900));gameState.settings={...gameState.settings,stewards:false};wfAncientSetStep({kind:"month"});let n=0,saves=0;const f=wfAncientRenderMapLayer,g=persist;wfAncientRenderMapLayer=Object.assign(function(){n++;return f.apply(this,arguments)},f);persist=function(){saves++;return g()};
 const turn=gameState.date.turn;wfAncientAdvance({force:true});const press=n,sv=saves;n=0;renderMap();const one=n;wfAncientRenderMapLayer=f;persist=g;
 const saved=JSON.parse(localStorage.getItem("worldforge-country-1914"));return {press,sv,one,moved:gameState.date.turn-turn,saved:saved?.date?.turn===gameState.date.turn,card:gameState.ui.eventPlayback.active,cities:document.querySelectorAll("#ancientWorldLayer .ancient-map-city").length,lands:WFAncientIds.length}});
t(m.press===1&&m.one===1&&m.cities>=m.lands-1,"one press of Advance time draws the map once "+JSON.stringify(m));
t(m.moved===1&&m.saved&&m.sv>=1&&m.card,"the new month is saved and its first card is open");
const l=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,2500));try{wfAncientDismissEvents()}catch(e){}await new Promise(r=>setTimeout(r,900));let bad=[];const out=[];
 for(const z of [1,.6,1.6]){mapView.w*=z;mapView.h*=z;applyMapView();await new Promise(r=>setTimeout(r,500));wfAncientPlaceLabels();const P=gameState.playerNation,must=id=>id===P||wfAtWar(gameState,P,id)||wfAllied(gameState,P,id),L=[...document.querySelectorAll("#ancientWorldLayer .ancient-map-city")].map(g=>({id:g.dataset.territory,t:g.querySelector("text")})).filter(x=>x.t.getAttribute("visibility")!=="hidden"&&getComputedStyle(x.t).display!=="none").map(x=>({id:x.id,r:x.t.getBoundingClientRect(),n:x.t.textContent})).filter(x=>x.r.width);
  const free=L.filter(x=>!WFAncientIds.some(i=>wfHome(i)===x.id&&must(i)));out.push(L.length);
  for(const x of free)for(const y of L)if(x!==y&&x.r.left<y.r.right-2&&y.r.left<x.r.right-2&&x.r.top<y.r.bottom-2&&y.r.top<x.r.bottom-2)bad.push(x.n+"/"+y.n)}return {bad,out}});
t(!l.bad.length&&l.out.some(x=>x>5),"names worked out this way do not cover each other "+JSON.stringify(l));
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
