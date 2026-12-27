/* G246: everyday orders of the newer periods that the general parser missed or read wrongly (relief/words.js). It looks at an order first; what it does
   not know goes on to the parser as before. Two kinds of rule: `say` writes the order again in words the parser knows, `act` gives an order of its own.
   Only the game's ordinary orders are used, with their ordinary costs and effects. */
const wfWordsAct=(title,category,scale,advice,targetNation)=>({orders:[{type:"custom_action",title,category,scale,...(targetNation?{targetNation}:{})}],notUnderstood:[],question:null,choices:[],advice:advice?[advice]:[]});
const wfWordsAsk=(question,choices,advice)=>({orders:[],notUnderstood:[],question,choices:(choices||[]).map(t=>Array.isArray(t)?{label:t[0],text:t[1]}:{label:t,text:t}),advice:advice?[advice]:[]});
const WF_WORDS={
 any:[
  [/^(?:please )?(?:name|choose|appoint|pick) (?:an?|my|our|the) (?:heir|successor)$/,()=>wfWordsAsk("Who shall be your heir? Write “make”, the name, and “my heir”.")],
  [/^(?:please )?(?:open (?:talks|negotiations)|negotiate|parley|hold talks|start talks) with (.+)$/,(m,c)=>c.t?c.say((c.war?"Make peace with ":"Send envoys to ")+c.name):null],
  [/\b(?:take|demand|ask for|get|seize|hold|receive|exchange)\b.*\bhostages?\b.*\b(?:from|with)\b/,(m,c)=>c.t&&!c.war?wfWordsAct("Hostages from "+c.short+" as a pledge","diplomacy","medium","Understood: hostages were given to bind an agreement. It is read as a pledge that raises relations.",c.t):null],
  [/^(?:please )?(?:hold|stage|organi[sz]e|celebrate|give) (?:the |great |some )?(games|a feast|feasts|a festival|races)\b.*\bin honou?r of (?:the )?(.+)$/,(m)=>wfWordsAct(wfAncientCap(m[1])+" in honour of "+m.raw(2),"religion","medium")],
  /* a named leader is sent (the levy goes, and the leader can be given command); another land is asked, not ordered */
  [/^(?:please )?(?:send|order|tell|let) (?!the |our |my |an? |envoys?|men|troops|silver|gold|grain|food|gifts?|ships?|spies|word|help|ninjas?|shinobi)(\p{L}+(?: (?!to )\p{L}+)?) (?:to )?(take|capture|storm|seize|attack|besiege|conquer) (.+)$/u,(m,c)=>{const who=m.raw(1),x=c.find(m[1]),y=c.find(m[3]);if(x){if(x===c.P||!y||y===x||y===c.P)return null;
    if(wfAllied(c.s,c.P,x)&&wfAtWar(c.s,c.P,y))return {orders:[{type:"call_to_arms",ally:x,targetNation:y}],notUnderstood:[],question:null,choices:[],advice:[]};
    return wfWordsAsk(wfAncientCap(wfTheShort(x))+" can only be asked, not ordered. An ally can be called to a war that you are fighting yourself. What should we do?",wfAllied(c.s,c.P,x)?["Declare war on "+wfShort(y)]:["Propose an alliance with "+wfShort(x),(wfAtWar(c.s,c.P,y)?"March on ":"Declare war on ")+wfShort(y)])}
   return c.say(y&&y!==c.P&&m[2]!=="besiege"?"Attack "+wfShort(y):m[2]+" "+m.raw(3),c.s.nations[c.P].general?.name===who?"":who+" may lead it: write “appoint "+who+" as general”.")}]],
 samurai:[
  [/^(?:please )?(?:train|drill)\b.*\b(?:ashigaru|spears?|spearmen|pikes?|soldiers|foot)\b/,(m,c)=>c.say("Drill the levy")],
  [/\b(?:make|proclaim|install|appoint|restore)\b.*\byoshiaki\b.*\bshogun\b/,()=>gameState.date.year<1565?wfWordsAsk("Yoshiteru is shogun, and his brother Yoshiaki is still a monk in Nara. In history Nobunaga brought Yoshiaki to Kyoto as shogun in 1568. What should we do now?",["Send envoys to Kyoto","March on Kyoto"]):null],
  [/\b(?:free|open)\b.*\bmarkets?\b|\brakuichi\b|\bguilds?\b.*\b(?:end|abolish|break)|\b(?:abolish|end|break)\b.*\bguilds?\b/,()=>wfWordsAct("Free markets without guild dues","economy","medium","Nobunaga gave the market town of Kanō below Gifu this freedom in 1567.")],
  [/\b(?:abolish|remove|end|close|tear down|scrap)\b.*\b(?:toll|barrier|checkpoint)s?\b/,()=>wfWordsAct("Open roads without toll barriers","economy","medium","Nobunaga did away with the barriers in the lands he held from 1568.")],
  [/\b(?:survey|measure|register)\b.*\b(?:land|lands|fields?|paddies|province|villages)\b|\bkenchi\b/,()=>wfWordsAct("A survey of the fields","economy","medium","Lords asked villages for such reports in these years; Hideyoshi measured the whole country from 1582 on.")],
  [/\b(?:burn|attack|destroy|storm|take|raze)\b.*\b(?:hiei|enryaku-?ji)\b/,()=>wfWordsAsk("Mount Hiei is a temple mountain above Kyoto, not a separate power in this game, so it can not be attacked by itself. In history Nobunaga burned it in 1571, after its monks had sheltered the Asakura and the Azai. What should we do?",["March on Kyoto","Send envoys to Kyoto"])],
  [/\b(?:ninjas?|shinobi)\b.*\b(?:spy|spies|watch|scout|listen|learn|find out)\b/,(m,c)=>c.t?c.say("Spy on "+c.name):null],
  [/^(?:please )?promote (?!.*\bto\b)(.+)$/,(m,c)=>c.find(m[1])?null:c.say("Appoint "+m.raw(1).split(" ").pop()+" as general","Read as giving "+m.raw(1)+" command of the levy.")]],
 caesar:[
  [/\b(?:raise|recruit|levy|enrol|enlist|form|call up)\b.*\blegions?\b/,(m,c)=>c.say(m.input.replace(/\b(?:new |fresh |more )*legions?\b/,"levy units"),"Legions count as levy units in this game.")],
  [/\b(?:send|order|tell|let)\b.*\bcrassus\b.*\b(?:attack|invade|march|fight|conquer)\b/,(m,c)=>wfWordsAsk("Crassus holds his own command and does not take orders from you. In history he took Syria as his province and fell against the Parthians at Carrhae in 53 BCE. What should we do?",["Send gifts to Crassus","Attack Parthia"])],
  [/\bwinter\b.*\b(?:army|legions?|levy|troops|men)\b|\bwinter (?:quarters|camp)\b/,(m,c)=>c.away?c.say("Bring the levy home"):{...wfWordsAsk(null),advice:["The levy already stands at home, in its winter quarters."]}],
  [/\bcitizen(?:s|ship)\b.*\b(?:gauls?|cisalpin\w*|transpad\w*|italians?|allies|provincials)\b|\b(?:gauls?|cisalpin\w*)\b.*\bcitizen(?:s|ship)\b/,()=>wfWordsAct("Citizenship for the Gauls south of the Alps","internal","medium","In history Caesar gave it to the people north of the Po in 49 BCE.")],
  [/\bcleopatra\b.*\bqueen\b/,()=>gameState.date.year<-51?wfWordsAsk("Her father Ptolemy XII is still alive. Cleopatra became queen on his death in 51 BCE. What should we do now?",["Send envoys to Egypt"]):null]],
 vikings:[
  [/\b(?:raid|plunder|pillage|attack)\b.*\b(?:england|the english|britain)\b/,(m,c)=>{const L=["NHU","MCI","EAG","WES"].filter(x=>x!==c.P&&c.s.nations[x]&&!wfAllied(c.s,c.P,x));return L.length?wfWordsAsk("England is four kingdoms in these years. Which one?",L.slice(0,4).map(x=>[wfAncientCap(wfTheShort(x)),(/attack/.test(m[0])?"Attack ":"Raid ")+wfShort(x)])):null}],
  [/\b(?:demand|ask|take|get|collect|exact)\b.*\bdane ?geld\b/,(m,c)=>c.t?c.say("Demand tribute from "+c.name):null],
  [/\b(?:capture|take|seize|get|steal|hunt)\b.*\b(?:slaves?|thralls?|captives?)\b.*\b(?:in|from) (.+)$/,(m,c)=>c.t&&!c.war?c.say("Raid "+m.raw(1)):null],
  [/\bavenge\b.*\bragnar\b/,()=>wfWordsAsk("The later sagas say that King Ælla of Northumbria had Ragnar thrown into a pit of snakes. No source of the time tells it. What should we do?",["Raid Northumbria","Declare war on Northumbria"])],
  [/^(?:please )?(?:make|put|name) (?!me\b)(.+?) (?:as )?(?:the )?(?:leader|head|chief|in charge|captain) (?:of|over) (?:the |our |my )?(?:great )?(?:army|host|fleet|men|warriors|levy)$/,(m,c)=>c.say("Appoint "+m.raw(1)+" as general")],
  [/\b(?:convert|baptis|baptiz|become christian|accept (?:christ|baptism))/,(m,c)=>/\b(?:DAN|NWY|SVE|GHA|RUS|DUB)\b/.test(c.P)?wfWordsAct("Take baptism","religion","medium","It is a step at court; the land does not change its gods in a day. A Danish king, Harald Klak, was baptised at Mainz in 826, and the Danes as a people only followed about 965, under Harald Bluetooth."):null]],
 alexander:[
  [/\bcross\b.*\b(?:asia|hellespont)\b(?!.*\b(?:attack|march|fight)\b)/,(m,c)=>wfAtWar(c.s,c.P,"PER")?c.say("March on Persia"):null],
  [/\b(?:free|liberate)\b.*\b(?:greek cities|greeks|ionia\w*|cities)\b.*\basia\b|\b(?:free|liberate)\b.*\bionia\w*\b/,(m,c)=>wfAtWar(c.s,c.P,"PER")?wfWordsAsk("The Greek cities of Asia stand with Persia in this game, so they are freed by beating Persia there. What should we do?",["March on Sardis","Raid the fields of Persia"]):null],
  [/\b(?:make|name|leave|appoint)\b.*\bantipater\b.*\b(?:regent|govern\w*|in charge|rule|behind)\b/,(m,c)=>c.P==="MAC"?wfWordsAct("Antipater governs at home","internal","medium","In history Alexander left Macedon and the Greeks to Antipater when he crossed to Asia in 334 BCE (Arrian 1.11)."):null]]
};
function wfWordsRead(text,F){if(F?.chatWith||/\?\s*$|^\s*(who|what|where|when|how|why|is|are|does|do|did|should|can|could|will|has|have)\b/i.test(text))return null;
 const raw=String(text||"").trim().replace(/[.!\s]+$/,"").replace(/[’‘]/g,"'"),q=raw.toLowerCase(),s=gameState,P=s.playerNation;
 for(const rule of [...(WF_WORDS[WFScenarioKey]||[]),...WF_WORDS.any]){const m=q.match(rule[0]);if(!m)continue;
  /* the words as typed, with their capitals */
  m.raw=i=>{const at=q.indexOf(m[i]);return at<0||raw.length!==q.length?m[i]:raw.slice(at,at+m[i].length)};
  const f=wfAncientFindTargetF(wfAncientNorm(q.replace(/\b(?:ninjas?|shinobi)\b/g,"")),F),t=f&&f!==P&&s.nations[f]?f:null,a=wfAncientArmy(s,P);
  const c={s,P,t,name:t?wfShort(t):"",short:t?wfTheShort(t):"",war:!!t&&wfAtWar(s,P,t),away:!!a&&a.provinceId!==a.homeId,find:x=>wfAncientFindTargetF(wfAncientNorm(x),F),
   say:(x,note)=>{const r=WFWordsBase(x,F);return note&&r.orders?.length?{...r,advice:[note,...(r.advice||[])]}:r}};
  const r=rule[1](m,c);if(r)return r}
 return null}
const WFWordsBase=wfAncientRulesInterpret;wfAncientRulesInterpret=function(text,F){return wfWordsRead(text,F)||WFWordsBase(text,F)};
