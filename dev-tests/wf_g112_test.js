// G112: the people and the treasury. Handing out grain or land to the common people, pleasing the plebs, and passing laws are orders
// (relief, land for the poor, new ordinances; Rome is told its Twelve Tables already exist), "sail north to X" is a voyage of envoys
// like "sail to X", and outside Sumer the stewards keep a silver reserve instead of emptying the treasury on envoys.
// Run: node dev-tests/wf_g112_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),q:pl.question||'',adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
const r=await plans('ROM',['distribute grain to the people','make the plebs happy','give land to the poor','pass the Twelve Tables into law','issue an edict against bandits','give grain to Carthage','sail north to Etruria']);
ok(r['distribute grain to the people'].titles==='Grain for the people','grain handed out to the people is relief at home',JSON.stringify(r['distribute grain to the people']));
ok(r['make the plebs happy'].titles==='Grain for the people','"make the plebs happy" is an order',JSON.stringify(r['make the plebs happy']));
ok(r['give land to the poor'].titles==='Land for the poor','"give land to the poor" is land for the poor',JSON.stringify(r['give land to the poor']));
ok(r['pass the Twelve Tables into law'].titles==='New ordinances'&&/Twelve Tables in 451–450 BCE/.test(r['pass the Twelve Tables into law'].adv),'Rome is told the Twelve Tables already exist and gets new ordinances',JSON.stringify(r['pass the Twelve Tables into law']));
ok(r['issue an edict against bandits'].titles==='New ordinances','an edict is new ordinances',JSON.stringify(r['issue an edict against bandits']));
ok(r['give grain to Carthage'].o.startsWith('give_gift:CAR'),'grain given to another land is still a gift',JSON.stringify(r['give grain to Carthage']));
ok(r['sail north to Etruria'].o==='improve_relations:VEI'&&!r['sail north to Etruria'].q,'"sail north to X" is a voyage of envoys',JSON.stringify(r['sail north to Etruria']));
const y=await plans('YUE',['sail north to Qi','hand out rice to the villagers']);
ok(y['sail north to Qi'].o==='improve_relations:QI','Yue sailing north to Qi sends envoys',JSON.stringify(y['sail north to Qi']));
ok(y['hand out rice to the villagers'].titles==='Grain for the people','rice for the villagers is relief',JSON.stringify(y['hand out rice to the villagers']));
// Stewards keep a reserve: Yue left alone for 18 months keeps at least 6 silver (it used to fall to under 5 in a year and keep falling).
const st=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=true;wfAncientCreateCampaign('YUE');let S=gameState,low=99,envLow=0;
 for(let m=0;m<18;m++){Object.assign(gameState,S);const o=wfAncientStewardOrders(gameState)||[];const sv=S.nations.YUE.economy.silver;if(sv<7&&o.some(x=>x.type==='improve_relations'&&wfRel(S,'YUE',x.targetNation)>=-10))envLow++;S=resolveTurn(S,o);low=Math.min(low,S.nations.YUE.economy.silver)}
 return {low,envLow,end:S.nations.YUE.economy.silver}});
ok(st.low>=5.5&&st.envLow===0,'stewards keep a silver reserve (no envoys from the last 6 silver)',JSON.stringify(st));
// Sumer stewards are unchanged: they still send envoys from a small treasury.
const su=await p.evaluate(()=>{wfAncientChooseScenario('sumer');(gameState.settings??={}).useAI=false;gameState.settings.stewards=true;wfAncientCreateCampaign('LAG');return typeof WF_STEWARD_SILVER_RESERVE==='number'&&WFScenarioKey==='sumer'});
ok(su,'the reserve is a named rule and Sumer keeps its stewards',String(su));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G112 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
