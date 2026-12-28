/* G406: less of the same. The player: "Make it feel less repetitive". Two years as Wessex, the Oda and the Helvetii were played and counted: "Who they are" told the same facts about one enemy on 39 cards,
   "Where you stand now" stood on 52, every month had two cards with the same two titles, and a handful of sentences came back five to eleven times.
   Now: what you have read already is folded away under one line, and only what has changed since then is told; the two monthly cards are named after what happened; and a sentence of colour, once read, rests for two years.
   Only the shown words change. What was told, and when, is kept in the save (gameState.told). */
/* months, not turns: in a life several turns can pass in a month */
function wfMonthNo(){const d=gameState.date;return d.year*12+d.month}
{const T0=()=>{const s=gameState,g=s.playerNation+"|"+WFScenarioKey+"|"+wfSeed(s);if(s.told?.game!==g)s.told={game:g,who:{},say:{},war:{},title:{}};return s.told},now=()=>wfMonthNo(),LONG=36,REST=24 /* months a sentence rests */,cap=wfAncientCap,the=x=>wfTheShort(x);
const own=e=>e&&!["brief","review","before","summary","matter","report"].includes(e.type),cache=new WeakMap();
const names=L=>wfLandList(L.map(the));
/* what one knows of a land, and what is new since it was last told */
const facts=id=>{const s=gameState,n=s.nations[id],D=n.diplomacy||{};return {l:String(n.government?.leader||""),g:String(n.government?.name||""),a:wfAncientAttitude(s,id)?.word||"",o:n.governedBy||n.overlord||"",w:(D.atWarWith||[]).slice().sort(),f:(D.allies||[]).slice().sort(),p:Math.round((Number(n.economy.levy)||0)*10)/10,t:now()}};
const news=(a,b)=>{const o=[],s=gameState,P=s.playerNation,out=(x,y)=>x.filter(i=>!y.includes(i)&&i!==P&&s.nations[i]).slice(0,4);if(a.l!==b.l&&b.l)o.push("A new ruler since you last heard: "+b.l+".");
 if(a.a!==b.a&&b.a)o.push((/you/.test(b.a)?cap(b.a):"Towards you now: "+b.a)+(a.a&&!/you/.test(a.a+b.a)?"; before that: "+a.a:"")+".");
 if(a.o!==b.o)o.push(b.o&&s.nations[b.o]?"Now under "+the(b.o)+".":"Pays tribute to nobody any more.");
 const w=out(b.w,a.w),W=out(a.w,b.w),f=out(b.f,a.f),F=out(a.f,b.f);if(w.length)o.push("Now at war with "+names(w)+".");if(W.length)o.push("No longer at war with "+names(W)+".");if(f.length)o.push("New allies: "+names(f)+".");if(F.length)o.push("No longer allied with "+names(F)+".");
 if(Math.abs(b.p-a.p)>=Math.max(1,a.p*.25))o.push("Strength now "+wfFmt(b.p)+" levy units, "+(b.p>a.p?"up":"down")+" from "+wfFmt(a.p)+".");return o.join(" ")};
const Story=wfCardStory;wfCardStory=function(e){if(!own(e)||WFScenarioKey==="sumer")return Story(e);if(cache.has(e))return cache.get(e);const html=Story(e);if(!html)return html;
 try{const M=T0(),t=now(),s=gameState,P=s.playerNation,box=document.createElement("div");box.innerHTML=html;const root=box.firstElementChild,known=document.createElement("div"),label=[],heads=[...root.querySelectorAll(":scope>.wf-story-h")],
   part=h=>{const L=[];let n=h.nextElementSibling;while(n&&!n.classList.contains("wf-story-h")){L.push(n);n=n.nextElementSibling}return L},fold=(h,L,name)=>{known.append(h,...L);if(name&&!label.includes(name))label.push(name)},ids=wfCardLands(e).filter(x=>x!==P);
  for(const h of heads){const L=part(h),k=h.textContent;
   if(/^Who /.test(k)){const old=[];ids.slice(0,4).forEach((id,i)=>{const p=L[i],f=facts(id),a=M.who[id];if(!p)return;if(!a||t-a.at>LONG){M.who[id]={...f,at:t};return}const nw=news(a,f);M.who[id]={...f,at:a.at};if(nw){const q=document.createElement("p");q.className="wf-land-p";q.innerHTML="<b>"+escapeText(wfAncientPolityName(id))+".</b> "+escapeText(nw);p.before(q)}old.push(p);if(!label.includes(the(id)))label.push(the(id))});
     if(old.length){if(old.length===L.length&&!root.contains(h.nextElementSibling)||h.nextElementSibling===old[0]&&old.length===L.length)known.append(h);else if(old.length===L.length)h.textContent="What is new";known.append(...old)}}
   else if(k==="The war"){const w=(s.wars||[]).find(x=>!x.ended&&wfCardLands(e).some(a=>x.sides.A.includes(a))&&wfCardLands(e).some(b=>x.sides.B.includes(b)));if(!w)continue;const id=w.id||w.startTurn+"|"+w.sides.A[0]+w.sides.B[0],g=(w.battles||0)+"|"+Math.round((w.score||0)/10),a=M.war[id];M.war[id]=g;if(a===g)fold(h,L,"the war");else if(a)for(const p of L)p.innerHTML=p.innerHTML.replace(/ Cause: [\s\S]*$/,"")}
   else if(k==="Where you stand now"){const n=s.nations[P],F=wfAncientForecast(s,P),g=[Math.min(F?.cover||0,99),Number(n.economy.levy)||0,Number(n.stats.stability)||0,(n.diplomacy.atWarWith||[]).length],a=M.me;if(a&&t-a.t<12&&Math.abs(g[0]-a.g[0])<2&&Math.abs(g[1]-a.g[1])<1.5&&Math.abs(g[2]-a.g[2])<10&&g[3]===a.g[3])fold(h,L,"your own stores and forces");else M.me={g,t}}
   else if(k==="What you could do next"){const g=L.map(x=>x.textContent).join(),a=M.do;if(a&&a.t===t||a&&a.g===g&&t-a.t<3)fold(h,L,"");else M.do={g,t}}
   else if(k==="Background"){const a=M.say["bg:"+ids.slice(0,2).join()];if(a!=null&&t-a<LONG)fold(h,L,"");else M.say["bg:"+ids.slice(0,2).join()]=t}}
  if(known.childNodes.length){const d=document.createElement("details");d.className="wf-why-more wf-known";d.innerHTML="<summary>"+escapeText(label.length?"What you know already: "+wfLandList(label.slice(0,3)):"More about this")+"</summary>";d.append(...known.childNodes);root.append(d)}
  const r=box.innerHTML;cache.set(e,r);return r}catch(err){console.warn("fresh",err);return html}};
/* cutting one sentence out of a paragraph that has bold names in it */
const parts=t=>t.replace(/([.!?][”"’)]?) (?=[\p{Lu}“])/gu,"$1 \n").split("\n"),cut=(p,at,len)=>{const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),r=document.createRange();let i=0,a=0;while(w.nextNode()){const n=w.currentNode,l=n.data.length;if(!a&&at<i+l){r.setStart(n,at-i);a=1}if(a&&at+len<=i+l){r.setEnd(n,at+len-i);r.deleteContents();return}i+=l}};
const STOCK=/^(?:What helps: |You can still act: |or “|Temple works or a festival would|Buy or ask for grain|Accept, refuse or counter|Loyalty and chances are game|Your answers can change what|Such a list )/,CARDS=new WeakMap();
const LIFE=/^(?:That is your own land, and so|Here nothing has changed so far|But people talk about it in|It is not your war|You have learned that this can|You listen to it, and then|Everybody who tells of it|It has been going on for years|Every traveller tells it|An oath is an oath|That is what friends are|Others count how many wars|The names of those who are|For days people stand at|Nobody can say how many fell|Those who tell of it were|They say that the ruler there|People say that there was no|It was an easy prey|The strong one came because)/;
const rest=(c,e)=>{const M=T0(),t=now(),mine=CARDS.get(e)||new Set();CARDS.set(e,mine);for(const p of c.querySelectorAll("p:not(.wf-outcome):not(.wf-tldr):not(.wf-land-p),.wf-ahead li,.wf-matter-foot")){if(p.closest(".wf-known,.wf-more-story"))continue;const S=parts(p.textContent);let at=0,left=S.length;const drop=[];
  for(const x of S){const q=x.trim(),colour=e.type==="summary"&&q.length>24&&!/\d/.test(q)&&S.length>1&&x!==S[0],k=q.slice(0,48);if(colour||STOCK.test(q)||LIFE.test(q)){const a=M.say[k];if(a!=null&&!mine.has(k)&&t-a<REST&&left>1){drop.push([at,x.length]);left--}else if(!mine.has(k)){M.say[k]=t;mine.add(k)}}at+=x.length}
  for(const [a,l] of drop.reverse())cut(p,a,l)}
 for(const k in M.say)if(t-M.say[k]>LONG)delete M.say[k]};
/* names for the month's own card, by what the month was like */
const MOOD={
 lost:["A bad month","The month of the long faces","Bad news from the field","The day nobody wants to talk about","Fewer came back than went"],
 won:["A month to remember","Good news from the field","The month of the loud songs","They came home singing","A victory, and what it cost"],
 shut:["Behind closed gates","Nobody goes in, nobody goes out","Counting the sacks","Another month inside the walls","The view from the wall","Waiting for them to go"],
 war:["A month under arms","The war goes on","Dust on the roads","News from the war","Men on the march","War, and everything else"],
 hungry:["Thin soup","The store sounds hollow","A hungry month","Smaller portions","Everybody is counting","Bread is what they talk about"],
 harvest:["The harvest is in","Full barns","The last cart comes home","Sheaves, dust and singing","What the fields gave"],
 peace:["The weapons are put away","Peace, for now","An end to it","The gates stand open again"],
 friends:["New friends","A hand is held out","Guests at the gate","Letters with seals on them","Somebody wants something"],
 busy:["Hammering from morning till night","Work goes forward","A month of small steps","Things get done","Something is taking shape"],
 quiet:["A quiet month","Nothing to write home about","Days like any others","No news is good news","The month went by","Time for the small things","An ordinary month","Nobody knocked in the night"]};
const mood=e=>{const s=gameState,P=s.playerNation,n=s.nations[P],H=(e.headlines||[]).join(" | ")+" | "+(e.report||""),me=wfShort(P).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),r=x=>new RegExp(x.replace(/@/g,"(?:the )?"+me),"i").test(H),W=(n.diplomacy.atWarWith||[]).length;
 if(r("defeats? @|storms? @|@[^|]*surrender"))return "lost";if(r("@ (?:defeats?|storms?|wins?)"))return "won";if(n.economy.blockaded||r("besieges? @"))return "shut";if(r("peace (?:with|between|comes|is made)")||r("make peace"))return "peace";
 if((wfAncientForecast(s,P)?.cover??9)<2.5)return "hungry";if(W)return "war";if(r("@[^|]*harvest|harvest"))return "harvest";if(r("propos|offer|gift|allies|trade"))return "friends";if(r("@ "))return "busy";return "quiet"};
const pick=(L,k)=>{const M=T0(),t=now(),i=L.map(x=>M.title[k+x]??-1e9);const lo=Math.min(...i),j=lo<-1e8?(()=>{const f=L.map((x,n)=>n).filter(n=>i[n]<-1e8);return f[Math.floor(wfAncientRand(wfSeed(gameState),t,"title",k)*f.length)]})():i.indexOf(lo);M.title[k+L[j]]=t;return L[j]};
const TITLES=new WeakMap();
/* which of the month's far-off stories gives the card its name: the first that has not done so lately */
const lead=e=>{let x=TITLES.get(e);if(x==null){const M=T0(),t=now(),L=e.away.top;x=L.findIndex(a=>M.title["s:"+a.h]==null||t-M.title["s:"+a.h]>REST);if(x<0)x=0;TITLES.set(e,x);M.title["s:"+L[x].h]=t}return x};
/* the two monthly cards always had the same picture, one after the other: now it follows what they tell */
const SCENE={lost:"battle",won:"festival",shut:"siege",war:"muster",hungry:"hunger",harvest:"harvest",peace:"peace",friends:"envoys",busy:"build"},CALM=["home","trade","record","harvest","assembly","sea"];
const Scene=wfSceneFor;wfSceneFor=function(e){try{if(e&&WFScenarioKey!=="sumer"&&!gameState.life){if(e.type==="brief")return SCENE[mood(e)]||CALM[now()%CALM.length];if(e.type==="summary"&&e.away?.top?.length){const h=e.away.top[lead(e)]?.h||"";return /besieg|storm|siege/i.test(h)?"siege":/defeat|march|war\b|raid/i.test(h)?"battle":/allies|alliance|join/i.test(h)?"envoys":/hunger|sickness|rations/i.test(h)?"hunger":/quarrel/i.test(h)?"assembly":/peace/i.test(h)?"peace":/dies|dead|funeral/i.test(h)?"funeral":/king|queen|leads|rules/i.test(h)?"record":CALM[(now()+3)%CALM.length]}}}catch(err){}return Scene(e)};
const Show=wfAncientShowEvent;wfAncientShowEvent=function(i){Show(i);try{if(!wfAncientMode()||WFScenarioKey==="sumer")return;const p=gameState.ui.eventPlayback,e=p?.events?.[p.index],c=$("eventCopy"),h=$("eventTitle");if(!e||!c||!h)return;if(gameState.life){if(!e.life&&e.type!=="life"&&!e.farMany)rest(c,e);return}const eb=document.querySelector("#eventSequence .eyebrow");
  if(e.type==="summary"){const M=T0(),t=now(),L=e.away?.top||[];if(L.length){const x=lead(e);
     const kind=h.textContent,ps=[...c.querySelectorAll("p.wf-away")],q=ps[x];h.textContent=cap(wfPolishSmall(L[x].h)).replace(/^Who they are: (.*)$/,(m,a)=>cap(a));if(eb&&!eb.textContent.includes("·"))eb.textContent=kind.toUpperCase()+" · "+eb.textContent;
     if(q){if(q.firstElementChild?.tagName==="B"&&/\.$/.test(q.firstElementChild.textContent)){q.firstElementChild.remove();q.innerHTML=q.innerHTML.trim()}if(x)ps[0].before(q)}}
   const f=c.querySelector("p");if(f&&/^News from \d+ other/.test(f.textContent)){M.news??=t;if(t-M.news>3)f.remove()}}
  if(e.type==="brief"){let x=TITLES.get(e);if(!x){x=pick(MOOD[mood(e)],"b:");TITLES.set(e,x)}h.textContent=String(e.title).replace(/ in brief$/,"")+": "+x.charAt(0).toLowerCase()+x.slice(1);
   for(const q of c.querySelectorAll("p")){const S=parts(q.textContent);let at=0;for(const y of S){if(/storehouses now hold/.test(y)&&S.length>1&&/Grain [\d.]+ →/.test(c.textContent)){cut(q,at,y.length);break}at+=y.length}}}
  rest(c,e)}catch(err){console.warn("fresh",err)}}}
/* G407: the same in a life. In six years a farmer read one scene under the news eleven times, because eight tellings had to do for all the world. Now there are about fifty more, each rests for five years once it has been told,
   the far-off news of a month comes on one card, and "How things stand" is only said when something has changed or half a year has passed. */
{const add=(k,child,grown)=>{WF_LIFE_FELT[k][0].push(...child);WF_LIFE_FELT[k][1].push(...grown)};
add("far",[
 "You are the first to hear it, because you were under the table. You run to tell the others, and on the way you forget the name, so you put in another one. Two days later somebody tells you the news, with your name in it.",
 "You ask who the good ones are. It gets complicated. One of them has done this, and the other did that before. You say that you will be for the ones with the better horses, and nobody has a better idea.",
 "You draw it on the ground: here are we, here is the sea, here they are. Then a hen walks across it, right through the middle of the war, and has a look at everything.",
 "The smallest one wants to know whether it can be heard from here. You all hold your breath and listen. There is something. It is the mill, and you are all a little relieved.",
 "Somebody says that boys of your age carry the water there, for the soldiers. You go and lift the big bucket, only to see. You can get it off the ground, for as long as it takes to count to four.",
 "You are told to be glad that you live here. So you go and stand in the yard for a while and are glad. There is the shed, there is the pig. It does work, a little."],[
 "Two people bring the news on the same day, one from the north and one from the south, and it does not fit together at all. They are put at one table with something to drink. By evening they have agreed on a version, and it is better than either.",
 "You hear it while you are waiting for your turn at the mill. The miller says that it will be good for the price, and the man behind you says that it will be bad for the price. They have been saying that to each other for twenty years.",
 "Somebody asks where that actually is. There is a silence, and it turns out that nobody at this table knows, though everybody has had an opinion since noon.",
 "A woman who came from there as a bride goes on kneading the dough while it is told. She does not ask anything. Later she wants to know from you, as if by the way, whether he had named any villages.",
 "It is a good story, and you catch yourself enjoying it. Then you see the hands of the man who is telling it. He keeps them under the table, and when he lifts his cup, he needs both.",
 "You tell it at home, and leave out half of it because of the children. They ask about exactly that half. Children can hear where a story has been mended. In the end you tell it, and nobody asks for another one that evening.",
 "Your neighbour nods at everything and then asks whether you have seen his ladder. You are almost grateful to him. For as long as people are looking for ladders, it cannot be so bad.",
 "Somebody has made a song of it already. It has eleven verses, and in the fourth the wrong side wins, because it rhymes better. The children are singing it by the evening, and by the next day so are you.",
 "A pedlar sells you a buckle that he says comes from there, from the field itself. It is very cheap. In the evening you look at it and hope that he was lying.",
 "The dog barks at the man who brings the news, and will not stop. He says that it is the same everywhere: they smell it on him. He does not say what, and nobody asks.",
 "You listen with half an ear, because the cow is ill. It is only the next day, with your arm round her neck, that you think: and who looks after the cows there now?",
 "A few people stay behind and talk about going away, to somewhere quiet. They count up the places, one after another, and to each of them somebody knows an objection."]);
add("past",[
 "They tell it to you because you ought to know it. You nod. What you really want to know is what they had to eat on that day, and whether anybody had brought a dog.",
 "You have to repeat it, so that it stays in your head. The first time you get the end wrong, and everybody laughs, because your end is nicer. In yours they all go home and somebody has made soup.",
 "You are lifted on to somebody's shoulders, since there is such a crowd. You see a great many hats. Later you say that you were there when it was told, and you will still say so when you are old.",
 "The old people are quite excited and the young ones do not understand why. You are the youngest of all, and you understand it best: something has happened, for once."],[
 "Somebody reads it out, or says that he is reading it, for he holds the sheet the wrong way round. Nobody tells him. You all want to know how it goes on.",
 "The news gets here on market day, and for one whole hour nobody haggles. An egg seller gives you one egg too many. When you take it back to her, she is still staring into space.",
 "You happen to be on the roof when they shout it up to you. You ask them to say it again, and then you stay up there a while. One sees rather far from there, and everything looks the same as before.",
 "Two men who have not spoken for years stand next to each other and listen, and one of them says: did you hear that? The other says yes. That is all, but people talk about it almost as much as about the news itself.",
 "It is told in one breath, and then comes the question that everybody asks: what does it mean for us? You all look at the one who can count. He shrugs. He has counted it through three times already.",
 "In the evening you find that you have salted the soup twice. You were somewhere else with your thoughts, quite a long way off, among people whom you do not know and whose names you will now not forget."]);
add("ownwar",[
 "Somebody has painted a sign on the doors, for luck. You get one on your forehead too, with a wet thumb. You do not wash that evening, and for once nobody says anything.",
 "You may not have the blue blanket any more; it is needed. You ask whether it will come back. It is a good blanket, they say, and it will look after somebody."],[
 "You sharpen everything that can be sharpened, and then there is nothing left to do. That night you lie awake and go through the names of all the boys of the village, as one counts sheep.",
 "Everything is suddenly for sale, and nobody is buying. A man offers you his good plough for a third of what it is worth. You tell him to keep it. He will want it in spring, you say, and you both look at the plough.",
 "The dead are being visited. The whole hill is full of people pulling up weeds and telling their fathers about it. You go up as well. It is quieter there than anywhere else, and a good place to think."]);
add("away",[
 "There is an empty place at the table, and you are not allowed to sit there. You put your bread on it for a moment, so that it is not quite so empty, and then you take it back and eat it.",
 "You have been given a job that was not yours: you shut in the geese now. The geese know that you are new. On the third evening the big one goes in by himself, and looks at you, and you understand that you have won."],[
 "A letter has come, for somebody three doors down, and the whole street has heard it by noon. It says that he is well, that it is wet there, and whether somebody has mended the gate. That evening six people are mending the gate.",
 "You set aside a little of everything for when they come back: dried pears, a good rope, a joke that somebody told at the mill. The joke is getting old by now. You tell it to nobody.",
 "A boy of sixteen has come back, alone, with one arm in a sling. Everybody wants to give him something to eat. He answers politely and looks past people. Only the dog he greets as he always did, and then he stays down there with it for quite some time.",
 "Somebody has brought home a cup from there, with a pattern that nobody here has seen. It stands on the shelf, and it is beautiful. It belonged to somebody. You notice that nobody drinks from it.",
 "They were promised to be back for the harvest, and nobody has said which one. The fields do not wait. You stand in a row with old men and girls, and by the third day the row has found its own step, and somebody even begins to sing."]);
add("ownfight",[
 "You had a wooden sword. You have not looked for it for some days now, and when somebody else finds it behind the shed, you say that he can have it. He runs off with it at once, shouting, and you look after him as one looks after somebody much younger."],[
 "They have asked for linen, old or new, it makes no difference, only clean. You stand in front of the chest for a long time. Then you take the good sheets, and tear them into strips as wide as a hand.",
 "Somebody comes to your door and wants to know whether he may sit down for a moment. He sits there until dark. When he gets up, he says thank you, as if you had said something."]);
add("shut",[],[
 "Somebody keeps a hen in the bedroom, and everybody knows it, and nobody says so. In the morning, when it has laid, the whole house is quiet and hopeful. Today half an egg was brought to you, in a spoon, because of your cough."]);
add("farpeace",[
 "You think that they might have asked the children. You would have had it done by lunchtime: one gets the hill and the other gets the stream, and on Sundays you change over."],[
 "So the road will be open again. You notice it by the smell, before you see it: somebody is roasting something with pepper. The man who sells it has got thin. He gives everybody a little too much.",
 "The one who tells it has been in it himself, and he is the only one who does not raise his cup. Then he does after all. “To the ones who start it,” he says. “May they live long, and have to look at it.”"]);
add("crown",[
 "You play at being king. You sit on the upturned tub, and the others have to bow, and after a while you have to climb down, because it is somebody else's turn. It seems to work better here than there."],[
 "An old man says that he has now outlived five of them, and that not one has ever asked after him. He says it rather proudly. Somebody pours him another.",
 "The new face will be on everything soon. You hold one of the old coins in your hand, worn quite smooth, and think that it bought just as much when nobody could tell any longer who it was."]);
add("sick",["You have been given a little bag of herbs to wear round your neck. It smells so bad that nobody wants to play with you anyway. Perhaps that is how it works."],[
 "People greet each other from farther away. One learns to tell by the eyes whether somebody is smiling. The healer has hung a cloth out of her window, and that means: not today, I have not slept."]);
const Tell=wfLifeNewsTell,FAR=["far","farpeace","sick","crown"],HEAD=["What people say this month","News on the road","What the ferryman says","Heard at the well","From far away","What the traders bring","Talk of the evening","Somebody has been travelling","The world, as told over a cup","Two or three things one hears","A stranger with news","Told at the market"];
/* a scene that has been told rests for five years */
const Felt=wfLifeFelt;wfLifeFelt=function(e,L=wfL()){if(e.felt!=null)return e.felt;const k=wfLifeFeltKind(e,L);if(!k)return Felt(e,L);if(k==="past"){const m=typeof wfAgeMore==="function"&&wfAgeMore(e);if(m)return e.felt=m}
 const ch=wfLifeAge(L)<15?0:1,T=WF_LIFE_FELT[k][ch],A=L.feltAt??={},t=wfMonthNo(),free=T.map((x,i)=>i).filter(i=>!(t-A[k+ch+"."+i]<60));if(!free.length){/* all of them told: the one that has rested longest, if it was a year and a half */const j=T.map((x,i)=>i).sort((a,b)=>A[k+ch+"."+a]-A[k+ch+"."+b])[0];if(j==null||t-A[k+ch+"."+j]<18)return e.felt="";free.push(j)}
 const i=free[Math.floor(wfAncientRand(wfSeed(gameState),t,"felt",k+(e.headline||""))*free.length)],from=[...String(L.name||"")].reduce((a,c)=>a+c.charCodeAt(0),0),g=ch?k:k+"0";A[k+ch+"."+i]=t;(L.felt??={})[g]=((i-from-1)%T.length+T.length)%T.length;const w=Felt(e,L);return e.felt=e.farMany?w.replace(/^[^.]*(?:(?:,\d{3})[^.]*)?\. (?=.)/,m=>/ (?:lies?|live) about | next to your own land/.test(m)?"":m):w};
/* the far-off news of one month on one card */
function wfLifeFarOne(seq,L=wfL()){if(!L||!Array.isArray(seq))return seq;const t=wfMonthNo(),by={};for(const e of seq)if(!e.life&&e.type!=="life"&&typeof e.text==="string"&&e.headline&&!["summary","brief","review","before","report","matter"].includes(e.type)&&!/\(Historical event/.test(e.text)&&FAR.includes(wfLifeFeltKind(e,L)))(by[(e.date?.year||0)*12+(e.date?.month||0)]??=[]).push(e);
 const swap=new Map(),gone=new Set(),mine={};
 /* the same for one's own army abroad: besieges, storms and breaks through in one month is one piece of news */
 for(const e of seq)if(!e.life&&typeof e.text==="string"&&e.headline&&["siege","assault","battle"].includes(e.type)&&e.nationId===L.land&&wfLifeFeltKind(e,L)==="away")(mine[(e.date?.year||0)*12+(e.date?.month||0)+"|"+((e.actors||[]).find(x=>x!==L.land)||"")]??=[]).push(e);
 for(const S of Object.values(mine))if(S.length>1){const z=S.at(-1);swap.set(S[0],{...z,text:S.map(e=>Tell(e,L)).join(" "),farMany:S.length});for(const e of S.slice(1))gone.add(e)}
 for(const m in by){const S=by[m];if(S.length<2)continue;const H=L.farHead??={},i=HEAD.map((x,n)=>n).sort((a,b)=>(H[a]??-1e6)-(H[b]??-1e6)||wfAncientRand(wfSeed(gameState),m,"far",a)-wfAncientRand(wfSeed(gameState),m,"far",b))[0];H[i]=Number(m);
  const seen=new Set(),L2=S.filter(e=>!seen.has(e.headline)&&seen.add(e.headline)),lines=L2.slice(0,5).map(e=>{const s=wfAncientCap(wfPolishSmall(String(e.headline))).replace(/\.*$/,""),x=[e.nationId,...(e.actors||[])].find(x=>x&&x!==L.land&&gameState.nations[x]),w=x&&typeof wfAwayWhere==="function"?wfAwayWhere(gameState,x):"";return s+(/^about/.test(w)?", "+w.replace(" of you"," of here"):/neighbour/.test(w)?", and that is next door":"")+"."});
  swap.set(S[0],{...S[0],headline:HEAD[i],text:lines.join(" "),farMany:L2.length,why:[]});for(const e of S.slice(1))gone.add(e)}
 return seq.filter(e=>!gone.has(e)).map(e=>swap.get(e)||e)}
const Seq=wfLifeShow;wfLifeShow=function(seq,at=0){return Seq(at?seq:wfLifeFarOne(seq),at)};
wfLifeNewsTell=function(e,L=wfL()){return e.farMany?e.text:Tell(e,L)};
/* "How things stand", when it is new */
const Show=wfAncientShowEvent;wfAncientShowEvent=function(i){Show(i);try{const L=wfL();if(!L)return;const p=gameState.ui.eventPlayback,e=p?.events?.[p.index],c=$("eventCopy");if(!e||!c)return;const h=[...c.querySelectorAll("p")].find(x=>x.textContent.trim()==="How things stand"),q=h?.nextElementSibling;if(!q)return;const s=q.textContent.replace(/[\d.,]+/g,"#"),t=wfMonthNo(),a=L.stands;if(a&&a.id!==t+"|"+(e.headline||"")&&a.s===s&&t-a.t<6){h.remove();q.remove()}else L.stands={s,t,id:t+"|"+(e.headline||"")}}catch(err){console.warn("fresh life",err)}}}
/* G409: a ruler who is written to more than once. "hello" brought the same line every time, and "Relations stand at -25. The court remains guarded." stood under every second answer.
   What this ruler has already said in this conversation is not said again. If nothing is left, the ruler says that it has been said, and gives the heart of it once more. Only plain talk: answers to proposals stay whole. */
{const HI=["You again. Good. The guard has stopped asking who it is and simply brings your letters in.","We have greeted each other already, and we meant it. What is on your mind?","Once more, good day. One could think that you are lonely over there.","Good day, for the second time or the third. Somebody here is keeping count, with little strokes on the wall.","Your messenger has not even taken off his shoes yet, and here is the next one. Come, say it.","We are still here. Nothing has moved since then except the shadow on the floor."],
 AGAIN=["You have asked that before, and nothing has changed since then.","As we said:","Perhaps the last letter was lost on the way. So, once more:","The clerk has looked it up, and he read our own answer out to us.","We have thought about it a second time and come to the same end.","If you ask us in the morning and in the evening, you will hear the same thing twice.","Ask as often as you like. It does not get any different by being asked."],
 parts=t=>t.replace(/([.!?][”"’)]?) (?=[\p{Lu}“])/gu,"$1 \n").split("\n"),bare=t=>t.replace(/^[^.:!?]{2,70} (?:answers?|replies|says?): /,"").trim().toLowerCase();
const Reply=wfAncientChatReply;wfAncientChatReply=function(id,plan,...more){const r=Reply(id,plan,...more);try{const s=gameState;if(typeof r!=="string"||WFScenarioKey==="sumer"||s.life||plan?.question||(plan?.checked||[]).length||(plan?.orders||[]).length||wfCareFor(plan?.text)||/^The envoys/.test(r))return r;
  const log=(s.chats?.[id]||[]).filter(m=>m.speaker!=="player"&&typeof m.text==="string").slice(-12);if(!log.length)return r;const past=new Set(log.flatMap(m=>parts(m.text).map(bare))),all=parts(r),left=all.filter(x=>!past.has(bare(x)));
  if(left.length===all.length)return r.replace(/^([^.:!?]{2,70}) (?:answers|replies): (\p{L})/u,(m,a,b)=>b.toUpperCase());
  const cap=t=>{t=t.trim().replace(/^[^.:!?]{2,70} (?:answers|replies): /,"");return t.charAt(0).toUpperCase()+t.slice(1)};
  if(left.length&&!past.has(bare(all[0])))return cap(left.join(""));
  const hi=/^(?:hi+|hey+|hello|helo|good (?:day|morning|evening|afternoon)|greetings|yo|hail)\b/i.test(String(plan?.text||"").trim()),told=log.map(m=>m.text).join("\n"),L=(hi?HI:AGAIN).filter(t=>!told.includes(t)),x=(L.length?L:hi?HI:AGAIN)[Math.floor(wfAncientRand(wfSeed(s),wfMonthNo(),"again",log.length)*(L.length||(hi?HI:AGAIN).length))];
  return hi?x:x+" "+cap(all[0])+(left.length?" "+left.join("").trim():"")}catch(e){console.warn("again",e);return r}}}
/* G410: three armies before one town are one piece of news in a life, not three cards; and when they come back the next summer, the card says so. */
{const RE=/^(.+?) besieges? (.+?)$/,list=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" and "+L.at(-1),Show=wfLifeShow;
globalThis.wfLifeSieges=function(out,L=wfL()){if(!L||!Array.isArray(out))return out;const G={};for(const e of out){const m=e.type==="siege"&&!e.life&&(e.actors||[]).length>1&&RE.exec(String(e.headline||""));if(m)(G[m[2]]??=[]).push([e,m[1]])}
 const gone=new Set(),swap=new Map(),K=(L.sg??={}),now=wfMonthNo();for(const [town,g] of Object.entries(G)){const mine=g.find(([e])=>e.actors[0]===L.land||e.nationId===L.land),all=mine?[mine,...g.filter(x=>x!==mine)]:g,first=all[0][0];if(!mine&&first.actors.includes(L.land))continue;
  const names=all.map(x=>x[1]),again=K[town]!=null&&now-K[town]>=6&&now-K[town]<=36;if(K[town]==null||now>K[town])K[town]=now;if(names.length<2&&!again)continue;for(const [e] of all.slice(1))gone.add(e);
  const text=String(first.text||"");swap.set(first,{...first,actors:[...new Set(all.flatMap(x=>x[0].actors))],headline:names.length>1?list(names)+" besiege "+town+(again?" again":""):first.headline+(again?" again":""),text:(again?"They were there before, and they have come back. ":"")+text+(names.length>1?(/[.!?”]$/.test(text)?"":".")+" The men of "+list(names.slice(1))+(names.length>2?" stand":" are")+" there too.":"")})}
 return swap.size?out.filter(e=>!gone.has(e)).map(e=>swap.get(e)||e):out};
wfLifeShow=function(seq,at=0){let s=seq;try{if(!at)s=wfLifeSieges(seq)}catch(e){console.warn("sieges",e)}return Show(s,at)}}
