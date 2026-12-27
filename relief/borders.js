/* G235: real borders. relief/borders/KEY.js holds the outline of every land of a period (window.WF_BORDERS.KEY.lands), about 1 km fine:
   coasts, rivers and lakes from Natural Earth, inland borders along the nearest river or ridge. A land with "of" is a named people that the
   period file only had inside a larger entry; it keeps that entry's harvest, gods, pictures and manners. Built by research/borders/build.py. */
const WF_BORDER_SIGNS=(()=>{let s="";for(let c=35;c<127;c++){const ch=String.fromCharCode(c);if(!"\\`<|~".includes(ch))s+=ch}return s})();
const WF_BORDER_AT=(()=>{const a=new Int16Array(128).fill(-1);for(let i=0;i<WF_BORDER_SIGNS.length;i++)a[WF_BORDER_SIGNS.charCodeAt(i)]=i;return a})();
/* One sign is one step of up to 43 hundredths of a degree; the last sign starts a longer step written in three signs. */
function wfBorderRings(text){const N=WF_BORDER_SIGNS.length-1,Z=N>>1,at=WF_BORDER_AT,out=[];
 for(const s of text.slice(1).split("|")){const ring=[];let i=0,x=0,y=0;const step=()=>{const v=at[s.charCodeAt(i++)];if(v!==N)return v-Z;const n=at[s.charCodeAt(i)]*N*N+at[s.charCodeAt(i+1)]*N+at[s.charCodeAt(i+2)];i+=3;return n-300000};
  while(i<s.length){x+=step();y+=step();ring.push([x/100,y/100])}if(ring.length>2)out.push(ring)}return out}
/* Sumer's cities: the fields each could water and reach. The game's rules never read these; only the map does. */
const WF_CITY_RINGS={};
function wfCityRings(id){const r=window.WF_BORDERS?.sumer?.lands?.[id]?.r;return WFScenarioKey==='sumer'&&r?WF_CITY_RINGS[id]??=wfBorderRings(r):null}
/* The two drawings of an outline: fine for close up, light for the zoomed-out map. Every point is rounded the same way on both sides of a border, so no gap opens. */
const WF_BORDER_DRAW=new WeakMap();
function wfBorderDraw(rings){let q=WF_BORDER_DRAW.get(rings);if(q)return q;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,fine="",light="",n=0;
 for(const r of rings){let f="",l="",lx=null,ly=null,k=0;const L=[];for(const [lo,la] of r){const p=project(lo,la);if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];f+=(f?"L":"M")+p[0].toFixed(2)+" "+p[1].toFixed(2);
   const a=Math.round(p[0]*2.5)/2.5,b=Math.round(p[1]*2.5)/2.5;if(a!==lx||b!==ly){L.push(a+" "+b);lx=a;ly=b;k++}}
  fine+=f+"Z";n+=r.length;if(k>2)light+="M"+L.join("L")+"Z"}
 q={fine,light:light||fine,n,box:[x0,y0,x1,y1]};WF_BORDER_DRAW.set(rings,q);return q}
/* Sets the drawing on a path; wfBorderSync then keeps the one that fits the zoom and leaves out what is off the screen. */
function wfBorderPath(el,rings){const q=wfBorderDraw(rings);el._wfB=q;el._wfK=WFBorderNear?"fine":"light";el.setAttribute("d",q[el._wfK]);return el}
let WFBorderNear=false;
function wfBorderSync(root,view,ppu){const near=ppu>=(WFBorderNear?5.5:6.5);WFBorderNear=near;const kind=near?"fine":"light",px=view.w*.35,py=view.h*.35,X0=view.x-px,X1=view.x+view.w+px,Y0=view.y-py,Y1=view.y+view.h+py;
 for(const el of root.querySelectorAll("path[data-wf-border]")){const q=el._wfB;if(!q)continue;const b=q.box,off=near&&(b[2]<X0||b[0]>X1||b[3]<Y0||b[1]>Y1);if(off!==!!el._wfOff){el._wfOff=off;el.style.display=off?"none":""}if(!off&&el._wfK!==kind){el._wfK=kind;el.setAttribute("d",q[kind])}}}
