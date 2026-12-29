/* G455: a people has "the" before its name on a card ("Dacia defeats the Boii"); other names keep none (end of relief/fresh.js) */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];let bad=0;const ok=(c,t)=>{console.log((c?"PASS ":"FAIL ")+t);if(!c)bad++};p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(__dirname,process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{persist=()=>{};const o=[],go=(k,l)=>{wfAncientChooseScenario(k);wfAncientCreateCampaign(l)};
 const say=(t,w)=>o.push([t,wfTheNames(t),w]);
 go("caesar","ROM");say("Dacia defeats Boii","Dacia defeats the Boii");say("War with Helvetii: your levy 5","War with the Helvetii: your levy 5");say("Helvetii and Suebi quarrel over borders","The Helvetii and the Suebi quarrel over borders");say("Rome makes peace with Dacia.","Rome makes peace with Dacia.");say("Rome defeats the Helvetii at Bibracte","Rome defeats the Helvetii at Bibracte");
 wfAncientShowEvent;gameState.ui.guideOff=true;enterGameplay();(gameState.settings??={}).stewards=false;const heads=[];for(let i=0;i<8;i++){await wfAncientAdvance({force:true});const E=gameState.ui.eventPlayback?.events||[];for(let j=0;j<E.length;j++){wfAncientShowEvent(j);heads.push(document.getElementById("eventTitle").innerText)}wfAncientDismissEvents()}
 go("samurai","ODA");say("Shimazu defeat Itō near Tonokōri","The Shimazu defeat the Itō near Tonokōri");
 say("Takeda declare war on Nagano","The Takeda declare war on the Nagano");say("News. Ashina join the war beside Nagano, far off","News. The Ashina join the war beside the Nagano, far off");say("Oda Nobunaga is here","Oda Nobunaga is here");
 go("vikings","WES");say("Danes and Mercia make peace","The Danes and Mercia make peace");
 go("sumer","LAG");say("Umma defeats Lagash","Umma defeats Lagash");return {o,heads}});
for(const [t,v,w] of r.o)ok(v===w,t+" → "+v);ok(r.heads.length>8&&!r.heads.some(h=>/the the|(defeats?|with) (Boii|Helvetii|Suebi)/i.test(h)),r.heads.length+" cards, none without its article");ok(!errs.length,"no errors "+errs);await b.close();process.exit(bad?1:0)})();
