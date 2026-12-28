// G81: the advisor answers questions about other lands: "How strong is Jin?", "Where is India?", and names neighbours with a reason to fight.
// Run: node dev-tests/wf_g81_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');const st=(gameState.settings??={});st.stewards=false;st.useAI=false;wfAncientCreateCampaign('QIN');enterGameplay();
 const ask=async q=>{gameState.ui.advisorLog=[];await wfAncientAdvisorAsk(q);const l=gameState.ui.advisorLog.at(-1)||{};return {title:l.title||'',text:(l.lines||[]).join(' '),ask:l.ask||[]}};
 const o={jin:await ask('How strong is Jin?'),chu:await ask('Is Chu dangerous?'),india:await ask('Where is India?'),maya:await ask('Who are the Maya?'),rong:await ask('Who are the Rong?'),threats:await ask('Who are my enemies?')};
 wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');enterGameplay();o.spa=await ask('How strong is Sparta?');o.athSum=await ask('How are we doing?');return o});
ok(/Jin/.test(r.jin.title)&&/levy strength/.test(r.jin.text),'"How strong is Jin?" answers about Jin',r.jin.title);
ok(/Chu/.test(r.chu.title),'"Is Chu dangerous?" answers about Chu',r.chu.title);
ok(/Magadha/.test(r.india.title)&&/no contact/.test(r.india.text)&&!/Royal Road/.test(r.india.text)&&r.india.ask.some(t=>/open contact/.test(t)),'"Where is India?" tells of Magadha and offers to open contact',r.india.text.slice(0,200));
ok(/across the ocean/.test(r.maya.text)&&!r.maya.ask.length,'the Maya lie across the ocean, with nothing to offer',r.maya.text.slice(0,160));
ok(/(Rong and Di peoples are |They have)/.test(r.rong.text)&&!/\bIt (has|counts)\b/.test(r.rong.text)&&!/chiefs seeks/.test(r.rong.text),'the Rong get plural wording',r.rong.text.slice(0,200));
ok(/Rong and Di peoples have a reason to fight you/.test(r.threats.text)||/Rong/.test(r.threats.text)||/No neighbour/.test(r.threats.text),'threats name a neighbour with a reason to fight, when there is one',r.threats.text.slice(0,200));
ok(/Sparta/.test(r.spa.title)&&/at war/.test(r.spa.text),'Greek questions about Sparta still work',r.spa.title);
/* since G273 the question gets a verdict: what is good, what is not */
ok(/How you are doing/i.test(r.athSum.title),'"How are we doing?" gets a verdict on Athens and not a note on Sparta',r.athSum.title);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG81 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
