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
