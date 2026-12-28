/* G386, G387: the great days of a life, its birthdays and its last card are long enough (relief/life/after.js) */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const file=path.resolve(__dirname,process.argv[2]||"../index.html"),b=await chromium.launch(),p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"],deviceScaleFactor:1})).newPage(),errs=[];let bad=0;const ok=(c,t)=>{console.log((c?"PASS ":"FAIL ")+t);if(!c)bad++};p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+file);await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM");enterGameplay();const L=gameState.life=wfLifeNew({land:"ROM",sex:"m",name:"Marcus",age:40,work:"farmer"});
  const day=(h,t)=>wfLifeNote(h,t,"festival").text,o={days:["You are born","A child is coming","A child is born","You have risen","Publius is grown","A debt is paid","War","Rome is at war","Peace","You come home"].map(h=>[h,day(h,"It happens.").length]),
   birthdays:[4,5,6,7,8,9,10,11,12,13,14].map(a=>[a,wfLifeNote("You are x",WF_CHILD_AGES[a]+" Open **My day** and choose what you want to do.","festival",{birthday:a}).text]),grief:day("A child is born","You have a son. But **Julia** does not live through the night."),other:day("You are thirty","It happens.")};
  wfLifeLog(L,"You married **Julia**.");wfLifeLog(L,"Rome went to war with Gaul.");wfLifeLog(L,"You travelled to Egypt and came home.");
  o.last=["hunger","old age","your wounds","childbirth","the dangers of the road","a short illness"].map(d=>{const K=JSON.parse(JSON.stringify(L));K.dying=d;gameState.life=K;return wfLifeDie(K).text});
  const C=gameState.life=wfLifeNew({land:"ROM",sex:"f",name:"Tullia",age:3,work:"farmer"});C.dying="a short illness";o.small=wfLifeDie(C).text;return o});
 for(const [h,n] of r.days)ok(n>300,h+": "+n);for(const [a,t] of r.birthdays)ok(t.length>260&&/\n\nOpen \*\*My day/.test(t),"birthday "+a+": "+t.length);
 ok(/neighbour who has milk/.test(r.grief),"a birth that costs a life is told quietly");ok(r.other==="It happens.","other cards stay as they were");
 for(const t of r.last)ok(t.length>420&&/you married \*\*Julia/.test(t)&&/one war/.test(t)&&!/undefined|NaN/.test(t),t.replace(/\n/g," ").slice(0,900));ok(!/At \d/.test(r.small),"a small child: "+r.small);
 ok(!errs.length,"no errors "+errs);await b.close();process.exit(bad?1:0)})();
