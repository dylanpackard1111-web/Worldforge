/* G279 (relief/life/local.js): the texts of a life are written once for all lands, and they speak of goats, hens, horses and coins. Those were not everywhere: before 1492 the Americas had none of
   the farm animals of the Old World (dogs, turkeys, ducks and, in the Andes, llamas were kept), Australia had only the dog, and Sumer around 2500 BCE knew neither the horse in daily use nor the hen
   nor coined money. So the words are changed when a text is shown. Loaded after after.js, before ui.js. */
const WF_LOCAL_BIG={goat:1,sheep:1,cow:1,ox:1,horse:1,donkey:1,mule:1,pony:1,camel:1};
/* People who move with the game or the herds have a camp, not a street and a square. */
function wfLifeLocalMap(id){const M=wfLocalLand(id),k=wfLifeKind(id);return k==="gath"||k==="herd"?{...M,street:"camp",square:"camp",...(k==="herd"&&wfSceneStyle(id)==="st"?{house:"tent"}:{}),...(k==="gath"?{field:"hill",money:"food"}:{})}:M}
const WFLocalFits=wfLifeFits;wfLifeFits=function(L,c,now,N){return c.k==="house"&&wfLifeKind(L.land)==="herd"?null:WFLocalFits(L,c,now,N)};
function wfLocalLand(id){const M=wfLocalWords(id),w=wfLocalWolf(id);return w?{...(M||{}),wolf:w}:M}
/* G285: the wolf of the stories lives in Europe, northern Asia and North America; elsewhere people told of other animals. */
function wfLocalWolf(id){const w=wfWorldEntry(id),reg=w?.region;return wfSceneStyle(id)==="ab"?"wild dog":reg==="oceania"?"giant fish":reg==="americas"&&(w.slat??w.lat)<15?"jaguar":reg==="africa"?"hyena":reg==="southeast"?"tiger":null}
function wfLocalWords(id){const reg=wfWorldEntry(id)?.region,st=wfSceneStyle(id),M={};
 if(WFScenarioKey==="sumer")return {horse:"donkey",pony:"donkey",hen:"duck",chicken:"duck",cock:"duck",coin:"piece of silver"};
 if(reg==="americas"){const big=st==="an"?"llama":"dog";for(const k in WF_LOCAL_BIG)M[k]=big;return {...M,...wfLocalFood(id,"maize bread","maize"),pig:"dog",cat:"dog",hen:st==="me"||st==="na"?"turkey":"duck",chicken:st==="me"||st==="na"?"turkey":"duck",cock:"bird",cart:"load",coin:"shell"}}
 if(reg==="oceania"||st==="ab"){for(const k in WF_LOCAL_BIG)M[k]="dog";return {...M,...(st==="ab"?wfLocalFood(id,"seed cake","seed"):wfLocalFood(id,"baked taro","taro")),cat:"dog",...(st==="ab"?{pig:"dog",hen:"bird",chicken:"bird",cock:"bird"}:{}),cart:"load",coin:"shell"}}
 if(st==="jp"||reg==="southeast")return {bread:"rice cake",beer:"rice wine",wine:"rice wine"};
 return null}
/* G280: bread of wheat, beer and wine too; peoples who sow nothing share dried meat. */
function wfLocalFood(id,bread,grain){const f=wfLifeKind(id)==="gath";return {bread:f?"dried meat":bread,wheat:grain,barley:grain,beer:f?"smoke":"drink",wine:f?"water":"drink"}}
function wfLifeLocal(t,id=gameState.life?.land){if(typeof t!=="string"||!t||!id)return t;t=wfPlaceWords(t,id);const M=wfLifeLocalMap(id);if(!M)return t;
 return t.replace(/\b(An? |an? )?(goat|sheep|cow|ox|oxen|horse|donkey|mule|pony|ponies|camel|pig|cat|hen|chicken|cock|cart|coin|bread|wheat|barley|beer|wine|street|square|house|field|money|wolf|wolves)(s?)\b(?!-)/gi,(m,art,w,s)=>{const low=w.toLowerCase(),many=!!s||/^(oxen|ponies|wolves)$/.test(low)||low==="sheep"&&!art,k=low==="oxen"?"ox":low==="ponies"?"pony":low==="wolves"?"wolf":low,to=M[k];if(!to)return m;
  let x=many&&low!=="money"?(to==="piece of silver"?"pieces of silver":to+(/fish$/.test(to)?"":"s")):to;if(/^[A-Z]/.test(w))x=x[0].toUpperCase()+x.slice(1);return (art?(art[0]==="A"?"A ":"a "):"")+x})}
const WFLocalFill=wfLifeFill;wfLifeFill=function(t,L,x){return wfLifeLocal(WFLocalFill(t,L,x),L?.land)};
const wfLocalEvent=(e,id)=>{if(!e||!id)return e;for(const k of ["text","told","more","open"])if(typeof e[k]==="string")e[k]=wfLifeLocal(e[k],id);for(const o of e.opts||[])for(const k of ["label","small"])o[k]=wfLifeLocal(o[k],id);return e};
const WFLocalNote=wfLifeNote;wfLifeNote=function(...a){const id=gameState.life?.land;return wfLocalEvent(WFLocalNote(...a),id)};
const WFLocalCard=wfLifeCard;wfLifeCard=function(c,x,L){return wfLocalEvent(WFLocalCard(c,x,L),L.land)};
