// G119: statecraft of the Zhou world. A hostage prince is a pledge of good faith (Zuo zhuan, Duke Yin 3), a covenant is an oath of peace
// (asking with whom when no land is named), a fief is granted at home, the great clans of Jin are curbed at home (not a war on the Rong),
// a chancellor is an official, a long border wall leaves no words over, and Persia starts in contact with the northern Indian peoples
// whose lands its Indian province bordered. Run: node dev-tests/wf_g119_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,lines)=>p.evaluate(async([me,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),titles:(pl.orders||[]).map(o=>o.title||'').join(','),q:pl.question||'',c:(pl.choices||[]).map(c=>c.text),nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' ')}}return out},[me,lines]);
const j=await plans('JIN',['send a hostage prince to Qin','summon the lords to a covenant','swear a covenant with Wey','enfeoff my brother with land','punish the Zhao clan','appoint a chancellor','build a long wall on our border']);
ok(j['send a hostage prince to Qin'].o==='custom_action:QIN'&&/Zuo zhuan, Duke Yin 3/.test(j['send a hostage prince to Qin'].adv),'a hostage prince is a pledge of good faith to Qin, with the Zuo zhuan example',JSON.stringify(j['send a hostage prince to Qin']));
ok(/A covenant with whom/.test(j['summon the lords to a covenant'].q)&&j['summon the lords to a covenant'].c.every(x=>/^Swear an oath of peace with /.test(x))&&j['swear a covenant with Wey'].o==='propose_pact:WEY','a covenant is an oath of peace, asking with whom if no land is named',JSON.stringify([j['summon the lords to a covenant'],j['swear a covenant with Wey']]));
ok(j['enfeoff my brother with land'].titles==='Grant a fief','granting a fief is an order at home',JSON.stringify(j['enfeoff my brother with land']));
ok(j['punish the Zhao clan'].titles==='Curb the great clans'&&!/declare_war/.test(j['punish the Zhao clan'].o)&&/destroyed the Zhi in 453 BCE/.test(j['punish the Zhao clan'].adv),'the Zhao clan is curbed at home, not a war on the Rong',JSON.stringify(j['punish the Zhao clan']));
ok(j['appoint a chancellor'].titles==='Appoint officials','a chancellor is an official',JSON.stringify(j['appoint a chancellor']));
ok(j['build a long wall on our border'].o==='fortify_city'&&!j['build a long wall on our border'].nu,'a long border wall leaves no words over',JSON.stringify(j['build a long wall on our border']));
const k=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('PNJ');const a=wfWorldContact(gameState,'PER','PNJ');wfAncientCreateCampaign('MAG');return {gan:a,mag:wfWorldContact(gameState,'PER','PNJ'),magPer:wfWorldContact(gameState,'PER','MAG')}});
ok(k.gan&&k.mag&&!k.magPer,'Persia starts in contact with the northern Indian peoples (and only them)',JSON.stringify(k));
ok(!errs.length,'no page errors',errs.join(' | '));
console.log(`G119 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
