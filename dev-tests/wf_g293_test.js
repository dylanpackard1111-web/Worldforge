// G293 (relief/words.js): "scout Sparta and then march on it": the second half of an order means the land of the first; "raise levy and train them" means the levy, not the enemy
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch();let ok=0,bad=0;const t=(c,m)=>{c?ok++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{persist=()=>{};const o={bad:[],keep:[]},plan=async q=>{const x=await wfAncientMakePlan(q,"actions");return x.checked.map(c=>c.order.type+":"+(c.order.targetNation||"")+":"+c.order.label)};
 for(const [K,id,friend,foe] of [["greece","ATH","Macedon","Sparta"],["samurai","ODA","Takeda","Imagawa"]]){wfAncientChooseScenario(K);wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay();
  const F=wfAncientFacts(gameState),f=wfAncientFindTargetF(wfAncientNorm(friend),F),e=wfAncientFindTargetF(wfAncientNorm(foe),F);
  for(const [q,n,re] of [["send envoys to "+friend+" and trade with it",f,/trade/i],["send envoys to "+friend+", then ally with them",f,/alliance/i],["scout "+foe+" and then march on it",e,/March/],["scout "+foe+", then march on them",e,/March/]]){const l=await plan(q);if(l.length!==2||!l.every(x=>x.includes(":"+n+":"))||!re.test(l[1]))o.bad.push(id+" "+q+" => "+l)}
  const l=await plan("raise 3 levy and train them");if(l.length!==2||!/Drill/.test(l[1]))o.bad.push(id+" train => "+l);
  for(const q of ["trade with "+friend,"send spies to "+friend+" and "+foe,"march on "+foe,"make peace with "+foe+" and trade with "+friend,"attack them"])if(wfWordsIt(q,F)!==q)o.keep.push(q+" => "+wfWordsIt(q,F))}return o});
t(!r.bad.length,"both halves of an order go to the same land "+r.bad.join(" | "));t(!r.keep.length,"other orders are left alone "+r.keep.join(" | "));t(!errs.length,"no page errors "+errs.join("; "));
console.log(ok+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})()
