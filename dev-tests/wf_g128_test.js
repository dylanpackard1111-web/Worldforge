// G128: Athens, Persia and Carthage command words. "Raid the fields of Megara" did nothing: a place that is only a marker is raided
// through the power it is allied to (Athens invaded the Megarid every year: Thucydides 2.31). "Evacuate the countryside" is Pericles'
// plan (Thucydides 2.14). "Tax the allies more" used to give the households relief; Athens' tribute is assessed (IG I3 71). Mint coins,
// pay the rowers, ostracism, the Parthenon (already built), a theatre, Laurion's mines, settlers, "the Greeks" as many cities, and the
// border-arbitration answer no longer names Mesalim of Kish outside Sumer. Run: node dev-tests/wf_g128_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,foe,lines,scen='greece')=>p.evaluate(async([me,foe,lines,scen])=>{wfAncientChooseScenario(scen);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);if(foe&&!wfAtWar(gameState,me,foe))wfAncientStartWar(gameState,me,foe,'a test quarrel',()=>{});const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),title:(pl.orders||[])[0]?.title||'',q:pl.question||'',ch:(pl.choices||[]).map(c=>c.text).join(' | '),nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' ')}}return out},[me,foe,lines,scen]);
let r=await plans('ATH','SPA',['raid the fields of Megara','evacuate the countryside','tax the allies more','raise taxes','settle the dispute with Sparta']);
ok(r['raid the fields of Megara'].o==='raid_fields:SPA'&&/whose ally it is/.test(r['raid the fields of Megara'].adv),'"raid the fields of Megara" raids Sparta, whose ally Megara is',JSON.stringify(r['raid the fields of Megara']));
ok(!r['evacuate the countryside'].o&&/Thucydides 2\.14/.test(r['evacuate the countryside'].adv),'"evacuate the countryside" is Pericles\' plan',JSON.stringify(r['evacuate the countryside']));
ok(!r['tax the allies more'].o&&/IG I³ 71/.test(r['tax the allies more'].adv),'"tax the allies more" explains the assessed tribute (it used to give the households relief)',JSON.stringify(r['tax the allies more']));
ok(/no tax rate/.test(r['raise taxes'].q),'"raise taxes" still explains there is no tax rate',JSON.stringify(r['raise taxes']));
ok(/Thucydides 1\.140/.test(r['settle the dispute with Sparta'].q)&&!/Mesalim|Kish/.test(r['settle the dispute with Sparta'].q+r['settle the dispute with Sparta'].ch)&&/Make peace with Sparta/.test(r['settle the dispute with Sparta'].ch),'settling a quarrel in Greece offers arbitration words and peace, not Mesalim of Kish',JSON.stringify(r['settle the dispute with Sparta']));
r=await plans('ATH',null,['mint more coins','pay the rowers','ostracize Cleon','build the Parthenon','build a theatre','open new mines at Laurion','send colonists to Thrace']);
ok(!r['mint more coins'].o&&/already counted as coin/.test(r['mint more coins'].adv)&&!r['pay the rowers'].o&&/upkeep/.test(r['pay the rowers'].adv),'minting coins and paying the rowers are explained',JSON.stringify([r['mint more coins'],r['pay the rowers']]));
ok(r['ostracize Cleon'].o==='custom_action'&&/ostracism/.test(r['ostracize Cleon'].title)&&/ten years/.test(r['ostracize Cleon'].adv),'"ostracize Cleon" is an ostracism vote',JSON.stringify(r['ostracize Cleon']));
ok(/already stands/.test(r['build the Parthenon'].q)&&/447 to 432/.test(r['build the Parthenon'].q),'"build the Parthenon" says it already stands',JSON.stringify(r['build the Parthenon']));
ok(r['build a theatre'].o==='custom_action'&&/theatre/.test(r['build a theatre'].title)&&r['open new mines at Laurion'].title==='Silver mines at Laurion','a theatre, and the silver mines at Laurion',JSON.stringify([r['build a theatre'],r['open new mines at Laurion']]));
ok(/held by its own people/.test(r['send colonists to Thrace'].q)&&/Clear new farmland/.test(r['send colonists to Thrace'].ch),'settlers aimed at another land ask first',JSON.stringify(r['send colonists to Thrace']));
r=await plans('PER',null,['bribe the Greeks','raise an army from all the satrapies']);
ok(/many cities/.test(r['bribe the Greeks'].q)&&/bribe sparta|bribe athens/i.test(r['bribe the Greeks'].ch),'"bribe the Greeks" asks which Greek city',JSON.stringify(r['bribe the Greeks']));
ok(r['raise an army from all the satrapies'].o==='raise_levy'&&!r['raise an army from all the satrapies'].nu,'"raise an army from all the satrapies" leaves no stray word',JSON.stringify(r['raise an army from all the satrapies']));
r=await plans('LAG',null,['settle the border with Umma'],'sumer');
ok(/Mesalim/.test(r['settle the border with Umma'].q),'Sumer keeps Mesalim of Kish',JSON.stringify(r['settle the border with Umma']));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G128 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
