// G91: typed orders from play-testing Yue and Kush: lands gone by 431 BCE (Wu, Assyria) are named with what became of them;
// Egypt and Babylon are Persia's; goods sent as presents are envoys with gifts; rites to gods and ancestors; pyramids and tombs
// are temple works; forging weapons; avenge/punish means war; "hegemon" is an expansion goal. Run: node dev-tests/wf_g91_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plan=(id,list)=>p.evaluate(async([id,list])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=false;gameState.settings.useAI=false;wfAncientCreateCampaign(id);const o={};
 for(const t of list){const pl=await wfAncientMakePlan(t,'actions');o[t]={orders:(pl.orders||[]).map(x=>x.type+(x.targetNation?':'+x.targetNation:'')),title:(pl.orders||[]).map(x=>x.title||'').join(''),advice:(pl.advice||[]).join(' '),q:pl.question||'',left:(pl.notUnderstood||[]).join(';')}}return o},[id,list]);
const y=await plan('YUE',['attack Wu','avenge ourselves on Chu','forge bronze swords','send silk to the Zhou king','honour King Goujian\'s memory','make Yue the hegemon']);
ok(!y['attack Wu'].orders.length&&/Yue conquered it in 473 BCE/.test(y['attack Wu'].advice),'Wu is gone: Yue conquered it in 473 BCE',JSON.stringify(y['attack Wu']));
ok(/not at war with Chu/.test(y['avenge ourselves on Chu'].q),'"avenge ourselves on Chu" asks about war',JSON.stringify(y['avenge ourselves on Chu']));
ok(y['forge bronze swords'].orders.join()==='custom_action'&&/Forge weapons/.test(y['forge bronze swords'].title),'forging bronze swords');
ok(y['send silk to the Zhou king'].orders.join()==='improve_relations:ZHO','silk for the Zhou king is a gift by envoys',JSON.stringify(y['send silk to the Zhou king']));
ok(/Honour the ancestors/.test(y["honour King Goujian's memory"].title),'honouring a dead king is ancestor rites',JSON.stringify(y["honour King Goujian's memory"]));
ok(/Expanding our land/.test(y['make Yue the hegemon'].q),'"hegemon" is an expansion goal',y['make Yue the hegemon'].q);
const k=await plan('KUS',['trade gold with Egypt','send ivory to the Persian king','build pyramids','worship Amun','attack Assyria']);
ok(k['trade gold with Egypt'].orders.join()==='propose_treaty:PER','Egypt is part of the Persian Empire',JSON.stringify(k['trade gold with Egypt']));
ok(k['send ivory to the Persian king'].orders.join()==='improve_relations:PER','ivory for the Persian king');
ok(k['build pyramids'].orders.join()==='build_temple'&&/temple works/.test(k['build pyramids'].advice),'Kush builds pyramids as temple works');
ok(k['worship Amun'].orders.join()==='custom_action'&&/rites and offerings to Amun/.test(k['worship Amun'].title),'rites to Amun',JSON.stringify(k['worship Amun']));
ok(/Assyria fell in 612/.test(k['attack Assyria'].advice),'Assyria is long gone',JSON.stringify(k['attack Assyria']));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG91 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
