/* G274 (relief/swap.js): swapping goods with another land: "10 grain for 3 silver", "buy 2 timber from Mercia", "I give 5 silver, you give 15 grain".
   Until now such an offer was not understood, or became a trade agreement. The other land weighs what it gets against what it gives (game values), how it feels about you and what it can spare;
   when it would say no, it names the price it would take. Rules only, no AI, no cost. Loaded after voice.js and advise.js. */
const WF_SWAP={
 /* silver a unit is worth to the land that gives it away, and to the land that receives it. Grain: the price between partners (0.25), and the merchants' half of that when the stores are full. Timber and metal: what the traders ask (3 silver). */
 give:{grain:.25,silver:1,timber:3,copper:3},get:{grain:.2,silver:1,timber:2.4,copper:2.4},hungry:.4,full:.125,
 friend:1.1,friendAt:50,coldAt:-10,most:200,warm:2};
const wfSwapWord=k=>k==="copper"?wfMetal():k,wfSwapNum=v=>wfFmt(v,v%1?1:0),wfSwapUp=v=>Math.ceil(v*2-1e-6)/2;
/* what a land can part with */
function wfSwapSpare(s,id,k){const e=s.nations[id].economy,f=wfAncientForecast(s,id);if(k==="grain"){const safe=Math.max(0,f.beforeHarvest);return Math.floor(Math.min(e.grain,Math.max(safe,f.cover>=3&&wfRel(s,id,s.playerNation)>=10?e.grain*.1:0)))}return Math.floor(Math.max(0,(Number(e[k])||0)-1))}
/* would X take `a` of k from P and give `b` of j for it? {ok, why, need: what it would want instead} */
function wfSwapWeigh(s,P,X,k,a,j,b){const f=wfAncientForecast(s,X),rel=wfRel(s,X,P),e=s.nations[X].economy;
 if(wfAtWar(s,P,X))return {ok:false,why:"you are at war with each other"};if(rel<WF_SWAP.coldAt)return {ok:false,why:"relations are too cold ("+Math.round(rel)+"; it takes "+WF_SWAP.coldAt+" or better)"};
 const sp=wfSwapSpare(s,X,j);if(b>sp+1e-9)return {ok:false,spare:sp,why:sp>=1?"it can spare only "+wfSwapNum(sp)+" "+wfSwapWord(j):"it has no "+wfSwapWord(j)+" to spare"};
 const hungry=(e.lastShortfall||0)>0||f.beforeHarvest<0,worth=k==="grain"?(hungry?WF_SWAP.hungry:f.beforeHarvest>e.grain*.5?WF_SWAP.full:WF_SWAP.get.grain):WF_SWAP.get[k],kind=rel>=WF_SWAP.friendAt||wfAllied(s,X,P)?WF_SWAP.friend:1,ask=b*WF_SWAP.give[j],need=wfSwapUp(ask/(worth*kind));
 return a*worth*kind>=ask-1e-9?{ok:true,need,hungry}:{ok:false,need,why:"it wants "+wfSwapNum(need)+" "+wfSwapWord(k)+" for that"}}
function wfSwapApply(s,n,t,o,record){const k=o.kind,j=o.want.kind,a=Number(o.amount),b=Number(o.want.amount),P=n.id,X=t.id,w=wfSwapWeigh(s,P,X,k,a,j,b),me=wfShort(P),A=wfSwapNum(a)+" "+wfSwapWord(k),B=wfSwapNum(b)+" "+wfSwapWord(j);
 if(!w.ok){n.economy[k]=(n.economy[k]||0)+a;record(t.name+" turns down the swap of "+A+" for "+B+": "+w.why+". The goods come home.",P,null,"diplomacy",[P,X],{headline:wfShort(X)+" turns down a swap"});return}
 t.economy[k]=(t.economy[k]||0)+a;t.economy[j]-=b;n.economy[j]=(n.economy[j]||0)+b;
 t.diplomacy.relations[P]=clamp(wfRel(s,X,P)+WF_SWAP.warm,-100,100);n.diplomacy.relations[X]=clamp(wfRel(s,P,X)+WF_SWAP.warm,-100,100);
 wfAncientLedgerAdd(s,"gift",[P,X],me+" swaps "+A+" for "+B+" with "+wfShort(X),{status:"kept",note:"Delivered on both sides."});
 record(n.name+" and "+t.name+" swap goods: "+A+" for "+B+". Both sides keep their word, and relations rise by "+WF_SWAP.warm+".",P,null,"economy",[P,X],{headline:me+" swaps "+A+" for "+B+" with "+wfShort(X)})}
