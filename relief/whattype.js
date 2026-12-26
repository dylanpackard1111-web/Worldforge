/* G240: type your own "What if…?" on the land page. Plain words are read by fixed rules (no AI, no cost) into the same changes the ready-made ones use.
   A typed change is {t: the sentence shown, do: [changes], need: [lands]}. What cannot be read is said so, with examples; nothing is guessed silently. */
const WF_WHAT_STOP=new Set("the a an of to in on at by for from with and or is are was were be been has have had does do did not no never without there it its their his her they who that this than more much very all ever happen happens happened come comes came take takes place event any king queen dies die died lives live survives survive killed murdered".split(" "));
function wfWhatPlain(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’ʿʾ`]/g,"'")}
/* Every name of every land in this game, longest first. */
function wfWhatNames(id){const out=[];for(const i of wfWhatIds(id)){const w=wfWorldEntry(i),p=WF_ANCIENT.polities[i],names=new Set([p?.name,p?.short,...(WF_ANCIENT_ALIASES[i]||[]),...(w?wfWorldAliases(w,p||wfWorldPolity(w).p).map(x=>x.replace(/\\/g,"")):[]),wfWhatName(i).replace(/^the /i,"")]);
  for(const n of names){const k=wfWhatPlain(n).trim();if(k.length>1)out.push([k,i])}}
 return out.sort((a,b)=>b[0].length-a[0].length)}
/* The lands a sentence names, in order: [{id,at,end}]. */
function wfWhatFind(q,names){const hit=[];for(const [n,id] of names){const re=new RegExp("(^|[^a-z0-9'])("+n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?=$|[^a-z0-9]|'s?\\b|s'|ns?\\b|ians?\\b)","g");let m;while((m=re.exec(q))){const at=m.index+m[1].length,end=at+n.length;if(!hit.some(h=>at<h.end&&end>h.at))hit.push({id,at,end})}}
 return hit.sort((a,b)=>a.at-b.at)}
function wfWhatEvents(){return [...(WF_ANCIENT.history||[]),...(WF_ANCIENT.history&&WF_ANCIENT.world?.length?WF_WORLD_HISTORY:[])]}
function wfWhatStem(q){return wfWhatPlain(q).replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w.length>2&&!WF_WHAT_STOP.has(w)).map(w=>w.slice(0,5))}
/* Events whose headline or first words fit best: [events], or [] when the words fit too many or none. */
function wfWhatMatch(q){const W=[...new Set(wfWhatStem(q))];if(!W.length)return [];let best=0,L=[];for(const e of wfWhatEvents()){const H=new Set(wfWhatStem(e.headline+" "+e.id.replace(/[-\d]/g," "))),n=W.filter(w=>H.has(w)).length;if(n>best){best=n;L=[e]}else if(n&&n===best)L.push(e)}
 if(/\b(dies|die|died|lives?|survives?|killed|murdered)\b/.test(wfWhatPlain(q))){const D=L.filter(e=>/\b(dies|death|dead|killed|murdered|falls)\b/i.test(e.headline));if(D.length)L=D}
 return best>=Math.min(2,W.length)&&best>=W.length*.5&&L.length<=4?L:[]}
function wfWhatRead(line,id){
 const raw=line.trim().replace(/^(and |but )?(what if|imagine|suppose|if|let)\s+/i,"").replace(/[?!.]+$/,"").trim();if(raw.length<4)return null;
 const q=wfWhatPlain(raw),F=wfWhatFind(q,wfWhatNames(id)),A=F[0]?.id,B=F.find(f=>f.id!==A)?.id,nm=wfWhatName,cap=wfAncientCap,pl=x=>typeof wfWorldPlural==="function"&&wfWorldPlural(x),v=(x,one,many)=>cap(nm(x))+" "+(pl(x)?many:one),two=(k)=>({t:wfWhatOwnText([k,A,B]),do:[[k,A,B]],need:[A,B]}),no=/\b(no|not|never|without|cannot|doesn't|don't|didn't|isn't|aren't|won't)\b/.test(q);
 const between=F.length>1?q.slice(F[0].end,F.find(f=>f.id!==A)?.at??q.length):"";
 /* 1. A ruler who lives on. */
 if(/\b(lives|survives?|live on|grows? old|lives? (longer|long)|(does|did)(n't| not) die|never (dies|died)|is not (killed|murdered)|isn't (killed|murdered))\b/.test(q)){
  const own=wfWhatIds(id).find(i=>{const l=wfWhatPlain(wfWhatLeader(i)).split(/[^a-z]+/).filter(x=>x.length>4&&!/^(ruler|council|single|elected|chiefs?|securely|identified|recorded|uncertain|general|assembly|prince|emperor|archon)$/.test(x));return l.some(x=>new RegExp("\\b"+x).test(q))});
  if(own){const n=wfWhatLeader(own).replace(/\s*[(,].*$/,""),l=wfWhatPlain(n),ready=(WF_WHATIF[WFScenarioKey]||[]).find(w=>w.do.some(d=>d[0]==="spare"&&d[1]===own)&&wfWhatStem(l).some(x=>wfWhatStem(w.t).includes(x))),ends=wfWhatEvents().filter(e=>/\b(dies|death|dead|killed|murdered|falls|assassinat)/i.test(e.headline)&&wfWhatStem(l).includes(wfWhatStem(e.headline)[0])).map(e=>e.id);
   if(ready)return {t:n+" lives to be old",do:ready.do,need:ready.need};
   return {t:n+" lives to be old",do:[["spare",own,WF_ANCIENT.start?.year!=null?WF_ANCIENT.start.year+40:wfWhatYear()+40],...(ends.length?[["skip",...ends]]:[])],need:[own]}}}
 /* 2. No war between two lands. */
 if(A&&B&&no&&/\b(war|wars|fight|fights|fought|attack|attacks|quarrel)\b/.test(q))return two("truce");
 /* 3. Something in the records that never happens. */
 const words=q.replace(/\b(never|not|no|without)\b/g," ");
 const far=()=>{const w=wfWhatFar(q,id);return w?{say:cap(wfWhatThe(w))+" is too far away to be in the game when you play "+nm(id)+"."}:null};
 if(no){const E=wfWhatMatch(words);if(E.length)return {t:"This never happens: "+E.map(e=>e.headline).join("; "),do:[["skip",...E.map(e=>e.id)]],need:[]};
  const none={say:"I found no event in this age that fits “"+raw.slice(0,60)+"”. Name it by a place or a person, such as “"+wfWhatHint(id)+"”."};return F.length?none:far()||none}
 /* 4. A kin league. */
 if(/\b(unite|united|unites|stand together|stand as one|one people|league)\b/.test(q)&&typeof wfKinAll==="function"){const g=wfWhatKin(id).find(x=>wfWhatPlain(x.n+" "+(x.land||"")).split(/[^a-z]+/).filter(z=>z.length>3).some(z=>new RegExp("\\b"+z.replace(/s$/,"")).test(q))),has=new Set(wfWhatIds(id));if(g){const ids=g.ids.filter(i=>has.has(i)),foe=F.map(f=>f.id).reverse().find(i=>!ids.includes(i));if(ids.length>2&&foe){const lead=ids.includes(id)?id:ids[0];return {t:"The "+g.n+" stand together against "+nm(foe),do:[["league",g.k,foe,lead]],need:[lead,foe]}}if(ids.length>2)return {say:"Against whom? Write “The "+g.n+" stand together against …”."}}}
 /* 5. Someone to lead a land, and several lands side by side against another. */
 {const m=/^([^,;]{3,40}?) leads (?:the )?/i.exec(raw),to=m&&F.find(f=>f.at>=m[0].length-4);if(to)return wfWhatLed(to.id,m[1])}
 {const at=q.search(/\bagainst\b/),us=[...new Set(F.filter(f=>f.at<at).map(f=>f.id))].slice(0,4),foe=F.find(f=>f.at>at&&!us.includes(f.id))?.id;if(at>0&&foe&&us.length>1&&!no){const L=[];us.forEach((x,i)=>us.slice(i+1).forEach(y=>L.push(["ally",x,y])));return {t:cap(us.slice(0,-1).map(nm).join(", ")+" and "+nm(us.at(-1)))+" stand together against "+nm(foe),do:[...L,...us.map(x=>["war",x,foe])],need:[...us,foe]}}}
 if(A&&!B){
  let m;
  if((m=/\b(twice|double|three times|much|far|very)?\s*(as |more )?(strong|stronger|powerful|mighty|big(ger)? army|large(r)? army|great army)\b/.exec(q))){const k=/twice|double/.test(m[0])?2:/three/.test(m[0])?3:1.5;return {t:v(A,"has","have")+" a far bigger army",do:[["strong",A,k]],need:[A]}}
  if(/\b(weak|weaker|small(er)? army|broken|exhausted)\b/.test(q))return {t:v(A,"is","are")+" weak",do:[["strong",A,.5]],need:[A]};
  if(/\b(rich|richer|wealthy|gold|silver|treasure)\b/.test(q))return {t:v(A,"is","are")+" rich",do:[["rich",A,2.5]],need:[A]};
  if(/\b(poor|poorer|bankrupt|penniless)\b/.test(q))return {t:v(A,"is","are")+" poor",do:[["rich",A,.3]],need:[A]};
  if(/\b(fleet|navy|ships)\b/.test(q))return {t:v(A,"has","have")+" a great fleet",do:[["ships",A,60]],need:[A]};
  if(/\b(free|independent)\b/.test(q))return {t:v(A,"is","are")+" free",do:[["free",A]],need:[A]};
  if((m=/\b(?:ruled|led|governed) by ([^,;]{3,40})$/i.exec(raw))||(m=/^([^,;]{3,40}?) (?:rules|leads|governs|is (?:king|queen|leader|ruler) of) /i.exec(raw)))return wfWhatLed(A,m[1]);
  if(/\b(rules?|conquers?|conquered|allied|ally|war|friends|tribute|holds?|owns?)\b/.test(q))return far()||{say:"I know "+nm(A)+", but not the other land you mean. It may not be in this game when you play "+nm(id)+"."}}
 if(A&&B){
  const by=/\b(is|are|was|were|gets?|been)?\s*(ruled|conquered|taken|held|governed|owned|annexed|captured) by\b|\b(belongs?|belonged) to\b|\bis part of\b/.test(between),pays=/\b(pays?|paid|gives?) (tribute|taxes)\b|\b(vassals?|subjects?|tributar(y|ies)) (of|to)\b|\b(serves?|obeys?|bows? to|submits? to|kneels? to)\b/.test(between),taxes=/\b(taxes|takes? tribute from|is overlord of|collects? tribute from)\b/.test(between),rules=/\b(rules?|ruled|conquers?|conquered|holds?|held|owns?|owned|governs?|has taken|takes|took|annexes|annexed|has|swallows|absorbs)\b/.test(between);
  if(by)return wfWhatRule(B,A,id);if(pays)return two("vassal");if(taxes)return {t:wfWhatOwnText(["vassal",B,A]),do:[["vassal",B,A]],need:[A,B]};
  if(/\b(war|wars|fights?|fighting|attacks?|invades?|marches on|marches against|enem(y|ies)|hates?|rises? against|rebels? against)\b/.test(q)){const all=[...new Set(F.map(f=>f.id))];return two("war")}
  if(/\b(truce|peace|at peace|stop fighting|make up)\b/.test(q))return two("truce");
  if(/\b(all(y|ies|ied|iance)|friends?|friendly|joins?|sides? with|helps?|stands? (together|with|by)|unite[ds]?|marr(y|ies|ied|iage)|together|partners?)\b/.test(q)){const all=[...new Set(F.map(f=>f.id))].slice(0,4),L=[];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)L.push(["ally",all[i],all[j]]);return all.length>2?{t:cap(all.slice(0,-1).map(nm).join(", ")+" and "+nm(all.at(-1)))+" are allies",do:L,need:all}:two("ally")}
  if(rules)return wfWhatRule(A,B,id);
  return {say:"What is between "+nm(A)+" and "+nm(B)+"? Say that they are allies or at war, or that one rules the other or pays it tribute."}}
 const E=wfWhatMatch(q);if(E.length)return {say:"That is in the record: “"+E[0].headline+"”. Write “never” to take it out of this world."};
 return far()||{say:"I could not read “"+raw.slice(0,60)+"”. Name the lands, such as “"+wfWhatHint(id)+"”."}}
/* A land of this age that is not in the game of the chosen land. */
function wfWhatFar(q,id){const has=new Set(wfWhatIds(id));for(const w of wfWorldEntries()){if(!w.region||has.has(w.id))continue;if(wfWorldAliases(w,wfWorldPolity(w).p).some(a=>new RegExp("(^|[^a-z])"+wfWhatPlain(a)+"(?![a-z])").test(q)))return wfWhatName(w.id)}
 for(const [re,i] of typeof WF_WORLD_REGION_WORDS!=="undefined"?WF_WORLD_REGION_WORDS:[])if(re.test(q)&&!has.has(i)&&wfWorldEntry(i))return wfWhatName(i);return null}
function wfWhatThe(n){return /(empire|domain|kingdom|khanate|league|army|caliphate|sultanate)$/i.test(n)&&!/^the /i.test(n)?"the "+n:n}
function wfWhatKin(id){const L=window.WF_BORDERS?.[WFScenarioKey]?.lands||{},ids=wfWhatIds(id);return WF_KIN.filter(g=>g.only.includes(WFScenarioKey)).map(g=>({...g,ids:ids.filter(i=>g.ids.includes(i)||g.of.includes(L[i]?.of))})).filter(g=>g.ids.length>2)}
function wfWhatYear(){return WF_ANCIENT.startYear??WF_ANCIENT.startDate?.year??(WFScenarioKey==="sumer"?-2500:Number({greece:-431,alexander:-336,caesar:-58,vikings:865,samurai:1560}[WFScenarioKey]))}
function wfWhatLeader(i){return WF_ANCIENT.polities[i]?.leader||wfWorldEntry(i)?.leader||""}
function wfWhatRule(a,b,id){if(b===id)return {say:"Then you would have no land to rule. Try “"+wfAncientCap(wfWhatName(b))+" pays tribute to "+wfWhatName(a)+"”."};return {t:wfAncientCap(wfWhatName(a))+(wfWorldPlural(a)?" rule ":" rules ")+wfWhatName(b),do:[["rule",a,b]],need:[a,b]}}
function wfWhatLed(a,name){const n=name.replace(/[<>{}\[\]\\"]/g,"").replace(/\s+/g," ").trim();return {t:n+" leads "+wfWhatName(a),do:[["leader",a,n]],need:[a]}}
function wfWhatHint(id){const o=wfLandTies(id).map(t=>t.id).find(x=>x!==id&&wfWhatIds(id).includes(x));return o?wfAncientCap(wfWhatName(id))+" and "+wfWhatThe(wfWhatName(o))+" are allies":wfAncientCap(wfWhatName(id))+" is rich"}
/* Several changes may be typed at once, split by full stops, semicolons or new lines. Returns {add:[changes], say:[answers]}. */
function wfWhatType(text,id){const add=[],say=[];for(const l of String(text||"").slice(0,400).split(/[.;\n]+|,? but /i)){const r=wfWhatRead(l,id);if(!r)continue;if(r.say)say.push(r.say);else add.push(r)}if(!add.length&&!say.length)say.push("Write a change first, such as “"+wfWhatHint(id)+"”.");return {add,say}}
/* The changes only typed words can make. */
function wfWhatMore(s,op){const [k,a,b]=op,n=s.nations[a],e=n?.economy;if(!e)return;
 if(k==="rich")e.silver=Math.round(Math.max(b>1?30:0,(Number(e.silver)||0)*b)*10)/10;
 else if(k==="ships")e.ships=Math.max(b,Number(e.ships)||0);
 else if(k==="leader"){n.government.leader=b}
 else if(k==="free"){const o=n.overlord||n.governedBy;if(!o)return;if(n.overlord)wfAncientLedgerClose(s,"tribute",a,o,"ended","History was changed before the game began.");n.overlord=null;n.tributarySince=null;n.governedBy=null;s.provinces[wfHome(a)].controller=a}
 else if(k==="rule"){if(!s.nations[b]?.economy||b===s.playerNation)return;for(const x of [n.overlord,n.governedBy])if(x===b)wfWhatMore(s,["free",a]);wfWhatCalm(s,a,b);wfHistoryTakes(s,{conquer:{by:a,of:b,loss:0}},()=>{},[]);if(s.nations[b].governedBy===a){s.nations[b].diplomacy.allies=[];for(const x of Object.values(s.nations))if(x.diplomacy?.allies)x.diplomacy.allies=x.diplomacy.allies.filter(y=>y!==b)}}}