/* Lays the outlines and the named peoples of a period over its data. */
function wfBordersApply(key,D){const B=window.WF_BORDERS?.[key];if(!B||!D?.WF_ANCIENT)return D;const A=D.WF_ANCIENT,L=B.lands,T={...(A.territories||{})};
 for(const id in T)if(L[id]?.r)T[id]=wfBorderRings(L[id].r);A.territories=T;
 const at=Object.fromEntries((A.world||[]).map(w=>[w.id,w])),W=(A.world||[]).map(w=>{const b=L[w.id];if(!b)return w;const {t,of,...rest}=b;const o={...w,...rest};delete o._rings;return o});
 for(const [id,b] of Object.entries(L))if(b.of&&!at[id]){const {t,...rest}=b,up=at[b.of]||L[b.of]||{};W.push({kind:"people",region:up.region||"europe",leader:"No single ruler (many chiefs)",gov:"Tribal peoples (chiefs and warbands)",site:"heartland (approx.)",...rest,id})}
 /* Neighbours work both ways: a land that was not split still learns who now lives across its border, and forgets a people that no longer reaches it. */
 {const by=Object.fromEntries(W.map(w=>[w.id,w]));for(const w of W){if(!w.nb||L[w.id]?.nb)continue;w.nb=w.nb.filter(j=>!L[j]?.nb||L[j].nb.includes(w.id))}
  for(const [id,b] of Object.entries(L))for(const j of b.nb||[]){const w=by[j];if(w&&by[id]&&!(w.nb??=[]).includes(id))w.nb=[...w.nb,id]}}
 /* The gulf of Miletus had silted up into a lake by the Middle Ages. */
 if(["vikings","samurai"].includes(key)&&D.WF_SUMER_2500_GEO?.water)D.WF_SUMER_2500_GEO={...D.WF_SUMER_2500_GEO,water:D.WF_SUMER_2500_GEO.water.filter(w=>w.id!=="latmian_gulf")};
 for(const [id,e] of Object.entries(B.EDIT||{})){const w=W.find(x=>x.id===id);if(w)Object.assign(w,e);else if(A.polities?.[id])Object.assign(A.polities[id],e)}
 A.world=B.OUT?W.filter(w=>!B.OUT.includes(w.id)):W;
 if(D.WF_WORLD_HISTORY||B.HIST){let H=D.WF_WORLD_HISTORY||[];if(B.RET)H=H.map(h=>B.RET[h.id]?JSON.parse(JSON.stringify(h).replaceAll('"'+B.RET[h.id][0]+'"','"'+B.RET[h.id][1]+'"')):h);const own=new Set((B.HIST||[]).map(h=>h.id));D.WF_WORLD_HISTORY=H.filter(h=>!own.has(h.id)).concat(B.HIST||[])}
 if(typeof wfBordersWords==="function")wfBordersWords(key,D);
 return D}
/* Zoomed out, the markers of small neighbours would cover each other: the bigger land keeps its marker, the others come back as you zoom in. Their land can still be tapped. */
function wfBordersCrowd(svg,order,must){if(WFScenarioKey==="sumer")return;const k=mapView.w/wfAncientViewport().w,gap=(1/k<3.5?14:28)*k,shown=[];
 for(const id of order){const el=svg.querySelector(`#ancientWorldLayer .ancient-map-city[data-territory="${wfHome(id)}"]`);if(!el||!WF_ANCIENT.polities[id])continue;const p=wfAncientCityPoint(id),hide=!must(id)&&!!WF_ANCIENT.polities[id]?.world&&shown.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<gap);el.classList.toggle("wf-crowd",hide);if(!hide)shown.push(p)}}
/* A game saved before a people was named on its own: the new peoples join it, under the same ruler as the land they were part of, and renamed lands take their new names. */
function wfBordersUpdateSave(s){const L=window.WF_BORDERS?.[WFScenarioKey]?.lands;if(WFScenarioKey==="sumer"||!L||!s?.nations)return;const added=WFAncientIds.filter(id=>!s.nations[id]&&L[id]);
 if(added.length)wfAncientAddLands(s,added);
 for(const id of added){const up=s.nations[L[id].of],n=s.nations[id];if(!up||!n)continue;if(up.governedBy&&s.nations[up.governedBy]){n.governedBy=up.governedBy;n.overlord=null;const v=s.provinces[wfHome(id)];if(v)v.controller=up.governedBy}else if(up.overlord&&up.overlord!==id)n.overlord=up.overlord}
 for(const id of WFAncientIds){const n=s.nations[id],p=WF_ANCIENT.polities[id];if(!n||!p||!L[id]?.name||n.name===p.name)continue;n.name=p.name;if(p.leader&&/^No single ruler|not recorded/.test(n.government?.leader||""))n.government.leader=p.leader;const v=s.provinces?.[wfHome(id)];if(v){v.name=p.site;v.lat=p.lat;v.lon=p.lon}}
 /* G239: seats and rulers that a saved game only knew as "many chiefs" at a "heartland". */
 for(const id of WFAncientIds){const n=s.nations[id],p=WF_ANCIENT.polities[id],v=s.provinces?.[wfHome(id)];if(!n||!p)continue;if(/^No single ruler \(many (chiefs|peoples)\)$/.test(n.government?.leader||"")&&p.leader)n.government.leader=p.leader;if(v&&/^heartland/.test(v.name||"")&&!/^heartland/.test(p.site||"heartland")){v.name=p.site;v.lat=p.lat;v.lon=p.lon}}}
