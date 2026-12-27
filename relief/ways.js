/* G280 (relief/ways.js): how a people lives: herd (herders), gath (hunters, fishers and gatherers), farm. Most peoples of relief/borders take this over from the land they were cut from, and for
   some that was wrong: Aboriginal nations counted as crop farmers, the Pawnee and the Mandan as foragers, the Xiongnu and the Magyars not as herders. Each line here agrees with the note of its
   land; mixed cases are left as they were. Read by wfBordersInherit; it decides the work and cards of a life, the matters of a ruler, and pastures or garden plots instead of fields. */
window.WF_WAYS={
 greece:{gath:["ABO"],herd:["ADY","NSM","MCA"]}, /* Herodotus 4.186: all Libyans from Egypt to Lake Tritonis are herdsmen */
 alexander:{gath:["ABO"],herd:["ADY","NSM","MCA"]},
 caesar:{gath:["ABO"],herd:["XIO","WUH","KGU","WUS","GTL","NSM"]}, /* Hanshu 94, 96; Sallust, Jugurtha 19, 80; Strabo 17.3.20 */
 vikings:{gath:["ABO","DOR"],herd:["LIB","BJA","MGY","BAS","KTN","TTR","KRL","KMK","OGZ","KHS"],farm:["CRB"]},
 samurai:{gath:["ABO","YLG","KMB","MRR","NYG","WRD","KLK","PLW","CHI","CLU","MKQ","INN"],herd:["TUA","SNH","AFR2","SMA","HRN","YKT","BRY","NNT","KHS","HRR"],farm:["MND","PWN","ILN","WCH","OOD","BRT2","SOT","NGU","DGT","CRB","DAU2"]}};
/* Lands without a sea coast, where no fisher sees a shoal and nobody is born a sailor: WF_INLAND of rules.js and these (WF_INLAND also steers fleets, and the rivers of 865 have a rule of their own). */
const WF_NO_COAST={greece:"BOM AMZ BAN SAH ARB LIB",alexander:"BOM AMZ BAN SAH ARB LIB GAN DRD",caesar:"BOM AMZ BAN SAH ARB LIB ZAP GTL CAU",
 vikings:"MCI GMV BOH KYV ESL VOL BAS NPL KSL QOC KHT GYI KTN VBG PUE HOH TWK MSS LCH KMK KRL KYR TTR SHW TIB ZAP BOM URE ADE EAF BAN SAH STE AMZ GHN MAK ALW GAO KNM AXM MDR MLT PJB SHI PNN ARM KSM KMP TAH SMN SFF KHW PMP NZH HRP KRV MRM HVL VYA RDM DRG LUS SRW MAZ SEV SLE VLH VIS WCR MRD YAT UPL OSR GEO ALN ARB",
 samurai:"BAN ARB STE ABO BRT2 BAV CHA CHI GEJ LIB EAF CDD"};
function wfNoCoast(id){return (WF_NO_COAST[WFScenarioKey]||"").split(" ").includes(id)||typeof wfInland==="function"&&wfInland(id)}
let WF_WAYS_BASE=null;
function wfWaysReset(){WF_WAYS_BASE??=[[...WF_WORLD_GATHERERS],[...WF_WORLD_HERDERS]];WF_WORLD_GATHERERS.splice(0,99,...WF_WAYS_BASE[0]);WF_WORLD_HERDERS.splice(0,99,...WF_WAYS_BASE[1])}
function wfWaysApply(key){const W=window.WF_WAYS[key];if(!W)return;const drop=(l,id)=>{const i=l.indexOf(id);if(i>=0)l.splice(i,1)};
 for(const k of ["farm","gath","herd"])for(const id of W[k]||[]){drop(WF_WORLD_GATHERERS,id);drop(WF_WORLD_HERDERS,id);if(k==="gath")WF_WORLD_GATHERERS.push(id);if(k==="herd")WF_WORLD_HERDERS.push(id)}}
