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
 const T=soft.filter(e=>!e.mergedTrade&&wfCalmKind(e)==="trade");if(T.length===2){const ids=T.map(e=>e.nationId),n=ids.map(wfTheShort),me=wfTheShort(gameState.playerNation);soft.splice(soft.indexOf(T[1]),1);soft[soft.indexOf(T[0])]={...T[0],actors:[...ids,gameState.playerNation],meaning:"",headline:"Two lands propose trade to "+me,text:wfAncientCap(wfLandList(n))+" each propose a trade agreement to "+me+". Each agreement earns both sides "+wfR.tradeSilver+" silver a month. Answer each one in Chats.",mergedTrade:ids}}
 if(!soft.length)return rest;const at=rest.findIndex(e=>e.type==="summary"||e.type==="report"),i=at<0?rest.length:at;return [...rest.slice(0,i),...soft,...rest.slice(i)]};

/* G358: "Elsewhere in the world" listed who shipped grain and sent gifts to whom, four lines a month, while sieges and refusals stood under "and 85 more".
   Routine between other lands is only counted now. In a month with no news from abroad, every second time a traveller tells of a land that your people can know: its own short description,
   written and checked for the start of the period, so only in the first eight years and while its ruler has not changed. A picture of the world, no news; it changes nothing. */
