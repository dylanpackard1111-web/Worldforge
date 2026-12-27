/* G237: "What if…?" Change history before the game begins (as players of Pax do with their own starts).
   Each entry: k key, t the question, d what really happened, need lands that must be in this game, do the changes:
   ally/war/peace/vassal/truce pairs, skip history events by id, spare a ruler until a year, strong/weak levies, league of kin.
   "d" is the record; what follows from the change is the player's story. */
const WF_WHATIF={
 sumer:[
  {k:"field",t:"Lagash and Umma share the Gu'edena in peace",d:"In truth they fought over this field for generations.",need:["LAG","UMM"],do:[["ally","LAG","UMM"]]},
  {k:"kish",t:"Kish is king over all Sumer",d:"The title “king of Kish” was prized by later rulers, but how far the city really ruled is not known.",need:["KIS"],do:["LAG","UMM","URK","UR","NIP","ADA","SHU","ERI"].map(x=>["vassal",x,"KIS"])},
  {k:"south",t:"Uruk rules Ur and Eridu",d:"A later king of Uruk, Lugal-kiginne-dudu, did hold both Uruk and Ur.",need:["URK","UR"],do:[["vassal","UR","URK"],["vassal","ERI","URK"]]}],
 greece:[
  {k:"plague",t:"No plague comes to Athens",d:"It broke out in 430, came back in 427 and killed perhaps a quarter of the city. Pericles died in that time too.",need:["ATH"],do:[["skip","plague430","plague427","pericles429"],["spare","ATH",-420]]},
  {k:"peace",t:"Athens and Sparta keep the peace",d:"The Thirty Years’ Peace of 446 broke after fifteen years.",need:["ATH","SPA"],do:[["peace","SPA","ATH"],["truce","SPA","ATH",16],["truce","COR","ATH",16],["truce","THE","ATH",16],["skip","potidaea429","plataea429","mytilene428","pylos425","delium424","amphipolis424","nicias421","decelea413"]]},
  {k:"persia",t:"Persia joins Sparta from the start",d:"Persian silver did reach Sparta, but only near the end of the war, and it paid for the fleet that beat Athens.",need:["PER","SPA","ATH"],do:[["ally","PER","SPA"],["war","PER","ATH"],["skip","envoys430"]]},
  {k:"veii",t:"Veii, not Rome, leads on the Tiber",d:"Rome took Veii in 396 after a long siege.",need:["VEI","ROM"],do:[["vassal","ROM","VEI"]]},
  {k:"west",t:"Carthage and Syracuse stand together",d:"They were rivals for Sicily and fought there again and again.",need:["CAR","SYR"],do:[["ally","CAR","SYR"]]}],
 alexander:[
  {k:"old",t:"Alexander lives to be old",d:"He died in Babylon in 323, not yet 33, and his empire broke apart.",need:["MAC"],do:[["spare","MAC",-300],["skip","exiles324","lamian323","crannon322"]]},
  {k:"greeks",t:"The Greeks rise together",d:"Thebes rose alone in 335, and Alexander destroyed it.",need:["ATH","SPA","THE","MAC"],do:[["ally","ATH","THE"],["ally","ATH","SPA"],["ally","THE","SPA"],["war","ATH","MAC"],["war","THE","MAC"],["war","SPA","MAC"],["skip","thebes335","agis331"]]},
  {k:"memnon",t:"Memnon of Rhodes lives and leads Persia’s armies",d:"Persia’s best general fell ill and died in 333, in the middle of his sea war.",need:["PER"],do:[["skip","memnon333"],["general","PER","Memnon of Rhodes"],["strong","PER",1.25]]},
  {k:"samnites",t:"Rome and the Samnites are friends",d:"They fought three wars, and Rome came out of them ruler of central Italy.",need:["ROM","SAM"],do:[["ally","ROM","SAM"],["skip","samnite326","caudine321"]]},
  {k:"porus",t:"Porus and Taxila forget their quarrel",d:"Taxila helped Alexander against its neighbour Porus.",need:["PAU","TAX"],do:[["ally","PAU","TAX"],["skip","taxila326"]]}],
 caesar:[
  {k:"gaul",t:"All Gaul stands together in 58",d:"Vercingetorix brought most of the Gauls together only in 52, when Caesar already held the land.",need:["ARV","ROM"],do:[["league","gauls","ROM","ARV"]]},
  {k:"rhine",t:"Ariovistus rules the Gauls",d:"He held the Sequani and took hostages from the Aedui, until Caesar drove him over the Rhine.",need:["SUE","AED","SEQ"],do:[["vassal","AED","SUE"],["vassal","SEQ","SUE"],["skip","ariovistus58"]]},
  {k:"crassus",t:"Crassus never marches on Parthia",d:"He lost his army and his life at Carrhae in 53.",need:["ROM","PTH"],do:[["truce","ROM","PTH",15],["skip","crassus54","carrhae53","pacorus51"]]},
  {k:"ides",t:"Caesar stays home on the Ides of March",d:"He was warned, went anyway, and was stabbed in 44.",need:["ROM"],do:[["skip","ides44","triumvirs43","philippi42","syria42"],["spare","ROM",-30]]},
  {k:"dacia",t:"Burebista marches on Rome",d:"The Dacian king was feared in Rome, and Caesar planned a war against him. It never came.",need:["DAC","ROM"],do:[["war","DAC","ROM"],["strong","DAC",1.3],["skip","burebista44"],["spare","DAC",-35]]}],
 vikings:[
  {k:"english",t:"The English kingdoms stand together",d:"The Great Army beat them one by one. Only Wessex was left in 878.",need:["WES","MCI","EAG","NHU"],do:[["ally","WES","MCI"],["ally","WES","EAG"],["ally","WES","NHU"],["ally","MCI","EAG"],["ally","MCI","NHU"],["ally","EAG","NHU"],["skip","burgred874","ceolwulf874"]]},
  {k:"charles",t:"Charlemagne’s empire is still one",d:"His grandsons fought over it and cut it in three at Verdun in 843.",need:["FRW","FRE","LOT"],do:[["vassal","FRE","FRW"],["vassal","LOT","FRW"],["vassal","ITK","FRW"],["skip","meerssen870","fulham880"]]},
  {k:"norway",t:"Harald already rules all Norway",d:"By the sagas he won it in a sea fight around 872; historians doubt how much he ruled.",need:["NWY"],do:[["vassal","HLG","NWY"],["vassal","TRD","NWY"],["vassal","UPL","NWY"],["vassal","RGL","NWY"],["skip","hafrsfjord872"]]},
  {k:"ireland",t:"One high king rules all Ireland",d:"The kings of Tara claimed it, but the other kings obeyed only when they had to.",need:["EIR"],do:[["vassal","ULD","EIR"],["vassal","CNN","EIR"],["vassal","LGN","EIR"],["vassal","OSR","EIR"],["vassal","MUN","EIR"]]},
  {k:"alfred",t:"The Great Army and Dublin fight each other",d:"The leaders of both seem to have worked together, and may have been brothers.",need:["GHA","DUB"],do:[["war","GHA","DUB"]]}],
 samurai:[
  {k:"honnoji",t:"Nobunaga lives past the Honnō-ji",d:"His own general surrounded him in 1582, when he held the heart of Japan.",need:["ODA"],do:[["skip","honnoji1582","hideyoshi1582"],["spare","ODA",1600]]},
  {k:"kawanakajima",t:"Takeda and Uesugi are friends",d:"They met in battle at Kawanakajima five times, and neither won.",need:["TAK","UES"],do:[["ally","TAK","UES"],["skip","kawanakajima1561","kawanakajima1564"]]},
  {k:"shogun",t:"The shogun’s word is law again",d:"The Ashikaga shogun lived in Kyoto by the leave of the Miyoshi, who killed him in 1565.",need:["KYO","MIY"],do:[["vassal","MIY","KYO"],["vassal","ROK","KYO"],["vassal","ASA","KYO"],["skip","yoshiteru1565","noshogun1565"]]},
  {k:"talikota",t:"Vijayanagara wins at Talikota",d:"In 1565 the sultans of the Deccan beat it in one afternoon, and its capital was plundered.",need:["VIJ"],do:[["skip","talikota1565","tirumala1565"],["strong","VIJ",1.25]]},
  {k:"vienna",t:"The Ottomans took Vienna in 1529",d:"The siege failed in the autumn rain.",need:["OTT","HAB"],do:[["vassal","HAB","OTT"]]}]};
