// G196: (1) lists with an Oxford comma ("raise the levy, improve the harvest, and send envoys") keep every order;
// (2) the Orders panel's hint fits the campaign (no Ur in a Greek game).
// Run: node dev-tests/wf_g196_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const errs=[];
const open=async(d,sc,id)=>{const p=await (await b.newContext({...devices[d],deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);await p.evaluate(async([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay();await new Promise(r=>setTimeout(r,1500))},[sc,id]);return p};
const p=await open(dev,'greece','KUS');
const plan=t=>p.evaluate(async t=>(await wfAncientMakePlan(t,'actions')).orders.map(o=>o.type+(o.targetNation?':'+o.targetNation:'')),t);
for(const [t,want] of [["Raise two levy units, improve the harvest, and send envoys to our neighbours",['raise_levy','improve_harvest','improve_relations:PER','improve_relations:DMT']],["Improve the harvest, raise two levy units, and send envoys to Persia",['improve_harvest','raise_levy','improve_relations:PER']],["Raise the levy, build a temple, improve the harvest, and send envoys to Persia",['raise_levy','build_temple','improve_harvest','improve_relations:PER']]]){const g=await plan(t);ok(want.every(w=>g.includes(w))&&g.length===want.length,'every order kept: '+t,g.join())}
const hint=q=>q.evaluate(async()=>{document.querySelector('[data-ancient-panel=actions]').click();await new Promise(r=>setTimeout(r,500));return $('ancientPrompt').placeholder});
ok(!/\bUr\b/.test(await hint(p)),'a Greek campaign does not suggest a deal with Ur');
const s=await open(dev,'sumer','LAG');ok(/\bUr\b/.test(await hint(s)),'Sumer keeps its own hint');
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G196 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
