// M69: a friendly city on lean rations asks you for grain in Chats (once a year), with the usual send button.
// Run: node dev-tests/wf_m69_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const r=await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');const s=gameState;s.nations.LAG.economy.grain=80;
 s.nations.UR.diplomacy.relations.LAG=20;s.nations.LAG.diplomacy.relations.UR=20;s.nations.UR.economy.rations='lean';s.nations.UR.economy.grain=3;
 const a=wfAncientRivalMessages([],s.date.turn,s);const m=(s.chats.UR||[]).slice(-1)[0]||{};
 const again=wfAncientRivalMessages([],s.date.turn,s).filter(x=>x.id==='UR').length;
 s.nations.UMM.economy.rations='lean';const um=wfAncientRivalMessages([],s.date.turn,s).filter(x=>x.id==='UMM').length;
 return {text:m.text||'',help:m.help,again,um}});
ok(/our stores are low/.test(r.text)&&/asks Lagash for grain/.test(r.text),'Ur asks for grain',r.text);
ok(r.help&&r.help.kind==='grain'&&r.help.amount===5,'the message carries the send-grain button',JSON.stringify(r.help));
ok(r.again===0,'it does not ask again in the same year',r.again);
ok(r.um===0,'an unfriendly city (Umma, relations -12) does not ask',r.um);
const poor=await p.evaluate(()=>{localStorage.clear();wfAncientCreateCampaign('LAG');const s=gameState;s.nations.LAG.economy.grain=2;s.nations.UR.diplomacy.relations.LAG=20;s.nations.UR.economy.rations='lean';return wfAncientRivalMessages([],s.date.turn,s).filter(x=>x.id==='UR').length});
ok(poor===0,'no request when your own stores are thin',poor);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM69 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
