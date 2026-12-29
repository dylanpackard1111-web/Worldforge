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
/* G597: Rome was asked by a crowd of eight lands every four months for years. The crowd has one card a year; the others wait in Chats, like every offer */
function wfCalmCrowdPast(){const t=gameState.courtesies?.["trade:*"];return t!=null&&t!==gameState.date.turn&&gameState.date.turn-t<WF_CALM_YEAR}
function wfCalmSaw(kind,ids){for(const id of ids)if(wfCalmNew(kind,id))gameState.courtesies[kind+":"+id]=gameState.date.turn}
const WFCalmEvents=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){const L=WFCalmEvents(events,P);if(typeof WFScenarioKey==="undefined"||!Array.isArray(L)||!gameState?.date)return L;
 const soft=[],rest=[];for(const e of L){const k=wfCalmKind(e);if(k==="lapse")continue;if(k){const ids=e.mergedGifts||e.mergedTrade||[e.nationId];if(!ids.some(id=>wfCalmNew(k,id))||k==="gift"&&wfCalmGiftsPast()||e.mergedTrade&&wfCalmCrowdPast())continue;if(e.mergedTrade)gameState.courtesies["trade:*"]=gameState.date.turn;wfCalmSaw(k,ids);if(k==="gift")gameState.courtesies["gift:*"]=gameState.date.turn;soft.push(e)}else rest.push(e)}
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
/* "murdered by plotters around 52", told in 58 BCE: a part of a sentence with a year still to come is left out */
const wfTaleNow=t=>{const y=gameState.date.year,L=t.split(/, (?!\d)/),K=L.filter(q=>!(q.match(/\b\d{2,4}\b/g)||[]).some(n=>y<0?+n<-y:+n>y&&+n<2000));return (K.length?K:[""]).join(", ")};
/* what a land's own page says about it, without anything meant for its player and without what is still to come */
function wfTaleText(id){const e=wfWorldEntry(id)||{},f=wfLandInfo(id)||{},you=/\b(?:you|your|yours)\b/i,later=/\b(?:will|later|one day|in history|soon|future)\b/i,out=[];
 for(const x of f.t?[f.t]:[e.note]){/* the land's note stands under Background on the same card */const c=wfTaleClean(x).replace(/([^A-Z][.!?])\s+(?=\p{Lu})/gu,"$1\n").split("\n").filter(q=>q&&!you.test(q)&&!later.test(q)).join(" ");if(c&&!out.includes(c))out.push(/[.!?]$/.test(c)?c:c+".")}
 const P=(f.p||[]).filter(([n,d])=>d&&!you.test(d)&&!later.test(d)&&!/^earlier\b/.test(d)).slice(0,3);
 if(P.length)out.push((P.length>1?"Names one hears: ":"A name one hears: ")+P.map(([n,d])=>{const x=wfTaleNow(wfTaleClean(d).replace(/\s*\(/g,", ").replace(/\)/g,"").replace(/,?\s*(?:until|from|since)?\s*\b\d{2,4}–\d{2,4}\b|,? until \d{2,4}\b/g,""));return x?n+" ("+x+")":n}).join("; ")+".");return out.join(" ")}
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
const WFTaleEvents=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){if(typeof WFScenarioKey==="undefined"||!Array.isArray(events)||!gameState?.date)return WFTaleEvents(events,P);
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
 "It has grown quiet. Children do not run any more, and the burials are held in the evening, all at once.",
 "Whole streets have gone away with what they could carry. Those who stayed look after the doors of the others, for a while.",
 "A cart with onions was seen on the road, and before evening it had been followed by two hundred people. It was not for sale.",
 "Those who fish and those who set snares are the great people now. Others bow to them in the street and ask after their health.",
 "The dogs have disappeared. Nobody speaks about it, and nobody has asked.",
 "A woman shared out one egg among five, with a thread, and people talk about her as if she had won a battle.",
 "Men sit down on the way to the fields and do not get up again at once. The work takes three times as long, and it is the next harvest that they are working on.",
 "There are weeds that nobody ate before, and now children know all their names. Some are sweet if one boils them twice."],
 WF_ORDINAL=["first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth"];
