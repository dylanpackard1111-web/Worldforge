/* G337 (relief/life/dry.js, ui.js): a life in a land of one God */
const {chromium,devices}=require("playwright"),path=require("path");
(async()=>{const b=await chromium.launch();let good=0,bad=0;const errs=[],ok=(c,m)=>{c?good++:bad++;console.log((c?"PASS ":"FAIL ")+m)};
const p=await(await b.newContext({...devices[process.argv[3]||"iPhone 13"]})).newPage();p.on("pageerror",e=>errs.push(e.message));await p.goto("file://"+path.resolve(process.argv[2]||"../index.html"));await p.waitForTimeout(800);
await p.evaluate(()=>{persist=()=>{};wfAncientChooseScenario("caesar");wfAncientCreateCampaign("ROM")});await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{const out=[],gods=/\b(the gods|temples?)\b/i;for(const [K,id] of [["vikings","WES"],["samurai","OTT"],["samurai","ENG"],["caesar","JUD"],["vikings","DAN"]]){wfAncientChooseScenario(K);wfAncientCreateCampaign(id);gameState.life=wfLifeNew({land:id,sex:"f",name:"T",age:30,work:"priest"});const L=gameState.life,o={id,f:wfFaithOf(id),n:0,bad:[],title:wfLifeTitle(L)};
 for(const c of WF_LIFE_CARDS){if(c.on&&!c.on[K]?.includes?.(id))continue;let ev;try{ev=wfLifeCard(c,{N:wfLifeNear(L)},L)}catch(e){continue}if(!ev)continue;o.n++;const t=JSON.stringify([ev.headline,ev.text,ev.more,wfPlaceWords(WF_LIFE_MORE[c.k]||"",id),(ev.opts||[]).map(x=>[x.label,x.small])]);const m=t.match(/.{0,60}\b(the gods|temples?)\b.{0,40}/i);if(m&&!(o.f==="jew"&&/Temple/.test(m[0])))o.bad.push(m[0])}
 const N=WFLifeNew;o.chip=wfPlaceWords(WF_LIFE_WORK.priest.n,id);out.push(o)}return out});
for(const o of r){if(o.id==="DAN")ok(o.bad.length>0&&o.chip==="Servant of the gods","the Danes keep their gods: "+o.chip);else ok(o.f&&o.n>60&&!o.bad.length&&!/gods|temple helper/.test(o.chip+o.title),o.id+" ("+o.f+"): "+o.n+" cards, "+o.chip+", "+o.title+" "+o.bad.slice(0,3).join(" | "))}
ok(!errs.length,"no page errors "+errs.join("; "));console.log(good+" passed, "+bad+" failed");await b.close();process.exit(bad?1:0)})();
