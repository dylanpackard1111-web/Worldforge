/* G352 (relief/said.js): small things that a reader of the news of far lands stumbled over. Rulers whose entry is a description ("Many kings, watched by…")
   are named as one would say it; "the" stands before the names of peoples inside a sentence; no "heartland (approx.)" on a card; a flooded farm is not
   "burned"; and lands that fear a strong neighbour do not all send an oath of peace, one after another, month after month. */
const WF_RULER_SAID={
 greece:{ZHO:"King Kao of Zhou",EPI:"Tharyps, king of the Molossians"},alexander:{ZHO:"King Xian of Zhou"},
 caesar:{TRM:"the kings of the Tarim oases",WUS:"Nimi, the “Mad King” of the Wusun",MAH:"the king of Mahan at Mokji",KSL:"the king at Ayodhya",VTS:"the king at Kaushambi"},
 vikings:{SFF:"Yaʿqub the Coppersmith",NPL:"the king in the Kathmandu valley",VBG:"the chiefs of the Volga Bulgars",SCN:"the lords of Lambayeque",AXM:"the king of the Ethiopian kingdom"},
 samurai:{OMN:"the kings and imams of Oman",IRL:"the lords of Ireland",SCO:"Mary, Queen of Scots",MPC:"the war chiefs of the Mapuche",HDN:"the fifty sachems of the Haudenosaunee",KIT2:"the Bito kings of Bunyoro",SWA:"the sultans of the Swahili coast",MLI:"the mansa of Mali"}};
/* only while the ruler is still the one the period opened with */
{const old=wfAncientRulerName;wfAncientRulerName=function(id,s=gameState){const x=WF_RULER_SAID[WFScenarioKey]?.[id],l=s.nations[id]?.government?.leader;return x&&l&&l===WF_ANCIENT.polities[id]?.leader?x:old(id,s)}}
{const old=wfAncientPersonaLine;wfAncientPersonaLine=function(subject,k){const l=old(subject,k);return /^the (?:(?:fifty|Bito|war|sea) )?(?:kings|lords|chiefs|sultans|sachems|emirs)\b/i.test(String(subject))?l.replace(/\b(weighs|seeks|puts|counts|forgets|hates|prefers)\b/g,w=>w.slice(0,-1)):l}}
/* "Then Okjeo offer you" → "Then the Okjeo offer you" */
function wfSaidThe(t){if(typeof t!=="string"||WFScenarioKey==="sumer")return t;const N=[];for(const id in gameState.nations){if(!WF_ANCIENT.polities[id])continue;const n=wfShort(id),w=/^(?:Emirate|Imamate|Kingdom|Duchy|Khanate) of /.test(n)?"the "+n:wfTheShort(id);if(n!==w&&/^the /.test(w)&&t.includes(n))N.push([n,w])}
 if(!N.length)return t;N.sort((a,b)=>b[0].length-a[0].length);const M=new Map(N),re=new RegExp("(^|[^\\p{L}’'-])("+N.map(x=>x[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")(?![\\p{L}-])","gu");
 return t.replace(re,(m,a,n,at)=>{const b=t.slice(0,at+a.length);if(/(?:^|[^\p{L}])(?:the|an?|your|our|their|its|his|her|some|all|these|those|of all) $/iu.test(b)||/\p{Lu}[\p{L}’'-]* $/u.test(b)&&!/(?:^|[^\p{L}])(?:In|From|Of|By|With|Against|And|To|Then|Elsewhere|But|When|While|After|Now) $/u.test(b))return m;const w=M.get(n);return a+(/(?:^|[.!?] )$/.test(b)?"T"+w.slice(1):w)})}
/* the month as one tells it: gifts from several lands in one sentence, the storm before the surrender, "in their own lands" */
function wfSaidStory(t){if(typeof t!=="string"||WFScenarioKey==="sumer")return t;
 t=t.replace(/(^|[.;,] (?:[Tt]hen |[Aa]fter that, |[Ii]n \p{L}+, |and )?|\p{L}+, |and )đông Sơn/gu,"$1Đông Sơn");
 for(let k=0;k<3;k++)t=t.replace(/((?:^|[.] )(?:(?:In|By) \p{Lu}\p{L}+, |Then |After that, ))([^.]{2,90}?) sends? gifts to ([^.;,]{2,40})\. (?:Then|After that,) ([^.]{2,60}?) sends? gifts to \3\./gu,(m,a,x,to,y)=>/[;]| (?:proposes?|offers?|declares?) /.test(x+y)?m:a+x.replace(/ and (?=[^,]*$)/,(q)=>/, | and /.test(x)&&!/\bpeoples\b/.test(x)?", ":q)+" and "+y+" send gifts to "+to+".");
 return t.replace(/([^.;,]{2,40}) surrenders? to ([^.;]{2,40}?); (?:and )?\2 storms \1(?=[.;])/g,(m,a,b)=>{const c=/^ /.test(a)?" ":"";a=a.trim();return c+b+" storms "+a+", and "+a+(/ surrenders /.test(m)?" surrenders":" surrender")})
  .replace(/\b(defeats?) ([^.;,]{2,50}?) in the lands of \2(?=[.;])/g,"$1 $2 in their own lands")}
{const old=wfAncientStory;wfAncientStory=function(...a){return wfSaidStory(wfSaidThe(old(...a)))}}
{const old=wfAncientEventTags;wfAncientEventTags=function(e){return old(e).replace(/<span class="wf-ev-tag wf-ev-place">📍 (?:heartland|capital \(approx)[^<]*<\/span>/i,"")}}
{const old=wfWorldPolishEvents;wfWorldPolishEvents=function(s,events){old(s,events);if(WFScenarioKey==="sumer"||!Array.isArray(events))return;for(const e of events)if(typeof e?.text==="string"&&/\bburned farms\b/.test(e.text))e.text=e.text.replace(/\bburned farms\b/g,"damaged farms").replace("while the city is at peace","while the land is at peace")}}
/* the player hears of at most one such oath in a quarter of a year (our design) */
{const old=wfAncientAIPactOffer;wfAncientAIPactOffer=function(s,id){const o=old(s,id);if(!o)return o;const last=Math.max(-99,...Object.keys(s.nations).filter(x=>x!==id).map(x=>s.nations[x].lastPactOffer??-99));return s.date.turn-last<3?null:o}}
WF_WORLD_ALIAS_EXTRA.CAL=["kerala","zamorin","the zamorin","calicut and kerala"];