/* how many months in a row a thing has lasted; asking twice in a month gives the same answer */
function wfCalmLasts(key){const c=gameState.courtesies??={},now=gameState.date.turn,x=c[key];if(!x||x.last<now-1||x.from>now)c[key]={from:now,last:now};else x.last=now;return c[key].last-c[key].from}
function wfCalmSiege(L,P){const own=e=>e.nationId===P,h=e=>String(e.headline||""),n=gameState.nations[P],hun=L.filter(e=>e.type==="shortage"&&own(e)),bl=L.find(e=>e.type==="siege"&&own(e)&&/\bunder blockade$/.test(h(e)));
 if(!hun.length&&!bl)return L;const k=bl?wfCalmLasts("siege:"):0,q=hun.length?wfCalmLasts("hunger:"):0,by=n?.economy?.blockadedBy,first=bl||hun[0],o=(i)=>WF_ORDINAL[i]||"next",
  scene=bl?WF_SIEGE_MONTHS[k<12?k:4+(k-12)%7]:"",food=hun.length?WF_HUNGER_MONTHS[q<WF_HUNGER_MONTHS.length?q:5+(q-5)%(WF_HUNGER_MONTHS.length-5)]:"";
 const e={...first,headline:bl?(k?"The "+(k<12?o(k)+" month of the siege":"siege goes on into its second year")+(hun.length?": hunger":""):h(bl)):q?"The "+(q<12?o(q):"next")+" month of hunger":h(hun[0]),
  text:[bl?.text,...hun.map(x=>x.text)].filter(Boolean).join(" "),diary:[scene,food].filter(Boolean).join(" "),
  short:bl?wfAncientCap(by&&gameState.nations[by]?wfTheShort(by):"the enemy")+(by&&wfWorldPlural(by)?" stand":" stands")+" before your "+(k?"walls for the "+o(Math.min(k,11))+" month":"walls")+(hun.length?", and there is not enough to eat.":"."):"There is not enough to eat"+(q?", for the "+o(Math.min(q,11))+" month":"")+".",
  todo:bl&&by&&gameState.nations[by]?"You can still act: “Sally out against "+wfShort(by)+"”, “Propose peace to "+wfShort(by)+"” or “Ask my allies for help”.":hun.length&&!bl?"What helps: “Send the levy to the fields”, “Buy grain” or “Ask my neighbours for food”.":""};
 return L.filter(x=>x===first||x!==bl&&!hun.includes(x)).map(x=>x===first?e:x)}
const WFSiegeTold=wfAncientTold;wfAncientTold=function(e,...a){const t=WFSiegeTold(e,...a);return e?.diary?e.diary+" "+t+(e.todo?" "+e.todo:""):t};
const WFSiegeTldr=wfCardTldr;wfCardTldr=function(e){return e?.diary?e.short+(e.type==="siege"&&!/not enough/.test(e.short)?" You have "+wfCardCover()+" left.":""):WFSiegeTldr(e)};
const WFSiegeEvents=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){const L=WFSiegeEvents(events,P);return typeof WFScenarioKey==="undefined"||!Array.isArray(L)||!gameState?.date||!gameState.nations?.[P]?L:wfCalmSiege(L,P)};

