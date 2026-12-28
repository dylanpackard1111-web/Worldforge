/* G357 (relief/calm.js, loaded last): what is worth a card of its own.
   Two years as Spain or Parthia opened 40 of 48 months with "X sends gifts to you", "X proposes trade" or "X's offer lapses": routine that hid the king who ran away and the war next door.
   Now: an offer that lapses is told in the month's short review only (an offer to end a war keeps its card); offers get a card the first time a land comes and then at most once a year, gifts only the first time and never two months running;
   news that history dates, wars and deaths stand before courtesies. Offers still wait in Chats and nothing is taken out of the Chronicle. Display only. Not in Sumer, whose handful of cities know each other. */
const WF_CALM_YEAR=12;
function wfCalmKind(e){const P=gameState?.playerNation;if(e?.type!=="diplomacy"||e.nationId===P||!(e.actors||[]).includes(P))return null;const h=String(e.headline||"");
 return /\blapses?$/.test(h)&&!/\bpeace offer/.test(h)?"lapse":e.mergedGifts||/\bsends? gifts to /.test(h)?"gift":e.mergedTrade||/\bproposes? trade to /.test(h)?"trade":/\boffers? you an oath of peace$/.test(h)?"oath":null}
/* seen[kind+land] = turn of its last card; asking twice in the same month gives the same answer */
function wfCalmNew(kind,id){const s=gameState,seen=s.courtesies??={},k=kind+":"+id,t=seen[k],now=s.date.turn;return t==null||t===now||kind!=="gift"&&now-t>=WF_CALM_YEAR}
function wfCalmGiftsPast(){const t=gameState.courtesies?.["gift:*"];return t!=null&&t!==gameState.date.turn&&gameState.date.turn-t<3}
function wfCalmSaw(kind,ids){for(const id of ids)if(wfCalmNew(kind,id))gameState.courtesies[kind+":"+id]=gameState.date.turn}
const WFCalmEvents=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){const L=WFCalmEvents(events,P);if(typeof WFScenarioKey==="undefined"||WFScenarioKey==="sumer"||!Array.isArray(L)||!gameState?.date)return L;
 const soft=[],rest=[];for(const e of L){const k=wfCalmKind(e);if(k==="lapse")continue;if(k){const ids=e.mergedGifts||e.mergedTrade||[e.nationId];if(!ids.some(id=>wfCalmNew(k,id))||k==="gift"&&wfCalmGiftsPast())continue;wfCalmSaw(k,ids);if(k==="gift")gameState.courtesies["gift:*"]=gameState.date.turn;soft.push(e)}else rest.push(e)}
 /* two trade proposals in one month are one card too (three or more already were) */
 const T=soft.filter(e=>!e.mergedTrade&&wfCalmKind(e)==="trade");if(T.length===2){const ids=T.map(e=>e.nationId),n=ids.map(wfTheShort),me=wfTheShort(gameState.playerNation);soft.splice(soft.indexOf(T[1]),1);soft[soft.indexOf(T[0])]={...T[0],actors:[...ids,gameState.playerNation],meaning:"",headline:"Two lands propose trade to "+me,text:wfAncientCap(n[0])+" and "+n[1]+" each propose a trade agreement to "+me+". Each agreement earns both sides "+wfR.tradeSilver+" silver a month. Answer each one in Chats.",mergedTrade:ids}}
 if(!soft.length)return rest;const at=rest.findIndex(e=>e.type==="summary"||e.type==="report"),i=at<0?rest.length:at;return [...rest.slice(0,i),...soft,...rest.slice(i)]};

/* G358: "Elsewhere in the world" listed who shipped grain and sent gifts to whom, four lines a month, while sieges and refusals stood under "and 85 more".
   Routine between other lands is only counted now. In a month with no news from abroad, every second time a traveller tells of a land that your people can know: its own short description,
   written and checked for the start of the period, so only in the first eight years and while its ruler has not changed. A picture of the world, no news; it changes nothing. */