const WFSwapCost=wfAncientOrderCost;wfAncientOrderCost=function(o,id,s=gameState){const c=WFSwapCost(o,id,s);if(o?.type==="swap_goods"&&o.kind in WF_SWAP.give)c[o.kind]+=Math.max(0,Number(o.amount)||0);return c};
const WFSwapCheck=wfAncientCheckOrder;wfAncientCheckOrder=function(s,id,o,r){if(o?.type==="swap_goods"){const k=o.kind,j=o.want?.kind,a=Number(o.amount),b=Number(o.want?.amount),t=s.nations[o.targetNation];
  if(!(k in WF_SWAP.give)||!(j in WF_SWAP.give)||k===j)return "A swap needs two different goods: grain, silver, timber or "+wfMetal()+".";if(!(a>=.5&&b>=.5&&a<=WF_SWAP.most&&b<=WF_SWAP.most))return "Say how much of each, up to "+WF_SWAP.most+".";
  if(t&&t.id!==id&&(wfAtWar(s,id,t.id)||(r?.wars||[]).includes(t.id)))return "You are at war with "+t.name+". Make peace first.";if((r?.proposals||[]).includes("swap:"+o.targetNation))return "A swap with "+t.name+" is already in this month's orders."}return WFSwapCheck(s,id,o,r)};
const WFSwapReserve=wfAncientReserve;wfAncientReserve=function(r,o,id,s=gameState){WFSwapReserve(r,o,id,s);if(o.type==="swap_goods")r.proposals.push("swap:"+o.targetNation)};
const WFSwapFinish=wfAncientFinishOrder;wfAncientFinishOrder=function(o,s=gameState){const c=WFSwapFinish(o,s);if(o.type==="swap_goods"&&o.want){c.label="Swap "+wfSwapNum(Number(o.amount))+" "+wfSwapWord(o.kind)+" for "+wfSwapNum(Number(o.want.amount))+" "+wfSwapWord(o.want.kind)+" with "+wfAncientPolityName(o.targetNation);c.explanation="Both sides hand over their goods when time advances. If "+wfAncientPolityName(o.targetNation)+" says no after all, yours come home."}return c};
const WFSwapEffect=wfAncientOrderEffect;wfAncientOrderEffect=function(o,prior){const r=WFSwapEffect(o,...(prior?[prior]:[]));if(o.type==="swap_goods"&&!r.err){const w=wfSwapWeigh(gameState,gameState.playerNation,o.targetNation,o.kind,Number(o.amount),o.want.kind,Number(o.want.amount));r.lines.splice(1,0,"You get "+wfSwapNum(Number(o.want.amount))+" "+wfSwapWord(o.want.kind)+".");if(!w.ok)r.warn.push(wfShort(o.targetNation)+" will probably refuse: "+w.why+".")}return r};
/* reading the words */
const WF_SWAP_GOODS="(grain|wheat|barley|corn|rice|food|silver|gold|coins?|money|timber|wood|logs|copper|iron|bronze|metal)",WF_SWAP_N="(\\d+(?:\\.\\d+)?|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty)",WF_SWAP_U="(?: (?:units?|measures?|loads?|bags?|sacks?|carts?|pieces?|coins?|bars?))?(?: of)? ";
const wfSwapKind=w=>/grain|wheat|barley|corn|rice|food/.test(w)?"grain":/silver|gold|coin|money/.test(w)?"silver":/timber|wood|log/.test(w)?"timber":"copper",
 wfSwapN=w=>Number(w)||({a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50})[w]||0;