/* Names made of two places are no people ("The Navarre and Béarn send"), and a state named in full takes its own verb ("The Kingdom of the Danes declare war", "The Papal States proposes"). */
const WF_CALM_PLACES="Navarre and Béarn|Naples and Sicily|Cleves, Jülich and Cologne|Cleves and Jülich|Brandenburg and Pomerania|Hamburg, Lübeck and Holstein|Hamburg and Lübeck|Brunswick(?! Lüneburg)|Lorraine, Trier and Alsace|Lorraine and Trier|Franconia and Nuremberg|Württemberg and|Pamplona and|Neapolis|Phocis|Croton|Allada|Vidisha",
 WF_CALM_THE=new RegExp("(^|[^\\p{L}])[Tt]he ("+WF_CALM_PLACES+")(?![\\p{L}])","gu"),
 WF_CALM_ONE={declare:"declares",defeat:"defeats",offer:"offers",make:"makes",send:"sends",propose:"proposes",storm:"storms",pay:"pays",ask:"asks",lose:"loses",besiege:"besieges",surrender:"surrenders",accept:"accepts",refuse:"refuses",decline:"declines",are:"is",have:"has",join:"joins"},
 WF_CALM_MANY=Object.fromEntries(Object.entries(WF_CALM_ONE).map(([a,b])=>[b,a])),
 WF_CALM_STATE=new RegExp("(^|[.:;] )(The (?:Kingdom of the (?:Danes|Svear|Picts and Scots)|Swiss Confederacy)) ("+Object.keys(WF_CALM_ONE).join("|")+")(?![\\p{L}])","gu"),
 WF_CALM_PAIR=new RegExp("(^|[.:;] )(Pamplona and Aragon|Phocis and Locris|Aetolia and Acarnania|Oppland and Hedmark|Rogaland and Hordaland|Småland and Blekinge|Vestfold and the Oslo fjord|Algiers and Tripoli|Denmark and Norway|Poland and Lithuania|Adal and Harar|The Papal States|The Papal Lands) ("+Object.keys(WF_CALM_MANY).join("|")+")(?![\\p{L}])","gu");
const WFCalmSmall=wfPolishSmall;wfPolishSmall=function(t){t=WFCalmSmall(t);return typeof t!=="string"||typeof WFScenarioKey==="undefined"?t:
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
const WFWarsEvents=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){return WFWarsEvents(typeof WFScenarioKey==="undefined"||!Array.isArray(events)||!gameState?.date||!gameState.nations?.[P]?events:wfCalmWars(events,P),P)};
/* "Austria and Lorraine and Trier are allies now", "gifts from Kush and Gerrha and Dilmun": a name with "and" in it needs a comma beside another one */
const WFListPlain=wfLandList;wfLandList=function(L){return L.length>1&&L.some(x=>/ and /.test(String(x)))?L.slice(0,-1).join(", ")+", and "+L[L.length-1]:WFListPlain(L)};

