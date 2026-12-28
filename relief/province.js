/* G329 (relief/province.js): a governor sent by Rome or Constantinople does not make treaties of his own. "Cyrene offers Egypt an oath of peace: it fears your levy" was wrong for a Roman province.
   He may still trade, send gifts and defend himself; alliances, oaths of peace, demands and wars are for the power that sent him. A player who leads a province is free. Game rule, no AI. */
function wfProvinceOf(s,id){const n=s?.nations?.[id];if(!n||id===s.playerNation)return null;const m=/^(Roman|Byzantine) governors?\b/.exec(String(n.government?.leader||""));
 /* G357: in 1560 the governors and viceroys of Philip II and of Portugal are in the same place: Milan does not offer Spain a treaty */
 if(!m)return WFScenarioKey==="samurai"&&n.overlord&&s.nations[n.overlord]&&!wfAtWar(s,n.overlord,id)&&/\b(?:governor|governess|viceroys?)\b|^Captain of/i.test(String(n.government?.leader||""))?n.overlord:null;
 const home=m[1]==="Roman"?"ROM":"BYZ";return s.nations[home]&&home!==id&&(n.overlord===home||m[1]==="Byzantine"&&!n.overlord)&&!wfAtWar(s,home,id)?home:null}
const WF_PROVINCE_NO=o=>o?.type==="propose_pact"||o?.type==="propose_treaty"&&o.treatyType==="alliance";
const WFProvinceCheck=wfAncientCheckOrder;wfAncientCheckOrder=function(s,id,o,r){
 if(WF_PROVINCE_NO(o)||["declare_war","demand_tribute","send_demand"].includes(o?.type)){const own=wfProvinceOf(s,id);if(own)return wfShort(id)+" is ruled by a governor of "+wfShort(own)+", who makes no wars or treaties of his own."}
 if(o?.type==="propose_treaty"&&o.treatyType==="trade"&&id!==s.playerNation&&WFScenarioKey==="samurai"&&wfProvinceOf(s,id)===o.targetNation)return wfShort(id)+" already trades under "+wfShort(o.targetNation)+", whose governor rules there.";
 if(WF_PROVINCE_NO(o)){const h=wfProvinceOf(s,o.targetNation);if(h)return wfAncientCap(wfTheShort(o.targetNation))+(wfWorldPlural(o.targetNation)?" are":" is")+" ruled by a governor, and only "+(h===id?"you can":wfShort(h)+" can")+" make treaties for "+(wfWorldPlural(o.targetNation)?"them":"it")+"."+(h===id?"":" Turn to "+wfTheShort(h)+".")+" Trade and gifts are possible."}
 return WFProvinceCheck(s,id,o,r)};
/* a choice that is offered must be possible: no oath or alliance with a governor among the answers to a question */
const WFProvincePlan=wfAncientMakePlan;wfAncientMakePlan=async function(...a){const pl=await WFProvincePlan(...a);if(!pl?.choices?.length)return pl;const F=wfAncientFacts(gameState),of=c=>{const t=String(c?.text||"");return /\b(?:oath|pact|alliance|ally)\b/i.test(t)&&/\bwith\b/i.test(t)?wfAncientFindTargetF(wfAncientNorm(t),F):null},left=pl.choices.filter(c=>{const x=of(c);return !x||!wfProvinceOf(gameState,x)});
 if(left.length!==pl.choices.length){const x=pl.choices.map(of).find(y=>y&&wfProvinceOf(gameState,y)),trade="Propose trade with "+wfShort(x);if(left.length<2&&!left.some(c=>c.text===trade))left.push({label:trade,text:trade});pl.choices=left}return pl};

/* G363: history first. Playing the Danes, the Great Army stormed York in July 866, although the card of November says that it only now rides there; in other games Rome fought Parthia or the Samnites years too soon.
   Two lands whose war has a date in the list of events do not begin it on their own in the three years before, nor demand anything, nor swear an alliance that would keep it from coming. Only between two lands that nobody plays;
   once the player has changed something and the event no longer fits, the rule is gone. And a land that hates you (-20 or lower) sends no gifts. */
const WF_NOT_YET=36;
function wfNotYet(s,a,b){if(typeof WFScenarioKey==="undefined"||WFScenarioKey==="sumer"||a===s.playerNation||b===s.playerNation||!Array.isArray(WF_ANCIENT.history))return null;const now=s.date.year*12+s.date.month;
 return WF_ANCIENT.history.concat(WF_WORLD_HISTORY).find(e=>{if(!e.war||s.historyDone?.[e.id])return false;const d=e.year*12+e.month-now;if(d<=0||d>WF_NOT_YET)return false;const {A,B}=e.war;return (A.includes(a)&&B.includes(b)||A.includes(b)&&B.includes(a))&&!(e.notPlayer||[]).includes(s.playerNation)&&(e.requires?.exists||[]).every(x=>s.nations[x]?.economy&&!s.nations[x].governedBy)})||null}
const WFNotYetCheck=wfAncientCheckOrder;wfAncientCheckOrder=function(s,id,o,r){const t=o?.targetNation;
 if(t&&id!==s.playerNation){
  if((["declare_war","demand_tribute","send_demand"].includes(o.type)||o.type==="propose_treaty"&&o.treatyType==="alliance")&&!wfAtWar(s,id,t)&&wfNotYet(s,id,t))return wfShort(id)+" and "+wfShort(t)+" have a quarrel that history dates: not yet.";
  if(o.type==="improve_relations"&&t===s.playerNation&&typeof WFScenarioKey!=="undefined"&&WFScenarioKey!=="sumer"&&wfRel(s,id,t)<=-20)return wfShort(id)+" sends no gifts to "+wfShort(t)+" while the grudge is this deep."}
 return WFNotYetCheck(s,id,o,r)};
const WFNotYetAlly=wfAncientAllyDecision;wfAncientAllyDecision=function(s,ally,caller,enemy,defensive){if(caller!==s.playerNation&&!wfAtWar(s,ally,enemy)&&wfNotYet(s,ally,enemy))return {join:false,why:["it keeps out of this war and watches its own border with "+wfShort(enemy)]};return WFNotYetAlly(s,ally,caller,enemy,defensive)};
