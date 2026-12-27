/* G254: watch the map change (relief/replay.js). The game keeps a short record of every change of rule since the first month: who governs whom and who pays whom.
   "Watch the map change" in the Chronicle plays it back, one step for each month in which something changed. Nothing in the game moves while you watch: it uses the same
   look-back as "See the map as it was" (WFAncientMapThen holds the real game and is put back at the end).
   gameState.mapReel = {date, base:{land:"ruler|overlord"}, steps:[{turn,date,ch:{land:"ruler|overlord"}}]}; an older save starts its record on the day it is opened. */
const WF_REEL_MAX=600,WF_REEL_FRAMES=60;let WFReelTimer=null,WFReelAt=null;
function wfReelNow(s){const o={};for(const id of Object.keys(s.nations||{})){const n=s.nations[id];if(!n?.economy)continue;o[id]=(n.governedBy||"")+"|"+(n.overlord||"")}return o}
function wfReelStart(s){s.mapReel={date:{year:s.date.year,month:s.date.month},base:wfReelNow(s),steps:[]}}
function wfReelState(r,k){const o={...r.base};for(let i=0;i<k;i++)Object.assign(o,r.steps[i].ch);return o}
function wfReelAdd(s){if(!s?.nations||!s.date||s.life&&!s.playerNation)return;if(!s.mapReel?.base){wfReelStart(s);return}
 const r=s.mapReel,was=wfReelState(r,r.steps.length),now=wfReelNow(s),ch={};
 /* a region opened later brings its lands as they are: that is no change of rule */
 for(const id in now){if(was[id]===undefined)r.base[id]=now[id];else if(was[id]!==now[id])ch[id]=now[id]}
 if(Object.keys(ch).length)r.steps.push({turn:s.date.turn,date:{year:s.date.year,month:s.date.month},ch});
 while(r.steps.length>WF_REEL_MAX){const x=r.steps.shift();Object.assign(r.base,x.ch);r.date=x.date}}
const WFReelLog=wfAncientMapLogAdd;wfAncientMapLogAdd=function(s){const r=WFReelLog(s);wfReelAdd(s);return r};
const WFReelCreate=wfAncientCreateCampaign;wfAncientCreateCampaign=function(...a){const r=WFReelCreate(...a);if(gameState.nations&&gameState.date)wfReelStart(gameState);return r};
/* what changed, in words: "Rome now rules the Sequani" */
function wfReelWords(was,ch){const T=id=>wfTheShort(id),v=(id,one,many)=>wfWorldPlural(id)?many:one,out=[];
 for(const id in ch){if(!WF_ANCIENT.polities[id])continue;const [g0,o0]=(was[id]||"|").split("|"),[g,o]=ch[id].split("|"),N=x=>WF_ANCIENT.polities[x];
  if(g&&g!==g0&&N(g))out.push([0,T(g)+v(g," now rules "," now rule ")+T(id)]);else if(g0&&!g)out.push([1,T(id)+v(id," is"," are")+" free of "+(N(g0)?T(g0):"its ruler")]);
  else if(o&&o!==o0&&N(o))out.push([2,T(id)+v(id," now pays "," now pay ")+T(o)]);else if(o0&&!o&&!g)out.push([3,T(id)+v(id," stops"," stop")+" paying "+(N(o0)?T(o0):"tribute")])}
 return out.sort((a,b)=>a[0]-b[0]).map(x=>wfAncientCap(x[1]))}
/* the frames: the start, then every month with a change; a very long game is shown in equal bundles so that it never takes much more than a minute */
function wfReelFrames(s=gameState){const r=s.mapReel;if(!r?.steps?.length)return [];const L=r.steps,size=Math.max(1,Math.ceil(L.length/WF_REEL_FRAMES)),out=[{date:r.date,k:0,words:[]}];
 for(let i=0;i<L.length;i+=size){const to=Math.min(L.length,i+size),was=wfReelState(r,i),now=wfReelState(r,to),ch={};for(const id in now)if(now[id]!==was[id])ch[id]=now[id];out.push({date:L[to-1].date,k:to,words:wfReelWords(was,ch),ids:Object.keys(ch).filter(x=>WF_ANCIENT.polities[x])})}return out}
function wfReelDate(d){return monthNames[d.month]+" "+Math.abs(d.year)+wfEra(d.year)}
function wfReelDraw(){const A=WFReelAt;if(!A||!WFAncientMapThen)return;const f=A.frames[A.i],s=gameState,st=wfReelState(A.reel,f.k),home=wfAncientMapHomes();
 for(const id in st){const n=s.nations[id];if(!n?.economy)continue;const [g,o]=st[id].split("|");n.governedBy=g||null;n.overlord=o||null}
 for(const pid in s.provinces||{})if(home[pid]&&st[home[pid]]!==undefined)s.provinces[pid].controller=st[home[pid]].split("|")[0]||home[pid];
 const bar=$("wfMapThen");if(bar){const w=f.words;bar.querySelector("b").textContent=wfReelDate(f.date);bar.querySelector("small").textContent=A.i===0?"Where your game began":w.slice(0,2).join(". ")+(w.length>2?". And "+(w.length-2)+" more":"")+".";bar.querySelector("i").style.width=(A.frames.length<2?100:A.i/(A.frames.length-1)*100)+"%";const pb=$("wfReelPlay"),end=A.i>=A.frames.length-1;pb.textContent=end&&!WFReelTimer?"↻ Again":WFReelTimer?"❚❚ Pause":"▶ Play"}
 renderMap();/* the map goes to what changed */if(f.ids?.length){const n=f.ids[0],g=st[n].split("|").find(Boolean);try{wfAncientFlyTo(wfAncientEventPlaces({type:"politics",nationId:n,actors:[n,g].filter(Boolean),text:""}))}catch(e){}}}
