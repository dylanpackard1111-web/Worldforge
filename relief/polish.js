/* G251: the last touch on the words of a report (relief/polish.js): plural peoples and clans keep plural verbs in every line, sentences start with a capital,
   and "0.0 grain" and "0%" are said in words. Dated historical events are left as written. */
const wfPolishOne=v=>v==="are"?"is":v==="have"?"has":/(s|x|sh|ch|o)$/.test(v)?v+"es":/[^aeiou]y$/.test(v)?v.slice(0,-1)+"ies":v+"s";
/* G305: peoples whose names are plural in English although they do not end in s */
const WF_PLURAL_MORE={greece:["TRI"],alexander:["TRI","TAU"],caesar:["WUS","YUZ","XIO"],vikings:["DOR","MDG","MAN"],samurai:["ARB"]};
const WFPolishPlural=wfWorldPlural;wfWorldPlural=function(id){return !!WF_PLURAL_MORE[WFScenarioKey]?.includes(id)||WFPolishPlural(id)};
const WFPolishBase=wfWorldPolishEvents;wfWorldPolishEvents=function(s,events){WFPolishBase(s,events);if(!Array.isArray(events))return;
 for(const e of events){if(typeof e?.text!=="string"||/\(Historical event/.test(e.text))continue;let t=e.text,h=typeof e.headline==="string"?e.headline:null;
  for(const x of new Set([e.nationId,...(e.actors||[])])){const n=x&&WF_ANCIENT.polities?.[x];if(!n||!wfWorldPlural(x))continue;
   for(const nm of new Set([n.name,wfShort(x)])){if(!nm||!(t+h).includes(nm))continue;
    const re=new RegExp("("+nm.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+") (beats|lifts|prepares|drives|leaves|calls|gains|receives|cancels|orders|opens|clears|improves|raises|cuts|abandons|answers|honours|swears|sues|marches|burns|raids|imports|sells|buys|starts|begins|ends|has|is)\\b(?! of)","g"),fx=v=>v.replace(re,(m,a,b)=>a+" "+(b==="has"?"have":b==="is"?"are":wfWorldVerbPlural(b)));t=fx(t);if(h){h=fx(h);if(h.startsWith(nm+" raise its levy"))h=h.replace(" raise its levy"," raise their levy")}}}
  if(e.nationId&&/Farmland rises/.test(t)&&wfHomeCamp(e.nationId))t=t.replace("Farmland rises","The hunting grounds rise");
  if(e.nationId&&wfWorldPlural(e.nationId))t=t.replace(/( lift the siege of [^.]*?) and calls its levy home/,"$1 and call their levy home");
  if(e.nationId&&wfWorldPlural(e.nationId))t=t.replace(/^(The blockade cuts .+? off from) its fields/,"$1 their fields");
  /* notes on a place for the map ("label only", "place uncertain") are not part of its name in a sentence */
  t=t.replace(/\s*\([^()]*(?:label only|place uncertain|approx\.)[^()]*\)/g,"").replace(/\b(at|on|of|to|against) (Swiss plateau|Upper Rhine|Lower Thames|Middle Syr Darya|Steppe of|Gulf of|Hills of|Orkhon valley)/g,"$1 the $2").replace(/\bat the Swiss plateau/g,"on the Swiss plateau");
  if(e.type==="call"&&e.nationId&&wfWorldPlural(e.nationId)){t=t.replace(/to join its war/g,"to join their war").replace(/, as its ally,/g,", as their ally,");if(h)h=h.replace(/ join its war/," join their war")}
  t=t.replace(/ ate 0\.0 grain this month(?: on lean rations)? and lost 0\.0 to storage spoilage\. Stores: 0\.0 grain \(0\.0 months; no change since last month\)\./," had no grain to eat this month, and the storehouses are still empty.").replace(/, pull down 0\.0 level of wall and /," and ").replace(/, pull down 0\.0 level of wall/,"");
  t=t.replace(/( lose [\d.]+ grain and) its coming harvest/,"$1 their coming harvest");
  t=t.replace(/ loses? 0\.0 grain and (its|their) coming harvest/," has nothing left to take, and $1 coming harvest").replace(/ has nothing left to take, and their/," have nothing left to take, and their").replace(/(The .+? land of [^.]+?) add ([\d.]+)\.$/,"$1 adds $2.");
  /* a battle at a land's own seat names the place, not the loser twice */
  if(h&&e.type==="battle"){const m=t.match(/^Battle (at|on) ([^:]{3,40}):/),k=h.match(/^(.+ (?:defeats?|beats?) (.+)) near (.+)$/);if(m&&k&&k[2]===k[3]&&!m[2].includes(k[3]))h=k[1]+" "+m[1]+" "+m[2]}
  t=t.replace(/ and its coming harvest falls by 0%/,"").replace(/ Its coming harvest falls by 0%\./i," There is nothing left there to burn.").replace(/ lose 0\.0 grain\./," have nothing left to take.").replace(/ loses 0\.0 grain\./," has nothing left to take.").replace(/brings 0\.0 grain into (.+?) storehouses \([^)]*\)/,"brings nothing into $1 storehouses");if(h)h=h.replace(/ harvest: 0 grain$/," harvest: nothing");
  t=t.replace(/\ban alliance agreement\b/g,"an alliance").replace(/([.!?] )(its|the|their) (?=coming harvest|\S+ and river|\S+ |\S+$)/g,(m,a,b)=>a+b[0].toUpperCase()+b.slice(1)+" ")
   .replace(/: no field work, 0\.0 grain a month lost from outlying stores and refugees to feed, and/,": no field work, the outlying stores are empty, refugees must be fed, and").replace(/carry off 0\.0 grain,/,"find no grain to carry off,").replace(/only 0% of this month's needs could be met/,"none of this month's needs could be met");
  /* G305: the long name of Algiers joins two places and takes a plural verb (its short name does not); churches and mosques are not "temples"; a clan or kingdom is not "the city" */
  t=t.replace(/^(Algiers and Tripoli) (\w+s)\b( and (\w+s)\b)?/,(m,a,b,c,d)=>/^(is|has|was)$/.test(b)?m:a+" "+wfWorldVerbPlural(b)+(c?" and "+wfWorldVerbPlural(d):""));
  /* the long names of these lands join two places ("Neapolis and Cumae send"), their short names are one place ("Neapolis sends") */
  if(h)h=h.replace(/^(Neapolis|Phocis|Akragas|Calicut|Kartli|Allada|Brunswick|Vidisha|Gojoseon) ([a-z]+)( and ([a-z]+))?(?= |$)(.*)$/,(m,n,v,x,v2,rest)=>/^(and|of|can|could|will|would|may|must|to|in|at|on|is|has|was)$|ss?$/.test(v)?m:n+" "+wfPolishOne(v)+(v2&&!/^(the|its|a)$/.test(v2)?" and "+wfPolishOne(v2):x||"")+rest.replace(/^( \w+)? their /,"$1 its "));
  if(/temple offerings pause/.test(t)){if(WFScenarioKey==="vikings"||WFScenarioKey==="samurai")t=t.replace("temple offerings pause","gifts to holy places pause");if(WFScenarioKey!=="sumer"&&/ (Clan|Empire|kingdom|Kingdom)\b/.test(t.slice(0,60)))t=t.replace("put the city on lean rations","put the people on lean rations")}
  e.text=t;if(h)e.headline=h}};
/* G252: the full story on a card says "the Byzantine Empire", "the Arverni", "the Oda Clan". Only what is shown changes: the stored text keeps the plain names, which other rules look for. Headlines stay short. */
function wfPolishThe(id){const n=wfAncientPolityName(id),w=wfWorldTheName(id);if(/^(Croton|Phocis|Neapolis|Hongan-ji|Gerrha)\b/.test(n))return n;if(/^the /i.test(w))return w;return /^(High kingship|Emirate|Papal Lands|Scythians)\b| culture$/.test(n)||wfWorldPlural(id)?"the "+n:n}
function wfPolishNames(t,ids){if(typeof t!=="string"||WFScenarioKey==="sumer"||/\(Historical event/.test(t))return t;const esc=v=>v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),map=new Map();
 for(const id of ids){if(!WF_ANCIENT.polities?.[id])continue;const n=WF_ANCIENT.polities[id].name,w=wfPolishThe(id),sh=wfShort(id),ts=wfTheShort(id);if(w!==n&&/^the /i.test(w))map.set(n,w);if(sh!==n&&!map.has(sh)&&ts!==sh&&/^the /.test(ts)&&wfWorldPlural(id))map.set(sh,ts)}
 if(!map.size)return t;const keys=[...map.keys()].sort((a,b)=>b.length-a.length),re=new RegExp("(^|[\\s(“])("+keys.map(esc).join("|")+")(?=['’.,;:)]| [a-z(0-9]|$)","g");
 return t.replace(re,(m,a,k,at)=>{const before=t.slice(0,at+a.length);if(/(^|[\s(“])(the|an?|your|our|its|their|his|her|every|no|all|other|some|of the [^\s:.]+)\s$/i.test(before))return m;const w=map.get(k);return a+(/(^|[.!?:]\s|\(Game event: )$/.test(before)?w[0].toUpperCase()+w.slice(1):w)})}
const WFPolishTold=wfAncientTold;wfAncientTold=function(e,s=gameState){const t=WFPolishTold(e,s);return e?wfPolishNames(t,new Set([e.nationId,...(e.actors||[])].filter(Boolean))).replace(/^In (the [^:]{2,40}):/,(m,a)=>[e.nationId,...(e.actors||[])].some(i=>i&&WF_ANCIENT.polities?.[i]&&wfWorldPlural(i)&&wfTheShort(i)===a)?"Among "+a+":":m):t};
/* G287: the ruler's name as it stands in a sentence. The files give more than a name ("Azai Hisamasa, with his son Nagamasa pushing him aside", "No single king", "King of the Svear"), and that was
   followed by "of" and the land. Several rulers together take the plural ("Askold and Dir of Kyiv never forget"). */
const WFPolishRuler=wfAncientRulerName;wfAncientRulerName=function(id,s=gameState){const l=String(s.nations[id]?.government?.leader||"").replace(/\s*\(.*\)$/,"");
 if(/^no single (?!ruler\b)/i.test(l))return "the leaders of "+wfTheShort(id);
 const name=l.replace(/ \((?!.*\bking\b)[^)]*\)(?=,)/gu,"").replace(/, (?:later called|called|with|who|son of|for|father of|known)\b.*$/u,""),sh=wfShort(id),the=wfTheShort(id),of=" of "+(/^the /.test(the)?the:sh);
 if(/^(?:the )?(?:kings?|khagan|khagan and bek|chiefs|war chiefs|\p{L}+ governors|father|\p{L}+ kings?) (?:of|under) /iu.test(name)&&!name.endsWith(" of "+sh))return /^the /i.test(name)?"t"+name.slice(1):"the "+(/^(?:king|khagan|chief|war)/i.test(name)?name[0].toLowerCase()+name.slice(1):name);
 if(name.startsWith(sh+" ")&&!/ and /.test(name))return name;
 if(name.endsWith(" of the "+sh))return name;if(name!==l)return name+of;const r=WFPolishRuler(id,s);return r.endsWith(" of "+sh)&&/^the /.test(the)?r.slice(0,-sh.length)+the:r};
const wfRulersMany=t=>/^the (?:leaders|chiefs|kings|governors|khagan and bek|\p{L}+ (?:governors|kings))\b/iu.test(t)||/^\p{Lu}[^()]* and (?:the lord|\p{Lu})/u.test(String(t).replace(/ of .*$/,""));
const WFPolishPersona=wfAncientPersonaLine;wfAncientPersonaLine=function(subject,k){const l=WFPolishPersona(subject,k);return wfRulersMany(subject)?l.replace(/\b(weighs|seeks|puts|counts|forgets|hates|prefers)\b/g,w=>w.slice(0,-1)):l};
/* G288: "Sickness in Peoples of the Amazon", "King of Kush dies" */
const wfPolishBits=t=>typeof t==="string"?t.replace(/\bin (the )?[Pp]eoples of\b/g,"among the peoples of").replace(/^(Sickness|Hunger|Plague) in (.+)$/,(m,a,n)=>{const id=WFAncientIds.find(i=>wfShort(i)===n);return id&&(wfWorldPlural(id)||/ peoples /.test(n))?a+" among "+wfTheShort(id).replace(/^(?!the )/,"the "):m}).replace(/(^|[:.] )King of (?=[^.:]{2,40} dies\b)/g,"$1The king of ").replace(/(defeats?) (.{2,40}?) near \2$/,"$1 $2 at the gates")/* "Welsh defeat Dublin near Dublin" */.replace(/([\p{L},] (?:[a-z]+ )?)The (Great Army|Papacy)\b/gu,(m,a,b)=>/[a-z,] (?:[a-z]+ )?$/.test(a)?a+"the "+b:m):t;
const WFPolishHead=wfAncientHeadline;wfAncientHeadline=function(...a){return wfPolishBits(WFPolishHead(...a))};
const WFPolishTold2=wfAncientTold;wfAncientTold=function(...a){return wfPolishBits(WFPolishTold2(...a))};
/* G288: see wfCallTooFar in rules.js */
const WFRulesCall=wfAncientCallToArms;wfAncientCallToArms=function(s,w,ally,caller,enemy,side,record){if(ally!==s.playerNation&&caller!==s.playerNation&&wfCallTooFar(s,ally,enemy))return;return WFRulesCall(s,w,ally,caller,enemy,side,record)};
/* G294: two steps by way of a very large empire can be 4,000 km (the Veneti of Brittany offered trade to Parthia "through Rome"). Beyond 2,400 km a regular agreement needs a common border; Rome's own merchants went that far. */
const WF_TRADE_KM=2400,WF_TRADE_FAR={caesar:["ROM"]};
const WFPolishReach=wfAncientTradeReach;wfAncientTradeReach=function(s,a,b){if(!WFPolishReach(s,a,b))return false;if(!s.nations[a]||!s.nations[b]||a===b||wfWorldKm(a,b)<=WF_TRADE_KM||WF_TRADE_FAR[WFScenarioKey]?.some(x=>x===a||x===b)||wfWorldContact(s,a,b))return true;
 const own=x=>[x,...WFAncientIds.filter(y=>y!==x&&s.nations[y]?.governedBy===x)],adj=wfEdgeMap(),B=own(b);return own(a).some(x=>B.some(y=>adj[x]?.includes(y)||wfWorldKm(x,y)<=WF_TRADE_KM))};
const WFPolishReachWhy=wfAncientTradeReachWhy;wfAncientTradeReachWhy=function(s,a,b){let t=WFPolishReachWhy(s,a,b);const h=wfAncientPolityName(b)+" is too far from "+wfAncientPolityName(a);if(t.startsWith(h))t=wfAncientCap(wfTheShort(b))+(wfWorldPlural(b)?" are":" is")+" too far from "+wfTheShort(a)+t.slice(h.length);return s.nations[a]&&s.nations[b]&&WFPolishReach(s,a,b)?t.replace(/no route of [^(]*\(game rule\)/,"about "+Math.round(wfWorldKm(a,b)/100)*100+" km, with no common border (game rule)"):t};
/* G298: outside Greece and Sumer a temple, a festival or a boundary stone was still backed up with Sumer ("Ur-Nanshe's inscriptions at Lagash" for a church in Wessex). Each period now has its own evidence, only for the land it speaks of. */
const WF_TAG_NOTES={
 alexander:{MAC:{temple:"Attested for this period: the temple of Athena Polias at Priene carries the words “King Alexander dedicated the temple to Athena Polias” (about 330 BCE, now in the British Museum).",feast:"Game action: before he crossed to Asia Alexander held sacrifices and games in Macedonia (Arrian, Anabasis 1.11); this particular festival is a game choice."}},
 caesar:{ROM:{temple:"Attested for this period: Pompey's stone theatre, with a temple of Venus above its seats, opened in Rome in 55 BCE, and Caesar dedicated the temple of Venus Genetrix in 46.",feast:"Game action: after Caesar's letters in 57 BCE the Senate decreed fifteen days of thanksgiving to the gods (Caesar, Gallic War 2.35); this particular festival is a game choice."},
  EGY:{temple:"Attested for this period: the great temple of Hathor at Dendera was begun in 54 BCE under Ptolemy XII."}},
 vikings:{WES:{temple:"Attested for this period: King Alfred founded a monastery at Athelney and one for nuns at Shaftesbury (Asser, Life of King Alfred 92, 98)."}},
 samurai:{ODA:{temple:"Attested for this period: Oda Nobunaga gave the Atsuta shrine a roofed wall in thanks for his victory at Okehazama in 1560; part of it still stands."}}};
const WFPolishTag=wfAncientHistoryTag;wfAncientHistoryTag=function(o){if(!["alexander","caesar","vikings","samurai"].includes(WFScenarioKey))return WFPolishTag(o);
 const t=String(o?.title||"").toLowerCase(),N=WF_TAG_NOTES[WFScenarioKey]?.[gameState?.playerNation]||{},own=x=>({attested:/^Attested/.test(x),text:/^Attested/.test(x)?x+" This particular work is a game choice.":x}),game=x=>({attested:false,text:"Game action: "+x});
 if(/\b(festival|offerings?|sacrifices?|procession|prayers?|libations?|rites?|rituals?|ceremon(y|ies)|feast|holy day)\b/.test(t))return N.feast?own(N.feast):game("rites, prayers and festivals were part of life in every land of this age; this particular one is a game choice.");
 if(/\b(temples?|shrines?|church(es)?|chapels?|monaster(y|ies)|mosques?|dedicat\w*|statues?|votive|foundation)\b/.test(t))return N.temple?own(N.temple):game("holy places were built and endowed in many lands of this age; this particular work is a game choice.");
 if(/\bboundary\b|\bborder (stones?|markers?|ditch)\b/.test(t))return game("borders were marked with stones, banks or trees in many lands; this particular one is a game choice.");
 return game("a choice of the game, not an event known from the sources.")};
/* G301: titles that stood in the place of a name ("Roman governor of Africa of Roman Africa", "Four kings: … of the Cantiaci") read as part of a sentence */
const WFPolishRuler2=wfAncientRulerName;wfAncientRulerName=function(id,s=gameState){let r=String(WFPolishRuler2(id,s));const of=" of "+wfShort(id);
 r=r.replace(/^((?:Roman|Byzantine) governor of [^,]+?) of (?:the )?(?:Roman|Byzantine) .+$/,"the $1").replace(/^(Roman governor|Byzantine governor|Local judge or archon) of /,(m,a)=>"the "+(a[0]==="L"?"l"+a.slice(1):a)+" of ").replace(/^(Two|Three|Four) kings: .* of (the .+)$/,(m,a,b)=>"the "+a.toLowerCase()+" kings of "+b).replace(/^the (Local)\b/,(m,a)=>"the "+a.toLowerCase());
 return r.replace(/ of (Triballi|Taulantii|Emirate of \p{L}+|Picts and Scots)$/u," of the $1")};

/* G328: the short line on top of a card said "sends gifts to Kingdom of Dublin" and "Emirate of Córdoba declares war" */
const WFPolishTldr=wfCardTldr;wfCardTldr=function(e){const t=WFPolishTldr(e);return e&&typeof t==="string"?wfPolishNames(t,new Set([e.nationId,...(e.actors||[])].filter(Boolean))):t};
/* G331: small things on the cards, seen by reading eight months in Gaul, Ireland, Japan and the Punjab. "News from Suebi" (dated events are otherwise left word for word), half a captive who returns,
   a besieger who "breaks the siege line" of the besieged, twenty-two senders in one headline, and a war whose reason stood on its card twice. */
function wfPolishSmall(t){if(typeof t!=="string"||typeof WFScenarioKey==="undefined"||WFScenarioKey==="sumer")return t;
 return t.replace(/^(News from|In) ([^:]{2,40}):/,(m,a,n)=>{const id=WFAncientIds.find(i=>wfShort(i)===n);return id&&wfTheShort(id)!==n?(a==="In"&&wfWorldPlural(id)?"Among":a)+" "+wfTheShort(id)+":":m})
  .replace(/\b\d+(?:\.\d+)? captives held by ([^.]{2,60}?) return to ([^.]{2,60})\./g,(m,a,b)=>"The captives held by "+a+" go home to "+b+".").replace(/\bbreaks? the siege line of\b/g,m=>/^breaks/.test(m)?"breaks through the defences of":"break through the defences of")
  .replace(/(^|[.!?:] )?((?:the )?)High kingship of/gi,(m,a,b)=>(a||"")+(a!==undefined?"The":"the")+" High kingship of")}
/* G334: "Tsardom of Russia declares war", "In Ottoman Empire:", "News from Papacy:" */
const WF_REALM_THE=/(^|[\s(“])((?:Grand )?(?:Tsardom|Khanate|Sultanate|Emirate|Duchy|Kingdom|Principality|Republic|Crown) of (?=\p{Lu})|(?:Ottoman|Mughal|Holy Roman|Byzantine|Songhai|Ming|Roman|Khazar) (?:Empire|Khaganate)\b|Papacy\b|Papal (?:States|Lands)\b)/gu;
function wfPolishRealm(t){return t.replace(WF_REALM_THE,(m,a,b,at)=>{const w=t.slice(0,at+a.length),q=(w.match(/(?:^|[\s(“])([\p{L}’'-]+)\s$/u)||[])[1];if(q&&(/^(the|an?|no|your|our|its|their|his|her|this|that|own|every|old|new)$/i.test(q)||/^\p{Lu}/u.test(q)&&!/^(In|From|Of|By|With|Against|And|To)$/.test(q)))return m;return a+(/(^|[.!?:]\s*)$/.test(w)?"The ":"the ")+b})}
const WFRealmSmall=wfPolishSmall;wfPolishSmall=function(t){t=WFRealmSmall(t);return typeof t==="string"&&typeof WFScenarioKey!=="undefined"&&WFScenarioKey!=="sumer"?wfPolishRealm(t):t};
const WFSmallTold=wfAncientTold;wfAncientTold=function(e,s=gameState){return wfPolishSmall(WFSmallTold(e,s))};
const WFSmallTldr=wfCardTldr;wfCardTldr=function(e){return wfPolishSmall(WFSmallTldr(e))};
const WFSmallMerge=wfAncientMergeHeadlines;wfAncientMergeHeadlines=function(list){const cut=t=>{const p=t.split(/, | and (?=[^,]+$)/);return p.length>4?p.slice(0,3).join(", ")+" and "+(p.length-3)+" others":t};
 return WFSmallMerge(list).map(x=>{const m=String(x.h||"").match(/^(.+?) ((?:ships?|sends?|proposes?|offers?) (?:grain|gifts|trade|an alliance|alliance|an oath of peace) to) (.+)$/);return m?{...x,h:cut(m[1])+" "+m[2]+" "+cut(m[3])}:x})};
const WFSmallShow=wfAncientShowEvent;wfAncientShowEvent=function(i){WFSmallShow(i);const c=$("eventCopy"),p=gameState.ui.eventPlayback,e=p?.events?.[p.index];if(!c||!e||!/ Reason: /.test(e.text||""))return;
 for(const u of c.querySelectorAll("ul.wf-why")){for(const l of [...u.children])if(/^Reason given:/.test(l.textContent.trim()))l.remove();if(!u.children.length)(u.closest("details")||u).remove()}};
