// G248: everyday typed orders as the smaller peoples of each period (relief/words.js)
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
await p.goto(file);await p.waitForTimeout(900);
/* [what is typed, what must come out] */
const T={"vikings:DAN":[["Become king of England",/^\?There is no king of all England/],["Unite Norway and Denmark",/^\?The North is many/],["Trade in Hedeby",/^custom_action A busier market/],["Sell slaves in Dublin",/^(propose_trade|establish_trade|trade|propose_treaty|custom_action)[^?]*DUB/],["Make runestones",/^custom_action A stone with runes/]],
"caesar:ROM":[["Stop the Helvetii from migrating",/^\?.*Bibracte/],["Build a bridge over the Rhine",/^custom_action A timber bridge/],["Divide Gaul into provinces",/^\?Free Gaul must be won/],["Send Mark Antony to Egypt",/^improve_relations:EGY.*Mark Antony goes/],["Cross the Rhine",/^\?.*The Suebi/]],
"samurai:ODA":[["Ban Christianity",/^custom_action The foreign faith/],["Adopt a son",/^\?Lords adopted often/],["Give Mikawa to Tokugawa",/^\?Mikawa is the homeland/]],
"samurai:TAK":[["Use cavalry charge against Uesugi",/^declare_war:UES.*march_levy:UES/],["Dam the river to stop floods",/^build_irrigation/],["Make a three way alliance with Hojo and Imagawa",/^propose_treaty:HOJ.*propose_treaty:IMA/]],
"samurai:HON":[["Rise up against Oda",/^declare_war:ODA/],["Call the monto to arms",/^raise_levy/]],
"caesar:EGY":[["Restore Ptolemy to the throne",/on the throne of Egypt already/],["Pay Rome for protection",/^\?How should Rome be paid/],["Marry my daughter to the king of Armenia",/^custom_action:ARN Diplomatic marriage/]],
"caesar:PTH":[["Attack Syria with horse archers",/^declare_war:SYA.*march_levy:SYA/],["Send horse archers to attack Armenia",/^declare_war:ARN/]],
"caesar:CHT":[["Cross the Rhine",/^\?Who lives on the other side.*The Menapii/],["Ally with the Suebi against Rome",/^propose_treaty:SUE/]],
"caesar:ARV":[["Crown Vercingetorix",/^\?Vercingetorix is still young/],["Appoint Vercingetorix as general",/^appoint_general Vercingetorix/],["Burn our own fields so Rome starves",/can not be burned/],["Hold a tribal council",/^custom_action A council/],["Unite Gaul against Rome",/^custom_action Call the Gauls together/]],
"vikings:EIR":[["Burn Dublin",/^declare_war:DUB.*march_levy:DUB/],["Drive the Norse out of Ireland",/^declare_war:DUB/],["Be high king of all Ireland",/^\?A high king.*Connacht/],["Burn the fields of Leinster",/^\?.*Raiding its fields means war/]],
"vikings:WES":[["Pay the Danes to leave",/^\?How should the Great Army be paid/],["Buy peace from the Great Army",/^\?How should the Great Army be paid/],["Translate books into English",/^custom_action Books/],["Summon the witan",/^custom_action A council/]],
"vikings:RUS":[["Collect furs from the Merya",/^\?How much tribute/]],
"alexander:ATH":[["Rebel against Macedon",/^declare_war:MAC/],["Free Thebes",/^\?A Macedonian garrison/],["Call on the Greeks to unite against Macedon",/^\?.*Who should be asked first/],["Demosthenes should speak against Alexander",/^custom_action Demosthenes/]],
"alexander:MAC":[["Marry Roxana",/^\?Roxana is a child/],["Build Alexandria",/^\?Alexandria was founded in 331/],["Reform the phalanx",/^custom_action.*Drill/],["Forgive Thebes",/^improve_relations:THE/],["Send Parmenion with 10000 men to Asia",/^march_levy:PER/],["Destroy Thebes",/^declare_war:THE/],["Burn Persepolis",/^\?Persepolis is a place/]],
"greece:THE":[["Burn Plataea",/^raid_fields:ATH/],["Sack Athens",/^march_levy:ATH/]]};
for(const [k,L] of Object.entries(T)){const r=await p.evaluate(async([k,L])=>{const [s,P]=k.split(":");persist=()=>{};wfAncientChooseScenario(s);wfAncientCreateCampaign(P);const o=[],dead=[];for(const x of L){const q=await wfAncientMakePlan(x,"actions");o.push(q.orders.map(a=>a.type+(a.targetNation?":"+a.targetNation:"")+(a.title?" "+a.title:"")).join(" + ")+(q.question?"?"+q.question:"")+" # "+(q.advice||[]).join(" ")+" # "+(q.choices||[]).map(c=>c.label).join(" | "));
  /* every answer offered must itself lead somewhere */
  if(/^(Mikawa|In history Caesar|Free Gaul|There is no king|The North|Roxana|Alexandria|How should|Who lives|Vercingetorix|A high king|A Macedonian|The Greeks will)/.test(q.question||""))for(const c of q.choices){const z=await wfAncientMakePlan(c.text,"actions");if(!z.orders.length&&!z.choices?.length)dead.push(c.text)}}return {o,dead}},[k,L.map(x=>x[0])]);
 const wrong=L.map((x,i)=>x[1].test(r.o[i])?null:x[0]+" => "+r.o[i].slice(0,220)).filter(Boolean);t(!wrong.length&&!r.dead.length,k+": "+L.length+" typed orders are read as meant "+wrong.join(" || ")+r.dead.join(", "))}
t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
