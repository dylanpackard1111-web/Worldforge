// G221: the Advisor answers everyday questions that only got the game summary (who is winning, what if I lose, what is stability, where does my grain go).
// Run: node dev-tests/wf_g221_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(file);await p.waitForTimeout(600);
const start=(sc,id)=>p.evaluate(([sc,id])=>{wfAncientChooseScenario(sc);(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id)},[sc,id]);
const as=async id=>{await p.evaluate(id=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;wfAncientCreateCampaign(id);gameState.ui.guideOff=true;enterGameplay();openContextPanel('advisor')},id);await p.waitForTimeout(200)};
const ask=async(q,re,no)=>{const before=await p.evaluate(()=>JSON.stringify([gameState.nations,gameState.wars]));await p.evaluate(q=>wfAncientAdvisorAsk(q),q);await p.waitForTimeout(120);const t=await p.evaluate(()=>{const l=[...document.querySelectorAll('.wf-adv-q')].at(-1);let t='',e=l?.nextElementSibling;while(e){t+=e.innerText+' ';e=e.nextElementSibling}return t.replace(/\s+/g,' ')});
 ok(re.test(t)&&!/Game summary|undefined|NaN/.test(t)&&!(no&&no.test(t)),q+' -> '+t.slice(0,80),t.slice(0,400));ok(before===await p.evaluate(()=>JSON.stringify([gameState.nations,gameState.wars])),'  and nothing in the game changes')};
await as('EPI');
await ask('Is Athens winning?',/Athens is neither winning nor losing against Sparta/);
await ask('Should I join the war?',/Sparta, Corinth, Thebes against Athens/);
await ask('Who is my biggest threat?',/Threat|threat/,/strongest lands/);
await as('QIN');
await ask('Am I winning?',/not at war with anyone/);
await ask('What happens if I lose?',/does not end the game.*15%/);
await ask('What is stability?',/how calm and loyal/);
await ask('Is Jin winning?',/Jin is not at war/);
await as('MAY');
await ask('What can I build?',/farmland.*Temples.*Walls/);
await ask('Is it a good time to attack?',/The right moment/); /* G318: its own answer: strength, grain, harvest, calm */
await ask('What are my people like?',/pyramids/);
await ask('Who was king back then?',/No single ruler/);
await as('CAR');
await ask('What do I need most?',/trade agreement/);
await ask('Why is my grain low?',/lasts about .* months.*next harvest/);
await ask('Who is the richest?',/1\. .*silver/);
await as('KUS');
await ask('How long until harvest?',/In 1 month \(April\)|In \d+ months? \(/);
await as('ATH');
await ask('Am I winning?',/neither winning nor losing against Sparta/);
await ask('Who is our leader?',/Pericles/);
ok(!errs.length,'No page errors',errs.join(' | '));
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0)})();
