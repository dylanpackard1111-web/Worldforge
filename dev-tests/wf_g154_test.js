// G154: a year as Magadha. "invite the Buddha" (without "to court") and "invite the Buddha to Rajagriha" did nothing: they invite his
// order, with the note on his debated dates. "sow discord among the Vajji" did nothing: an intelligence action against them, with the
// Vassakara tradition. "send spies to Vaishali" asked which land: Vaishali and the Vajjians are the Licchavi lands. "use catapults
// against Vaishali" did nothing: at peace it asks about war (siege engines are part of storming walls).
// Run: node dev-tests/wf_g154_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const plan=async t=>{const pl=await wfAncientMakePlan(t,'actions');return {o:pl.orders.map(o=>o.type+':'+(o.targetNation||'')+(o.title?':'+o.title:'')).join(','),adv:(pl.advice||[]).join(' '),q:pl.question||''}};
 wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('MAG');
 const out={b1:await plan('invite the Buddha'),b2:await plan('invite the Buddha to Rajagriha'),sd:await plan('sow discord among the Vajji'),sp:await plan('send spies to Vaishali'),cat:await plan('use catapults against Vaishali')};
 const pl=await wfAncientMakePlan('declare war on the Licchavis','actions');Object.assign(gameState,resolveTurn(gameState,pl.orders.map(o=>wfAncientFinishOrder(o))));out.war=wfAtWar(gameState,'MAG','GAN');out.cat2=await plan('use catapults against Vaishali');return out});
ok(/^custom_action::Invite /.test(r.b1.o)&&/Buddha's dates are debated/.test(r.b1.adv)&&r.b2.o===r.b1.o,'"invite the Buddha" (and "to Rajagriha") invites his order with the dates note',JSON.stringify(r.b1)+' | '+r.b2.o);
ok(r.sd.o==='custom_action:GAN:Sow discord among the peoples of the Ganges and Himalaya'&&/Vassakara/.test(r.sd.adv),'"sow discord among the Vajji" is an intelligence action with the Vassakara tradition',JSON.stringify(r.sd));
ok(/:GAN/.test(r.sp.o)&&!r.sp.q,'"send spies to Vaishali" spies on the Licchavi lands',JSON.stringify(r.sp));
ok(r.cat.o===''&&/You are not at war with the peoples of the Ganges and Himalaya\. Siege engines mean war/.test(r.cat.q),'at peace, catapults against Vaishali ask about war',JSON.stringify(r.cat));
ok(r.war&&/^(assault_city|march_levy):GAN$/.test(r.cat2.o)&&/Bhagavati Sutra/.test(r.cat2.adv),'at war, catapults against Vaishali storm the walls (or march first) with the Jain note',JSON.stringify(r.cat2).slice(0,400));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G154 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