const WF_WHATIF_REL={ally:["and","are allies"],war:["and","are at war"],truce:["and","have sworn a truce"],vassal:["pays tribute to",""]};
let WFWhatIf={key:null,on:[],own:[],open:false};
function wfWhatState(){if(WFWhatIf.key!==WFScenarioKey)WFWhatIf={key:WFScenarioKey,on:[],own:[],open:false};return WFWhatIf}
/* The lands that will be in the game when this land is played. */
function wfWhatIds(id){const base=WFAncientBaseIds();if(WFScenarioKey==="sumer")return base;const w=wfWorldEntry(id),R=base.includes(id)?(WF_CORE_START_REGIONS[id]||[]):w?[w.region,...(WF_ANCIENT.openAlso?.[id]||[])]:[];return [...new Set([...base,...wfWorldEntries().filter(x=>R.includes(x.region)).map(x=>x.id),id])]}
function wfWhatList(id){const has=new Set(wfWhatIds(id));return (WF_WHATIF[WFScenarioKey]||[]).filter(w=>w.need.every(x=>has.has(x)))}
function wfWhatNow(id){const S=wfWhatState(),has=new Set(wfWhatIds(id));return {on:wfWhatList(id).filter(w=>S.on.includes(w.k)),own:S.own.filter(o=>o.do?o.need.every(x=>has.has(x))&&!o.do.some(d=>d[0]==="rule"&&d[2]===id):has.has(o[1])&&has.has(o[2]))}}
function wfWhatName(id){return WF_ANCIENT.polities[id]?wfTheShort(id):wfTheShort2(id)}
function wfWhatOwnText(o){if(o.do)return o.t;const pl=typeof wfWorldPlural==="function"&&wfWorldPlural(o[1]),A=wfWhatName(o[1]),B=wfWhatName(o[2]);return wfAncientCap(o[0]==="vassal"?A+(pl?" pay":" pays")+" tribute to "+B:A+" and "+B+" "+WF_WHATIF_REL[o[0]][1])}
function wfWhatTexts(id){const n=wfWhatNow(id);return [...n.on.map(w=>w.t),...n.own.map(wfWhatOwnText)]}
function wfWhatHtml(id){const S=wfWhatState(),n=wfWhatNow(id),ids=wfWhatIds(id).map(i=>[i,wfAncientCap(wfWhatName(i).replace(/^the /,""))]).sort((a,b)=>a[1].localeCompare(b[1])),sel=(k,l,v)=>`<select id="${k}" aria-label="${l}">${ids.map(([i,t])=>`<option value="${i}"${i===v?" selected":""}>${escapeText(t)}</option>`).join("")}</select>`,other=wfLandTies(id).map(t=>t.id).find(x=>ids.some(i=>i[0]===x))||ids.find(i=>i[0]!==id)?.[0];
 return `<div class="wf-land-sec wf-what" id="landWhat"><h3>What if…?</h3><p>Change history before you begin, or leave it as it was. Write it in your own words, or pick from below.</p>${S.own.length<5?`<div class="wf-what-own"><textarea id="whatText" rows="2" maxlength="400" aria-label="Type your own change" placeholder="${escapeText(wfWhatHint(id))}"></textarea><button type="button" id="whatType">Add what I wrote</button><small id="whatHeard" role="status"></small></div>`:""}${n.own.map(o=>`<button type="button" class="wf-what-pick" data-what-own="${S.own.indexOf(o)}" aria-pressed="true"><b>${escapeText(wfWhatOwnText(o))}</b><small>Your own change. Tap to take it out.</small></button>`).join("")}${wfWhatList(id).map(w=>`<button type="button" class="wf-what-pick" data-what="${w.k}" aria-pressed="${n.on.includes(w)}"><b>${escapeText(w.t)}</b><small>${escapeText(w.d)}</small></button>`).join("")}${S.own.length<5?`<div class="wf-what-own"><h4>Or choose two lands</h4>${sel("whatA","First land",id)}<select id="whatR" aria-label="What is between them"><option value="ally">is allied with</option><option value="war">is at war with</option><option value="truce">has a sworn truce with</option><option value="vassal">pays tribute to</option></select>${sel("whatB","Second land",other)}<button type="button" id="whatAdd">Add this change</button><small id="whatSay" role="status"></small></div>`:""}</div>`}
