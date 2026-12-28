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
