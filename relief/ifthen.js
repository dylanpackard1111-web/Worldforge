/* G250: orders that wait for their moment (relief/ifthen.js). "If Rome attacks the Aedui, declare war on Rome", "When we have 20 silver, build a temple",
   "In 3 months march on Corinth", "Every autumn raise the levy". Each becomes a standing order of the kind "plan": it is kept in gameState.policies with its
   condition and its words, looked at once a month by the turn, read by the same rules as a typed order when its moment comes, and carried out through
   wfAncientApplyOrder like any other order, with the same costs and checks. */
const WF_IF_NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,twenty:20,"a":1,"an":1};
const WF_IF_SEASON={spring:2,summer:5,autumn:8,fall:8,winter:11};
/* home countries that go by another name than their people */
const WF_IF_HOME={attica:"ATH",laconia:"SPA",lacedaemon:"SPA",boeotia:"THE",owari:"ODA",kai:"TAK",echigo:"UES",mikawa:"MTD",mino:"SAI",omi:"ROK",aki:"MOR",satsuma:"SHI"};
const wfIfNumber=x=>x==null?null:WF_IF_NUM[x]??(Number.isFinite(parseFloat(x))?parseFloat(x):null);
const wfIfMonthNo=w=>{const i=monthNames.findIndex(m=>m.toLowerCase()===w);return i<0?WF_IF_SEASON[w]??null:i};
const wfIfLeader=(s,id)=>String(s.nations[id]?.government?.leader||"");
/* the seat of a land: an army that stands there or is on its way is an attack on it, also when the war is an old one */
const wfIfMarches=(s,a,b)=>{const home=wfHome(b);return Object.keys(s.nations).some(x=>{if(a&&x!==a||!a&&!wfAtWar(s,x,b))return false;const y=wfAncientArmy(s,x);return !!y&&(y.destination===home||y.provinceId===home)&&x!==b})};

