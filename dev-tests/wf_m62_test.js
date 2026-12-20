// M62: more everyday phrases (metal, Dilmun, taxes, bribes, threats, the border, spying, stability, the gods, palaces, boats)
// and "cancel all orders" / "stop sending gifts" in the order box.
// Run: node dev-tests/wf_m62_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
const cases=[["we need more copper","buy_copper"],["trade for tin","buy_copper"],["send an expedition to dilmun","?Dilmun"],["raise taxes","?tax rate"],["pay umma to leave us alone","?give Umma"],["bribe kish","?give Kish"],["threaten umma","issue_warning:UMM"],["insult umma","issue_warning:UMM"],["guard the border","?border"],["station troops at the gu'edena","?border"],["find out what umma is planning","custom_action:UMM"],["make the people happy","?stability"],["honour the gods","?Ningirsu"],["build a palace","custom_action"],["build boats","custom_action"],["build a temple and boats","build_temple"],["keep the people fed","set_rations"],["defend the gu'edena from umma","fortify_city"],["hold a festival in the fields","custom_action"],["lower taxes","custom_action"]];
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(cs=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;const F=wfAncientFacts(gameState);
 return cs.map(([t,want])=>{const x=wfAncientRulesInterpret(t,F);return {t,want,got:(x.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')),q:x.question||''}})},cases);
for(const x of r){const good=x.want.startsWith('?')?(x.q.includes(x.want.slice(1))&&!x.got.length):x.got.some(g=>g===x.want||(!x.want.includes(':')&&g.split(':')[0]===x.want));ok(good,`"${x.t}" → ${x.want}`,JSON.stringify(x))}
const raise=await p.evaluate(()=>{const x=wfAncientRulesInterpret("raise taxes",wfAncientFacts(gameState));return x.orders.some(o=>o.type==="custom_action")});
ok(!raise,'"raise taxes" no longer drafts relief for the households');
const c=await p.evaluate(async()=>{await wfAncientDoIt("Send envoys with gifts to Ur");await wfAncientDoIt("Dig more canals");const a=gameState.pendingOrders.map(o=>o.type);await wfAncientDoIt("stop sending gifts");const b=gameState.pendingOrders.map(o=>o.type);await wfAncientDoIt("cancel all orders");return {a,b,c:gameState.pendingOrders.length}});
ok(c.a.includes('improve_relations')&&c.a.includes('build_irrigation'),'two orders queued',JSON.stringify(c));
ok(!c.b.includes('improve_relations')&&c.b.includes('build_irrigation'),'"stop sending gifts" removes only the gift orders',JSON.stringify(c));
ok(c.c===0,'"cancel all orders" empties the turn',JSON.stringify(c));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM62 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
