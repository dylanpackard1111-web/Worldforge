/* G338: a war asked about and ordered in the plainest words, in five lands and in four moments: at peace, on the march, before their walls, and (G339) with the enemy before our own. Every order offered or quoted can be given */
const {chromium,devices}=require("playwright"),path=require("path");
const Q=`who is my weakest neighbour
how is the war going
can i win this war
is it safe to attack
how strong is the enemy
how many soldiers do they have
how long will the siege last
how long until they surrender
how do i win the siege
can we take the castle
what do they want
will they accept peace
is my army big enough
why are my soldiers dying
who will help me in this war
how do i get more soldiers
how do i break the siege
how long can we hold out
will my city fall
what happens if my city falls
how do i make my walls stronger
who is attacking me
why are they attacking me
can i surrender
what happens if i surrender
where is the enemy army
who can save me
can my allies help
how much would peace cost
is my king safe
how do i get my land back
how do i get revenge
the war is over
how do i keep the peace
how do i become an empire
what is my next step`.split("\n");
const O=`attack again
keep attacking
press the attack
finish them
chase them
fight them again
take their capital
wait outside the walls
surround them
cut off their food
come back home
hold the line
send more men
demand they surrender
do it again
same again
throw them back
drive them out
save us
hold out
close the gates
open the gates
hide the people
ambush them
poison them
pay them off
give them what they want
call my friends
take back our land
refuse to pay
blame the generals`.split("\n");
(async()=>{const file="file://"+path.resolve(process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];let bad=0;p.on("pageerror",e=>errs.push(e.message));
const ok=(c,m)=>{console.log((c?"PASS ":"FAIL ")+m);if(!c)bad++};
await p.goto(file);await p.waitForTimeout(700);await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM")});await p.waitForTimeout(1200);
for(const [K,id,foe] of [["samurai","MOR","AMA"],["vikings","MCI","WAL"],["caesar","ROM","VEN"],["greece","COR","ATH"],["sumer","UMM","LAG"]]){
 const r=await p.evaluate(async([K,id,foe,Q,O])=>{wfAncientChooseScenario(K);const ids=WFAncientIds;if(!ids.includes(id))id=ids[0];if(!ids.includes(foe)||foe===id)foe=null;wfAncientCreateCampaign(id);(gameState.settings??={}).stewards=false;gameState.ui.guideOff=true;enterGameplay();const F=[],P=gameState.playerNation;foe=foe||wfAncientNeighbourIds(gameState,P).find(x=>!wfAllied(gameState,P,x));let n=0,siege=false,line="";
  const plan=t=>wfAncientMakePlan(t,"actions"),good=pl=>(pl.checked||[]).length||/^Understood/.test((pl.advice||[])[0]||"")||(pl.question&&!/no fixed rule|couldn't turn/.test(pl.question))||((pl.advice||[]).length&&!pl.question&&!(pl.notUnderstood||[]).length);
  const look=async when=>{for(const q of Q){n++;const a=wfAncientAdvisorPlain(wfAncientNorm(q));if(!a.entry){F.push(when+": no answer to "+q);continue}const T=a.entry.lines.join(" ");if(/undefined|NaN|null|\bthe the\b/i.test(T))F.push(when+" "+q+": "+T);for(const m of T.matchAll(/[Ww]rite “([^”]+)”/g)){const pl=await plan(m[1]);if(!good(pl))F.push(when+" “"+m[1]+"”: "+pl.question)}}
   for(const o of O){n++;const pl=await plan(o);if(!good(pl))F.push(when+" order "+o+": "+pl.question);if(/undefined|NaN/.test(JSON.stringify([pl.question,pl.advice])))F.push(when+" "+o+" bad text");for(const c of pl.choices||[]){const q=await plan(c.text);if(!good(q))F.push(when+" "+o+" choice "+c.text+": "+q.question)}}};
  await look("peace");
  if(!wfAtWar(gameState,P,foe)){const pl=await plan("declare war on "+wfShort(foe));for(const c of pl.checked)if(!c.err)wfAncientQueue({...c.order,said:"declare war on "+wfShort(foe)});wfAncientAdvance({force:true});wfAncientDismissEvents()}
  if(wfAtWar(gameState,P,foe))await look("war");else line+=" no war";
  /* set the levy before the walls, as a won battle would */
  if(wfAtWar(gameState,P,foe)){const a=wfAncientArmy(gameState,P);a.provinceId=wfHome(foe);a.destination=null;a.status="besieging";a.siegeMonths=2;gameState.nations[foe].economy.blockaded=true;gameState.nations[foe].economy.blockadedBy=P;await look("siege");siege=true;
   const h=wfAncientAdvisorPlain(" how is the war going ").entry.lines.join(" ");if(!/outside their walls/.test(h))F.push("siege not told: "+h);const k=await plan("keep attacking");if((k.orders||[]).some(o=>o.type==="march_levy"))F.push("marches on the land it besieges");line+=" "+h.slice(0,120);
   /* the other way round: the enemy before our own walls */
   {const e=gameState.nations[foe].economy;e.blockaded=false;e.blockadedBy=null;const f=wfAncientArmy(gameState,foe);f.provinceId=wfHome(P);f.destination=null;f.status="besieging";f.siegeMonths=2;Object.assign(a,{provinceId:a.homeId,destination:null,status:"garrison",siegeMonths:0});Object.assign(gameState.nations[P].economy,{blockaded:true,blockadedBy:foe});await look("besieged");
    const k=await plan("drive them out");if(!k.orders.some(o=>o.type==="sally_out"))F.push("drive them out is no sally");const g=await plan("open the gates");if(g.orders.length||(g.choices||[]).length<2)F.push("gives the land away without asking")}
   {const k=await plan("make peace with "+wfShort(foe)+" and pay 3 grain");if(k.orders[0]?.terms?.tribute?.from!==P||k.question)F.push("peace with a price: "+k.question)}}
  return {F,n,siege,line}},[K,id,foe,Q,O]);
 ok(!r.F.length,K+": "+r.n+" words read, "+(r.siege?"a siege too":"no siege")+"."+r.line+(r.F.length?"\n   "+r.F.slice(0,12).join("\n   "):""))}
ok(!errs.length,"no errors "+errs.slice(0,2));await b.close();console.log(bad?"FAILED "+bad:"ALL PASS");process.exit(bad?1:0)})()
