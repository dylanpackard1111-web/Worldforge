// G159: Thrace (the Odrysians) play-test. Ruler names stand for their lands ("marry my sister to Perdiccas" -> Macedon, "send envoys to
// Pericles" -> Athens); killing a ruler is refused (rulers die on the dates the sources give or by chance) with ways to work against the
// land; "Sitalces leads the army to Macedon" / "lead the army to Macedon" are a march (war question at peace), not a new general.
// "raise the Thracian tribes" raises the levy (Thucydides 2.96-98) and "rally the warriors against X" is the war question; mines are an
// economy action (Pangaion: Herodotus 7.112); Odrysian tribute from the Greek cities is explained (Thucydides 2.97).
// Run: node dev-tests/wf_g159_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),q:String(pl.question?.text||pl.question||''),ch:(pl.choices||[]).map(c=>c.text),adv:(pl.advice||[]).join(' '),title:pl.orders.map(o=>o.title||'').join('|'),text:pl.text}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ODR');
 const out={};for(const [k,t] of Object.entries({mar:'marry my sister to Perdiccas',env:'send envoys to Pericles',kill:'kill Perdiccas',lead:'Sitalces leads the army to Macedon',lead2:'lead the army to Macedon',tribes:'raise the Thracian tribes',rally:'rally the warriors against the Getae',mine:'mine gold at Mount Pangaion',trib:'collect tribute from the Greek cities'}))out[k]=await plan(t);
 wfAncientCreateCampaign('SPA');out.arch=await plan('Archidamus leads the army to Attica');return out});
ok(r.mar.o==='custom_action:MAC'&&r.mar.text==='marry my sister to Perdiccas','"marry my sister to Perdiccas" is a marriage with Macedon (typed words kept)',JSON.stringify(r.mar));
ok(r.env.o==='improve_relations:ATH','"send envoys to Pericles" goes to Athens',JSON.stringify(r.env));
ok(r.kill.o===''&&/^Assassination is not an order in this game: rulers such as Perdiccas II die on the dates the sources give/.test(r.kill.q)&&r.kill.ch.includes('Sow discord among Macedon'),'"kill Perdiccas" is refused with other ways to act',JSON.stringify(r.kill));
ok(r.lead.o===''&&/^You are not at war with Macedon\. Marching there means war/.test(r.lead.q)&&r.lead2.o===''&&/^You are not at war with Macedon/.test(r.lead2.q),'"Sitalces leads the army to Macedon" asks about war, no new general',JSON.stringify([r.lead,r.lead2]));
ok(r.arch.o==='march_levy:ATH','Sparta at war: "Archidamus leads the army to Attica" marches on Athens',JSON.stringify(r.arch));
ok(r.tribes.o==='raise_levy:'&&/Thucydides 2\.96/.test(r.tribes.adv),'"raise the Thracian tribes" raises the levy',JSON.stringify(r.tribes));
ok(r.rally.o===''&&/^You are not at war with the Getae\. Sending the levy against them means war/.test(r.rally.q),'"rally the warriors against the Getae" is the war question (plural "them")',JSON.stringify(r.rally));
ok(r.mine.o==='custom_action:'&&/Mount Pangaion/.test(r.mine.title)&&/Herodotus 7\.112/.test(r.mine.adv),'"mine gold at Mount Pangaion" works the mines (Herodotus 7.112)',JSON.stringify(r.mine));
ok(r.trib.o===''&&/400 talents/.test(r.trib.q)&&/Thucydides 2\.97/.test(r.trib.q),'Odrysian tribute explained (Thucydides 2.97)',r.trib.q.slice(0,160));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G159 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
