// G172: Persia. "bribe Athenian leaders" was a gift to Athens: paying a land's leading men is now a custom intelligence action (the report
// is what bought men bring), with Megabazus' failed mission to Sparta for Persia (Thucydides 1.109). "bribe Sparta" alone stays a gift (M62).
// "send Megabazus to Sparta with gold" is envoys with gifts; royal parks (Xenophon, Oeconomicus 4.20-25) and summoning the satraps.
// Run: node dev-tests/wf_g172_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('PER');
 const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {orders:pl.orders||[],o:(pl.orders||[]).map(o=>o.type+':'+(o.targetNation||'')).join(','),a:(pl.advice||[]).join(' ')+' '+(pl.question?.text||pl.question||'')}};
 const out={br:await plan('bribe Athenian leaders'),eph:await plan('bribe the ephors of Sparta'),g:await plan('bribe Sparta'),own:await plan('bribe our generals'),meg:await plan('send Megabazus to Sparta with gold'),par:await plan('build a paradise'),sat:await plan('summon the satraps')};
 out.cat=out.br.orders[0]?.category;out.title=out.br.orders[0]?.title;
 wfAncientCreateCampaign('COR');out.cor=await plan('bribe Athenian politicians');return out});
ok(r.br.o==='custom_action:ATH'&&r.cat==='intelligence'&&/Bribe leading men of Athens/.test(r.title)&&/Thucydides 1\.109/.test(r.br.a),'Persia: bribing Athenian leaders is a secret action with the source',JSON.stringify(r.br.a).slice(0,200));
ok(r.eph.o==='custom_action:SPA','bribing the ephors targets Sparta',r.eph.o);
ok(!/^custom_action/.test(r.g.o)&&/Sparta/.test(r.g.a),'"bribe Sparta" alone stays a gift',JSON.stringify(r.g).slice(0,200));
ok(!/custom_action:/.test(r.own.o)||!/Bribe leading men/.test(r.own.a),'"bribe our generals" is not aimed at a foreign land',JSON.stringify(r.own).slice(0,200));
ok(r.cor.o==='custom_action:ATH'&&!/1\.109/.test(r.cor.a),'Corinth: the same order without the Persian note',JSON.stringify(r.cor).slice(0,200));
ok(r.meg.o==='improve_relations:SPA'&&/1\.109/.test(r.meg.a),'a named envoy with gold is envoys with gifts',JSON.stringify(r.meg).slice(0,200));
ok(/^custom_action/.test(r.par.o)&&/Oeconomicus/.test(r.par.a)&&/^custom_action/.test(r.sat.o),'a royal park and summoning the satraps are custom actions',r.par.o+' '+r.sat.o);
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G172 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