function wfCalmDull(h){return wfRoutineNews(h)||/\b(?:ships? grain to|sends? gifts to|exchange gifts|proposes? trade to|accepts? .+ trade (?:agreement|proposal)|declines? .+ trade (?:agreement|proposal)|trade proposal (?:to .+ )?lapses?|trade proposals .+ lapse|pays? tribute to|reduces? .+ tribute|asks? .+ (?:for reduced|to reduce) .*tribute|asks? for reduced tribute|funds? (?:temple works|church building|mosques?|shrines?)\b.*)\b|(?:'s|s'|') harvest: [\d.]+ grain/.test(String(h||""))}
/* "Rome proposes alliance to Egypt" and "Egypt accepts Rome's alliance agreement" are one piece of news */
function wfCalmAllied(H){const out=[];for(const h of H){const m=/^(.+?) proposes? alliance to (.+)$/.exec(h);if(m&&H.some(x=>x.startsWith(m[2]+" accept")&&x.includes(m[1])&&/alliance/.test(x))){out.push(m[1]+(/ and /.test(m[1]+m[2])?", and ":" and ")+m[2]+" are allies now");continue}
 if(/ accepts? .+ alliance (?:agreement|proposal)$/.test(h)&&H.some(x=>/ proposes? alliance to /.test(x)&&h.startsWith(x.split(/ proposes? alliance to /)[1]+" accept")))continue;out.push(h)}return out}
const WF_TALE_YEARS=8,WF_TALE_OPEN=["Travellers tell of {N}","A trader has been to {N}","Talk by the fire: {N}","A guest at your table has seen {N}"];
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

/* G359: ten months under siege were ten times the same card, word for word, with two more about hunger under it. Now a month of siege is one card: a scene that goes with how long it has lasted,
   the figures of the blockade and of the hunger, and what can be ordered. Hunger without a siege is one card too. The scenes say nothing about the state of the war; the figures are the game's own. */
const WF_SIEGE_MONTHS=[
 "The roads are closed. From the walls one sees smoke where the outlying farms stood, and at night the camp of the enemy looks like a town.",
 "Those who fled in from the country sleep in yards, sheds and doorways. By now everyone knows which family snores.",
 "The guards know the men on the other side by their voices. In the morning insults go back and forth, and sometimes, when nobody looks, a little trade.",
 "Somebody heard digging in the night. Bowls of water are set on the ground along the wall, and children watch them for ripples.",
 "A messenger was let down in the dark and crawled away along the ditch. Whether he got through, nobody can say.",
 "Too many people live too close together. The first of them have a fever, and those who care for the sick ask for more room. There is none.",
 "Somebody said aloud in the street that terms might not be so bad. Nobody answered him, and everyone had heard.",
 "The besiegers are tired too. Their tents have patches, and the carts that come in full go home with the sick.",
 "Doors, fences and old roof beams go into the cooking fires. Nobody asks any more whose they were.",
 "A child that was born after the gates were shut is carried along the wall to see the world. It is mostly tents.",
 "The feet of the guards have worn a path along the wall. They could walk it asleep, and some do.",
 "Grass grows on the road before the gate. Older people try to remember who was the last to come in by it."],
 WF_HUNGER_MONTHS=[
 "The daily portion is cut, and then cut again. People eat slowly, as if that made it more.",
 "Seed that was kept for the sowing is guarded day and night. The guards are hungry as well.",
 "Families sell what they have for a bowl of anything. The old say that they are not hungry and give their share away.",
 "Bark, roots and boiled leather are in the pots. Many have left to look for food with relatives, and few of them write or send word.",
 "It has grown quiet. Children do not run any more, and the burials are held in the evening, all at once."],
 WF_ORDINAL=["first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth"];
/* how many months in a row a thing has lasted; asking twice in a month gives the same answer */
function wfCalmLasts(key){const c=gameState.courtesies??={},now=gameState.date.turn,x=c[key];if(!x||x.last<now-1||x.from>now)c[key]={from:now,last:now};else x.last=now;return c[key].last-c[key].from}
function wfCalmSiege(L,P){const own=e=>e.nationId===P,h=e=>String(e.headline||""),n=gameState.nations[P],hun=L.filter(e=>e.type==="shortage"&&own(e)),bl=L.find(e=>e.type==="siege"&&own(e)&&/\bunder blockade$/.test(h(e)));
 if(!hun.length&&!bl)return L;const k=bl?wfCalmLasts("siege:"):0,q=hun.length?wfCalmLasts("hunger:"):0,by=n?.economy?.blockadedBy,first=bl||hun[0],o=(i)=>WF_ORDINAL[i]||"next",
  scene=bl?WF_SIEGE_MONTHS[k<12?k:4+(k-12)%7]:"",food=hun.length?WF_HUNGER_MONTHS[Math.min(q,4)]:"";
 const e={...first,headline:bl?(k?"The "+(k<12?o(k)+" month of the siege":"siege goes on into its second year")+(hun.length?": hunger":""):h(bl)):q?"The "+(q<12?o(q):"next")+" month of hunger":h(hun[0]),
  text:[bl?.text,...hun.map(x=>x.text)].filter(Boolean).join(" "),diary:[scene,food].filter(Boolean).join(" "),
  short:bl?wfAncientCap(by&&gameState.nations[by]?wfTheShort(by):"the enemy")+(by&&wfWorldPlural(by)?" stand":" stands")+" before your "+(k?"walls for the "+o(Math.min(k,11))+" month":"walls")+(hun.length?", and there is not enough to eat.":"."):"There is not enough to eat"+(q?", for the "+o(Math.min(q,11))+" month":"")+".",
  todo:bl&&by&&gameState.nations[by]?"You can still act: “Sally out against "+wfShort(by)+"”, “Propose peace to "+wfShort(by)+"” or “Ask my allies for help”.":hun.length&&!bl?"What helps: “Send the levy to the fields”, “Buy grain” or “Ask my neighbours for food”.":""};
 return L.filter(x=>x===first||x!==bl&&!hun.includes(x)).map(x=>x===first?e:x)}
const WFSiegeTold=wfAncientTold;wfAncientTold=function(e,...a){const t=WFSiegeTold(e,...a);return e?.diary?e.diary+" "+t+(e.todo?" "+e.todo:""):t};
const WFSiegeTldr=wfCardTldr;wfCardTldr=function(e){return e?.diary?e.short+(e.type==="siege"&&!/not enough/.test(e.short)?" You have "+wfCardCover()+" left.":""):WFSiegeTldr(e)};
const WFSiegeEvents=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){const L=WFSiegeEvents(events,P);return typeof WFScenarioKey==="undefined"||WFScenarioKey==="sumer"||!Array.isArray(L)||!gameState?.date||!gameState.nations?.[P]?L:wfCalmSiege(L,P)};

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

/* G363: the war of two others was a card at every step: Dacia stormed the Boii four times in eight months, each time with the same two cards. The first battle and the first storming of a war are told; for a year after that the next ones stand among the short news.
   "A storms B" and "A wins a siege, but B fights on" in one month are one card. A war of yours, of an ally or of a land that pays you keeps every card. Display only. */
function wfCalmWars(events,P){const s=gameState,seen=s.courtesies??={},now=s.date.turn,close=x=>x===P||wfAllied(s,x,P)||s.nations[x]?.overlord===P||s.nations[P]?.overlord===x,pair=e=>(e.actors||[]).slice(0,2).sort().join("+"),
  on=new Set(events.filter(e=>e?.type==="assault"&&/, but .+ fights? on$/.test(e.headline||"")).map(pair)),out=[];
 for(const e of events){if(!e||!["battle","assault"].includes(e.type)||(e.actors||[]).length<2||e.nationId===P||e.actors.some(close)||e.major||wfDated(e)){out.push(e);continue}
  const k=pair(e);if(e.type==="assault"&&on.has(k)&&!/, but .+ fights? on$/.test(e.headline||""))continue;
  const key="war:"+e.type+":"+k,t=seen[key];if(t==null||t===now||now-t>=WF_CALM_YEAR){seen[key]=now;out.push(e)}else out.push({...e,type:"siege"})}
 return out}
const WFWarsEvents=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){return WFWarsEvents(typeof WFScenarioKey==="undefined"||WFScenarioKey==="sumer"||!Array.isArray(events)||!gameState?.date||!gameState.nations?.[P]?events:wfCalmWars(events,P),P)};
/* "Austria and Lorraine and Trier are allies now", "gifts from Kush and Gerrha and Dilmun": a name with "and" in it needs a comma beside another one */
const WFListPlain=wfLandList;wfLandList=function(L){return L.length>1&&L.some(x=>/ and /.test(String(x)))?L.slice(0,-1).join(", ")+", and "+L[L.length-1]:WFListPlain(L)};

/* G364: "Hunger among Brandenburg and Pomerania", a line of news that ended in "…. ", and battles "at Camp on the Isle of Thanet" when the Great Army had long left Kent (its camp moved every winter) */
const WF_CALM_AMONG=new RegExp("\\b(Hunger|Sickness|Plague) among (?:the )?(?="+WF_CALM_PLACES+")","g");
function wfCalmLast(t){return typeof t==="string"&&typeof WFScenarioKey!=="undefined"&&WFScenarioKey!=="sumer"?t.replace(WF_CALM_AMONG,"$1 in ").replace(/…\.(?=\s|$)/g,"…").replace(/\b(at|near|of|storms the walls of) Camp on the Isle of Thanet\b/g,(m,a)=>a.startsWith("storms")?"storms the camp of the Great Army":a+" the camp of the Great Army"):t}
const WFLastSmall=wfPolishSmall;wfPolishSmall=function(t){return wfCalmLast(WFLastSmall(t))};
const WFLastHead=wfAncientHeadline;wfAncientHeadline=function(...a){return wfCalmLast(WFLastHead(...a))};