function wfSwapRead(text,F){const s=gameState,P=s.playerNation,q=" "+String(text||"").toLowerCase().replace(/[’‘]/g,"'").replace(/[?!,;]+|\.(?!\d)/g," ").replace(/\s+/g," ").trim()+" ",G=WF_SWAP_N+WF_SWAP_U+WF_SWAP_GOODS,talk=F?.chatWith||null;
 if(!/\d|\b(?:an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|fifty)\b/.test(q)||/\b(peace|tribute|every|each|per|if|when|unless|month|months|year|attack|war|march|alliance|gift|free|demand|or else)\b/.test(q))return null;
 let m,g=null,h=null;const two=new RegExp(G+"(?: [a-z' -]{0,40}?)? (?:for|in (?:return|exchange) for|against) (?:your |their |some )?"+G+"\\b"),each=new RegExp("\\b(?:i|we)(?:'ll| will| would| can| could)? (?:give|send|offer|pay)(?: you| them)? "+G+" .{0,24}?\\b(?:you|they|he|she)(?:'ll| will| would| can)? (?:give|send|pay)(?: me| us)? "+G+"\\b"),each2=new RegExp("\\b(?:you|they)(?:'ll| will| would)? (?:give|send|pay)(?: me| us)? "+G+" .{0,24}?\\b(?:i|we)(?:'ll| will| would)? (?:give|send|pay)(?: you| them)? "+G+"\\b"),one=new RegExp("\\b(buy|purchase|sell)(?: (?:you|me|us|them|to [a-z' ]{2,24}?))? "+G+"\\b");
 const wantFirst=/\b(buy|purchase|get|want|need|like|give (?:me|us)|send (?:me|us)|sell (?:me|us)|ask|receive|have your)\b/.test(q)&&!/\b(give|sell|offer|send) (?:you|them|to)\b|\bwant to (?:sell|give|swap|trade|exchange|offer)\b/.test(q);
 if((m=q.match(each))){g=[wfSwapKind(m[2]),wfSwapN(m[1])];h=[wfSwapKind(m[4]),wfSwapN(m[3])]}
 else if((m=q.match(each2))){h=[wfSwapKind(m[2]),wfSwapN(m[1])];g=[wfSwapKind(m[4]),wfSwapN(m[3])]}
 else if((m=q.match(two))){const a=[wfSwapKind(m[2]),wfSwapN(m[1])],b=[wfSwapKind(m[4]),wfSwapN(m[3])];[g,h]=wantFirst?[b,a]:[a,b]}
 else if((m=q.match(one))){const b=[wfSwapKind(m[3]),wfSwapN(m[2])];if(b[0]==="silver")return null;const mine=m[1]==="sell"&&!/\bsell (?:me|us)\b/.test(q);if(mine)g=b;else h=b;if(!talk&&!/\b(?:to|from|with)\b/.test(q))return null}
 else return null;
 if(g&&h&&(g[0]===h[0]||!g[1]||!h[1]))return null;
 const found=wfAncientFindTargetF(wfAncientNorm(q),F),X=found&&found!==P&&s.nations[found]?found:talk,out=(o,x)=>({orders:o,notUnderstood:[],question:null,choices:[],advice:[],...(x||{})}),say=(a,b)=>"swap "+wfSwapNum(a[1])+" "+wfSwapWord(a[0])+" for "+wfSwapNum(b[1])+" "+wfSwapWord(b[0]);
 if(!X){if(!(g&&h))return null;/* "to the merchants": the older orders do that */if(/\b(merchants?|traders?)\b/.test(q))return null;
  const L=wfAncientNeighbourIds(s,P).concat((s.nations[P].ai?.partners||[])).filter((x,i,a)=>a.indexOf(x)===i&&s.nations[x]?.economy&&!wfAtWar(s,x,P)&&wfRel(s,x,P)>=WF_SWAP.coldAt),yes=L.filter(x=>wfSwapWeigh(s,P,x,g[0],g[1],h[0],h[1]).ok),S=(yes.length?yes:L).sort((a,b)=>wfRel(s,b,P)-wfRel(s,a,P)).slice(0,3);
  return out([],{question:S.length?"With which land?"+(yes.length?" These would take it:":" Nobody near you would take exactly that; you can ask them for their price:"):"No land near you is friendly enough for a swap. Send envoys first.",choices:S.map(x=>({label:wfAncientCap(wfTheShort(x)),text:say(g,h)+" with "+wfShort(x)}))})}
 const N=wfAncientCap(wfTheShort(X)),pl=wfWorldPlural(X)&&!talk;
 /* only one side named: ask the price */
 if(!g||!h){const base=wfSwapWeigh(s,P,X,g?g[0]:"silver",g?g[1]:0,h?h[0]:"silver",h?h[1]:1);if(/war|cold|spare/.test(base.why||"")&&!(g&&/spare/.test(base.why)))return out([],{question:N+" will not swap now: "+base.why+".",choices:h&&base.spare>=1?[{label:"Buy "+wfSwapNum(base.spare)+" "+wfSwapWord(h[0]),text:"buy "+wfSwapNum(base.spare)+" "+wfSwapWord(h[0])+" from "+wfShort(X)}]:[],swap:{X,no:base}});
  if(h){g=["silver",wfSwapWeigh(s,P,X,"silver",0,h[0],h[1]).need]}else{let v=0;const sp=wfSwapSpare(s,X,"silver");while(v+.5<=sp&&wfSwapWeigh(s,P,X,g[0],g[1],"silver",v+.5).ok)v+=.5;if(!v)return out([],{question:N+" would not give even half a silver for "+wfSwapNum(g[1])+" "+wfSwapWord(g[0])+". Offer more, or sell it to the traders.",choices:[],swap:{X,no:{why:"little"}}});h=["silver",v]}}
 const w=wfSwapWeigh(s,P,X,g[0],g[1],h[0],h[1]),order={type:"swap_goods",targetNation:X,kind:g[0],amount:g[1],want:{kind:h[0],amount:h[1]}};
 if(w.ok)return out([order]);
 const c=[];if(w.need&&w.need<=WF_SWAP.most)c.push({label:"Offer "+wfSwapNum(w.need)+" "+wfSwapWord(g[0]),text:say([g[0],w.need],h)+" with "+wfShort(X)});if(w.spare>=1){const n2=wfSwapWeigh(s,P,X,g[0],0,h[0],w.spare).need;if(n2)c.push({label:"Take "+wfSwapNum(w.spare)+" "+wfSwapWord(h[0])+" for "+wfSwapNum(n2)+" "+wfSwapWord(g[0]),text:say([g[0],n2],[h[0],w.spare])+" with "+wfShort(X)})}
 if(!c.length&&/cold/.test(w.why))c.push({label:"Send envoys with gifts",text:"Send envoys to "+wfShort(X)});
 return out([],{question:N+" would say no to "+wfSwapNum(g[1])+" "+wfSwapWord(g[0])+" for "+wfSwapNum(h[1])+" "+wfSwapWord(h[0])+": "+w.why+".",choices:c,swap:{X,no:w}})}