function wfWhatClick(e){const b=e.target.closest("[data-what],[data-what-own],#whatAdd,#whatType");if(!b)return false;const S=wfWhatState(),id=$("setupCountry").value;let say="",heard="",keep="";
 if(b.dataset.what){const k=b.dataset.what;S.on=S.on.includes(k)?S.on.filter(x=>x!==k):S.on.concat(k)}
 else if(b.dataset.whatOwn!=null)S.own.splice(Number(b.dataset.whatOwn),1);
 else if(b.id==="whatType"){const r=wfWhatType($("whatText").value,id);for(const o of r.add)if(S.own.length<5&&!S.own.some(x=>wfWhatOwnText(x)===o.t))S.own.push(o);if(r.say.length){heard=r.say.join(" ");if(!r.add.length)keep=$("whatText").value}else if(S.own.length>=5)heard="Five changes of your own is the most."}
 else{const o=[$("whatR").value,$("whatA").value,$("whatB").value];if(o[1]===o[2])say="Choose two different lands.";else{S.own=S.own.filter(x=>x.do||!(x.includes(o[1])&&x.includes(o[2])));S.own.push(o)}}
 const T=$("landScroll").scrollTop,h=document.createElement("div");h.innerHTML=wfWhatHtml(id);$("landWhat").replaceWith(h.firstChild);$("landScroll").scrollTop=T;if(say)$("whatSay").textContent=say;if($("whatHeard")){$("whatHeard").textContent=heard;$("whatText").value=keep}wfWhatTag();return true}
