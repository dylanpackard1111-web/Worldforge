/* G232: Live a Life. One invented person lives inside the same world as the nations. gameState.life holds the whole life (one authoritative state); the world, your own
   land included, is run by the game's ordinary rules. Names are in names.js, the event cards in cards.js. This file is loaded after index.html's own scripts and wraps
   some of their functions; every wrapper hands straight back to the original when no life is being lived. All figures here are game figures, not history. */
"use strict";
const wfL=(s=gameState)=>s?.life&&!s.life.ruler&&wfAncientMode(s)?s.life:null;
const WF_LIFE_CAP=x=>{x=String(x??"");return x.charAt(0).toUpperCase()+x.slice(1)};
const wfLifePick=a=>a[Math.floor(Math.random()*a.length)];

/* ===== Work ===== e: what a month's work brings (months of food for one person) before skill; ranks: from beginner to best known. */
const WF_LIFE_WORK={
 farmer:{n:"Farmer",p:"farm",e:1.12,s:"Grow food, and hope for rain.",ranks:["farmhand","farmer","respected farmer","owner of a great farm"]},
 herder:{n:"Herder",e:1.12,s:"Keep animals and know every hill.",ranks:["herder's helper","herder","respected herder","owner of great herds"]},
 fisher:{n:"Fisher",e:1.12,s:"Live from the water.",ranks:["net mender","fisher","skilled fisher","owner of many boats"]},
 maker:{n:"Maker",e:1.16,s:"Pots, cloth, wood or leather.",ranks:["learner in a workshop","maker","master maker","most famous maker of {place}"]},
 smith:{n:"Smith",e:1.2,s:"Work metal.",ranks:["smith's helper","smith","master smith","most famous smith of {place}"]},
 trader:{n:"Trader",e:1.24,s:"Buy here, sell there.",ranks:["carrier","trader","well known trader","great trader"]},
 sailor:{n:"Sailor",e:1.14,s:"See the world from a deck.",ranks:["deckhand","sailor","steersman","captain of a ship"]},
 soldier:{n:"Soldier",e:1.14,s:"Fight for your land.",ranks:["soldier","leader of ten","captain","commander"]},
 healer:{n:"Healer",e:1.16,s:"Herbs, bones and births.",ranks:["healer's helper","healer","trusted healer","most famous healer of {place}"]},
 priest:{n:"Servant of the gods",e:1.16,s:"Rites, signs and offerings.",ranks:["temple helper","keeper of rites","senior keeper of rites","head of the holy place"]},
 singer:{n:"Singer",e:1.06,s:"Songs and stories for your supper.",ranks:["street singer","singer","well loved singer","most famous singer of {place}"]},
 scribe:{n:"Scribe",e:1.22,s:"Read and write for those who cannot.",ranks:["pupil scribe","scribe","senior scribe","head scribe"]},
 servant:{n:"Servant",e:1.05,s:"Keep someone else's house.",ranks:["house servant","trusted servant","head servant","keeper of a great house"]},
 slave:{n:"Enslaved",e:.86,s:"Owned by someone else. Find your way to freedom.",ranks:["enslaved servant","enslaved servant","trusted enslaved servant","trusted enslaved servant"]},
 noble:{n:"Child of a great family",e:1.75,s:"Born near power, with all its dangers.",ranks:["child of a great family","member of a great family","adviser to {ruler}","closest adviser to {ruler}"]},
 hunter:{n:"Hunter",e:1.1,s:"Follow the animals.",ranks:["young hunter","hunter","skilled hunter","most famous hunter of {place}"]},
 gatherer:{n:"Gatherer",e:1.1,s:"Know every plant and season.",ranks:["gatherer","gatherer","wise gatherer","the one everybody asks about plants"]}
};
/* Rough shares for a random birth (an estimate: in farming lands most people worked the land). */
const WF_LIFE_ODDS={farm:{farmer:54,herder:8,fisher:4,maker:8,smith:2,trader:4,soldier:3,healer:1,priest:2,singer:1,servant:7,noble:2,scribe:1,slave:5},
 folk:{farmer:60,herder:12,fisher:5,maker:8,smith:2,trader:2,soldier:2,healer:2,priest:1,singer:2,noble:3},
 herd:{herder:74,maker:6,smith:2,trader:5,soldier:4,healer:2,priest:1,singer:3,noble:3},
 gath:{hunter:38,gatherer:38,fisher:10,maker:7,healer:3,singer:4}};
