// M68: a city you raid, a rival raiding you, and a city whose oath you break send a word in Chats.
// Run: node dev-tests/wf_m68_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const step=()=>p.evaluate(()=>{wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto&&wfAncientStopAuto()});
const last=id=>p.evaluate(id=>((gameState.chats||{})[id]||[]).slice(-1)[0]?.text||'',id);
// 1: you raid Umma
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;wfAncientStartWar(gameState,'LAG','UMM','t',()=>{});gameState.nations.LAG.economy.levy=5;const a=wfAncientArmy(gameState,'LAG');a.provinceId=wfHome('UMM');a.status='besieging';a.destination=null});
await p.evaluate(async()=>{await wfAncientDoIt("burn their fields")});await step();
let m=await p.evaluate(()=>(gameState.chats.UMM||[]).map(x=>x.text).join(' || '));ok(/burned our villages/.test(m),'Umma answers your raid in Chats',m);
// 2: oath broken
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;gameState.truces=[{a:'LAG',b:'UMM',until:gameState.date.turn+24,pact:true}];gameState.pendingOrders=[];wfAncientQueue({type:'declare_war',targetNation:'UMM',said:'war'})});
await step();m=await last('UMM');ok(/broke the oath/.test(m)||/at war/.test(m),'Umma speaks when you break the oath',m);
const all=await p.evaluate(()=>(gameState.chats.UMM||[]).map(x=>x.text).join(' || '));ok(/broke the oath/.test(all)||/is now at war/.test(all),'a message reaches Chats',all);
// 3: a rival raids you
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;wfAncientStartWar(gameState,'UMM','LAG','t',()=>{});const a=wfAncientArmy(gameState,'UMM');a.provinceId=wfHome('LAG');a.status='besieging';a.destination=null;gameState.nations.UMM.economy.levy=3;gameState.nations.UMM.economy.grain=60;gameState.nations.LAG.economy.walls=3});
let got='';for(let i=0;i<12&&!got;i++){await step();const t=await p.evaluate(()=>(gameState.chats.UMM||[]).map(x=>x.text).find(x=>/fields will burn/.test(x))||'');got=t}
ok(/fields will burn every season/.test(got),'a raider tells you to yield',got);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM68 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