/* A named people is many people, whatever its last letter: "the Aedui are", "the Cherokee send". */
function wfBordersPlural(id){const b=WFScenarioKey!=="sumer"&&window.WF_BORDERS?.[WFScenarioKey]?.lands?.[id];return !!b?.name&&(b.kind||wfWorldEntry(id)?.kind)==="people"&&!/(land|delag|^Maka)$/.test(b.name)}
/* Typed orders: "attack the Volsci" means the Volsci, no longer the lumped people that once held the name; every people in a joint name answers to its own. */
const WF_BORDERS_LISTED=[],WF_BORDERS_ALIAS={greece:{VRJ:["vajji","vajjis","vajjians","licchavi","licchavis","vaishali","vesali","malla","mallas"],KSL:["ganges","shravasti","ayodhya"],LUS:["lusitanians"],SKA:["saka"],QDR:["qedarites"],EST:["finns"],CRE:["crete","cretans"],AKR:["selinus"]},alexander:{DRD:["cleitus"],LUS:["lusitanians"],SKA:["saka"],QDR:["qedarites"],EST:["finns"],CRE:["crete","cretans"]}};
function wfBordersNames(L,key){const X=WF_WORLD_ALIAS_EXTRA,A=WF_BORDERS_ALIAS[key]||{},parts=n=>String(n||"").replace(/\(.*?\)/g,"").split(/, | and /).map(x=>x.trim()).filter(x=>/^[^\s]{4,}$/.test(x)&&/^[^a-z]/.test(x)&&!/^(Peoples|Hunters)$/.test(x)).map(x=>x.toLowerCase());
 const own={};for(const id in L)if(L[id].name)for(const x of parts(L[id].name))(own[x]??=[]).push(id);
 for(const id in L){const b=L[id];if(!b.of)continue;const mine=[...parts(b.name).filter(x=>own[x].length===1),...(A[id]||[])];X[id]=[...new Set([...(X[id]||[]),...mine])];
  if(X[b.of]&&b.of!==id)X[b.of]=X[b.of].filter(x=>!mine.includes(x))}}
/* Everything else a named people takes over from the land it was part of. Runs each time a period is put into the game's tables. */
function wfBordersInherit(key){const L=window.WF_BORDERS?.[key]?.lands;if(!L||key==="sumer")return;for(const [l,id] of WF_BORDERS_LISTED.splice(0))l.splice(l.indexOf(id),1);wfBordersNames(L,key);const I=WF_LAND_INFO[key]??={},life=typeof WF_LIFE_WHOSE!=="undefined"?WF_LIFE_WHOSE[key]:null,core=id=>!!WF_ANCIENT.polities?.[id];
 const people=x=>{const m=/^([^()]+?)\s*(?:\((.+)\))?$/.exec(x||"");return !m||/^No single|not recorded|name is uncertain|^Four kings|^Two kings/.test(x)?null:m[1].split(/ and |, /).map(n=>[n.trim(),m[2]||"leader"])};
 for(const [id,b] of Object.entries(L)){
  if(b.name&&!core(id))delete WF_WORLD_SHORT[id];if(b.s)WF_WORLD_SHORT[id]=b.s;
  if(b.t){const p=people(b.leader);if(!b.of){I[id]={...(I[id]||{}),t:b.t};if(b.leader){if(p)I[id].p=p;else delete I[id].p}}else I[id]={t:b.t,...(p?{p}:{})}}
  const up=b.of;if(!up)continue;
  for(const T of [WF_WORLD_HARVEST,WF_WORLD_GODS,WF_GATE_LAND,WF_LAND_ART])if(T[up]!=null&&T[id]==null)T[id]=T[up];
  for(const k in WF_SCENE_ART){const l=WF_SCENE_ART[k].split(" ");if(l.includes(up)&&!l.includes(id))WF_SCENE_ART[k]+=" "+id}
  for(const l of [WF_WORLD_GATHERERS,WF_WORLD_HERDERS])if(l.includes(up)&&!l.includes(id)&&!["DDN","GRR"].includes(id)){l.push(id);WF_BORDERS_LISTED.push([l,id])}
  if(life&&life[up]!=null&&life[id]==null)life[id]=life[up];
  for(const r of WF_WORLD_RELATIONS.filter(r=>r[0]===up||r[1]===up)){const o=r[0]===up?r[1]:r[0];if(o!==id&&!WF_WORLD_RELATIONS.some(q=>q[0]===id&&q[1]===o))WF_WORLD_RELATIONS.push([id,o,r[2]])}}
 for(const r of window.WF_BORDERS[key].REL||[]){const i=WF_WORLD_RELATIONS.findIndex(q=>q[0]===r[0]&&q[1]===r[1]||q[0]===r[1]&&q[1]===r[0]);if(i>=0)WF_WORLD_RELATIONS.splice(i,1);WF_WORLD_RELATIONS.push(r)}
 /* A place that now lies in a land of its own no longer says that it is not a power. */
 const own=Object.keys(L).filter(id=>L[id].of&&["GRK","PEL"].includes(L[id].of));if(own.length)for(const q of WF_ANCIENT_SITES){if(!/ot a separate/.test(q.note||""))continue;const in1=own.some(id=>{let c=false;for(const r of wfLandRings(id))for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>q.lat)!==(r[j][1]>q.lat)&&q.lon<(r[j][0]-r[i][0])*(q.lat-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;return c});if(in1)q.note=q.note.replace(/[;.,]? *(?:Approximate [^;.]*; )?[Nn]ot a (?:city or )?separate (?:playable )?power(?: in this (?:game|campaign))?\.?/,"")}}