/* G364: "Hunger among Brandenburg and Pomerania", a line of news that ended in "…. ", and battles "at Camp on the Isle of Thanet" when the Great Army had long left Kent (its camp moved every winter) */
const WF_CALM_AMONG=new RegExp("\\b(Hunger|Sickness|Plague) among (?:the )?(?="+WF_CALM_PLACES+")","g");
function wfCalmLast(t){return typeof t==="string"&&typeof WFScenarioKey!=="undefined"?t.replace(WF_CALM_AMONG,"$1 in ").replace(/…\.(?=\s|$)/g,"…").replace(/\b(at|near|of|storms the walls of) Camp on the Isle of Thanet\b/g,(m,a)=>a.startsWith("storms")?"storms the camp of the Great Army":a+" the camp of the Great Army"):t}
const WFLastSmall=wfPolishSmall;wfPolishSmall=function(t){return wfCalmLast(WFLastSmall(t))};
const WFLastHead=wfAncientHeadline;wfAncientHeadline=function(...a){return wfCalmLast(WFLastHead(...a))};
/* G378: "Elsewhere in the world" was the shortest card of all (about 190 characters, most months): four bare headlines, among them "Itō go on lean rations", and "and 95 more".
   Now up to four things that matter are told in sentences: who fights whom and how it stands, who has sworn friendship, who goes hungry, and where those people live seen from you. The rest is one line with counts.
   Every sentence comes from the state of the game or from the event itself; the card changes nothing. */
{const the=x=>wfTheShort(x),cap=wfAncientCap,many=x=>wfWorldPlural(x),is=(x,a,b)=>many(x)?b:a,own=x=>{const t=the(x);return t+(/s$/.test(t)&&many(x)?"’":"’s")},
 at=x=>{const p=WF_ANCIENT.polities[x]||{},w=wfWorldEntry(x)||{};return [+(p.lat??w.slat??w.lat),+(p.lon??w.slon??w.lon)]},
 /* where a land lies, and what it is to the player */
 where=(s,x)=>{const P=s.playerNation,n=s.nations[x];if(wfAtWar(s,P,x))return "you are at war with "+is(x,"it","them");if(n.overlord===P)return is(x,"it pays","they pay")+" you tribute";if(s.nations[P].overlord===x)return "your own overlord";if(wfAllied(s,P,x))return "your "+is(x,"ally","allies");
  if(wfAncientNeighbourIds(s,P).includes(x))return "your "+is(x,"neighbour","neighbours");const a=at(P),b=at(x),r=Math.PI/180,dl=(b[1]-a[1])*r,g=(Math.atan2(Math.sin(dl)*Math.cos(b[0]*r),Math.cos(a[0]*r)*Math.sin(b[0]*r)-Math.sin(a[0]*r)*Math.cos(b[0]*r)*Math.cos(dl))/r+360)%360,k=wfWorldKm(P,x);
  if(!Number.isFinite(g)||!(k>0))return "";const u=k<500?10:50;return "about "+(Math.max(1,Math.round(k/u))*u).toLocaleString("en")+" km to the "+["north","north-east","east","south-east","south","south-west","west","north-west"][Math.round(g/45)%8]+" of you"},
 /* said once for each land on a card */
 said=new Set(),used={},place=(s,x)=>{if(said.has(x))return "";said.add(x);const w=where(s,x);return w?" ("+w+")":""},
 lies=(s,x)=>{if(said.has(x))return "";said.add(x);const w=where(s,x);return !w?"":/^you are/.test(w)?" "+cap(w)+".":/^it pays|^they pay/.test(w)?" "+cap(w)+".":" "+cap(the(x))+(/^about/.test(w)?is(x," lies "," live "):is(x," is "," are "))+w+"."},
 pick=(s,L,key)=>{const i=Math.floor(wfAncientRand(wfSeed(s),s.date.turn,key,"away")*L.length),k=[0,1,2,3].map(n=>L[(i+n)%L.length]).find(x=>!used[x])||L[i%L.length];used[k]=1;return k},
 /* G470: how often a kind of story about these lands has been told already: the second time it opens in another way */
 nth=(s,k)=>{const C=s.courtesies??={},now=s.date.turn,o=C["nth:"+k],n=o?o[1]===now?o[0]:o[0]+1:0;C["nth:"+k]=[n,now];return n},
 months=(s,a,b)=>{const w=typeof wfAncientWarOf==="function"&&wfAncientWarOf(s,a,b),st=w?.startTurn??w?.sinceTurn??w?.turn,m=Number.isFinite(st)?s.date.turn-st:0;if(m>=2)return " for "+m+" months";const e=(s.chronicle||[]).find(e=>e?.type==="war"&&(e.actors||[]).includes(a)&&(e.actors||[]).includes(b)&&e.date),n=e?(s.date.year*12+s.date.month)-(e.date.year*12+e.date.month):-1;return n>=2?" for "+n+" months":""},
 clean=t=>wfPolishSmall(String(t||"").replace(/\s*\((?:Historical event|The month is)[^()]*(?:\([^()]*\)[^()]*)*\)/g,"").replace(/^(?:[A-Z][^.:]{3,45}): (?=\p{Lu})/u,"").trim()),
 SMALL=/\b(?:raises? (?:its|their) levy|lean rations|full rations|strengthens? (?:its|their) walls|being replanted|being repaired|builds? warships|improves? |opens? |clears? |cannot afford|temple offerings|funds? |marries|appoints)\b/,
 FIGHT=["battle","assault","siege","march","military","peace-refused","call","shortage"];
/* one war told once, whatever the number of its headlines this month */
const warStory=(s,a,b,E)=>{const f=x=>wfAncientFieldPower(s,x,{}),w=x=>wfAncientCityDefence(s,x),H=E.map(wfAncientHeadline),has=r=>H.some(h=>r.test(h)),sg=E.find(e=>e.type==="siege"&&/besieg/.test(wfAncientHeadline(e))),A=sg?sg.nationId:(E.find(e=>["march","assault","military"].includes(e.type))||E[0]).nationId===b?b:a,B=A===a?b:a;
 const h=has(/defeat/)?H.find(h=>/defeat/.test(h)):has(/wins? a siege/)?H.find(h=>/wins? a siege/.test(h)):has(/storm/)?H.find(h=>/storm/.test(h)):sg?wfAncientHeadline(sg):H[0];
 return {k:"W"+[A,B].sort().join("+"),h,who:[A,B],t:()=>{const out=[];const pA=place(s,A),pB=place(s,B),mo=months(s,A,B),nt=wfAtWar(s,A,B)?nth(s,"W"+[A,B].sort().join("+")):0;
 out.push(nt?["The war between "+the(A)+pA+" and "+the(B)+pB+" goes on"+(mo?", now"+mo:"")+".","No end to the war yet: "+the(A)+pA+" against "+the(B)+pB+(mo?","+mo:"")+".",cap(the(B))+pB+" "+is(B,"is","are")+" still at war with "+the(A)+pA+(mo?","+mo+" already":"")+"."][nt%3]:cap(the(A))+pA+" and "+the(B)+pB+" have been at war"+(mo||" for some time")+".");
 if(!wfAtWar(s,A,B))out[0]=out[0].replace(/ have been at war.*$/," fought each other, and now it is over.");
 else{if(sg)out.push(pick(s,["The army of "+the(A)+" has closed the roads, and nothing comes in or goes out.","Now "+the(B)+" "+is(B,"is","are")+" shut in, and "+the(A)+" "+is(A,"waits","wait")+" outside."],A+B));
  else if(has(/levy marches/))out.push("The army of "+the(A)+" is on the road, and "+the(B)+" "+is(B,"knows","know")+" it.");
  if(has(/fleet raids/))out.push("Ships came by night, landed men on the coast, and left burning barns behind.");
  if(has(/refuses? .*peace/))out.push("Terms of peace were brought and refused.");
  if(sg||has(/storm|besieg|wins? a siege/)){const c=wfAncientForecast(s,B);out.push(f(A)>w(B)*1.15?"Seen from outside, the walls will not hold for long: "+the(A)+" "+is(A,"is","are")+" the stronger side.":w(B)>f(A)*1.15?"But the defenders are the stronger side behind their walls, and it may all have been for nothing.":"The two sides are so even that nobody bets on it.",c.cover<1?"Inside, the stores are as good as empty.":c.cover<4?"Inside, there is food for "+Math.round(c.cover)+(Math.round(c.cover)===1?" month":" months")+".":"")}
  else out.push(f(A)>f(B)*1.25?cap(the(A))+" "+is(A,"brings","bring")+" more men into the field.":f(B)>f(A)*1.25?cap(the(B))+" "+is(B,"has","have")+" more men in the field.":"In the field the two are about even.")}
 return out.filter(Boolean).join(" ")}}};
globalThis.wfAwayStories=function(events,L,P){said.clear();for(const k in used)delete used[k];const s=gameState,on=x=>x&&x!==P&&s.nations[x]&&WF_ANCIENT.polities[x],told=new Set(L.filter(e=>e.type!=="summary").map(wfAncientHeadline)),
  E=events.filter(e=>e&&e.type!=="report"&&on(e.nationId)&&!(e.actors||[]).includes(P)&&!told.has(wfAncientHeadline(e))&&wfWorldReachable(P,e.nationId)&&(wfWorldKm(P,e.nationId)<=WF_WORLD_FAR_KM||wfWorldContact(s,P,e.nationId))),
  near=x=>wfAncientNeighbourIds(s,P).includes(x)||wfAllied(s,P,x)||wfAtWar(s,P,x),oth=e=>(e.actors||[]).find(x=>x!==e.nationId&&on(x)),S=[],pairs={};
 const add=(r,o)=>{if(o?.t)S.push({r:r-o.who.some(near)*3,...o})},key=(a,b)=>[a,b].sort().join("|");
 for(const e of E){const h=wfAncientHeadline(e),a=e.nationId,b=oth(e);
  if(wfDated(e)){add(-5,{h,t:()=>clean(e.text)+lies(s,a),who:[a]});continue}
  if(b&&FIGHT.includes(e.type)&&e.type!=="call"&&!/^(?:raises?|releases?)/.test(h)&&(wfAtWar(s,a,b)||["battle","assault","siege"].includes(e.type))){(pairs[key(a,b)]??=[]).push(e);continue}
  if(e.type==="shortage"||/^(?:Hunger|Sickness|Plague) /.test(h)||/lose people to hunger|loses people to hunger/.test(h)){if(S.some(x=>x.k==="H"+a))continue;const c=wfAncientForecast(s,a),sick=/^(?:Sickness|Plague)/.test(h);add(3,{k:"H"+a,h,who:[a],t:()=>sick?"There is a sickness among the people of "+the(a)+place(s,a)+". "+pick(s,["Traders turn round on the road and tell everybody they meet.","Those who can go to relatives in the hills do so, and some of them carry it along.","The healers have no more to offer than anybody else: water, shade and patience."],a)+" It costs lives, and it costs the ruler trust.":(n=>{const w=place(s,a);return n?["Still not enough to eat: "+the(a)+w+" "+is(a,"has","have")+" too little grain. ","The hunger has come back to the land of "+the(a)+w+". ","Again there is too little grain in the land of "+the(a)+w+". "][n%3]:cap(the(a))+w+" "+is(a,"has","have")+" too little grain. "})(nth(s,"H"+a))+pick(s,["People sell what they can carry, and those with cousins elsewhere go to see them.","The old eat last there, and say that they are not hungry.","In the markets a sack of grain costs what a goat did last year.","The seed corn is guarded by night, and not from strangers.","Dogs have become rare in the villages, and nobody talks about it.","Whole families are on the road, with a pot and a blanket, asking for work and meaning bread.","Travellers are advised to bring their own food and not to show it.","Weddings are being put off there, because nobody can feed the guests.","People boil bark and nettles and give the dish a cheerful name."],a)+" The next harvest is "+(c.monthsToHarvest<=1?"a month":Math.round(c.monthsToHarvest)+" months")+" away."});continue}
  if(b&&/ allies now$|accepts? .*alliance/.test(h)){if(S.some(x=>x.k==="A"+key(a,b)))continue;const F=(s.nations[a].diplomacy?.atWarWith||[]).filter(x=>s.nations[x]&&wfRel(s,x,b)<0),me=wfAtWar(s,P,a)||wfAtWar(s,P,b);add(2,{k:"A"+key(a,b),h:cap(the(a))+" and "+the(b)+" are allies now",who:[a,b],t:()=>cap(the(a))+place(s,a)+" and "+the(b)+place(s,b)+" have sworn to stand by each other. "+(wfAtWar(s,P,a)&&wfAtWar(s,P,b)?"You are at war with both, so for you it changes little.":me?"That is bad news for you: one of them is your enemy, and now there are two to think of.":F.length?"The ones who will like it least are "+wfLandList(F.slice(0,2).map(the))+".":pick(s,["Whoever has a quarrel with one of them from now on should count the spears of both.","Such oaths are sworn at a feast and tested in a bad year.","It makes neither of them richer, but both sleep better."],a+b))});S.at(-1).pair=cap(the(a))+" and "+the(b);continue}
  if(b&&/proposes? alliance to/.test(h)&&!S.some(x=>x.k==="A"+key(a,b))){add(4.5,{k:"P"+key(a,b),h,who:[a,b],t:()=>cap(the(a))+place(s,a)+" "+is(a,"has","have")+" asked "+the(b)+place(s,b)+" to swear an alliance. "+pick(s,["The answer is still on its way.","So far there is no answer, only a feast.","People there are asking against whom it is meant.","The old ones are for it, one hears, and the young ones want to see the gifts first."],a+b)});continue}
  if(b&&/quarrel/.test(h)){add(2.5,{h,who:[a,b],t:()=>(n=>{const x=place(s,a),y=place(s,b);return n?["It is the old border again: "+the(a)+x+" and "+the(b)+y+" cannot agree over it. ",cap(the(a))+x+" and "+the(b)+y+" have moved each other's boundary marks once more. "][n%2]:cap(the(a))+x+" and "+the(b)+y+" are at odds over their border. "})(nth(s,"Q"+key(a,b)))+(wfAncientFieldPower(s,a,{})>wfAncientFieldPower(s,b,{})*1.25?cap(the(a))+" "+is(a,"is","are")+" the stronger of the two.":wfAncientFieldPower(s,b,{})>wfAncientFieldPower(s,a,{})*1.25?cap(the(b))+" "+is(b,"is","are")+" the stronger of the two.":"Neither is clearly the stronger.")+" "+pick(s,["It is not a war, but they will remember it for a year and a half.","Nobody has died of it yet, but for a year and a half neither will forget it.","For now it is a matter of words, stones and stolen sheep, and the ill feeling will last a year and a half."],a+b)});continue}
  if(b&&/refuses? to join|declines? .*alliance/.test(h)){add(4,{h,who:[a,b],t:()=>/join/.test(h)?cap(the(b))+place(s,b)+" called for help, and "+the(a)+place(s,a)+" stayed at home. One learns in such months what an oath is worth.":cap(the(b))+place(s,b)+" offered an alliance, and "+the(a)+place(s,a)+" said no. The envoys were given a good dinner and sent home."});continue}
  if(/can spare no tribute|sends? no tribute/.test(h)){const m=/ to (.+?) this year/.exec(e.text);add(4,{h,who:[a],t:()=>cap(the(a))+place(s,a)+" "+is(a,"owes","owe")+" tribute"+(m?" to "+m[1].replace(/^The /,"the "):"")+" and "+is(a,"has","have")+" sent word that there is none to spare. What is left has to last until the next harvest."});continue}
  if(["reign","revolt","tribute","peace","surrender","politics","demand"].includes(e.type)&&!SMALL.test(h)&&!wfCalmDull(h))add(e.type==="politics"?3.5:1,{h,who:[a],t:()=>clean(e.text)+lies(s,a)})}
 for(const k in pairs){const [a,b]=k.split("|");if(L.some(e=>e.type!=="summary"&&(e.actors||[]).includes(a)&&(e.actors||[]).includes(b)))continue;add(1,warStory(s,a,b,pairs[k]))}
 S.sort((x,y)=>x.r-y.r);const U=S.filter((x,i)=>S.findIndex(y=>y.h===x.h)===i&&!(x.k?.[0]==="P"&&S.some(y=>y.k==="A"+x.k.slice(1)))&&!(x.k?.[0]==="W"&&S.length>2&&!/defeat|wins? a siege|peace/.test(x.h)&&(o=>o&&s.date.turn>o[1]&&s.date.turn-o[1]<4)(s.courtesies?.["nth:"+x.k]))&&!(x.k?.[0]==="H"&&S.length>2&&(o=>o&&s.date.turn>o[1]&&s.date.turn-o[1]<9)(s.courtesies?.["nth:"+x.k]))/* G470: one far war is not told again within four months unless something was decided */),al=U.filter(x=>x.pair),more=al.slice(2,8),top=U.filter(x=>!more.includes(x)).slice(0,4);
 if(more.length){const o={h:more.length===1?"Another alliance":"More alliances",t:more.map(x=>x.pair).join("; ")+" have sworn the same."};if(more.length>1||top.length<4)top.push(o)}
 for(const x of top)x.t=typeof x.t==="function"?x.t():x.t;
 /* a thin month: something about one of the lands in the news, from its own page, each land once */
 if(top.reduce((n,x)=>n+x.h.length+x.t.length,0)<420&&s.date.turn<=WF_TALE_YEARS*12){const seen=s.courtesies??={},now=s.date.turn,W=[...new Set([...S.flatMap(x=>x.who),...E.map(e=>e.nationId)])],x=W.find(x=>seen["away:"+x]===now)||W.find(x=>seen["away:"+x]==null&&seen["tale:"+x]==null&&wfTaleSame(s,x)&&wfTaleText(x).length>70);if(x){seen["away:"+x]=now;top.push({h:"Who they are: "+the(x),t:wfTaleText(x)+lies(s,x)})}}
 /* the many small things: counted, with the names one knows first */
 const T=[[/lean rations/,"put their people on smaller rations"],[/raises? (?:its|their) levy/,"called up more men"],[/builds? warships/,"built ships of war"],[/strengthens? (?:its|their) walls/,"worked on their walls"],[/being re(?:planted|paired)/,"are clearing up after a war"]],rest=[];
 for(const [r,w] of T){const W=[...new Set(E.filter(e=>r.test(wfAncientHeadline(e))).map(e=>e.nationId))].sort((x,y)=>near(y)-near(x)||wfWorldKm(P,x)-wfWorldKm(P,y));if(!W.length)continue;rest.push(W.length===1?the(W[0])+" "+(w==="are clearing up after a war"?is(W[0],"is","are")+" clearing up after a war":w.replace("their people",is(W[0],"its","their")+" people").replace("their walls",is(W[0],"its","their")+" walls")):W.length<4?wfLandList(W.map(the))+" "+w:W.length+" lands "+w+", "+wfLandList(W.slice(0,2).map(the))+" among them")}
 return {top:top.map(({h,t})=>({h,t})),rest:rest.length?(new Set(E.map(e=>e.date?.year*12+e.date?.month)).size>1?"Also in these months: ":"Also this month: ")+rest.join("; ")+".":""}};
globalThis.wfAwayWhere=where;
const Ev=wfAncientPlaybackEvents;wfAncientPlaybackEvents=function(events,P){const L=Ev(events,P);if(typeof WFScenarioKey==="undefined"||!Array.isArray(L)||!Array.isArray(events)||!gameState?.nations?.[P])return L;const e=L.find(x=>x.type==="summary");if(e)try{const a=wfAwayStories(events,L,P);if(a.top.length||a.rest)e.away=a}catch(err){console.warn("away",err)}return L};
const Sh=wfAncientShowEvent;wfAncientShowEvent=function(i){Sh(i);const p=gameState.ui.eventPlayback,e=p?.events?.[p.index],c=$("eventCopy"),u=c?.querySelector("ul.wf-headlines");if(e?.type!=="summary"||!e.away||!u||typeof wfL==="function"&&wfL())return;const A=e.away,b=t=>wfAncientBoldNames(escapeText(t));
 u.outerHTML=A.top.map(x=>`<p class="wf-away"><b>${escapeText(cap(wfPolishSmall(x.h)))}.</b> ${b(x.t.startsWith(x.h+". ")?x.t.slice(x.h.length+2):x.t)}</p>`).join("");const m=[...c.querySelectorAll("p.muted")].find(x=>/^and \d+ more/.test(x.textContent));if(m)m.remove();if(A.rest)c.querySelector("#wfOpenChronicle")?.insertAdjacentHTML("beforebegin",`<p class="wf-away-rest">${b(A.rest)}</p>`)}}