function wfReelTick(){clearTimeout(WFReelTimer);WFReelTimer=null;const A=WFReelAt;if(!A||!WFAncientMapThen)return;if(A.i>=A.frames.length-1){wfReelDraw();return}
 WFReelTimer=setTimeout(()=>{if(!WFReelAt||!WFAncientMapThen)return;A.i++;const last=A.i>=A.frames.length-1;if(last)WFReelTimer=null;wfReelDraw();if(!last)wfReelTick()},A.i===0?1400:1900)}
function wfReelPlay(){const A=WFReelAt;if(!A)return;if(WFReelTimer){clearTimeout(WFReelTimer);WFReelTimer=null;wfReelDraw();return}if(A.i>=A.frames.length-1)A.i=0;wfReelTick();wfReelDraw()}
function wfReelShow(){const frames=wfReelFrames();if(frames.length<2)return false;if(WFAncientMapThen)wfAncientMapThenExit(true);try{wfAncientStopAuto()}catch(e){}
 const real=structuredClone(gameState);WFAncientMapThen={real,turn:-1};WFReelAt={frames,i:0,reel:structuredClone(gameState.mapReel)};const s=gameState;
 /* only borders are replayed: armies stand at home and no war lines are drawn */
 for(const id in s.nations){const n=s.nations[id];if(!n?.economy)continue;n.diplomacy.atWarWith=[];n.economy.blockaded=false;n.economy.blockadedBy=null}
 s.divisions=(s.divisions||[]).map(v=>({...v,provinceId:v.homeId||v.provinceId,status:"home",destination:null}));s.ui.highlightedProvinceId=null;s.lastTurnEvents=[];
 document.body.classList.add("wf-map-then");$("wfMapThen")?.remove();const bar=document.createElement("div");bar.id="wfMapThen";bar.className="wf-reel";bar.setAttribute("role","status");
 bar.innerHTML='<div><b></b><small></small></div><p><button type="button" id="wfReelPlay"></button><button type="button" id="wfMapThenBack">Back to today</button></p><u><i></i></u>';($("gameScreen")||document.body).appendChild(bar);
 $("wfMapThenBack").onclick=()=>wfAncientMapThenExit();$("wfReelPlay").onclick=wfReelPlay;wfReelTick();wfReelDraw();return true}
const WFReelExit=wfAncientMapThenExit;wfAncientMapThenExit=function(silent){clearTimeout(WFReelTimer);WFReelTimer=null;WFReelAt=null;return WFReelExit(silent)};
const WFReelPick=wfAncientMapThenPickHtml;wfAncientMapThenPickHtml=function(s=gameState){const n=wfReelFrames(s).length-1;return (n>0?`<button type="button" id="wfReelOpen" class="wf-reel-open">▶ Watch the map change<small>${(N=>N+" change"+(N===1?"":"s")+" of rule or tribute")(s.mapReel.steps.reduce((a,x)=>a+Object.keys(x.ch).length,0))} since ${escapeText(wfReelDate(s.mapReel.date))}</small></button>`:"")+WFReelPick(s)};
$("contextContent").addEventListener("click",e=>{if(e.target.closest("#wfReelOpen")){if(typeof closeContextPanel==="function")closeContextPanel();wfReelShow()}});
document.head.insertAdjacentHTML("beforeend",`<style>
#wfMapThen.wf-reel{flex-direction:column;align-items:stretch;gap:8px;width:min(330px,calc(100vw - 28px));white-space:normal;padding:10px 12px;top:auto;bottom:calc(env(safe-area-inset-bottom) + 18px)}
body.wf-map-then:has(.wf-reel) #wfActionLog,body.wf-map-then:has(.wf-reel) #wfFieldKey{visibility:hidden;pointer-events:none}
#wfMapThen.wf-reel b{display:block;font:700 16px WFCinzel,Georgia,serif;color:#f0cf86}#wfMapThen.wf-reel small{display:block;min-height:34px;font-size:13px;line-height:17px;font-weight:500}
#wfMapThen.wf-reel p{display:flex;gap:8px;margin:0}#wfMapThen.wf-reel button{flex:1;min-height:44px}#wfMapThen.wf-reel #wfMapThenBack{background:none;color:#f0cf86}
#wfMapThen.wf-reel u{display:block;height:3px;border-radius:2px;background:#d6aa5540;text-decoration:none}#wfMapThen.wf-reel i{display:block;height:3px;border-radius:2px;background:#d6aa55;transition:width .4s}
.wf-reel-open{display:block;width:100%;min-height:52px;margin:0 0 10px;text-align:left;padding:8px 14px;font-weight:700;color:#f6ebcf!important;background:#2a2112!important;border:1px solid #d6aa55!important}.wf-reel-open small{display:block;font-weight:400;opacity:.8}
</style>`);
