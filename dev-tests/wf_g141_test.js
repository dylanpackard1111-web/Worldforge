// G141: chats with lands outside Greece. Asked why it is hostile, Syracuse remembers Himera (Herodotus 7.165-167) and Veii remembers
// Fidenae (Livy 4.17-19) instead of a game reason; "let us divide Sicily between us" is an oath of peace; peoples are "the leaders of
// the Maya" and "the envoys of the Maya"; persona lines agree with "the leaders of ..." ("answer boldly").
// Run: node dev-tests/wf_g141_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const chat=(me,to,lines)=>p.evaluate(async([me,to,lines])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(me);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'chat:'+to);out[t]={o:pl.orders.map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join(','),adv:(pl.advice||[]).join(' '),reply:String(wfAncientChatReply(to,pl))}}out._voice=wfAncientPersonaVoice(gameState,to,me);out._ruler=wfAncientRulerName(to);return out},[me,to,lines]);
let r=await chat('CAR','SYR',['why do you hate Carthage?','let us divide Sicily between us']);
ok(/We remember Himera, where Gelon of Syracuse destroyed a Carthaginian army in 480 BCE \(Herodotus 7\.165/.test(r['why do you hate Carthage?'].reply)&&!/a game reason/.test(r['why do you hate Carthage?'].reply),'Syracuse remembers Himera',r['why do you hate Carthage?'].reply);
ok(r['let us divide Sicily between us'].o==='propose_pact:SYR'&&/no order to share out land/.test(r['let us divide Sicily between us'].adv),'dividing Sicily is read as an oath of peace',JSON.stringify(r['let us divide Sicily between us']));
ok(!r._voice||/^The leaders of Syracuse \(game persona: \w+\) answer /.test(r._voice),'persona lines agree with "the leaders of"',r._voice);
r=await chat('ROM','VEI',['why are you hostile to Rome?']);
ok(/We remember Fidenae.*\(Livy 4\.17/.test(r['why are you hostile to Rome?'].reply),'Veii remembers Fidenae',r['why are you hostile to Rome?'].reply);
r=await chat('OLM','MAY',['greetings from the Olmec']);
ok(/^The leaders of the Maya answer: the envoys of the Maya greet you\./.test(r['greetings from the Olmec'].reply),'the Maya are "the Maya"',r['greetings from the Olmec'].reply);
r=await chat('ATH','SPA',['greetings']);
ok(/^Archidamus II of Sparta answers: the envoys of Sparta greet you\./.test(r['greetings'].reply),'Sparta\'s king still answers in the singular',r['greetings'].reply);
r=await chat('MAG','PNJ',['greetings']);
ok(r._ruler==='the leaders of the peoples of the eastern Punjab','the peoples of the eastern Punjab keep their leaders',r._ruler);
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G141 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
