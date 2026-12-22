// G121: wording that only fits Sumer (four-wheeled war carts of the Standard of Ur, date palms, canal boats, tablet archives) no longer shows
// in other lands; the Americas had no horses, carts, cattle or iron in this age; famous people of other ages are explained instead of drafted;
// "annex the small states" asks which neighbour; "declare myself king" knows who already reigns as king; carvings and calendars are orders;
// a state already absorbed by the player says so; Sumer keeps its own wording.
// Run: node dev-tests/wf_g121_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(sc,me,lines)=>p.evaluate(async([sc,me,lines])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),q:pl.question||'',c:(pl.choices||[]).map(c=>c.text),nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' ')}}return out},[sc,me,lines]);
const c=await plans('greece','CHU',['build chariots','build boats on the Yangtze','plant orchards','build an archive','annex the small states to the north','declare myself king','honour Qu Yuan','conquer Cai']);
ok(c['build chariots'].titles==='War chariots'&&c['build boats on the Yangtze'].titles==='River and coastal boats'&&c['plant orchards'].titles==='Orchards and gardens'&&c['build an archive'].titles==='Archive of records','Chu gets chariots, river boats, orchards and an archive, not Sumerian wording',JSON.stringify([c['build chariots'],c['build boats on the Yangtze'],c['plant orchards'],c['build an archive']].map(x=>x.titles)));
ok(/Which land first/.test(c['annex the small states to the north'].q)&&c['annex the small states to the north'].c.length&&c['annex the small states to the north'].c.every(x=>/^declare war on /.test(x)),'annexing the small states asks which neighbour to fight',JSON.stringify(c['annex the small states to the north']));
ok(!c['declare myself king'].o&&/already reigns as king \(King Jian of Chu\)/.test(c['declare myself king'].adv),'the King of Chu already reigns as king',JSON.stringify(c['declare myself king']));
ok(!c['honour Qu Yuan'].o&&/340–278 BCE/.test(c['honour Qu Yuan'].adv),'Qu Yuan is explained as a man of the next century',JSON.stringify(c['honour Qu Yuan']));
ok(!c['conquer Cai'].q&&/Chu annexed it in 447 BCE\. Its lands are already yours\./.test(c['conquer Cai'].adv),'Cai is already part of Chu, and no question follows',JSON.stringify(c['conquer Cai']));
const l=await plans('greece','LU',['declare myself king','invite Plato to court']);
ok(l['declare myself king'].titles==='Proclaim a royal title'&&/334 BCE/.test(l['declare myself king'].adv),'the Duke of Lu may claim a royal title, with the Zhou-world note',JSON.stringify(l['declare myself king']));
ok(!l['invite Plato to court'].o&&/not yet born/.test(l['invite Plato to court'].adv),'Plato is not yet born',JSON.stringify(l['invite Plato to court']));
const a=await plans('greece','ATH',['build chariots']);
ok(a['build chariots'].titles==='Chariots for racing and display'&&/fought on foot and on horseback/.test(a['build chariots'].adv),'Athens builds chariots for races and display',JSON.stringify(a['build chariots']));
const z=await plans('greece','ZAP',['raise cavalry','build chariots','breed cattle','forge iron weapons','carve the danzantes','count the days with the calendar','build a temple on the mountain']);
ok(z['raise cavalry'].o==='raise_levy'&&/no horses in the Americas/.test(z['raise cavalry'].adv),'Zapotec cavalry is raised as warriors on foot',JSON.stringify(z['raise cavalry']));
ok(!z['build chariots'].o&&/not used in the Americas/.test(z['build chariots'].adv)&&!z['breed cattle'].o&&/no cattle/.test(z['breed cattle'].adv),'no chariots and no cattle in the Americas',JSON.stringify([z['build chariots'],z['breed cattle']]));
ok(z['forge iron weapons'].titles==='Arm the levy'&&/iron was not smelted/.test(z['forge iron weapons'].adv),'iron weapons are read as arming the levy, with the note',JSON.stringify(z['forge iron weapons']));
ok(z['carve the danzantes'].titles==='Carved stone monuments'&&z['count the days with the calendar'].titles==='Keep the calendar and watch the sky','carvings and the calendar are orders',JSON.stringify([z['carve the danzantes'],z['count the days with the calendar']]));
ok(z['build a temple on the mountain'].o==='build_temple'&&!z['build a temple on the mountain'].nu,'a temple on the mountain leaves no words over',JSON.stringify(z['build a temple on the mountain']));
const v=await plans('greece','CHV',['breed llamas']);
ok(v['breed llamas'].titles==='Llama and alpaca herds','Chavín keeps llama and alpaca herds',JSON.stringify(v['breed llamas']));
const sm=await plans('sumer','LAG',['build chariots','build boats']);
ok(/Standard of Ur/.test(sm['build chariots'].titles)&&sm['build boats'].titles==='Boats for the canals','Sumer keeps its own wording',JSON.stringify(sm));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G121 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