const WFSwapRules=wfAncientRulesInterpret;wfAncientRulesInterpret=function(text,F){let r=null;try{r=wfSwapRead(text,F)}catch(e){console.warn("swap",e)}return r||WFSwapRules(text,F)};
/* with the AI on, a swap is still read here: it costs no call, and the Worker's order list stays as it is */
const WFSwapInterpret=wfAncientInterpret;wfAncientInterpret=async function(text,opts={}){let r=null;try{r=wfSwapRead(text,wfAncientFacts(gameState,opts))}catch(e){console.warn("swap",e)}return r?{...r,engine:"rules",offline:false,note:null,understood:null,rejected:[]}:WFSwapInterpret(text,opts)};
/* the ruler answers in their own words */
const WFSwapReply=wfAncientChatReply;wfAncientChatReply=function(id,plan){const r=WFSwapReply(id,plan),o=(plan?.checked||[]).find(x=>!x.err&&x.order.type==="swap_goods"&&x.order.targetNation===id)?.order;if(/does not answer/.test(r))return r;
 if(o)return "Agreed: "+wfSwapNum(Number(o.amount))+" "+wfSwapWord(o.kind)+" from you, and "+wfSwapNum(Number(o.want.amount))+" "+wfSwapWord(o.want.kind)+" from us. Confirm it below, and the carts will leave when the month turns.";
 if(plan?.question&&/ would say no to .+: it wants /.test(plan.question))return "For that we want "+plan.question.match(/it wants (.+) for that/)[1]+". Not less.";
 const no=plan?.question?.match(/ (?:would say no to|will not swap now)[^]*?: (it can spare only|it has no|relations are too cold|you are at war)(.*)$/);
 if(no)return no[1]==="it can spare only"?"We can spare only"+no[2]+" We have people of our own to think of.":no[1]==="it has no"?"We have no"+no[2].replace(/ to spare/," to spare ourselves"):no[1]==="you are at war"?"Trade, in the middle of a war? Make peace with us first, and then bring your carts.":"We do not trade with people we do not trust. Send envoys first, and let us get to know each other.";
 return r};
