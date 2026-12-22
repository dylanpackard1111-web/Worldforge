// G113: orders from Carthage, Persia, the Scythians and the Celts that did nothing or went wrong: exploring with no direction asks which
// way (naming the first unknown land each way), more trade goods (tin, purple dye...), satraps collecting tribute, a revolt put down when
// none has risen (not a war on Athens), marching to a place in your own lands, "ride against X", breeding horses, hiring druids, and
// "the Etruscans" meaning the Etruscan cities once that league is on the map (Veii keeps its own name).
// Run: node dev-tests/wf_g113_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),q:pl.question||'',c:(pl.choices||[]).map(c=>c.label+'='+c.text),adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
const c=await plans('CAR',['send Hanno to explore the coast of Africa','trade tin with the Britons','sell purple dye to the Iberians']);
const ex=c['send Hanno to explore the coast of Africa'],lands=ex.c.map(x=>x.split('=')[0].replace(/^\w+: toward /,''));
ok(/Which way should the explorers go/.test(ex.q)&&ex.c.length>=2&&new Set(lands).size===lands.length&&ex.c.every(x=>/=Send explorers (west|east|north|south)$/.test(x)),'exploring with no direction asks which way, one land per way',JSON.stringify(ex));
ok(c['trade tin with the Britons'].o==='propose_treaty:BRI','tin is a trade good',JSON.stringify(c['trade tin with the Britons']));
ok(c['sell purple dye to the Iberians'].o==='propose_treaty:IBE','purple dye is a trade good',JSON.stringify(c['sell purple dye to the Iberians']));
const r=await plans('PER',['send satraps to collect tribute','crush the revolt in Egypt','march the Immortals to Babylon','march the army to Susa']);
ok(/no tax rate/.test(r['send satraps to collect tribute'].q),'satraps collecting tribute get the tax answer',JSON.stringify(r['send satraps to collect tribute']));
ok(r['crush the revolt in Egypt'].titles==='Keep order in the provinces'&&!/declare_war/.test(r['crush the revolt in Egypt'].o)&&/broke away from Persia in 404 BCE/.test(r['crush the revolt in Egypt'].adv),'a revolt that has not happened is a show of force at home, with Egypt\'s real date',JSON.stringify(r['crush the revolt in Egypt']));
ok(!r['march the Immortals to Babylon'].o&&/own lands/.test(r['march the Immortals to Babylon'].adv)&&/own lands/.test(r['march the army to Susa'].adv),'marching to a place in your own lands is explained',JSON.stringify([r['march the Immortals to Babylon'],r['march the army to Susa']]));
const y=await plans('SCY',['ride against the Persians','breed more horses','raise more cavalry']);
ok(y['ride against the Persians'].o==='declare_war:PER,march_levy:PER','"ride against X" attacks',JSON.stringify(y['ride against the Persians']));
ok(y['breed more horses'].titles==='Tend and breed the herds'&&y['raise more cavalry'].o==='raise_levy','horses are herds; cavalry is levy',JSON.stringify([y['breed more horses'],y['raise more cavalry']]));
const e=await plans('CEL',['hire druids','raid the Etruscans','ride against the Etruscans']);
ok(e['hire druids'].titles==='Invite druids to court','hiring druids is patronage at court',JSON.stringify(e['hire druids']));
ok(/Etruscan cities/.test(e['raid the Etruscans'].q)&&e['ride against the Etruscans'].o==='declare_war:ETR,march_levy:ETR','"the Etruscans" are the Etruscan cities once that league is on the map',JSON.stringify([e['raid the Etruscans'],e['ride against the Etruscans']]));
const v=await plans('ROM',['make war on Veii']);
ok(v['make war on Veii'].o.startsWith('declare_war:VEI'),'Veii keeps its own name',JSON.stringify(v));
const back=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');return (WF_ANCIENT_ALIASES.VEI||[]).includes('etruscans')&&!WF_ANCIENT.polities.ETR});
ok(back,'a new game without Europe gives Veii back its Etruscan names',String(back));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G113 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
