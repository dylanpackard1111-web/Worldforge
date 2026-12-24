// G237: "What if…?" change history before the game begins (relief/whatif.js)
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto(file);await p.waitForTimeout(900);
// every ready-made change, one at a time: the lands and the events it names exist, and it does what it says
const all=await p.evaluate(()=>{persist=()=>{};const out=[];for(const k in WF_WHATIF){wfAncientChooseScenario(k);const H=new Set([...(WF_ANCIENT.history||[]),...WF_WORLD_HISTORY].map(h=>h.id));
 for(const w of WF_WHATIF[k]){const P=w.need.find(x=>WFAncientBaseIds().includes(x))||w.need[0],e=[];try{wfAncientCreateCampaign(P);const s=gameState;if(!wfWhatList(P).includes(w))e.push("not offered to "+P);wfWhatState().on=[w.k];wfWhatState().own=[];wfWhatApply(s);
  for(const o of w.do){const [c,a,b]=o;if(c==="skip"){for(const x of o.slice(1)){if(!H.has(x))e.push("no event "+x);if(s.historyDone[x]!==true)e.push("not skipped "+x)}continue}if(c==="league"){const l=s.leagues.on[0];if(!l||l.members.length<4||!l.members.every(i=>i===s.playerNation||wfAtWar(s,i,b)))e.push("league "+JSON.stringify(l))}
   if(!s.nations[c==="league"?o[3]:a]){e.push("no land "+a);continue}if(c==="ally"&&!wfAllied(s,a,b)||c==="war"&&!wfAtWar(s,a,b)||c==="peace"&&wfAtWar(s,a,b)||c==="vassal"&&s.nations[a].overlord!==b||c==="truce"&&!wfAncientTruce(s,a,b)||c==="spare"&&s.rulers[a].spared!==b||c==="general"&&s.nations[a].general?.name!==b)e.push("failed "+o)}
  for(const i of WFAncientIds)for(const j of s.nations[i].diplomacy.atWarWith)if(!wfAncientWarOf(s,i,j))e.push("war without a war "+i+j);validateState(s);let r=s;for(let m=0;m<6;m++)r=wfAncientResolveTurn(r,[],{});if(!s.whatIf?.[0])e.push("no note")}catch(x){e.push(x.message)}out.push([k+"/"+w.k+" as "+P,e])}}return out});
for(const [n,e] of all)t(!e.length,n+" "+e.slice(0,4).join("; "));
// on the screen: choose, write your own, start
await p.reload();await p.waitForTimeout(900);
await p.evaluate(()=>{wfAncientChooseScenario("caesar");setScreen("setupScreen");selectSetupCountry("ROM")});await p.waitForTimeout(1200);await p.click("#landWhatIf");await p.waitForTimeout(300);
const vis=await p.evaluate(()=>{const r=$("landWhat").getBoundingClientRect();return r.top<200&&r.top>-40});await p.click('[data-what="crassus"]');await p.selectOption("#whatA","DAC");await p.selectOption("#whatB","DAC");await p.click("#whatAdd");const same=await p.textContent("#whatSay");await p.selectOption("#whatA","ARV");await p.selectOption("#whatR","vassal");await p.selectOption("#whatB","AED");await p.click("#whatAdd");
const own=await p.evaluate(()=>[...document.querySelectorAll('.wf-what-pick[aria-pressed="true"] b')].map(b=>b.textContent));t(vis&&/two different/.test(same)&&own.join("|")==="Crassus never marches on Parthia|The Arverni pay tribute to the Aedui","ready-made and own changes can be picked "+own);
t(await p.evaluate(()=>$("landWhatIf").textContent==="What if · 2"&&document.documentElement.scrollWidth<=innerWidth),"the button counts them");
await p.click("#landSheetClose");await p.evaluate(()=>{$("setupCountry").value="ROM";$("startCampaign").click()});await p.waitForTimeout(1500);
const g=await p.evaluate(()=>{const s=gameState;return {who:s.playerNation,v:s.nations.ARV.overlord,tr:!!wfAncientTruce(s,"ROM","PTH"),w:s.whatIf,c:s.chronicle.some(e=>/went another way/.test(e.text)),pg:wfWhatPage(s)}});
t(g.who==="ROM"&&g.v==="AED"&&g.tr&&g.w.length===2&&g.c&&/In this world/.test(g.pg),"the game starts in that world "+JSON.stringify(g));
t(await p.evaluate(()=>{wfAncientChooseScenario("greece");wfAncientCreateCampaign("ATH");wfWhatApply(gameState);return !gameState.whatIf&&wfAtWar(gameState,"SPA","ATH")}),"another age starts with history as it was");
// Alexander lives: past June 323 he still rules
const al=await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("alexander");const go=on=>{wfAncientCreateCampaign("ATH");wfWhatState().on=on;wfWhatApply(gameState);const s=gameState;s.date.year=-323;s.date.month=8;for(let i=0;i<3;i++){s.date.turn++;wfAncientSuccession(s,()=>{},()=>false)}return s.nations.MAC.government.leader};return [go([]),go(["old"])]});t(!/^Alexander/.test(al[0])&&/^Alexander/.test(al[1]),"Alexander dies in 323, or lives if you wish it: "+al.join(" | "));
t(!errs.length,"no page errors "+errs.join("; "));console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
