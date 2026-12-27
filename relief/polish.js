/* G251: the last touch on the words of a report (relief/polish.js): plural peoples and clans keep plural verbs in every line, sentences start with a capital,
   and "0.0 grain" and "0%" are said in words. Dated historical events are left as written. */
const WFPolishBase=wfWorldPolishEvents;wfWorldPolishEvents=function(s,events){WFPolishBase(s,events);if(!Array.isArray(events))return;
 for(const e of events){if(typeof e?.text!=="string"||/\(Historical event/.test(e.text))continue;let t=e.text,h=typeof e.headline==="string"?e.headline:null;
  for(const x of new Set([e.nationId,...(e.actors||[])])){const n=x&&WF_ANCIENT.polities?.[x];if(!n||!wfWorldPlural(x))continue;
   for(const nm of new Set([n.name,wfShort(x)])){if(!nm||!(t+h).includes(nm))continue;
    const re=new RegExp("("+nm.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+") (beats|lifts|prepares|drives|leaves|calls|gains|receives|cancels|orders|cuts|abandons|answers|honours|swears|sues|marches|burns|raids|imports|sells|buys|starts|begins|ends|has|is)\\b(?! of)","g"),fx=v=>v.replace(re,(m,a,b)=>a+" "+(b==="has"?"have":b==="is"?"are":wfWorldVerbPlural(b)));t=fx(t);if(h)h=fx(h)}}
  if(e.nationId&&wfWorldPlural(e.nationId))t=t.replace(/( lift the siege of [^.]*?) and calls its levy home/,"$1 and call their levy home");
  if(e.nationId&&wfWorldPlural(e.nationId))t=t.replace(/^(The blockade cuts .+? off from) its fields/,"$1 their fields");
  t=t.replace(/\ban alliance agreement\b/g,"an alliance").replace(/([.!?] )(its|the|their) (?=coming harvest|\S+ and river|\S+ |\S+$)/g,(m,a,b)=>a+b[0].toUpperCase()+b.slice(1)+" ")
   .replace(/: no field work, 0\.0 grain a month lost from outlying stores and refugees to feed, and/,": no field work, the outlying stores are empty, refugees must be fed, and").replace(/carry off 0\.0 grain,/,"find no grain to carry off,").replace(/only 0% of this month's needs could be met/,"none of this month's needs could be met");
  e.text=t;if(h)e.headline=h}};