function wfCalmDull(h){return wfRoutineNews(h)||/\b(?:ships? grain to|sends? gifts to|exchange gifts|proposes? trade to|accepts? .+ trade (?:agreement|proposal)|declines? .+ trade (?:agreement|proposal)|trade proposal (?:to .+ )?lapses?|trade proposals .+ lapse|pays? tribute to|reduces? .+ tribute|asks? .+ (?:for reduced|to reduce) .*tribute|asks? for reduced tribute|funds? (?:temple works|church building|mosques?|shrines?)\b.*)\b|(?:'s|s'|') harvest: [\d.]+ grain/.test(String(h||""))}
/* "Rome proposes alliance to Egypt" and "Egypt accepts Rome's alliance agreement" are one piece of news */
function wfCalmAllied(H){const out=[];for(const h of H){const m=/^(.+?) proposes? alliance to (.+)$/.exec(h);if(m&&H.some(x=>x.startsWith(m[2]+" accept")&&x.includes(m[1])&&/alliance/.test(x))){out.push(m[1]+" and "+m[2]+" are allies now");continue}
 if(/ accepts? .+ alliance (?:agreement|proposal)$/.test(h)&&H.some(x=>/ proposes? alliance to /.test(x)&&h.startsWith(x.split(/ proposes? alliance to /)[1]+" accept")))continue;out.push(h)}return out}
const WF_TALE_YEARS=8,WF_TALE_OPEN=["Travellers tell of {N}","A trader has been to {N}","Talk at the harbour and the market: {N}","A guest at your table has seen {N}"];
const wfTaleClean=t=>String(t||"").replace(/\*\*/g,"").replace(/\s*\([^()]*\b\d+\.\d+[^()]*\)/g,"").trim();
/* what a land's own page says about it, without anything meant for its player and without what is still to come */
function wfTaleText(id){const e=wfWorldEntry(id)||{},f=wfLandInfo(id)||{},you=/\b(?:you|your|yours)\b/i,later=/\b(?:will|later|one day|in history|soon|future)\b/i,out=[];
 for(const x of f.t?[f.t]:[e.note]){/* the land's note stands under Background on the same card */const c=wfTaleClean(x).replace(/([^A-Z][.!?])\s+(?=\p{Lu})/gu,"$1\n").split("\n").filter(q=>q&&!you.test(q)&&!later.test(q)).join(" ");if(c&&!out.includes(c))out.push(/[.!?]$/.test(c)?c:c+".")}
 const P=(f.p||[]).filter(([n,d])=>d&&!you.test(d)&&!later.test(d)&&!/^earlier\b/.test(d)).slice(0,3);
 if(P.length)out.push((P.length>1?"Names one hears: ":"A name one hears: ")+P.map(([n,d])=>n+" ("+wfTaleClean(d).replace(/[()]/g,"").replace(/,?\s*(?:until|from|since)?\s*\b\d{2,4}–\d{2,4}\b|,? until \d{2,4}\b/g,"")+")").join("; ")+".");return out.join(" ")}
const wfTaleSame=(s,id)=>{const l=wfWorldEntry(id)?.leader||WF_ANCIENT.polities[id].leader||WF_ANCIENT.polities[id].government?.leader;return !l||l===s.nations[id].government?.leader};
function wfTaleCard(s){const P=s.playerNation,seen=s.courtesies??={},now=s.date.turn;
 if(seen["tale:*"]!=null&&seen["tale:*"]!==now&&now-seen["tale:*"]<2||now>WF_TALE_YEARS*12+1)return null;
 const again=Object.keys(seen).find(k=>k!=="tale:*"&&k.startsWith("tale:")&&seen[k]===now),near=new Set(wfAncientNeighbourIds(P));
 const L=again?[again.slice(5)]:Object.keys(s.nations).filter(id=>id!==P&&!near.has(id)&&seen["tale:"+id]==null&&WF_ANCIENT.polities[id]&&!wfAtWar(s,P,id)&&wfWorldReachable(P,id)&&(wfWorldKm(P,id)<=WF_WORLD_FAR_KM||wfWorldContact(s,P,id))&&wfTaleSame(s,id)&&wfTaleText(id).length>50);
 if(!L.length)return null;const id=L[Math.floor(wfAncientRand(wfSeed(s),now,P,"tale")*L.length)%L.length],N=wfTheShort(id).replace(/^(?=[^a-z].* kingdom$)/,"the ");seen["tale:"+id]=seen["tale:*"]=now;
 return {date:{...s.date},type:"politics",tale:true,nationId:id,provinceId:null,actors:[id],headline:WF_TALE_OPEN[Object.keys(seen).filter(k=>k.startsWith("tale:")).length%WF_TALE_OPEN.length].replace("{N}",N),text:wfTaleText(id)+" (Told by travellers: how this land stood when your story begins. Nothing changes.)"}}
const WFTaleTldr=wfCardTldr;wfCardTldr=function(e){const t=WFTaleTldr(e);return e?.tale?String(t).replace(/ ?You are not involved\.$/,""):t};
/* the small line above the heading: a tale is no politics */
const WFTaleShow=wfAncientShowEvent;wfAncientShowEvent=function(i){WFTaleShow(i);const p=gameState.ui.eventPlayback,m=document.querySelector("#eventSequence .eyebrow");if(p?.events?.[p.index]?.tale&&m)m.textContent=m.textContent.replace(/^POLITICS/,"A TRAVELLER’S TALE")};
const WFTaleTold=wfAncientTold;wfAncientTold=function(e,...a){return e?.tale?e.text:WFTaleTold(e,...a)};
const WFTaleEvents=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){if(typeof WFScenarioKey==="undefined"||WFScenarioKey==="sumer"||!Array.isArray(events)||!gameState?.date)return WFTaleEvents(events,P);
 let n=0;const keep=events.filter(e=>{if(!e||e.type==="report"||e.nationId===P||(e.actors||[]).includes(P)||WF_ANCIENT_SHOW_ALWAYS.includes(e.type)||e.major||wfDated(e)||!wfCalmDull(wfAncientHeadline(e)))return true;n++;return false}),L=WFTaleEvents(keep,P);if(!n)return L;
 const sum=L.find(e=>e.type==="summary");if(sum){sum.more=(sum.more||0)+n;if(sum.headlines){sum.headlines=wfCalmAllied(sum.headlines);sum.text=sum.headlines.join(". ")+"."}return L}const t=wfTaleCard(gameState);if(!t)return L;const at=L.findIndex(e=>e.type==="report");L.splice(at<0?L.length:at,0,t);return L};

/* Names made of two places are no people ("The Navarre and Béarn send"), and a state named in full takes its own verb ("The Kingdom of the Danes declare war", "The Papal States proposes"). */
const WF_CALM_PLACES="Navarre and Béarn|Naples and Sicily|Cleves, Jülich and Cologne|Cleves and Jülich|Brandenburg and Pomerania|Hamburg, Lübeck and Holstein|Hamburg and Lübeck|Brunswick(?! Lüneburg)|Lorraine, Trier and Alsace|Lorraine and Trier|Franconia and Nuremberg|Württemberg and|Pamplona and|Neapolis|Phocis|Croton|Allada|Vidisha",
 WF_CALM_THE=new RegExp("(^|[^\\p{L}])[Tt]he ("+WF_CALM_PLACES+")(?![\\p{L}])","gu"),
 WF_CALM_ONE={declare:"declares",defeat:"defeats",offer:"offers",make:"makes",send:"sends",propose:"proposes",storm:"storms",pay:"pays",ask:"asks",lose:"loses",besiege:"besieges",surrender:"surrenders",accept:"accepts",refuse:"refuses",decline:"declines",are:"is",have:"has",join:"joins"},
 WF_CALM_MANY=Object.fromEntries(Object.entries(WF_CALM_ONE).map(([a,b])=>[b,a])),
 WF_CALM_STATE=new RegExp("(^|[.:;] )(The (?:Kingdom of the (?:Danes|Svear|Picts and Scots)|Swiss Confederacy)) ("+Object.keys(WF_CALM_ONE).join("|")+")(?![\\p{L}])","gu"),
 WF_CALM_PAIR=new RegExp("(^|[.:;] )(Pamplona and Aragon|Oppland and Hedmark|Rogaland and Hordaland|Småland and Blekinge|Vestfold and the Oslo fjord|Algiers and Tripoli|Denmark and Norway|Poland and Lithuania|Adal and Harar|The Papal States|The Papal Lands) ("+Object.keys(WF_CALM_MANY).join("|")+")(?![\\p{L}])","gu");
const WFCalmSmall=wfPolishSmall;wfPolishSmall=function(t){t=WFCalmSmall(t);return typeof t!=="string"||typeof WFScenarioKey==="undefined"||WFScenarioKey==="sumer"?t:
 t.replace(WF_CALM_THE,"$1$2").replace(WF_CALM_STATE,(m,a,n,v)=>a+n+" "+WF_CALM_ONE[v]).replace(WF_CALM_PAIR,(m,a,n,v)=>a+n+" "+WF_CALM_MANY[v]).replace(/Netherlands's\b/g,"Netherlands'").replace(/\bSwiss' /g,"the Swiss Confederacy's ")
  .replace(/\bViceroys of Philip II of Naples and Sicily (seek|count|weigh|put|keep|never forget)s\b/g,"The viceroys of Philip II in Naples and Sicily $1").replace(/(^|[^\p{L}] )Spanish governor of Milan\b/gu,"$1The Spanish governor of Milan")};
const WFCalmThe=wfTheShort;wfTheShort=function(id){return WFCalmThe(id).replace(WF_CALM_THE,"$1$2")};
