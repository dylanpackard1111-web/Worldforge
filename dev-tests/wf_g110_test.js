// G110 (play-test: Chu, hungry after a war with Yue, typed "buy grain" and nothing happened): "buy grain" now says how much you need before
// the harvest and who can sell it (trade partners with a surplus ship it monthly; a land with grain to spare is offered trade; otherwise how
// to make stores last); "sea traders" instead of "Gulf traders" outside Sumer; "Lands part with grain"; and an order that was not understood
// suggests a nearby land to befriend, not Athens. Run: node dev-tests/wf_g110_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('CHU');const s=gameState,o={};const ask=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:(pl.orders||[]).map(x=>x.type+(x.targetNation?':'+x.targetNation:'')).join(','),q:pl.question||'',c:(pl.choices||[]).map(x=>x.label),a:(pl.advice||[]).join(' ')}};
 o.start=await ask('buy grain');s.nations.CHU.economy.grain=5;o.hungry=await ask('buy grain');s.nations.JIN.economy.grain+=60;o.rich=await ask('buy grain');
 s.nations.CHU.diplomacy.tradePartners.push('JIN');s.nations.JIN.diplomacy.tradePartners.push('CHU');o.partner=await ask('we must buy food');
 s.nations.CHU.diplomacy.tradePartners=[];s.nations.JIN.diplomacy.tradePartners=s.nations.JIN.diplomacy.tradePartners.filter(x=>x!=='CHU');o.fromJin=await ask('buy grain from Jin');o.askJin=await ask('ask Jin for grain');o.vague=await ask('blah blah food');return o});
ok(/^Understood: your stores already reach the harvest in \d+ months?/.test(r.start.a)&&!r.start.q,'with enough grain, "buy grain" says the stores reach the harvest',JSON.stringify(r.start));
ok(/^You need about [\d.]+ more grain to reach the harvest/.test(r.hungry.q)&&r.hungry.c.join()==='Release levy to the fields,Lean rations','hungry with no seller: how much is needed, and how to make stores last',JSON.stringify(r.hungry));
ok(/Jin \(about [\d.]+\) has some\. Propose trade\?$/.test(r.rich.q)&&r.rich.c[0]==='Propose trade with Jin','a land with grain to spare is offered trade',JSON.stringify(r.rich));
ok(/Jin \(about [\d.]+ to spare\) will ship it to you each month/.test(r.partner.a)&&!r.partner.o,'a partner with a surplus will ship grain each month',JSON.stringify(r.partner));
ok(r.fromJin.o==='propose_treaty:JIN'&&/sea traders/.test(r.fromJin.a)&&!/Gulf/.test(r.fromJin.a),'"buy grain from Jin" proposes trade and names the sea traders, not the Gulf traders',JSON.stringify(r.fromJin));
ok(/^Lands part with grain/.test(r.askJin.q),'"Lands part with grain", not "Cities"',r.askJin.q);
ok(r.vague.c.some(x=>/^Make friends with (Zheng|Song|Jin|Qin|Zhou royal domain|Shu|Yue|Lu|Baiyue|Zhu|Xu)$/.test(x))&&!r.vague.c.some(x=>/Athens/.test(x)),'a vague order suggests a nearby land, not Athens',JSON.stringify(r.vague.c));
const a=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('ATH');const pl=await wfAncientMakePlan('blah blah food','actions');return (pl.choices||[]).map(x=>x.label)});
ok(a.some(x=>/^Make friends with /.test(x)),'Athens still gets a suggestion',JSON.stringify(a));
const su=await p.evaluate(async()=>{wfAncientChooseScenario('sumer');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign('LAG');const pl=await wfAncientMakePlan('ask Ur for grain','actions');const p2=await wfAncientMakePlan('buy grain from Ur','actions');return [pl.question||'',(p2.advice||[]).join(' ')]});
ok(/^Cities part with grain/.test(su[0])&&/Gulf traders/.test(su[1]),'Sumer keeps "Cities" and the Gulf traders',JSON.stringify(su));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG110 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
