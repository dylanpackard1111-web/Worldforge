// Milestone 55: rivals warn you too. When you look ready to attack a rival's ally, that rival warns you off in Chats and pledges to march if you attack within a year;
// the pledge is kept through the ally rule.
// Run: node dev-tests/wf_m55_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const x=await p.evaluate(()=>{const ally=(s,a,b)=>{s.treaties.push({id:'AL-'+a+b,type:'alliance',parties:[a,b],status:'accepted'});wfAncientSetTreatyMembership(s.nations[a],s.nations[b],'alliance');s.nations[a].diplomacy.relations[b]=60;s.nations[b].diplomacy.relations[a]=60};
 const s=structuredClone(gameState);ally(s,'URK','UMM');s.nations.LAG.economy.levy=10;s.nations.UMM.economy.levy=0.5;s.nations.LAG.diplomacy.relations.UMM=-50;s.nations.UMM.diplomacy.relations.LAG=-50;s.nations.URK.economy.levy=30;
 const motive=!!wfAncientWarMotive(s,'LAG','UMM'),g=wfAncientAIGuardOrder(s,'URK'),before=wfAncientAllyDecision(s,'URK','UMM','LAG',true);const t0=s.date.turn;const S=resolveTurn(s,[]);
 const w=(S.warnings||[]).find(w=>w.from==='URK'&&w.to==='LAG');const msgs=wfAncientRivalMessages(S.lastTurnEvents,t0,S);S.nations.URK.diplomacy.relations.UMM=5;const after=wfAncientAllyDecision(S,'URK','UMM','LAG',true);
 return {msgs:JSON.stringify(msgs),ws:JSON.stringify(S.warnings),t0,turn:S.date.turn,motive,g,w,text:S.lastTurnEvents.filter(e=>/warns you/.test(e.text)).map(e=>e.text).join(' '),msg:msgs.find(m=>m.id==='URK')?.text||'',chat:(S.chats?.URK||[]).at(-1)?.text||'',after,free:!wfAncientCheckOrder(S,'LAG',{type:'declare_war',targetNation:'UMM',nationId:'LAG'})}});
ok(x.motive,'set-up: you look able to attack Umma',x.motive);
ok(x.g&&x.g.targetNation==='LAG'&&x.g.protects==='UMM','Uruk decides to warn you away from its ally Umma',JSON.stringify(x.g));
ok(x.w&&x.w.pledge&&!x.w.heeded,'the warning is a pledge, not a block on you',JSON.stringify(x.w));
ok(/if you attack Umma in the next 12 months, Uruk has pledged to march against you/.test(x.text),'the month\'s events say what Uruk pledged',x.text);
ok(/keep away from our ally Umma/.test(x.msg)&&/keep away from our ally Umma/.test(x.chat),'Uruk\'s ruler writes to you in Chats',x.msgs+x.ws+x.t0+' '+x.turn);
ok(x.free,'you can still declare war on Umma',x.free);
ok(x.after.join&&/keeps its word/.test(x.after.why.join(' ')),'if you attack, Uruk keeps its pledge even with cooler ties to Umma',JSON.stringify(x.after));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM55 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
