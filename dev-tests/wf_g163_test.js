// G163: far-off lands. Players outside the Greek world get a season line on their cards (monsoon and the rains retreat, Vinaya Mahavagga 3;
// Zhou hunts between farm seasons, Zuo zhuan Yin 5; the Scythian winter, Herodotus 4.28; the Nile flood, Herodotus 2.19); Greek players
// keep the Greek line. Qin: "hold a spring hunt" is a hunt and drill; "ask the Zhou king for a title" seeks recognition (Zizhi tongjian 1);
// rivers like the Wei are known words; a figure of another age named only as a model ("like Shang Yang") is dropped and the order goes,
// and an explained name gets no typo question.
// Run: node dev-tests/wf_g163_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')).join(','),q:String(pl.question?.text||pl.question||''),adv:(pl.advice||[]).join(' '),nu:(pl.notUnderstood||[]).join(';'),title:pl.orders.map(o=>o.title||'').join('|')}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;const out={};
 const season=(id,m)=>{wfAncientCreateCampaign(id);return wfAncientSeasonHtml({year:-431,month:m})};
 out.mag=season('MAG',5);out.scy=season('SCY',11);out.kus=season('KUS',6);out.ath=season('ATH',4);out.qinS=season('QIN',2);
 for(const [k,t] of Object.entries({hunt:'hold a spring hunt',title:'ask the Zhou king for a title',canal:'build a canal to the Wei river',law:'reform the laws like Shang Yang',inv:'invite Shang Yang'}))out[k]=await plan(t);
 return out});
ok(/monsoon rains.*rains retreat \(Vinaya, Mahavagga 3\)/.test(r.mag),'Magadha in June (G348: the sourced line stands in its first month): the monsoon line',r.mag);
ok(/Herodotus 4\.28/.test(r.scy)&&/Herodotus 2\.19/.test(r.kus)&&/Thucydides 2\.19/.test(r.ath)&&/Zuo zhuan, Duke Yin 5/.test(r.qinS),'Scythia, Kush, Qin get their own season lines; Athens keeps the Greek one',[r.scy,r.kus,r.qinS].join(' | ').slice(0,300));
ok(r.hunt.o==='custom_action:'&&/hunt and drill/.test(r.hunt.title)&&/Duke Yin 5/.test(r.hunt.adv),'"hold a spring hunt" is a hunt and drill',JSON.stringify(r.hunt));
ok(r.title.o==='custom_action:ZHO'&&/Zizhi tongjian/.test(r.title.adv),'"ask the Zhou king for a title" seeks recognition',JSON.stringify(r.title));
ok(/^build_irrigation/.test(r.canal.o)&&!r.canal.nu,'"build a canal to the Wei river" has no leftover word',JSON.stringify(r.canal));
ok(r.law.o==='custom_action:'&&/Shang Yang lived about 390/.test(r.law.adv),'"reform the laws like Shang Yang": the reform goes, with the note',JSON.stringify(r.law));
ok(r.inv.o===''&&!/I am not sure what/.test(r.inv.q)&&/Shang Yang lived/.test(r.inv.adv),'"invite Shang Yang": explained, no typo question',JSON.stringify(r.inv));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G163 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