function wfLifeKind(id){return wfMatterFits(id,"gath")?"gath":wfMatterFits(id,"herd")?"herd":WF_ANCIENT.territoryKinds?.[id]==="people"||wfWorldEntry(id)?.kind==="people"?"folk":"farm"}
function wfLifeWorks(id){return Object.keys(WF_LIFE_ODDS[wfLifeKind(id)]).concat(wfLifeKind(id)==="farm"&&wfMatterFits(id,"sea")&&!WF_ANCIENT.landPowers?.includes(id)?["sailor"]:[])}
function wfLifeRandomWork(id){const O=WF_LIFE_ODDS[wfLifeKind(id)],t=Object.values(O).reduce((a,b)=>a+b,0);let r=Math.random()*t;for(const k in O){r-=O[k];if(r<0)return k}return Object.keys(O)[0]}
/* "Anything you want": typed words become a kind of work, and keep their own title. */
const WF_LIFE_SAID=[["slave",/\b(slave|enslaved|captive|bondsman|bondswoman|serf|thrall)\b/],["sailor",/\b(pirates?|sailor|seaman|captain of a ship|ship'?s? captain|navigator|explorer|rower|viking|sea ?farer)\b/],
 ["soldier",/\b(soldiers?|warriors?|guard|hoplite|legionary|legionnaire|knight|samurai|archer|mercenary|gladiator|general|commander|fighter|spy|assassin|ninja|cavalry|swordsman|berserker|bodyguard|bandit|robber|outlaw|thief)\b/],
 ["noble",/\b(king|queen|prince|princess|emperor|empress|pharaoh|noble(man|woman)?|lord|lady|senator|chief|chieftain|duke|duchess|daimyo|shogun|ruler|royal|heir|politician|governor|aristocrat)\b/],
 ["priest",/\b(priest(ess)?|monk|nun|druid|oracle|prophet(ess)?|holy (man|woman)|shaman|seer|bishop|imam|fortune ?teller|witch|wizard)\b/],["healer",/\b(healer|doctor|physician|midwife|herbalist|surgeon|nurse)\b/],
 ["singer",/\b(singer|poet|musician|bard|skald|actor|actress|dancer|storyteller|entertainer|performer|geisha|juggler|artist)\b/],["scribe",/\b(scribe|scholar|philosopher|teacher|writer|historian|mathematician|astronomer|librarian|clerk|student|inventor|engineer|architect)\b/],
 ["smith",/\b(smith|blacksmith|goldsmith|silversmith|bronzesmith|armou?rer|swordsmith|metal ?worker|miner)\b/],["trader",/\b(trader|merchant|shop ?keeper|seller|pedd?lar|banker|innkeeper|tavern|businessman|businesswoman)\b/],
 ["maker",/\b(potter|weaver|carpenter|builder|mason|tanner|baker|brewer|tailor|shoemaker|cobbler|sculptor|painter|wood ?worker|maker|craftsman|craftswoman|cook|chef|butcher|dyer|basket ?maker|ship ?builder|jeweller)\b/],
 ["servant",/\b(servant|maid|butler|cleaner|nanny|cook in a palace)\b/],["fisher",/\b(fisher(man|woman)?|diver)\b/],["herder",/\b(herder|shepherd(ess)?|goatherd|cowherd|horse ?breeder|nomad|rider)\b/],["hunter",/\b(hunter|trapper|tracker|huntress)\b/],
 ["gatherer",/\b(gatherer|forager)\b/],["farmer",/\b(farmer|peasant|farm ?hand|gardener|wine ?maker|bee ?keeper|beggar|orphan|poor)\b/]];
const WF_LIFE_NOTYET=/\b(astronaut|pilot|footballer|youtuber|streamer|influencer|programmer|coder|gamer|president|policeman|policewoman|cop|firefighter|dj|rapper|film|movie|scientist|robot|alien|superhero|god|goddess|dragon|vampire|zombie|elf|truck|car|racing|train|electrician|plumber|mechanic)\b/;
function wfLifeParseWork(text,id){const raw=String(text||"").replace(/^\s*(i('d| would)? (want|like|love) to (be|become)|i am|i'm|be|become|make me)\s+/i,"").replace(/^(a|an|the)\s+/i,"").replace(/[.!<>&"]/g,"").trim().slice(0,40),q=raw.toLowerCase();if(!raw)return null;
 if(WF_LIFE_NOTYET.test(q))return {no:"Nobody was a "+q+" in "+wfLifeYear(WF_ANCIENT.startYear)+". Try something from that time."};
 const own=Object.keys(WF_LIFE_WORK).find(k=>WF_LIFE_WORK[k].n.toLowerCase()===q),hit=own||WF_LIFE_SAID.find(([,re])=>re.test(q))?.[0];let work=hit||"maker";const can=wfLifeWorks(id);let note="";
 if(/\b(king|queen|emperor|empress|pharaoh|shogun|ruler)\b/.test(q))return {work:can.includes("noble")?"noble":can[0],title:null,note:"Nobody begins at the top. You will be born into a great family, close enough to reach for it."};
 if(!can.includes(work)&&!(work==="sailor"&&wfLifeKind(id)==="farm")){const near={soldier:"hunter",noble:can[0],trader:"maker",smith:"maker",priest:"healer",scribe:"singer",servant:"gatherer",slave:"servant",farmer:"gatherer",herder:"farmer",hunter:"herder",gatherer:"farmer",sailor:"fisher"}[work];const to=can.includes(near)?near:can[0];note="There was little call for that here, so you will live as a "+WF_LIFE_WORK[to].n.toLowerCase()+" and make of it what you can.";work=to}
 return {work,title:own?null:q,note}}
function wfLifeYear(y){return Math.abs(y)+(typeof wfEra==="function"?wfEra(y):"")}

/* ===== The person ===== */
function wfLifeAge(p,s=gameState){return Math.max(0,Math.floor(((s.date.year-p.born.year)*12+s.date.month-p.born.month)/12))}
function wfLifeBorn(age,s=gameState){const m=s.date.year*12+s.date.month-age*12-(age?Math.floor(Math.random()*12):0);return {year:Math.floor(m/12),month:((m%12)+12)%12}}
function wfLifePlace(id){const p=WF_ANCIENT.polities[id];let t=wfTheShort(id).replace(/^The /,"the ");if(/\b(Empire|Horde|Army|Sultanate|Caliphate|Khanate|Confederacy|League|Dominate|Republic)$/.test(t)&&!/^the /.test(t))t="the "+t;if(WF_ANCIENT.homeRegion!==undefined&&WFScenarioKey==="samurai"&&!p?.world)return "the land of the "+wfShort(id);/* a people is not a place: you live in its land */return /^the /.test(t)&&wfWorldPlural(id)&&!/netherlands|isles|islands|cities|clans|kingdoms|states|towns|lands|leagues|principalit/i.test(t)?"the land of "+t:t}
/* your own ruler goes by name: "Pericles", not "Pericles of Athens"; "the leaders of the Nasca" keep theirs */
function wfLifeRulerName(id,s=gameState){const r=String(wfAncientRulerName(id,s)||""),sh=wfShort(id);if(!r||/not recorded|unidentified|unknown/i.test(r))return "";for(const e of [" of "+sh," of the "+sh])if(r.endsWith(e))return /^(the|a|no) /i.test(r)?wfPolishNames(r,new Set([id])):r.slice(0,-e.length);return r}
function wfLifeRuler(L,s=gameState){return wfLifeRulerName(L.land,s)||"the ruler"}
function wfLifeTitle(L){const W=WF_LIFE_WORK[L.work];if(!W)return wfLifeAge(L)<15?"child":"looking for work";const t=L.title&&L.rank<3?(L.rank===2?"master ":"")+L.title:W.ranks[L.rank||0];return wfLifeFill(t,L)}
function wfLifePeople(L,rel){return L.people.filter(p=>p.alive&&(!rel||p.rel===rel))}
function wfLifeOne(L,who){if(who==="parent")return wfLifePeople(L).filter(p=>["mother","father"].includes(p.rel)).sort((a,b)=>wfLifeAge(b)-wfLifeAge(a))[0];if(who==="sibling")return wfLifePeople(L).find(p=>["brother","sister"].includes(p.rel));
 if(who==="spouse")return wfLifePeople(L).find(p=>["wife","husband"].includes(p.rel));if(who==="child")return wfLifePeople(L).filter(p=>["son","daughter"].includes(p.rel)).sort((a,b)=>wfLifeAge(b)-wfLifeAge(a))[0];return wfLifePeople(L).find(p=>p.rel===who)}
function wfLifeAdd(L,rel,sex,age,o={}){const id=o.land||L.land,p={id:"p"+(L.nextId=(L.nextId||0)+1),name:o.name||wfLifeName(id,sex,[L.name,...L.people.map(x=>x.name)],o.family),rel,sex,born:o.born||wfLifeBorn(age),bond:o.bond??50,alive:true,land:id};L.people.push(p);return p}
function wfLifeLog(L,text,s=gameState){L.log.push({y:s.date.year,m:s.date.month,a:wfLifeAge(L,s),t:text});if(L.log.length>240)L.log.splice(1,L.log.length-240)}
function wfLifeNew(o){const id=o.land,L={v:1,name:o.name,sex:o.sex,born:wfLifeBorn(o.age),land:id,from:id,work:o.age>=15?o.work:null,home:o.work,title:o.age>=15?o.title||null:null,rank:0,status:o.work==="slave"?"slave":"free",
  c:o.work==="noble"?9:o.work==="slave"?0:o.age>=15?2:1,h:o.age>49?62:o.age>=15?78:70,s:o.work==="noble"?38:o.work==="slave"?3:12,k:o.age>=15?Math.min(62,16+(o.age-15)*1.5):0,j:60,people:[],log:[],used:{},gen:o.gen||1,next:gameState.date.turn+1+Math.floor(Math.random()*2),story:[]};
 const fam=wfLifeFamilyName(id,L.name),a=o.age,r=n=>Math.floor(Math.random()*n);
 wfLifeAdd(L,"mother","f",a+18+r(14),{bond:66,family:wfLifeFamilyName(id,wfLifeName(id,"f"))});wfLifeAdd(L,"father","m",a+21+r(17),{bond:56,family:fam});
 for(const p of L.people){const ag=wfLifeAge(p);if(ag>52&&Math.random()<(ag-48)/34)p.alive=false}
 for(let i=0,n=a?1+r(3):r(3);i<n;i++){const x=Math.random()<.5,ag=a+(a?r(12)-5:2+r(7));if(ag>=0)wfLifeAdd(L,x?"sister":"brother",x?"f":"m",ag,{bond:48+r(20),family:fam})}
 if(a>=5)wfLifeSocial(L);
 if(a>=28){const sx=L.sex==="f"?"m":"f",sp=wfLifeAdd(L,sx==="f"?"wife":"husband",sx,Math.max(20,a-4+r(8)),{bond:58+r(20)});for(let i=0,n=1+r(3);i<n;i++){const x=Math.random()<.5,ag=Math.min(a-19,a>=45?8+r(18):1+r(8));if(ag>=0)wfLifeAdd(L,x?"daughter":"son",x?"f":"m",ag,{bond:62+r(20),family:L.sex==="m"?fam:wfLifeFamilyName(id,sp.name)})}}
 if(a>=15)L.rank=wfLifeRankFor(L);
 return L}
function wfLifeSocial(L){const a=wfLifeAge(L);for(const [rel,b] of [["friend",62],["rival",22]])if(!wfLifeOne(L,rel)){const f=rel==="friend"?L.sex==="f"?.75:.25:.5,x=Math.random()<f?"f":"m";wfLifeAdd(L,rel,x,Math.max(4,a-2+Math.floor(Math.random()*5)),{bond:b})}}
function wfLifeRankFor(L){return L.work==="slave"||L.work==="gatherer"?L.k>60?2:1:L.k>=82&&L.s>=60?3:L.k>=52&&L.s>=28?2:L.k>=24||L.work==="soldier"&&L.k>=34?1:0}

/* ===== Words ===== */
function wfLifeFill(t,L,x={}){const s=gameState,nm=k=>wfLifeOne(L,k)?.name;let N=null;
 return String(t??"").replace(/\{(\w+)\}/g,(m,k)=>{if(k==="N")return x.N?wfTheShort(x.N):"a far land";if(k==="land"||k==="place")return wfLifePlace(L.land);if(k==="ruler")return wfLifeRuler(L,s);if(k==="spouse2")return nm("spouse")||"A neighbour";if(x[k])return x[k];return nm(k)||{friend:"your friend",rival:"a neighbour",mother:"your mother",father:"your father"}[k]||"someone"})}
function wfLifeStat(v,w){return w[v>=80?4:v>=60?3:v>=40?2:v>=20?1:0]}
const WF_LIFE_WORDS={h:["Close to death","Weak","Not well","Healthy","Strong"],s:["Unknown","Known on your street","Respected","Important","Famous"],k:["A beginner","Learning","Good","Very good","A master"],j:["In despair","Unhappy","Getting by","Content","Happy"]};
function wfLifeFood(c){c=Math.round(c*10)/10;if(c<.3)return "nothing saved";if(c<1)return "food for a few weeks";const y=Math.floor(c/12);return y>=2?"food for "+y+" years":"food for "+Math.round(c)+(Math.round(c)===1?" month":" months")}
function wfLifeBondWord(b){return b>=80?"very close":b>=60?"close":b>=40?"on good terms":b>=20?"distant":"bitter"}

/* ===== The world around the person: one month of the ordinary simulation, with no nation in the player's hands ===== */
const WF_LIFE_NOBODY="_LIFE";
function wfLifeWorldMonth(){const s=gameState,life=s.life,home=life.land,ghost=structuredClone(s.nations[home]);
 Object.assign(ghost,{id:WF_LIFE_NOBODY,name:"Nobody",ai:{enabled:false}});ghost.diplomacy={relations:{},atWarWith:[],allies:[],tradePartners:[]};for(const k of ["overlord","governedBy","rivals","retainers"])delete ghost[k];
 s.nations[WF_LIFE_NOBODY]=ghost;s.playerNation=WF_LIFE_NOBODY;s.pendingOrders=[];s.policies=[];let next;
 try{next=wfAncientResolveTurn(s,[])}finally{delete s.nations[WF_LIFE_NOBODY];s.playerNation=home}
 delete next.nations[WF_LIFE_NOBODY];next.playerNation=home;next.treaties=next.treaties.filter(t=>t.proposedTo!==WF_LIFE_NOBODY&&t.proposedBy!==WF_LIFE_NOBODY);
 const mine=e=>e.nationId!==WF_LIFE_NOBODY&&!(e.actors||[]).includes(WF_LIFE_NOBODY),drop=l=>Array.isArray(l)?l.filter(mine):l;next.chronicle=drop(next.chronicle);next.lastTurnEvents=drop(next.lastTurnEvents)||[];
 if(next.ledger)next.ledger=next.ledger.filter(e=>!(e.parties||[]).includes(WF_LIFE_NOBODY));if(next.ambitions)delete next.ambitions;if(next.worldState)delete next.worldState.lastReport;
 for(const n of Object.values(next.nations))if(n.diplomacy?.relations)delete n.diplomacy.relations[WF_LIFE_NOBODY];
 Object.assign(gameState,next);gameState.life=life; /* the same object, so an action waiting for time to pass still changes the right life */delete gameState.ambitions;return gameState.lastTurnEvents}
function wfLifeLandNow(s=gameState,id=s.life.land){const n=s.nations[id],e=n?.economy||{};return {war:(n?.diplomacy?.atWarWith||[]).slice(),siege:!!e.blockaded,hungry:(e.shortageMonths||0)>0,lord:n?.governedBy||null,over:n?.overlord||null,leader:n?.government?.leader||"",plague:(s.plague?.[id]?.until||0)>s.date.turn}}

/* ===== Which cards can come ===== */
function wfLifeNear(L,s=gameState){const nb=wfAncientNeighbourIds(s,L.land).filter(x=>!wfAtWar(s,x,L.land)&&WF_ANCIENT.polities[x]);return nb.length?wfLifePick(nb):null}
function wfLifeChildren(L,a,b){return wfLifePeople(L).filter(p=>["son","daughter"].includes(p.rel)&&wfLifeAge(p)>=a&&wfLifeAge(p)<=b)}
function wfLifeFits(L,card,now,N){const a=wfLifeAge(L),x={},kind=wfLifeKind(L.land);if(a<card.a[0]||a>card.a[1])return null;
 const text=JSON.stringify([card.t,card.x,card.o]);
 if(card.gone&&wfLifeOne(L,card.gone))return null;
 for(const k of ["friend","rival","mother","father"])if(k!==card.gone&&(text.includes("{"+k+"}")||text.includes("your "+k)||text.includes("Your "+k)||new RegExp('"'+k+'":').test(text)&&["mother","father"].includes(k)&&a<15)&&!wfLifeOne(L,k))return null;
 if(text.includes("{N}")||text.includes("movenear")){if(!N)return null;x.N=N}
 for(const w of (card.w||"").split(" ").filter(Boolean)){const [k,v]=w.split(":");let ok=true,c;
  if(k==="work")ok=v.split("|").includes(L.work)||v.split("|").includes("slave")&&L.status==="slave";else if(k==="working")ok=!!L.work&&L.status!=="slave";else if(k==="settled")ok=kind!=="gath";else if(k==="gath")ok=kind==="gath";
  else if(k==="state")ok=kind==="farm";else if(k==="free")ok=L.status!=="slave";else if(k==="slave")ok=L.status==="slave";else if(k==="commoner")ok=!["noble","priest"].includes(L.work);
  else if(k==="married")ok=!!wfLifeOne(L,"spouse");else if(k==="single")ok=!wfLifeOne(L,"spouse")&&L.status!=="slave";else if(k==="friend"||k==="rival"||k==="sibling")ok=!!wfLifeOne(L,k);
  else if(k==="rich")ok=L.c>=6;else if(k==="notpoor")ok=L.c>=2;else if(k==="standing")ok=L.s>=45;else if(k==="hungry")ok=now.hungry||now.siege;else if(k==="peace")ok=!now.war.length;
  else if(k==="atsea")ok=["sailor","fisher"].includes(L.work);else if(k==="oldparent"){c=wfLifeOne(L,"parent");ok=!!c&&wfLifeAge(c)>=60&&!L.care}
  else if(k.endsWith("child")){c=wfLifeChildren(L,...({smallchild:[1,9],child:[4,12],growingchild:[12,15],teenchild:[13,19]}[k]||[0,99])).filter(p=>k!=="growingchild"||!p.path);ok=!!c.length;if(ok){const p=wfLifePick(c);x.child=p.name;x.childId=p.id}}
  if(!ok)return null}
 if(text.includes("{match}")){const sx=L.sex==="f"?"m":"f";x.match=wfLifeName(L.land,sx,[L.name,...L.people.map(p=>p.name)]);x.matchSex=sx}
 if(text.includes("{master}"))x.master=wfLifeName(L.land,Math.random()<.5?"f":"m",[L.name,...L.people.map(p=>p.name)]);
 if(text.includes("{pupil}"))x.pupil=wfLifeName(L.land,Math.random()<.5?"f":"m",[L.name,...L.people.map(p=>p.name)]);
 if(text.includes("{parent}")&&!wfLifeOne(L,"parent"))return null;if(text.includes("{sibling}")&&!wfLifeOne(L,"sibling"))return null;
 return x}
function wfLifeNextCard(L,s=gameState,gap=200){const now=wfLifeLandNow(s),N=wfLifeNear(L,s),fit=[];for(const c of WF_LIFE_CARDS){const last=L.used[c.k];if(last!=null&&s.date.turn-last<(c.on||c.once?9999:wfLifeAge(L)<15?999:gap))continue;const x=wfLifeFits(L,c,now,N);if(x)fit.push([c,x,(c.on?9:last==null?5:1)*(c.w?.startsWith("work:")?1.7:1)])}
 if(!fit.length&&gap>110&&s.date.turn-(L.cardAt??0)>12)return wfLifeNextCard(L,s,110); /* after a quiet year rather an old card than more silence */
 if(!fit.length)return null;let r=Math.random()*fit.reduce((a,f)=>a+f[2],0);const [c,x]=fit.find(f=>(r-=f[2])<0)||fit[0];L.used[c.k]=L.cardAt=s.date.turn;return wfLifeCard(c,x,L)}
/* A card for the event window. It keeps its own copy of the words and answers, so a saved game can still answer it. */
function wfLifeCard(c,x,L){const f=t=>wfLifeFill(t,L,x);return {id:"life-"+c.k+"-"+gameState.date.turn,type:"matter",life:c.k,x,scene:c.scene,headline:WF_LIFE_CAP(f(c.t).replace(/\*\*/g,"")),text:WF_LIFE_CAP(f(c.x)),opts:c.o.filter(o=>!(JSON.stringify(o).includes('movenear')&&(wfLifeAge(L)<16||L.status==="slave"||L.levy))).map(([label,small,r])=>({label:f(label).replace(/\*\*/g,""),small:f(small),r})),date:{...gameState.date},turn:gameState.date.turn,nationId:L.land,actors:[],provinceId:wfHome(L.land)}}
function wfLifeNote(headline,text,scene="record",extra={}){const L=gameState.life;return {id:"life-n"+Math.random().toString(36).slice(2,8),type:"life",headline:String(headline).replace(/\*\*/g,""),text,told:text,scene,date:{...gameState.date},nationId:L.land,actors:[],provinceId:wfHome(L.land),...extra}}

/* ===== What answers do ===== */
function wfLifeBump(L,r,x={}){const lim=(k,v)=>{L[k]=clamp((L[k]||0)+v,0,100)};if(r.c)L.c=Math.max(0,L.c+r.c*(L.work==="noble"&&r.c<0?1.8:1));if(r.h)L.h=r.h>0?clamp(L.h+r.h,0,100):Math.min(L.h,Math.max(5,L.h+r.h)); /* a card or an action can leave you very weak; only its own chance of dying, hunger or a weak month can kill */if(r.j)lim("j",r.j);if(r.k)lim("k",r.k*(L.k>70?.6:1));if(r.s)lim("s",r.s>0?r.s*(L.s>70?.55:L.status==="slave"?.5:1):r.s);
 for(const [who,d] of Object.entries(r.b||{})){const p=who==="child"&&x.childId?L.people.find(q=>q.id===x.childId):wfLifeOne(L,who);if(p)p.bond=clamp(p.bond+d,0,100)}}
function wfLifeChance(L,r){let p=r.p??1;const up=r.up;if(up==="skill")p+=(L.k-45)/160;else if(up==="standing")p+=(L.s-32)/150;else if(up==="health")p+=(L.h-65)/170;else if(up?.startsWith("bond:"))p+=((wfLifeOne(L,up.slice(5))?.bond??50)-55)/120;return clamp(p,.05,.96)}
function wfLifeOdds(L,r){if(r.p==null)return "";const p=wfLifeChance(L,r);return p>=.8?"Likely to work.":p>=.6?"A good chance.":p>=.42?"It could go either way.":p>=.25?"Risky.":"Very risky."}
function wfLifeResult(L,r,x={}){const all=[r];if(r.p!=null)all.push(Math.random()<wfLifeChance(L,r)?r.yes:r.no);let say="";for(const e of all){wfLifeBump(L,e,x);if(e.do){const t=wfLifeStep(L,e.do,x);if(t)say=(say?say+". ":"")+t}if(e.say)say=wfLifeFill(e.say,L,x)+(say?". "+say:"");if(e.die&&Math.random()<e.die*(L.h<30?2:1))L.dying=L.dying||"what happened that day"}
 if(L.h<=0)L.dying=L.dying||"poor health";return say}
function wfLifeStep(L,d,x={}){const s=gameState,[k,v]=String(d).split(":"),child=L.people.find(p=>p.id===x.childId);
 if(k==="sibling"){const f=Math.random()<.5,p=wfLifeAdd(L,f?"sister":"brother",f?"f":"m",0,{bond:55,family:wfLifeFamilyName(L.land,L.name)});return "The baby is called **"+p.name+"**"}
 if(k==="friendgone"){const p=wfLifeOne(L,"friend");if(p)p.rel="old friend";return}
 if(k==="movenear")return wfLifeMove(L,x.N);
 if(k==="court"){let p=wfLifeOne(L,"sweetheart");if(!p&&x.match)p=wfLifeAdd(L,"sweetheart",x.matchSex,Math.max(18,wfLifeAge(L)-3+Math.floor(Math.random()*7)),{name:x.match,bond:58});return}
 if(k==="marrymatch"){const old=wfLifeOne(L,"sweetheart");if(old)old.rel="old friend";const p=wfLifeAdd(L,"sweetheart",x.matchSex,Math.max(18,wfLifeAge(L)-3+Math.floor(Math.random()*7)),{name:x.match,bond:56});wfLifeWed(L,p);return}
 if(k==="lend"){L.owed=(L.owed||0)+2;return}
 if(k==="house"){L.house=true;return}
 if(k==="pupil"){if(!wfLifeOne(L,"pupil"))wfLifeAdd(L,"pupil","m",13,{name:x.pupil,bond:58});return}
 if(k==="rivalfriend"){const r=wfLifeOne(L,"rival");if(r){r.rel="friend";r.bond=62}return}
 if(k==="childdies"){if(child){child.alive=false;child.died={...s.date};wfLifeLog(L,"Your child **"+child.name+"** died.")}return}
 if(k==="value"){if(child)child.value=v;return}
 if(k==="teachchild"){if(child){child.path=L.work||L.home;child.k=26}return}
 if(k==="childchoose"){if(child)child.path=wfLifePick(wfLifeWorks(L.land).filter(w=>!["slave","noble"].includes(w)));return child?child.name+" wants to be a "+WF_LIFE_WORK[child.path].n.toLowerCase():""}
 if(k==="childrise"){if(child){child.path=wfLifeKind(L.land)==="farm"?"scribe":"priest";child.k=30;child.s=26;if(!wfLifeWorks(L.land).includes(child.path))child.path="healer"}return}
 if(k==="carehome"){L.care=true;return}
 if(k==="promote"){L.rank=Math.min(3,(L.rank||0)+1);L.floor=L.rank;const t="You are now "+wfLifeA(wfLifeTitle(L));wfLifeLog(L,t+".");return t}
 if(k==="free"){wfLifeFree(L);wfLifeLog(L,"You are free.");return}
 if(k==="runaway"){wfLifeFree(L);const N=wfLifeNear(L);wfLifeLog(L,"You ran, and you are free.");return N?wfLifeMove(L,N):""}
 if(k==="plotwin"){L.plot=true;const n=s.nations[L.land],old=wfLifeRuler(L);L.canRule=true;wfLifeLog(L,"You helped to bring down "+old+".");return "There is an empty seat now, and people are looking at you. You could take it: type **take power** on My day"}
 if(k==="levygo"){L.levy=true;L.warWith=x.foe||null;wfLifeLog(L,"You went to war"+(x.foe?" against "+wfTheShort(x.foe):"")+".");return}
 if(k==="captive"){const to=x.lord&&s.nations[x.lord]?x.lord:L.land;wfLifeEnslave(L,to);return "You are led away in a line with others. You belong to someone in "+wfLifePlace(to)+" now"}}
function wfLifeA(t){return /^(the|most|head|closest|owner|keeper)\b/.test(t)?(/^(most|head|closest|owner|keeper)\b/.test(t)?"the ":"")+t:(/^[aeiou]/i.test(t)?"an ":"a ")+t}
function wfLifeFree(L){L.status="free";L.work="servant";L.title=null;L.rank=0;L.floor=0;L.s=Math.max(L.s,8)}
function wfLifeEnslave(L,to){L.status="slave";L.work="slave";L.title=null;L.rank=0;L.floor=0;L.levy=false;L.c=0;L.s=2;L.j=Math.max(8,L.j-30);wfLifeLog(L,"You were taken captive and enslaved in "+wfLifePlace(to)+".");if(to!==L.land)wfLifeSettle(L,to,true)}
function wfLifeWed(L,p){p.rel=p.sex==="f"?"wife":"husband";p.bond=Math.max(p.bond,60);p.wed={...gameState.date};wfLifeLog(L,"You married **"+p.name+"**.")}
/* Going to live in another land: family who share the house come too. */
function wfLifeSettle(L,to,alone){const s=gameState,we=wfWorldEntry(to);if(!s.nations[to]&&we?.region)wfAncientOpenRegion(we.region,s);if(!s.nations[to]?.economy||!WF_ANCIENT.polities[to])return false;
 for(const p of wfLifePeople(L))if(!alone&&(["wife","husband"].includes(p.rel)||["son","daughter"].includes(p.rel)&&(wfLifeAge(p)<18)))p.land=to;L.land=to;L.levy=false;s.playerNation=to;s.ui.selectedNationId=to;s.ui.selectedProvinceId=wfHome(to);s.ui.selectedAncientPolity=to;s.ui.reframe=true;return true}
function wfLifeMove(L,to){if(!to||to===L.land)return "";const from=wfLifePlace(L.land);if(!wfLifeSettle(L,to))return "The way there is closed";L.s=Math.max(4,L.s*.55);const can=wfLifeWorks(to);if(L.work&&L.status!=="slave"&&!can.includes(L.work)&&!L.title){L.work=can.includes("farmer")?"farmer":can[0];L.rank=0;L.floor=0;L.k*=.6}
 wfLifeLog(L,"You left "+from+" and went to live in "+wfLifePlace(to)+".");for(const p of L.people)if(["friend","rival"].includes(p.rel)&&p.land!==to)p.rel=p.rel==="friend"?"old friend":"old rival";wfLifeSocial(L);return "You live in "+wfLifePlace(to)+" now, where few people know your name"}

/* ===== One month of the person's own life ===== */
function wfLifeEarn(L,now){const a=wfLifeAge(L),W=WF_LIFE_WORK[L.work];if(!W||a<15)return 0;const age=a<18?.85:a>70?.55:a>60?.75:1,hurt=L.h<25?.5:L.h<45?.8:1,rank=[0,.06,.22,.55][L.rank||0]*(L.work==="noble"?1.8:1),bad=now.siege?.45:now.hungry?.72:now.war.length?.93:1;return (W.e*(.82+L.k/330)+rank)*age*hurt*bad}
function wfLifeSpend(L,now){const kids=wfLifeChildren(L,0,14).length;if(wfLifeAge(L)<15)return 0;return (.92+kids*.13+(L.care?.12:0)+(wfLifeOne(L,"spouse")?-.12:0)+Math.max(0,L.c-14)*.012)*(wfLifeAge(L)<21&&!wfLifeOne(L,"spouse")&&wfLifePeople(L).some(p=>["mother","father"].includes(p.rel)&&p.land===L.land)?.82:1)*(now.hungry||now.siege?1.4:1)}
function wfLifeDeath(p,h=65){const a=wfLifeAge(p);/* yearly chance, from the shape of pre-modern life tables: high for the very young, low in youth, rising steeply with age */const y=a<1?.13:a<5?.035:a<15?.006:a<40?.008:a<50?.015:a<60?.03:a<70?.065:a<80?.14:.28;return y/12*(h<30?2.2:h<50?1.4:h>80?.75:1)}
function wfLifeMonth(L,prev,events){if(!L.seen){L.seen=true;prev={...prev,war:[],siege:false}} /* a war that was already on when you arrived still comes to your door */const s=gameState,now=wfLifeLandNow(s),a=wfLifeAge(L),out=[],child=a<15,note=(h,t,sc,x)=>out.push(wfLifeNote(h,t,sc,x));let card=null;
 /* food and savings */
 if(child){const poor=now.hungry||now.siege;if(poor)L.h=clamp(L.h-1.6,1,100);else L.h=clamp(L.h+(74-L.h)*.02,1,100);L.j=clamp(L.j+(64-L.j)*.05,0,100)}
 else{const gain=wfLifeEarn(L,now)-wfLifeSpend(L,now);L.c+=gain;if(L.c<0){const lack=Math.min(1,-L.c/.35);L.c=0;L.h=clamp(L.h-3.4*lack-(now.hungry||now.siege?.6:0),0,100);L.j=clamp(L.j-2*lack,0,100);L.hungry=(L.hungry||0)+1;if(L.hungry===2&&s.date.turn-(L.used.empty??-99)>14&&(L.used.empty=s.date.turn))card=card||wfLifeCard(WF_LIFE_SPECIAL.empty,{N:wfLifeNear(L)},L)}else L.hungry=0;if(L.h<12&&Math.random()<.05)L.dying=L.hungry?"hunger":"poor health";
  if(L.work)L.k=clamp(L.k+(L.k<40?.34:L.k<65?.17:.06),0,100);const top=a>60?58:a>45?68:80;L.h=clamp(L.h+(top-L.h)*.022,0,100);L.j=clamp(L.j+(54+(wfLifeOne(L,"spouse")?.08*wfLifeOne(L,"spouse").bond:0)-L.j)*.04,0,100);
  const f=Math.max(wfLifeRankFor(L),L.floor||0);if(L.work&&L.status!=="slave"&&f>(L.rank||0)&&s.date.turn-(L.rankAt||0)>18){const was=L.rank||0;L.rank=was+1;L.rankAt=s.date.turn;const t=wfLifeA(wfLifeTitle(L));L.s=clamp(L.s+3,0,100);wfLifeLog(L,"You became "+t+".");note("You have risen","You are now **"+t+"**. People speak to you a little differently.","assembly")}}
 /* people grow older */
 if((a===5||a===15)&&s.date.month===L.born.month)wfLifeSocial(L);
 for(const p of L.people){if(!p.alive)continue;const g=wfLifeAge(p,s);if(p.born.month===s.date.month&&["son","daughter"].includes(p.rel)&&g===18&&p.land===L.land)note(p.name+" is grown","**"+p.name+"** is eighteen, and works as a "+(WF_LIFE_WORK[p.path||L.work||"farmer"]?.n||"farmer").toLowerCase()+" now. You remember a much smaller person.","festival");
  if(Math.random()<wfLifeDeath(p,now.hungry||now.siege||now.plague?35:65)*(g<5?.8:1)){p.alive=false;p.died={...s.date};const near=["mother","father","wife","husband","son","daughter"].includes(p.rel);L.j=clamp(L.j-(near?16:6),0,100);if(p.rel==="mother"||p.rel==="father")L.care=false;if(near||["brother","sister","friend","sweetheart"].includes(p.rel)){const w=g<5?"was "+(g<1?"less than a year":g+(g===1?" year":" years"))+" old":"was "+g;wfLifeLog(L,"Your "+p.rel+" **"+p.name+"** died, "+(g<1?"less than a year old":"aged "+g)+".");note("**"+p.name+"** has died","Your "+p.rel+" **"+p.name+"** "+w+". "+(g<5?"Many families lost a child this way, and it was never easy.":g>60?"It was a long life for these times.":now.plague?"The sickness took them.":"It came quickly.")+(p.rel==="friend"?"":" You bury them the way your people do."),"funeral")}}}
 /* a child on the way */
 const sp=wfLifeOne(L,"spouse");if(L.due!=null&&s.date.turn>=L.due&&sp){L.due=null;const f=Math.random()<.49,ma=L.sex==="f"?L:sp,b=wfLifeAdd(L,f?"daughter":"son",f?"f":"m",0,{born:{year:s.date.year,month:s.date.month},bond:70,family:wfLifeFamilyName(L.land,L.sex==="m"?L.name:sp.name)});L.j=clamp(L.j+14,0,100);wfLifeLog(L,"Your "+b.rel+" **"+b.name+"** was born.");let t="You have a "+b.rel+". You call "+(f?"her":"him")+" **"+b.name+"**.";if(Math.random()<.012){if(ma===L)L.dying="childbirth";else{sp.alive=false;sp.died={...s.date};L.j=clamp(L.j-30,0,100);wfLifeLog(L,"Your wife **"+sp.name+"** died giving birth.");t+=" But **"+sp.name+"** does not live through the night. Giving birth was one of the most dangerous things a person could do."}}else t+=" Everyone comes to look, and everyone says who the baby looks like.";note("A child is born",t,"festival")}
 else if(sp&&L.due==null&&!L.levy){const ma=wfLifeAge(L.sex==="f"?L:sp),n=wfLifeChildren(L,0,99).length;if(ma>=18&&ma<=43&&Math.random()<(ma<35?.034:.014)*(n>5?.3:n>3?.6:1)*(L.wantChild?2.2:1)*(sp.bond<25?.3:1)){L.due=s.date.turn+8;note("A child is coming",L.sex==="f"?"You have felt it for a few weeks. Now you are sure: you are going to have a child.":"**"+sp.name+"** takes your hand and puts it on her belly. You are going to have a child.","festival")}}
 if(L.owed&&Math.random()<.06){const fr=wfLifeOne(L,"friend");L.c+=L.owed;L.owed=0;if(fr)note("A debt is paid","**"+fr.name+"** comes with everything they owe you, and a little more.","trade")}
 /* the world comes to the door */
 if(!child)card=wfLifeWorldCard(L,prev,now,events,note)||card;else if(now.war.length&&!prev.war.length)note("War","The grown-ups are talking in low voices. **"+WF_LIFE_CAP(wfTheShort(now.war[0]))+"** and your people are at war. Someone is sharpening something in the dark.","war");
 if(now.leader!==prev.leader&&now.leader&&!(events||[]).some(e=>e.type==="reign"&&(e.actors||[]).includes(L.land)))wfLifeLog(L,"A new ruler: "+wfLifeRuler(L)+".");
 /* death comes for everyone; before old age only sickness, war and accidents (on cards) or hunger take you */
 if(a>=46&&Math.random()<wfLifeDeath(L,L.h)*.9)L.dying=L.dying||(a>62?"old age":"a short illness");if(L.h<=0)L.dying=L.dying||(L.hungry?"hunger":"poor health");
 if(L.dying)return {out,card:null};
 if(!card&&a===15&&!L.work&&!L.asked){L.asked=true;card=wfLifeWorkCard(L)}
 if(!card&&s.date.turn>=(L.next||0)){card=wfLifeNextCard(L,s);L.next=s.date.turn+(child?9+Math.floor(Math.random()*9):3+Math.floor(Math.random()*5))}
 return {out,card}}
/* Cards that the world itself brings. */
const WF_LIFE_SPECIAL={
 empty:{k:"empty",scene:"hunger",t:"There is nothing left",x:"You have turned out every jar and every bag. There is nothing left to eat, and nobody owes you anything.",o:[["Ask your neighbours for help","",{p:.7,up:"standing",yes:{c:1.6,s:-2,say:"They do not have much either. They give you some of it"},no:{h:-5,j:-6,say:"They are sorry. They really are"}}],["Steal","If you are caught, it will cost you.",{p:.6,yes:{c:1.8,j:-4,say:"You eat in the dark, quickly"},no:{h:-9,s:-9,say:"They catch you with the bread still in your hand"}}],["Go hungry and work harder","",{h:-6,k:2,c:.7,say:"You drink water to fill your stomach, and you keep going"}]]},
 call:{k:"call",scene:"muster",t:"{place} is at war",x:"It is war with **{foeMid}**. They are calling up everyone who can carry a weapon, and your name has been read out.",o:[["Go","You will fight until there is peace.",{s:5,do:"levygo",say:"You are given a spear and shown which end to hold"}],["Pay someone to go for you","It costs 3 months of food.",{need:3,c:-3,s:-3,say:"He is seventeen and thinks that it is an adventure"}],["Hide until they have gone","",{p:.6,yes:{s:-5,j:-3,say:"You hear them call your name twice. Then they move on"},no:{s:-10,h:-6,do:"levygo",say:"They find you. You go to war anyway, at the front"}}]]},
 home:{k:"home",scene:"war",t:"{place} is at war",x:"It is war with **{foeMid}**. The ones who fight are leaving, and everything they did is still waiting to be done.",o:[["Take over the work of someone who left","",{c:.8,s:5,h:-3,k:3,say:"You do two people's work. When they come back, they will find it done"}],["Make things for the ones who fight","",{s:4,j:2,c:-.3,say:"Bandages, bread and shoes. You never learn who wore them"}],["Store all the food you can","",{c:1.2,s:-1,say:"You fill every jar. People who laughed at you will stop laughing"}]]},
 battle:{k:"battle",scene:"battle",t:"The line is shaking",x:"It is louder than you could have imagined. **{foeName}** {foeIs} coming on again, and the one beside you is looking over their shoulder.",o:[["Stand your ground","",{p:.66,up:"skill",yes:{s:10,k:6,h:-3,say:"You stand. So does the one beside you, and the one beside them. In the end it is the others who run"},no:{h:-26,s:6,die:.2,say:"You stand, and then you are on the ground, and somebody is dragging you by the arm"}}],["Pull a wounded friend out","",{p:.7,up:"health",yes:{s:8,j:4,b:{friend:10},say:"They weigh more than you thought. They live"},no:{h:-22,die:.14,s:5,say:"You almost get there"}}],["Run","",{p:.8,yes:{s:-10,j:-9,say:"You run until you cannot hear it. You will hear it for years"},no:{h:-18,s:-10,die:.12,say:"They cut down the ones who run first"}}]]},
 siege:{k:"siege",scene:"siege",t:"They have shut you in",x:"**{foeName}** {foeHas} surrounded {place}. Nothing comes in and nobody goes out. People have started to count what they have.",o:[["Share what you have with your street","",{c:-1.2,s:10,j:3,say:"Every evening you eat together. It is never enough, and nobody eats alone"}],["Hide your food and say nothing","",{c:.4,s:-3,j:-4,say:"You eat at night. You learn to chew quietly"}],["Help on the walls","",{p:.8,up:"health",yes:{s:9,h:-4,say:"You carry stones up and wounded people down"},no:{h:-22,s:7,die:.12,say:"A stone the size of your head comes over the wall"}}],["Slip out at night","You leave for {N}.",{p:.55,up:"health",yes:{do:"movenear",c:-1,say:"You crawl for an hour through a ditch, and then you walk for days"},no:{h:-16,die:.1,say:"Somebody sees you. You are lucky to get back in"}}]]},
 taken:{k:"taken",scene:"revolt",t:"{place} has fallen",x:"**{lordName}** rules here now. There are strangers in the street with weapons, and nobody knows yet what they want.",o:[["Keep your head down","",{p:.86,yes:{c:-.8,j:-5,say:"They take what they like. They do not take you"},no:{do:"captive",say:"They are choosing people, and one of them points at you"}}],["Offer to work for the new masters","",{p:.7,up:"skill",yes:{c:1.6,s:-5,say:"They need people who know how things work here. Some of your neighbours stop greeting you"},no:{s:-6,say:"They laugh. Your neighbours have seen you ask"}}],["Flee to {N}","",{p:.8,up:"health",yes:{do:"movenear",c:-1,j:-4,say:"You take what you can carry"},no:{do:"captive",say:"There are riders on the road"}}],["Fight them in secret","",{p:.45,up:"standing",yes:{s:14,j:3,say:"Things go missing. Doors are left open. They never find out who"},no:{h:-22,s:9,die:.22,say:"Somebody talked"}}]]},
 plague:{k:"plague",scene:"funeral",t:"Sickness in {place}",x:"It started near the well. Now there is somebody ill in every third house, and people cross the road when they meet.",o:[["Stay indoors","",{p:.88,yes:{c:-.8,j:-5,say:"You listen to the carts go by. Nobody in your house falls ill"},no:{h:-26,die:.16,say:"It finds you all the same"}}],["Look after the sick","",{p:.68,up:"health",yes:{s:16,j:4,k:2,say:"You carry water from house to house. People will remember who came when nobody else did"},no:{h:-30,s:14,die:.24,say:"On the ninth day you cannot get up"}}],["Leave for {N} until it is over","",{do:"movenear",c:-1,say:"You leave before they close the roads"}]]},
 hunger:{k:"hunger",scene:"hunger",t:"Hunger in {place}",x:"The stores are nearly empty. Food costs twice what it did, and it is worse every week. People have started to look thin.",o:[["Eat less, and wait for the harvest","",{h:-6,c:.5,say:"You go to bed early, because sleeping is easier"}],["Buy all you can, now","",{c:-.8,h:2,s:-1,say:"You pay too much. In a month it will look cheap"}],["Share with those who have nothing","",{c:-1.2,s:9,j:5,say:"They eat slowly, to make it last"}],["Leave for {N}","",{do:"movenear",c:-.6,say:"The road is full of people who had the same idea"}]]}};
/* G256: a soldier's battles do not all start the same way */
const WF_LIFE_FIGHTS=[{},{t:"Before it is light",x:"You were asleep when the shouting began. **{foeName}** {foeIs} already in the camp, and you have one shoe on."},{t:"The long wait",x:"You have stood here since dawn, wet and hungry. On the far side of the field **{foeMid}** {foeHas} begun to move, and nobody near you says a word."}];
function wfLifeWorldCard(L,prev,now,events,note){const s=gameState,foe=now.war.find(x=>!prev.war.includes(x)),N=wfLifeNear(L,s),a=wfLifeAge(L),nm=id=>WF_LIFE_CAP(wfTheShort(id)),foeW=id=>{const pl=!!id&&wfWorldPlural(id);return {foeMid:id?wfTheShort(id):"the enemy",foeIs:pl?"are":"is",foeHas:pl?"have":"has"}},mk=(k,x,own)=>{const c={...WF_LIFE_SPECIAL[k],...own},y={N,...x};return wfLifeCard(N?c:{...c,o:c.o.filter(o=>!JSON.stringify(o).includes("{N}")&&!JSON.stringify(o).includes("movenear"))},y,L)},recent=(k,m)=>{if(s.date.turn-(L.used["w-"+k]??-99)<m)return true;L.used["w-"+k]=s.date.turn;return false};
 if(now.lord&&now.lord!==prev.lord){wfLifeLog(L,wfLifePlace(L.land)+" fell to "+wfTheShort(now.lord)+".");L.levy=false;return mk("taken",{lord:now.lord,lordName:nm(now.lord)})}
 if(now.siege&&!prev.siege&&!recent("siege",24)){const f=s.nations[L.land].economy.blockadedBy||now.war[0];return mk("siege",{foe:f,foeName:f?nm(f):"The enemy",...foeW(f)})}
 if(foe&&!recent("war",9)){wfLifeLog(L,WF_LIFE_CAP(wfLifePlace(L.land))+" went to war with "+wfTheShort(foe)+".");const fights=L.status!=="slave"&&a>=17&&a<=50&&!["priest","noble"].includes(L.work)&&(L.sex==="m"||L.work==="soldier");
  if(L.work==="soldier"||L.levy){L.levy=true;L.warWith=foe;note(WF_LIFE_CAP(wfLifePlace(L.land))+" is at war","**"+nm(foe)+"** "+foeW(foe).foeIs+" the enemy now. You are a soldier, so nobody asks you what you think. You check your straps and wait.","muster");return null}
  if(!fights&&recent("home",42))return null;const H=window.WF_LIFE_HOME_CARDS||[{}];return mk(fights?"call":"home",{foe,foeName:nm(foe),...foeW(foe)},fights?undefined:H[(L.homeN=(L.homeN||0)+1)%H.length])}
 if(L.levy&&!now.war.length){L.levy=false;const w=L.warWith;L.warWith=null;L.s=clamp(L.s+4,0,100);L.k=clamp(L.k+3,0,100);wfLifeLog(L,"The war ended, and you came home.");if(L.work==="soldier")note("Peace","The war"+(w?" with "+wfTheShort(w):"")+" is over. You are still here, and that is more than some can say.","peace");else note("You come home","The war"+(w?" with "+wfTheShort(w):"")+" is over. You walk the last part of the road alone. Somebody sees you from a long way off and starts to run.","peace");return null}
 if(L.levy&&now.war.length){const e=(events||[]).find(e=>["battle","assault"].includes(e.type)&&(e.actors||[]).includes(L.land));if(e&&!recent("battle",9)||Math.random()<.05&&!recent("battle",12)){const f=(e?.actors||[]).find(x=>x!==L.land)||now.war[0];return mk("battle",{foe:f,foeName:nm(f),...foeW(f)},WF_LIFE_FIGHTS[Math.floor(Math.random()*WF_LIFE_FIGHTS.length)])}}
 if(now.plague&&!prev.plague&&!recent("plague",24))return mk("plague",{});
 if(now.hungry&&!prev.hungry&&!recent("hunger",30))return mk("hunger",{});return null}
function wfLifeWorkCard(L){const can=wfLifeWorks(L.land).filter(w=>!["slave","noble"].includes(w)&&w!==L.home),a=wfLifePick(can),b=wfLifePick(can.filter(w=>w!==a)),H=L.home||"farmer",slave=L.status==="slave",opt=(w,small,b2)=>[w===H?(w==="noble"?"Take your place in the family":"Do what your family does"):"Become a "+WF_LIFE_WORK[w].n.toLowerCase(),small||WF_LIFE_WORK[w].s,{start:w,b:b2}];
 return wfLifeCard({k:"firstwork",scene:"build",t:"You are fifteen",x:slave?"You are old enough to do the work of a grown person. Nobody asks what you would like.":"In these times you are almost grown. Your family wants to know what you are going to do with yourself.",o:slave?[["Do as you are told","For now.",{start:"slave",say:"You keep your eyes down and your ears open"}]]:[opt(H,WF_LIFE_WORK[H].n+". "+WF_LIFE_WORK[H].s,{father:8,mother:4}),opt(a,"",{father:-3}),opt(b,"",{father:-3})]},{},L)}
function wfLifeStartWork(L,w,title=null){L.work=w;L.title=title;L.rank=0;L.floor=0;L.rankAt=gameState.date.turn;if(w==="slave")L.status="slave";const inFam=w===L.home;L.k=Math.max(inFam?14:6,Math.min(L.k,inFam?24:L.k*.4));if(w==="noble")L.s=Math.max(L.s,34);wfLifeLog(L,"You began to live as "+wfLifeA(title||wfLifeTitle(L))+".")}

/* ===== Time ===== */
function wfLifeStepKind(){return gameState.ui.lifeStep||"next"}
const WF_LIFE_STEPS={month:["1 month",1,"1 mo"],season:["3 months",3,"3 mo"],year:["1 year",12,"1 yr"],next:["Until something happens",18,"next"]};
function wfLifeNews(events,L){const s=gameState,near=new Set(wfAncientNeighbourIds(s,L.land)),T={war:9,surrender:9,siege:8,assault:8,peace:8,revolt:8,reign:7,battle:7},seen=new Set(),pick=[];for(const e of events||[]){const mine=(e.actors||[]).includes(L.land)||e.nationId===L.land;let w=T[e.type]||(e.major?5:0);if(!w)continue;w+=mine?10:(e.actors||[]).some(x=>near.has(x))?1:0;if(!mine&&!e.major&&w<9)continue;const k=wfAncientHeadline(e);if(seen.has(k))continue;seen.add(k);pick.push([w+(e.major?2:0),e])}
 const top=pick.sort((a,b)=>b[0]-a[0]).slice(0,wfLifeAge(L)<6?0:3).map(p=>p[1]);return (events||[]).filter(e=>top.includes(e))}
function wfLifeAdvance(kind=wfLifeStepKind(),after,live){if(WFAncientBusy)return;const s0=gameState,L0=s0.life;if(L0.dead){openContextPanel("actions");return}WFAncientBusy=true;wfPace(wfLifeAdvanceRun(kind,after),live)}
function* wfLifeAdvanceRun(kind,after){const L0=gameState.life;
 try{closeContextPanel();wfAncientSnapshot();const n=typeof kind==="number"?kind:WF_LIFE_STEPS[kind][1],until=kind==="next",was={c:L0.c,h:L0.h,s:L0.s,j:L0.j,age:wfLifeAge(L0),place:L0.land};let own=[],news=[],card=null,m=0;
  for(;m<n;){const prev=wfLifeLandNow(),ev=wfLifeWorldMonth(),L=gameState.life;m++;news=news.concat(ev);const r=wfLifeMonth(L,prev,ev);own=own.concat(r.out);if(L.dying)break;if(r.card){card=r.card;break}if(until&&r.out.length)break;if(m<n&&(yield {done:m,count:until?0:n,unit:"month"}))break}
  const L=gameState.life,list=wfLifeNews(news,L).map(e=>({...e,headline:wfAncientHeadline(e)})),first=after&&!L.dying?[].concat(after()||[]):[],seq=[...first,...list,...own]; /* G257: what you did yourself comes before the news */gameState.lastTurnEvents=news;wfAncientMapLogAdd(gameState);
  if(L.dying)seq.push(wfLifeDie(L));else if(card)seq.push(card);
  if(!seq.length||!card&&!L.dead&&!after&&!own.some(e=>e.birthday||e.grown))seq.push(wfLifeSummary(L,was,m));
  wfLifeShow(seq)}
 catch(e){console.error(e);wfAncientToast("Time could not move on: "+e.message)}finally{WFAncientBusy=false;wfAncientSyncStepUi()}}
function wfLifeShow(seq,at=0){mapView=gameState.map.view;gameState.ui.eventPlayback={active:true,index:at,events:seq};if(gameState.ui.reframe){gameState.ui.reframe=false;wfAncientMapView()}renderMap();renderLedger();persist();wfAncientShowEvent(at)}
function wfLifeSummary(L,was,m){const a=wfLifeAge(L),d=L.c-was.c,now=wfLifeLandNow(),bits=[];const time=m===1?"A month":m===12?"A year":m+" months";bits.push(time+(m===1||m===12?" goes by.":" go by."));if(a>was.age)bits.push("You are **"+a+"** now.");
 if(a>=15)bits.push(Math.abs(d)<.15?"You live on what you earn, with **"+wfLifeFood(L.c)+"** put by.":d>0?"You put a little aside. You have **"+wfLifeFood(L.c)+"** saved.":"You spent more than you earned. You have **"+wfLifeFood(L.c)+"** left.");else if(a<4)bits.push(wfLifePick(["You grow out of your clothes, and somebody smaller gets them.","You sleep, you eat, and you are never quite clean.","You learn three new words, and one of them gets you into trouble."]));else bits.push(wfLifePick(["You grow out of your clothes.","You lose a tooth and find a good stick.","You learn three new words, and one of them gets you into trouble.","You run everywhere."]));
 if(L.h-was.h>4)bits.push("You feel stronger.");else if(L.h-was.h<-4)bits.push("You do not feel as strong as you did.");if(now.war.length)bits.push(WF_LIFE_CAP(wfLifePlace(L.land))+" is still at war with **"+wfLandList(now.war.map(wfTheShort))+"**.");if(now.hungry)bits.push("There is hunger in "+wfLifePlace(L.land)+".");
 const sp=wfLifeOne(L,"spouse");if(sp&&a>=18&&Math.random()<.4)bits.push(sp.bond>70?"You and **"+sp.name+"** still make each other laugh.":sp.bond<35?"You and **"+sp.name+"** do not talk much these days.":"**"+sp.name+"** is well.");
 return wfLifeNote(wfLifeSeason(gameState.date,L.land),bits.join(" "),"record",{quiet:true})}
function wfLifeSeason(d,id){const south=(WF_ANCIENT.polities[id]?.lat||0)<0,m=(d.month+(south?6:0))%12;return (Math.abs(WF_ANCIENT.polities[id]?.lat||0)<15?monthNames[d.month]:m<2||m===11?"Winter":m<5?"Spring":m<8?"Summer":"Autumn")+", "+wfLifeYear(d.year)}
/* The answer on a card. */
function wfLifePickAnswer(i){const p=gameState.ui.eventPlayback,e=p?.events?.[p.index],L=gameState.life;if(!e?.life||e.chosen!=null)return false;const o=e.opts[i];if(!o)return false;if(o.r.need&&L.c<o.r.need){wfAncientToast("You do not have enough saved for that.");return false}
 const land=L.land;let say="";if(o.r.start){wfLifeStartWork(L,o.r.start);wfLifeBump(L,{b:o.r.b,j:3});say=o.r.say||"You begin the next morning. Everything is harder than it looked"}else say=wfLifeResult(L,o.r,e.x||{});
 e.chosen=o.label.replace(/[.!?"]+$/,"")+".";e.said=String(say).replace(/[.\s]+$/,"");wfLifeLog(L,"**"+e.headline.replace(/\*\*/g,"")+".** "+WF_LIFE_CAP(e.said)+".");
 if(L.dying){p.events.push(wfLifeDie(L))}
 if(gameState.ui.reframe){gameState.ui.reframe=false;wfAncientMapView();mapView=gameState.map.view||mapView}persist();renderLedger();wfAncientShowEvent(p.index);if(L.land!==land)renderMap();return true}

/* ===== The end, and what comes after ===== */
function wfLifeDie(L){const a=wfLifeAge(L);L.dead={...gameState.date,age:a,of:L.dying};delete L.dying;const kids=wfLifeChildren(L,0,99),t="You die of "+L.dead.of+", aged **"+a+"**."+(kids.length?" "+wfLandList(kids.map(k=>"**"+k.name+"**"))+(kids.length===1?" is":" are")+" there.":wfLifeOne(L,"friend")?" **"+wfLifeOne(L,"friend").name+"** closes your eyes.":" It is very quiet.")+" "+wfLifeWorth(L);wfLifeLog(L,"You died, aged "+a+".");return wfLifeNote("The end of "+L.name,t.replace("of what happened that day","from what happened that day"),"funeral",{end:true})}
function wfLifeWorth(L){return L.s>=80?"They will tell stories about you for a hundred years.":L.s>=55?"The whole of "+wfLifePlace(L.land)+" comes to your burial.":L.s>=28?"Many people come to your burial, and some of them walked a long way.":"A few people stand by your grave, and they are the ones who mattered."}
function wfLifeHeirs(L){return wfLifeChildren(L,0,99).sort((a,b)=>b.bond-a.bond)}
function wfLifeContinue(id){const s=gameState,O=s.life,p=O.people.find(x=>x.id===id);if(!p||!O.dead)return false;const kids=wfLifeHeirs(O),a=wfLifeAge(p),L={v:1,name:p.name,sex:p.sex,born:p.born,land:O.land,from:O.land,home:p.path||O.work||"farmer",work:null,title:null,rank:0,status:O.status==="slave"?"slave":"free",c:a>=15?Math.max(1,O.c/Math.max(1,kids.length)):1,h:78,s:Math.max(8,O.s*.4+(p.s||0)),k:0,j:44,people:[],log:[],used:{},gen:(O.gen||1)+1,next:s.date.turn+2,nextId:O.nextId,house:O.house,line:[...(O.line||[]),{name:O.name,born:O.born.year,died:O.dead.year,was:wfLifeTitle(O),land:O.land}]};
 const sp=O.people.find(x=>["wife","husband"].includes(x.rel)&&x.alive),R=(x,rel)=>({...x,rel,bond:clamp(x.bond,20,90)});if(sp)L.people.push(R(sp,sp.sex==="f"?"mother":"father"));L.people.push({id:"p"+(++L.nextId),name:O.name,rel:O.sex==="f"?"mother":"father",sex:O.sex,born:O.born,bond:p.bond,alive:false,died:{...O.dead},land:O.land});
 for(const k of kids)if(k.id!==p.id)L.people.push(R(k,k.sex==="f"?"sister":"brother"));for(const x of O.people)if(x.alive&&x.rel==="friend")L.people.push(R(x,"old friend"));
 s.life=L;if(a>=15){wfLifeStartWork(L,L.status==="slave"?"slave":L.home);L.k=Math.max(L.k,Math.min(60,(p.k||12)+(a-15)*1.5));L.rank=wfLifeRankFor(L)}else L.home=p.path||O.work||"farmer";if(a>=5)wfLifeSocial(L);
 L.log=[];wfLifeLog(L,"Your "+(O.sex==="f"?"mother":"father")+" **"+O.name+"** died. You carry on.");closeContextPanel();wfLifeShow([wfLifeNote("You are "+L.name,"You are **"+a+"** years old, the "+(p.sex==="f"?"daughter":"son")+" of "+O.name+". "+(a>=15?"You have what they left you, what they taught you, and the rest of your life.":"You are still a child, and the world has just become much bigger."),"envoys")]);return true}

/* ===== From a person to a ruler ===== */
function wfLifeRule(){const s=gameState,L=s.life,id=L.land,n=s.nations[id];L.ruler=true;L.levy=false;s.playerNation=id;s.pendingOrders=[];s.policies=[];s.chats={};delete s.ambitions;s.campaign.mode="country";n.ownName=L.name;wfAncientEnsureAmbitions(s);WFAncientPlan=null;s.ui.selectedNationId=id;s.ui.selectedProvinceId=wfHome(id);s.ui.eventPlayback={active:false,index:0,events:[]};
 wfLifeLog(L,"You took power in "+wfLifePlace(id)+".");s.chronicle.push({date:{...s.date},text:L.name+", "+(L.sex==="f"?"a woman":"a man")+" who began as "+wfLifeA(WF_LIFE_WORK[L.home]?.ranks[0]||"nobody").replace(/\{\w+\}/g,"the ruler")+", now rules "+wfTheShort(id)+"."});wfLifeBody();closeContextPanel();s.ui.reframe=true;enterGameplay();wfAncientToast("You now rule "+wfTheShort(id)+". The whole land waits for your orders.")}