function wfWhatTag(){const b=$("landWhatIf");if(!b)return;const n=wfWhatTexts($("setupCountry").value).length;b.textContent=n?"What if · "+n:"What if…?";b.classList.toggle("on",n>0)}
/* ----- Applying the changes to a campaign that has just been made ----- */
function wfWhatCalm(s,a,b){for(let w;(w=wfAncientWarOf(s,a,b));){const A=wfAncientSide(w,a),lone=x=>w.sides[wfAncientSide(w,x)].length<2;if(!lone(a)&&!Object.values(w.leaders).includes(a))wfAncientLeaveWar(s,w,a);else if(!lone(b)&&!Object.values(w.leaders).includes(b))wfAncientLeaveWar(s,w,b);else{wfAncientEndWar(s,w);s.wars=s.wars.filter(x=>x!==w)}}}
function wfWhatDo(s,op){const [k,a,b,c]=op,N=s.nations,ok=x=>!!N[x]?.economy,both=v=>{for(const [x,y] of [[a,b],[b,a]])N[x].diplomacy.relations[y]=v<0?Math.min(v,wfRel(s,x,y)):Math.max(v,wfRel(s,x,y))},free=(v,o)=>{if(N[v].overlord===o){N[v].overlord=null;N[v].tributarySince=null;wfAncientLedgerClose(s,"tribute",v,o,"ended","History was changed before the game began.")}};
 if(k==="skip"){s.historyDone=s.historyDone||{};for(const x of op.slice(1))s.historyDone[x]=true;return}
 if(["rich","ships","leader","free","rule"].includes(k)){wfWhatMore(s,op);return}
 if(!ok(a))return;
 if(k==="spare"){wfAncientEnsureRulers(s);(s.rulers[a]=s.rulers[a]||{since:s.date.turn,n:0}).spared=b;return}
 if(k==="strong"){N[a].economy.levy=Math.round(N[a].economy.levy*b*10)/10;return}
 if(k==="general"){N[a].general={name:b,since:s.date.turn,wins:0,losses:0};return}
 if(k==="league"){const g=wfKinAll().find(x=>x.k===a);return g}
 if(!ok(b)||a===b)return;
 if(k==="peace"){wfWhatCalm(s,a,b);return}
 if(k==="war"){free(a,b);free(b,a);if(wfAllied(s,a,b)||wfAncientTruce(s,a,b)){wfAncientCancelAgreements(s,a,b);s.truces=(s.truces||[]).filter(t=>!(t.a===a&&t.b===b||t.a===b&&t.b===a))}if(!wfAtWar(s,a,b)){const w=wfAncientNewWar(s,a,b,"a world where history went another way",null);s.wars=(s.wars||[]);s.wars.push(w);wfAncientSetWar(s,a,b,true)}both(-40);return}
 wfWhatCalm(s,a,b);
 if(k==="ally"){free(a,b);free(b,a);both(45);if(!wfAllied(s,a,b)){wfAncientSetTreatyMembership(N[a],N[b],"alliance");wfAncientLedgerAdd(s,"alliance",[a,b],"Alliance between "+wfShort(a)+" and "+wfShort(b))}return}
 if(k==="truce"){both(0);s.truces=(s.truces||[]).filter(t=>!(t.a===a&&t.b===b||t.a===b&&t.b===a));s.truces.push({a,b,since:s.date.turn,until:s.date.turn+(c||10)*12,pact:true,why:"sworn in a world where history went another way"});wfAncientLedgerAdd(s,"pact",[a,b],"Sworn truce between "+wfShort(a)+" and "+wfShort(b),{expiresTurn:s.date.turn+(c||10)*12});return}
 if(k==="vassal"){free(b,a);if(N[a].overlord)free(a,N[a].overlord);both(5);N[a].overlord=b;N[a].tributarySince=s.date.turn;if(b===s.playerNation&&s.ambitions?.tributaries){s.ambitions.tributaries.push(a);(s.ambitions.inherited??=[]).push(a)}wfAncientLedgerAdd(s,"tribute",[a,b],wfShort(a)+" pays "+Math.round(wfR.tributeShare*100)+"% of each harvest to "+wfShort(b))}}
