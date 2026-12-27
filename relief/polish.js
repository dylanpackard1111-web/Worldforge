/* G251: the last touch on the words of a report (relief/polish.js): plural peoples and clans keep plural verbs in every line, sentences start with a capital,
   and "0.0 grain" and "0%" are said in words. Dated historical events are left as written. */
const WFPolishBase=wfWorldPolishEvents;wfWorldPolishEvents=function(s,events){WFPolishBase(s,events);if(!Array.isArray(events))return;
 for(const e of events){if(typeof e?.text!=="string"||/\(Historical event/.test(e.text))continue;let t=e.text,h=typeof e.headline==="string"?e.headline:null;
  for(const x of new Set([e.nationId,...(e.actors||[])])){const n=x&&WF_ANCIENT.polities?.[x];if(!n||!wfWorldPlural(x))continue;
   for(const nm of new Set([n.name,wfShort(x)])){if(!nm||!(t+h).includes(nm))continue;
    const re=new RegExp("("+nm.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+") (beats|lifts|prepares|drives|leaves|calls|gains|receives|cancels|orders|cuts|abandons|answers|honours|swears|sues|marches|burns|raids|imports|sells|buys|starts|begins|ends|has|is)\\b(?! of)","g"),fx=v=>v.replace(re,(m,a,b)=>a+" "+(b==="has"?"have":b==="is"?"are":wfWorldVerbPlural(b)));t=fx(t);if(h)h=fx(h)}}
  if(e.nationId&&wfWorldPlural(e.nationId))t=t.replace(/( lift the siege of [^.]*?) and calls its levy home/,"$1 and call their levy home");
  if(e.nationId&&wfWorldPlural(e.nationId))t=t.replace(/^(The blockade cuts .+? off from) its fields/,"$1 their fields");
  /* notes on a place for the map ("label only", "place uncertain") are not part of its name in a sentence */
  t=t.replace(/\s*\([^()]*(?:label only|place uncertain)[^()]*\)/g,"").replace(/\b(at|on|of|to|against) (Swiss plateau|Upper Rhine|Lower Thames|Middle Syr Darya|Steppe of|Gulf of|Hills of|Orkhon valley)/g,"$1 the $2").replace(/\bat the Swiss plateau/g,"on the Swiss plateau");
  if(e.type==="call"&&e.nationId&&wfWorldPlural(e.nationId)){t=t.replace(/to join its war/g,"to join their war").replace(/, as its ally,/g,", as their ally,");if(h)h=h.replace(/ join its war/," join their war")}
  t=t.replace(/ ate 0\.0 grain this month(?: on lean rations)? and lost 0\.0 to storage spoilage\. Stores: 0\.0 grain \(0\.0 months; no change since last month\)\./," had no grain to eat this month, and the storehouses are still empty.").replace(/, pull down 0\.0 level of wall and /," and ").replace(/, pull down 0\.0 level of wall/,"");
  t=t.replace(/( lose [\d.]+ grain and) its coming harvest/,"$1 their coming harvest");
  t=t.replace(/ and its coming harvest falls by 0%/,"").replace(/ Its coming harvest falls by 0%\./i," There is nothing left there to burn.").replace(/ loses? 0\.0 grain\./," has nothing left to take.").replace(/brings 0\.0 grain into (.+?) storehouses \([^)]*\)/,"brings nothing into $1 storehouses");if(h)h=h.replace(/ harvest: 0 grain$/," harvest: nothing");
  t=t.replace(/\ban alliance agreement\b/g,"an alliance").replace(/([.!?] )(its|the|their) (?=coming harvest|\S+ and river|\S+ |\S+$)/g,(m,a,b)=>a+b[0].toUpperCase()+b.slice(1)+" ")
   .replace(/: no field work, 0\.0 grain a month lost from outlying stores and refugees to feed, and/,": no field work, the outlying stores are empty, refugees must be fed, and").replace(/carry off 0\.0 grain,/,"find no grain to carry off,").replace(/only 0% of this month's needs could be met/,"none of this month's needs could be met");
  e.text=t;if(h)e.headline=h}};