/* ----- reading the condition: returns {k:…} or null ----- */
function wfIfCondition(words,F){const s=gameState,P=s.playerNation,q=wfAncientNorm(words).replace(/[.!?]+$/,"").trim(),land=x=>{x=" "+String(x||"").trim()+" ";if(/^ (?:us|me|we|our (?:land|lands|city|country|people|borders?|home|fields)|my (?:land|lands|city|country)) $/.test(x))return P;const h=WF_IF_HOME[x.trim().replace(/^the /,"")];if(h&&s.nations[h])return h;const f=wfAncientFindTargetF(x,F);return f&&s.nations[f]?f:null};
 let m;
 if(m=q.match(/^(?:we are|i am|our (?:city|land|country) is|we get) (?:attacked|invaded|besieged|raided)(?: by (.+))?$/)){const a=m[1]?land(m[1]):null;return m[1]&&!a?null:{k:"war",a,b:P}}
 if(m=q.match(/^(.+?) (?:is|are|gets?) (?:attacked|invaded|besieged)(?: by (.+))?$/)){const b=land(m[1]),a=m[2]?land(m[2]):null;return !b||m[2]&&!a?null:{k:"war",a,b}}
 if(m=q.match(/^(.+?) (?:ever )?(?:attacks?|invades?|raids?|besieges?|marches on|march on|marches against|march against|moves? against|comes? for|comes? against|declares? war on|declare war on|goes? to war with|goes? to war against|makes? war on|turns? on|turns? against|betrays?)(?: (.+))?$/)){
  const any=/^(?:anyone|anybody|someone|somebody|any (?:city|land|clan|enemy|one)|an? (?:enemy|neighbou?r)|they|the enemy|enemies)$/.test(m[1]),a=any?null:land(m[1]),b=m[2]?land(m[2]):null;if(!any&&!a||m[2]&&!b&&!/^(?:anyone|anybody|someone|somebody)$/.test(m[2])||a&&a===b)return null;return {k:"war",a,b:m[2]?b:P,...(!b&&m[2]?{b:null}:{})}}
 if(m=q.match(/^(.+?) (?:rebels?|revolts?|rises? up|breaks? away|breaks? the (?:alliance|oath|peace|truce))(?: against us)?$/)){const a=land(m[1]);return a&&a!==P?{k:"war",a,b:P}:null}
 if(m=q.match(/^(.+?) and (.+?) (?:go|are|get) (?:to|at|into)(?: a)? war$/)){const a=land(m[1]),b=land(m[2]);return a&&b&&a!==b?{k:"war",a,b,both:1}:null}
 if(m=q.match(/^(.+?) and (.+?) make peace$/)||q.match(/^(?:the )?war (?:between|of) (.+?) and (.+?) (?:ends?|is over|stops?)$/)){const a=land(m[1]),b=land(m[2]);return a&&b&&a!==b?{k:"peace",a,b}:null}
 if(m=q.match(/^(?:the |our )?war (?:with|against) (.+?) (?:ends?|is over|is won|is lost|stops?)$/)||q.match(/^(?:we|i) make peace with (.+)$/)||q.match(/^(?:there is|we have) peace with (.+)$/)){const a=land(m[1]);return a&&a!==P?{k:"peace",a,b:P}:null}
 if(/^(?:the |our )?(?:war|wars) (?:ends?|is over|are over)$|^(?:there is|we have|we are at) peace$/.test(q))return {k:"calm"};
 if(m=q.match(/^(.+?) (?:falls?|is (?:conquered|beaten|defeated|taken|destroyed)|are (?:conquered|beaten|defeated)|surrenders?|loses its freedom)$/)){const a=land(m[1]);return a&&a!==P?{k:"falls",a}:null}
 if(m=q.match(/^(.+?) (?:dies?|is dead|is killed|is murdered|falls ill and dies)$/)){const w=m[1].replace(/^(?:king|queen|lord|emperor|general|chief|the) /,"").replace(/^(?:ruler|king|leader|chief|lord) of /,"");
  if(/^(?:i|our ruler|our king|our leader|my ruler|our lord)$/.test(m[1]))return {k:"dies",land:P,who:wfIfLeader(s,P)};
  const has=n=>wfAncientNorm(n).split(/[^\p{L}\p{N}'-]+/u).filter(Boolean).includes(w.split(" ").pop());
  for(const id of [P,...Object.keys(s.nations).filter(x=>x!==P)]){if(has(wfIfLeader(s,id)))return {k:"dies",land:id,who:wfIfLeader(s,id)};if(s.nations[id].general?.name&&has(s.nations[id].general.name))return {k:"dies",land:id,general:s.nations[id].general.name}}
  const a=land(w);return a&&!/\s/.test(w.replace(/^the /,""))&&a!==P?{k:"dies",land:a,who:wfIfLeader(s,a)}:null}
 /* our own stores */
 if(/^(?:(?:our |the )?(?:food|grain|stores?|storehouses?|harvest)|we) (?:runs?|are running|is running|gets?|are|is|grows?) (?:low|short|out|scarce|thin|out of (?:food|grain)|low on (?:food|grain)|short of (?:food|grain))$|^(?:there is|we have) (?:a )?(?:famine|hunger|too little (?:food|grain)|not enough (?:food|grain))$|^(?:the )?(?:people|we) (?:are hungry|starve)$/.test(q))return {k:"have",r:"cover",op:"<",v:3};
 if(m=q.match(/^(?:our |the |we have |we (?:hold|get|reach|own) |there (?:is|are) )?(?:(at least|over|more than|less than|fewer than|under|below|about) )?(\d+(?:\.\d+)?|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty) (?:units? of |pieces of )?(silver|grain|levy|men|ships?|months? of (?:food|grain))(?: units?)?(?: (?:in store|left|saved|ready|or more|or less))?$/))return {k:"have",r:/^month/.test(m[3])?"cover":m[3]==="men"?"levy":m[3].replace(/^ship$/,"ships"),op:/less|fewer|under|below/.test(m[1]||"")||/(?:left|or less)$/.test(q)?"<":">",v:wfIfNumber(m[2])};
 if(m=q.match(/^(?:we|i) (?:have|get) (\d+|two|three|five|ten|twenty) more (silver|grain|levy|men|ships?)(?: units?)?$/)){const k=m[2]==="men"?"levy":m[2].replace(/^ship$/,"ships");return {k:"have",r:k,op:">",v:(Number(s.nations[P].economy?.[k])||0)+wfIfNumber(m[1])}}
 if(m=q.match(/^(?:our |the )?(silver|grain|levy|stability|treasury|food|stores?) (?:is|are|falls?|drops?|goes?|reaches|rises?|gets?|sinks?)?(?: ?(?:to|at))? ?(below|under|above|over|less than|more than|at least)? ?(\d+(?:\.\d+)?)(?: (months?))?$/))return {k:"have",r:m[4]?"cover":m[1]==="treasury"?"silver":/food|store/.test(m[1])?"grain":m[1],op:/below|under|less/.test(m[2]||"")||/falls?|drops?|sinks?/.test(q)?"<":">",v:Number(m[3])};
 if(/^(?:the |our )?harvest (?:comes in|is in|is home|is done|arrives|comes|is gathered)$|^after (?:the |our )?harvest$/.test(q))return {k:"month",m:(wfAncientHarvestMonthOf(P)+1)%12};
 if(m=q.match(/^(?:it is |it's |in )?(?:the )?(?:next )?(\w+)(?: (?:comes|arrives|begins|starts))?$/)){const n=wfIfMonthNo(m[1]);if(n!=null)return {k:"month",m:n}}
 if(m=q.match(/^(?:our |the )?relations with (.+?) (?:are|is|reach|rise to|get to|fall to|fall|drop|go|climb to)? ?(above|over|at least|below|under)? ?(-?\d+)$/)){const a=land(m[1]);return a&&a!==P?{k:"rel",a,op:/below|under/.test(m[2]||"")||/\bfall|drop/.test(q)?"<":">",v:Number(m[3])}:null}
 if(m=q.match(/^(.+?) (?:likes?|trusts?) us(?: enough)?$|^(.+?) (?:is|are) (?:friendly|our friends?|willing)$/)){const a=land(m[1]||m[2]);return a&&a!==P?{k:"rel",a,op:">",v:25}:null}
 if(m=q.match(/^(?:we|i) (?:are|am|become|get) (?:stronger|strong enough)(?: than| to (?:beat|fight|attack|take)) (.+)$|^(.+?) (?:is|are|becomes?|grows?|gets?) (?:weak|weaker|weaker than us|weakened)$/)){const a=land(m[1]||m[2]);return a&&a!==P?{k:"stronger",a}:null}
 if(/^(?:the |our )?(?:levy|army|men|troops|soldiers) (?:is|are|comes?|gets?|returns?)(?: back| safely)?(?: at)?(?: home)?$/.test(q)&&/home|back|return/.test(q))return {k:"home"};
 return null}
const wfIfStrong=(s,a,b)=>wfAncientFieldPower(s,a,{})>1.15*wfAncientFieldPower(s,b,{home:true,walls:wfAncientWalls(s,b)});
/* ----- is it true now? p is the standing order (its sinceTurn says when it was given) ----- */
function wfIfTrue(s,c,p){const P=s.playerNation,n=s.nations[P],e=n?.economy||{},since=p?.sinceTurn??s.date.turn;if(c.a&&!s.nations[c.a]&&c.k!=="falls"||c.b&&!s.nations[c.b])return false;
 if(c.k==="war"){const w=(s.wars||[]).find(w=>{if(w.ended||!(w.startTurn>=since))return false;const A=x=>wfAncientSide(w,x);if(c.both)return A(c.a)&&A(c.b)&&A(c.a)!==A(c.b);return (c.a?A(c.a)==="A":true)&&(c.b?A(c.b)==="B":true)&&(c.a||c.b)});return !!w||!!c.b&&!(c.b!==P&&c.a===P)&&s.date.turn>since&&!c.quiet&&wfIfMarches(s,c.a,c.b)}
 if(c.k==="peace")return !wfAtWar(s,c.a,c.b);
 if(c.k==="calm")return !(n.diplomacy?.atWarWith||[]).length;
 if(c.k==="falls"){const t=s.nations[c.a];return !t||!!t.governedBy&&t.governedBy!==c.was||!!t.overlord&&t.overlord!==c.lord}
 if(c.k==="dies"){const t=s.nations[c.land];return !t||(c.general?t.general?.name!==c.general:wfIfLeader(s,c.land).replace(/\s*\(.*$/,"")!==String(c.who).replace(/\s*\(.*$/,""))}
 if(c.k==="have"){const v=c.r==="cover"?wfAncientForecast(s,P).cover:c.r==="stability"?n.stats?.stability:Number(e[c.r])||0;return c.op==="<"?v<c.v:v>=c.v-1e-9}
 if(c.k==="month")return s.date.month===c.m&&s.date.turn>since;
 if(c.k==="turn")return s.date.turn>=c.at;
 if(c.k==="every")return s.date.turn>since&&(c.m!=null?s.date.month===c.m:(s.date.turn-since)%c.n===0);
 if(c.k==="rel"){const v=wfRel(s,P,c.a);return c.op==="<"?v<=c.v:v>=c.v}
 if(c.k==="stronger")return wfIfStrong(s,P,c.a);
 if(c.k==="home"){const a=wfAncientArmy(s,P);return !!a&&a.provinceId===a.homeId&&!a.destination}
 return false}
const wfIfWhy=(s,c)=>{const N=x=>wfTheShort(x);return (c.k==="war"?(c.both?N(c.a)+" and "+N(c.b)+" are at war":(c.a?N(c.a):"an enemy")+(c.a&&wfWorldPlural(c.a)?" have":" has")+" moved against "+(c.b===s.playerNation?"us":c.b?N(c.b):"a neighbour")):c.k==="peace"||c.k==="calm"?"there is peace":c.k==="falls"?N(c.a)+(wfWorldPlural(c.a)?" have fallen":" has fallen"):c.k==="dies"?String(c.general||c.who).replace(/\s*\(.*$/,"")+" is gone":"the moment has come")};

/* ----- what the words mean once the moment has come ----- */
function wfIfWith(state,f){if(state===gameState)return f();
 /* the reader looks at gameState, which is one lasting object: its contents are lent out for the reading and put back, in the same order */
 const was={...gameState},fill=x=>{for(const k of Object.keys(gameState))delete gameState[k];Object.assign(gameState,x)};fill(state);try{return f()}finally{fill(was)}}
function wfIfOrders(s,text){return wfIfWith(s,()=>{let r=null;try{r=wfAncientRulesInterpret(text,wfAncientFacts(s))}catch(e){return {orders:[]}}
 const orders=(r?.orders||[]).filter(o=>!/^(set_policy|clear_policy)$/.test(o.type)&&!(o.type==="declare_war"&&wfAtWar(s,s.playerNation,o.targetNation))).slice(0,4).map(o=>{try{return wfAncientFinishOrder(o,s)}catch(e){return null}}).filter(Boolean);return {orders,question:r?.question||null,choices:r?.choices||null}})}
/* a copy of the world in which the condition has come true, to read the order in */
function wfIfWorld(c){const s=structuredClone(gameState),P=s.playerNation;try{
 if(c.k==="war"){const a=c.a||Object.keys(s.nations).find(x=>x!==P&&x!==c.b&&!wfAtWar(s,x,P)),b=c.b||null;if(a&&b&&!wfAtWar(s,a,b))wfAncientStartWar(s,a,b,"",()=>{})}
 if(c.k==="peace"&&wfAtWar(s,c.a,c.b)){const w=wfAncientWarOf(s,c.a,c.b);if(w)w.ended=true;wfAncientSetWar(s,c.a,c.b,false)}
 if(c.k==="calm")for(const x of [...s.nations[P].diplomacy.atWarWith]){const w=wfAncientWarOf(s,P,x);if(w)w.ended=true;wfAncientSetWar(s,P,x,false)}
 if(c.k==="have"&&c.op===">"&&/^(silver|grain|levy)$/.test(c.r))s.nations[P].economy[c.r]=Math.max(s.nations[P].economy[c.r]||0,c.v);
 if(c.k==="have"&&c.op==="<"&&/^(cover|grain)$/.test(c.r)){const e=s.nations[P].economy,f=wfAncientForecast(s,P);e.grain=c.r==="grain"?Math.min(e.grain,c.v):Math.min(e.grain,(f.monthlyDraw||1)*c.v*.6)}
 if(c.k==="rel")s.nations[P].diplomacy.relations[c.a]=s.nations[c.a].diplomacy.relations[P]=c.v}catch(e){}return s}

/* ----- the kind of standing order ----- */
const WFIfKey=wfAncientPolicyKey;wfAncientPolicyKey=pol=>pol?.kind==="plan"?"plan:"+wfAncientNorm(pol.say||"").replace(/[^a-z0-9]+/g,"-").slice(0,60):WFIfKey(pol);
const WFIfCheck=wfAncientPolicyCheck;wfAncientPolicyCheck=function(pol){if(pol?.kind==="plan"){if(!pol.cond?.k||!pol.text||!pol.say)return "Say when, and what should happen then.";if((gameState.policies||[]).filter(x=>x.kind==="plan"&&wfAncientPolicyKey(x)!==wfAncientPolicyKey(pol)).length>=12)return "Twelve orders are already waiting for their moment. Remove one first.";return null}return WFIfCheck(pol)};
const WFIfPolicyOrders=wfAncientPolicyOrders;wfAncientPolicyOrders=function(s){const out=WFIfPolicyOrders(s);
 for(const p of (s.policies||[]).filter(x=>x.kind==="plan"&&x.firedTurn==null)){const yes=wfIfTrue(s,p.cond,p);
  /* "whenever": once each time it comes true, and again only after it was untrue */
  if(p.cond.again){const was=p.cond.on;p.cond.on=yes;if(yes&&was)continue;if(yes&&p.cond.k==="war")p.sinceTurn=s.date.turn+1}
  if(!yes)continue;if(p.cond.k!=="every"&&!p.cond.again)p.firedTurn=s.date.turn;
  const got=wfIfOrders(s,p.text),pol={id:p.id,kind:"plan",text:p.say,why:wfIfWhy(s,p.cond)};
  if(got.orders.length)for(const o of got.orders)out.push({...o,nationId:s.playerNation,policy:pol});
  else out.push({type:"custom_action",label:p.text,policy:{...pol,fail:(got.question?got.question.replace(/\s*What should (?:we|I) do\?.*$/,""):"there is nothing to do about it now.")+" Give the order again if you still want it."}})}
 return out};

/* ----- the typed line ----- */
const WF_IF_LEAD=/^\s*(?:please )?(if|when|whenever|once|as soon as|the moment|in case|should|every time|each time)\s+(.+)$/i;
const WF_IF_VERB=/^(?:then )?(?:please )?(?:declare|march|attack|invade|send|raise|call|build|ask|help|make|buy|sell|pay|give|fortify|strengthen|bring|recall|offer|propose|raid|besiege|defend|appoint|name|train|drill|hold|release|join|demand|support|seek|ally|storm|take|recruit|hire|burn|withdraw|move|prepare|stop|end|break|cancel|warn|trade|plant|dig|repair|celebrate|marry|strike|ambush|fight|go|put|open|close|double|cut|lower|invite|found|order|have|let)\b/i;
/* them, it, that land: whom the condition speaks of */
function wfIfPronouns(act,c){const P=gameState.playerNation,foe=c.a&&c.a!==P?c.a:null,friend=c.b&&c.b!==P?c.b:null,N=x=>wfTheShort(x);
 const other=foe||friend;if(other)act=act.replace(/^((?:propose|offer|make|seek|sign|swear) (?:an? )?(?:alliance|trade(?: agreement| deal)?|peace|pact|treaty|oath of peace|truce))$/i,"$1 with "+N(other));
 if(foe)act=act.replace(/^((?:send|launch|order out) (?:out )?(?:the |our |my )?(?:whole )?(?:fleet|ships|navy|levy|army|men|troops|soldiers|warriors))$/i,"$1 against "+N(foe)).replace(/^(?:attack|strike|strike back|hit back|fight|fight back|march|march out|go to war|counter-?attack|retaliate)$/i,"attack "+N(foe));
 return act.split(/(,| and | then )/i).map(x=>{const y=/\b(help|support|defend|protect|aid|save|join|send (?:help|aid|grain|silver|food|men|troops) to)\b/i.test(x)&&friend?friend:foe||friend||(c.k==="dies"&&c.land!==P?c.land:null);if(!y)return x;
  let z=x.replace(/\b(?:them|it|that (?:land|city|clan|people)|the attackers?|the invaders?|the enemy)\b/gi,N(y));if(y===friend&&foe&&/^\s*(?:help|support|defend|protect|aid|save|join) /i.test(z)&&!/\bagainst\b/i.test(z))z=z.trimEnd()+" against "+N(foe);return z}).join("")}
const wfIfAsk=(where,text,question,choices,advice)=>wfAncientPlanCheck({where,text,talk:false,engine:"rules",offline:false,note:"",question,choices:choices?.length?choices:null,offers:[],notUnderstood:[],reply:"",rejected:[],orders:[],removed:[],fixes:[],advice:advice||[]});
function wfIfRead(text){const s=gameState,F=wfAncientFacts(s),raw=String(text||"").trim().replace(/[.!\s]+$/,"").replace(/[’‘]/g,"'").replace(/^(?:please )?if (?:possible|you can|we can|we can afford it|it is possible)\s*,?\s*/i,"");
 if(!raw||/\?$/.test(raw))return null;let m;
 const cap=x=>x.charAt(0).toUpperCase()+x.slice(1),make=(lead,cond,act,c)=>({c,act,say:cap((lead+" "+cond).trim())+": "+act});
 /* every autumn …, every 3 months …; … every year */
 const EV="(?:every|each) (?:(\\d+|two|three|four|six|twelve) )?(months?|years?|spring|summer|autumn|fall|winter|harvest|"+monthNames.map(x=>x.toLowerCase()).join("|")+")",ev=(n,w)=>{w=w.toLowerCase();if(/^month/.test(w))return {k:"every",n:wfIfNumber(n)||1};if(/^year/.test(w))return {k:"every",n:12*(wfIfNumber(n)||1)};if(w==="harvest")return {k:"every",m:(wfAncientHarvestMonthOf(s.playerNation)+1)%12};return {k:"every",m:wfIfMonthNo(w)}};
 if((m=raw.match(new RegExp("^"+EV+",? (?:we (?:should |will )?)?(.+)$","i")))&&WF_IF_VERB.test(m[3]))return make("",raw.slice(0,raw.length-m[3].length).replace(/,?\s*(?:we (?:should |will )?)?$/i,""),m[3],ev(m[1]?.toLowerCase(),m[2]));
 /* wait until … then …; wait 3 months then … */
 if(m=raw.match(/^wait (?:until|till|for) (.+?)(?:,| and)? then (.+)$/i))return wfIfRead("When "+m[1]+", "+m[2]);
 if(m=raw.match(/^wait ((?:\d+|a|one|two|three|four|five|six) (?:months?|years?))(?:,| and)?(?: then)? (.+)$/i))return wfIfRead("In "+m[1]+", "+m[2]);
 if((m=raw.match(/^next year,? (.+)$/i))&&WF_IF_VERB.test(m[1]))return make("","Next year",m[1],{k:"month",m:0});
 /* in 3 months …, next spring … */
 const N="(\\d+|a|one|two|three|four|five|six|seven|eight|nine|ten|twelve) (months?|years?)",at=(n,w)=>({k:"turn",at:s.date.turn+Math.max(1,Math.round((wfIfNumber(n.toLowerCase())||1)*(/^year/i.test(w)?12:1)))}),SE="(?:in|next|this|in the|when it is) (?:next )?(spring|summer|autumn|fall|winter|"+monthNames.map(x=>x.toLowerCase()).join("|")+")";
 if((m=raw.match(new RegExp("^(?:in|after) "+N+"(?: from now)?,? (.+)$","i")))&&WF_IF_VERB.test(m[3]))return make("","In "+m[1]+" "+m[2],m[3],at(m[1],m[2]));
 if((m=raw.match(new RegExp("^"+SE+",? (.+)$","i")))&&WF_IF_VERB.test(m[2]))return make("",raw.slice(0,raw.length-m[2].length).replace(/[,\s]+$/,""),m[2],{k:"month",m:wfIfMonthNo(m[1].toLowerCase())});
 if((m=raw.match(new RegExp("^(.+?) in "+N+"(?: from now|(?:'s?)? time)?$","i")))&&WF_IF_VERB.test(m[1])&&!/\b(?:pay|peace|back|return|owe|over|within|truce|pact|oath)\b/i.test(m[1]))return make("","In "+m[2]+" "+m[3],m[1],at(m[2],m[3]));
 /* if …, …  /  when … do …  /  do … if … */
 if(m=raw.match(WF_IF_LEAD)){const lead=m[1],rest=m[2],every=/^(?:whenever|every time|each time)$/i.test(lead);let c=null,k=rest.match(/^(.+?)(?:\s*,\s*(?:then\s+)?|\s+then\s+)(.+)$/i);
  if(k)c=wfIfCondition(k[1],F);
  if(!c){const w=rest.split(/\s+/);for(let i=2;i<w.length;i++){const a=w.slice(0,i).join(" ").replace(/,$/,""),b=w.slice(i).join(" ");if(!WF_IF_VERB.test(b))continue;const d=wfIfCondition(a,F);if(d){c=d;k=[0,a,b];break}}}
  if(c)return {...make(lead,k[1],k[2].replace(/^then\s+/i,""),c),again:every};
  return k&&/^(?:if|when|once|as soon as|in case|whenever)$/i.test(lead)?{unclear:true,act:k[2],verb:WF_IF_VERB.test(k[2])}:null}
 if((m=raw.match(/^(.+?),? (if|when|once|as soon as|whenever|the moment) (.+)$/i))&&WF_IF_VERB.test(m[1])&&!/^(?:tell|let|remind|stop|warn|ask|wait|order)\b/i.test(m[1])&&!/\b(?:threaten|promise|say|swear)\b/i.test(m[1])){const c=wfIfCondition(m[3],F);if(c)return make(m[2],m[3],m[1],c)}
 return null}
function wfIfPlan(text,where){const r=wfIfRead(text);if(!r)return null;const s=gameState,P=s.playerNation;
 if(r.unclear){const base=wfAncientRulesInterpret(text,wfAncientFacts(s));if(base?.orders?.some(o=>o.type==="set_policy")||!r.verb&&!/I can only set a condition/.test(base?.question||""))return null;
  return wfIfAsk(where,text,"I can not watch for that. I can wait for an attack, a war or a peace, the death of a ruler, the fall of a land, a season, a number of months, or an amount of silver, grain or levy. For example: “If "+wfShort(Object.keys(s.nations).find(x=>x!==P)||P)+" attacks us, raise the levy”. Or do it now?",[{label:"Do it now: "+r.act,text:r.act}])}
 const c=r.c;
 /* an attack on us by a named land that is at peace with us: the older order for that is kept where it reads the words */
 if(c.k==="war"&&c.b===P&&!(c.a&&wfAtWar(s,c.a,P))){const o=wfAncientRulesInterpret(text,wfAncientFacts(s));if(o?.orders?.length&&o.orders.every(x=>x.type==="set_policy"))return null}
 if(c.k==="war"&&c.a===P)return null;
 if(c.k==="war"&&c.a&&c.b&&wfAtWar(s,c.a,c.b)&&(c.b!==P||wfIfMarches(s,c.a,c.b)))return wfIfAsk(where,text,wfAncientCap(wfTheShort(c.a))+(wfWorldPlural(c.a)?" are":" is")+" at war with "+(c.b===P?"us":wfTheShort(c.b))+" already. Do it now?",[{label:"Do it now",text:wfIfPronouns(r.act,c)}]);
 if(c.k==="peace"&&!wfAtWar(s,c.a,c.b)||c.k==="calm"&&!s.nations[P].diplomacy.atWarWith.length)return wfIfAsk(where,text,"There is no such war now. Do it at once?",[{label:"Do it now",text:r.act}]);
 if(c.k==="falls"){c.was=s.nations[c.a].governedBy||null;c.lord=s.nations[c.a].overlord||null}
 if(/^(have|rel|stronger|home)$/.test(c.k)&&wfIfTrue(s,c,{sinceTurn:s.date.turn}))return wfIfAsk(where,text,"That is so already. Do it now?",[{label:"Do it now",text:r.act}]);
 const act=wfIfPronouns(r.act,c),got=wfIfOrders(wfIfWorld(c),act);
 if(!got.orders.length&&(!got.question||/^(?:I couldn't turn|There is no fixed rule)/.test(got.question)))return wfIfAsk(where,text,"I can wait for that, but not carry out “"+act+"” by itself when it comes. Which order should be given then? For example “raise the levy”, “send envoys” or “march”.");
 if(!got.orders.length)return wfIfAsk(where,text,"I can wait for that, but the order itself is not clear yet. "+(got.question||"What should happen then?"),(got.choices||[]).filter(x=>x?.text&&!/\?$/.test(x.text)&&!/^(?:Do it:|Ask the advisor)/.test(x.label||"")).slice(0,3).map(x=>({label:x.label,text:r.say.slice(0,r.say.indexOf(": "))+", "+x.text.charAt(0).toLowerCase()+x.text.slice(1)})));
 const cond=r.again&&c.k!=="every"?{...c,again:1}:c,o=wfAncientFinishOrder({type:"set_policy",policy:{kind:"plan",cond,text:act,say:r.say}});
 const plan={where,text,talk:false,engine:"rules",offline:false,note:"",question:null,choices:null,offers:[],notUnderstood:[],reply:"",rejected:[],orders:[o],removed:[],fixes:[],advice:["It waits for its moment and is then carried out as: "+got.orders.map(x=>x.label).join("; ")+"."+(got.question?" One part is not clear yet: "+got.question:"")]};
 return wfAncientPlanCheck(plan)}
const WFIfMakePlan=wfAncientMakePlan;wfAncientMakePlan=async function(text,where){if(!String(where||"").startsWith("chat:")){let p=null;try{p=wfIfPlan(text,where)}catch(e){console.warn("ifthen",e)}if(p)return p;text=String(text||"").replace(/^\s*(?:please )?if (?:possible|you can|we can|we can afford it|it is possible)\s*,?\s*(?=\S)/i,"")}return WFIfMakePlan(text,where)};