function wfWhatApply(s){const n=wfWhatNow(s.playerNation),T=wfWhatTexts(s.playerNation);if(!T.length)return;
 for(const op of n.on.flatMap(w=>w.do).concat(n.own.flatMap(o=>o.do||[o]))){if(op[0]==="league"){const g=wfKinAll().find(x=>x.k===op[1]);if(g&&s.nations[op[2]]&&s.nations[op[3]]&&!wfLeagueOf(s,op[3])){const lead=op[3],yes=g.ids.filter(i=>i!==lead&&i!==op[2]&&s.nations[i]?.economy&&(wfKinFree(s,i)||i===s.playerNation)&&!wfAllied(s,i,op[2])&&!wfAtWar(s,i,lead)).slice(0,14);if(s.playerNation!==op[2])for(const i of yes)wfWhatDo(s,["ally",lead,i]);else for(const i of yes)wfLeagueBind(s,lead,i);const L=wfLeagues(s);L.on.push({id:"LG0-"+g.k,k:g.k,foe:op[2],lead,members:[lead,...yes],since:s.date.turn,quiet:0});if(!wfAtWar(s,lead,op[2]))wfWhatDo(s,["war",op[2],lead]);wfLeagueMarch(s,L.on.at(-1),()=>{})}}
  else wfWhatDo(s,op)}
 s.whatIf=T;s.chronicle.push({date:{...s.date},text:"In this world history went another way: "+T.map(t=>t.replace(/\.$/,"")).join(". ")+".",nationId:s.playerNation,provinceId:wfHome(s.playerNation),type:"development",actors:[s.playerNation],headline:"History changed before you began",major:true})}
function wfWhatPage(s){return s.whatIf?.length?`<p class="wf-earned">In this world: ${escapeText(s.whatIf.join(". "))}.</p>`:""}
