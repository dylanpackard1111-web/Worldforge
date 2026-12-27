/* G301: a land that pays tribute, or a province, is defended by its lord. The game's own nations always respected that (wfAncientProtected), but the player could attack Roman Syria and Rome looked on.
   Only wars the player starts are touched: wars between others follow their own rules and the dated events. */
function wfLordOf(s,t){const n=s.nations[t],l=n?.governedBy||n?.overlord;return l&&l!==t&&s.nations[l]?.economy?l:null}
/* Would the lord of land t fight player P for it? null = there is no lord to ask. */
function wfLordDecision(s,t,P){const L=wfLordOf(s,t);if(!L||L===P||wfAtWar(s,L,P)||s.nations[P].overlord===L||s.nations[P].governedBy)return null;const n=s.nations[L],the=wfTheShort(L),why=[],many=wfWorldPlural(L);
 if(wfAllied(s,L,P))return {lord:L,join:false,why:[many?"they are your ally":"it is your ally"]};
 if(Number(n.stats?.stability)<30)why.push((many?"their":"its")+" own land is close to revolt (stability "+Math.round(n.stats.stability)+")");
 if(wfAncientForecast(s,L).cover<1)why.push((many?"their":"its")+" storehouses are empty");
 return why.length?{lord:L,join:false,why}:{lord:L,join:true,why:[wfTheShort(t)+(wfWorldPlural(t)?" pay ":" pays ")+(many?"them":"it")+" tribute and "+(wfWorldPlural(t)?"stand":"stands")+" under "+(many?"their":"its")+" protection"]}}
const WFLordStart=wfAncientStartWar;wfAncientStartWar=function(s,att,def,reason,record,goal){const d=att===s.playerNation?wfLordDecision(s,def,att):null,w=WFLordStart(s,att,def,reason,record,goal);
 if(!d||!s.nations[d.lord]||wfAncientSide(w,d.lord))return w;const L=d.lord,rel=v=>{s.nations[L].diplomacy.relations[att]=clamp(wfRel(s,L,att)-v,-100,100)};
 if(d.join&&!wfAllied(s,L,att)){s.truces=(s.truces||[]).filter(x=>!(x.a===L&&x.b===att||x.a===att&&x.b===L));wfAncientJoinWar(s,w,L,"B",record,d.why);rel(20)}
 else{rel(d.join?20:30);record(s.nations[L].name+(wfWorldPlural(L)?" do":" does")+" not come to the defence of "+s.nations[def].name+", but will not forget the attack.",L,null,"war",[L,att,def],{headline:wfAncientCap(wfTheShort(L))+(wfWorldPlural(L)?" stay":" stays")+" out of the war",why:d.why.map(x=>"The reason: "+x+".")})}
 return w};
const WFLordAdvice=wfAncientMilitaryAdvice;wfAncientMilitaryAdvice=function(orders,s=gameState,offers=null){const out=WFLordAdvice(orders,s,offers),P=s.playerNation;
 for(const o of orders){if(o.type!=="declare_war"||!s.nations[o.targetNation])continue;const t=o.targetNation,d=wfLordDecision(s,t,P);if(!d)continue;const L=d.lord,lv=wfAncientFieldPower(s,L,{}),me=wfAncientFieldPower(s,P,{});
  out.unshift(d.join?"⚠ "+wfAncientCap(wfTheShort(t))+(wfWorldPlural(t)?" belong":" belongs")+" to "+wfTheShort(L)+": attacking "+(wfWorldPlural(t)?"them":"it")+" means war with "+wfTheShort(L)+" as well (strength "+wfFmt(lv)+" against your "+wfFmt(me)+").":wfAncientCap(wfTheShort(L))+", lord of "+wfTheShort(t)+", would likely stay out: "+d.why.join("; ")+".")}
 return out};
