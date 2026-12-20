// Milestone 54: allies stand guard. A rival city whose ally is threatened by a city with a reason for war warns that city off when its own levy is strong enough;
// the warned city has no reason to attack that ally for 12 months. Your stewards suggest the same for your allies (a big step that asks first).
// Run: node dev-tests/wf_m54_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const setup=`const ally=(s,a,b)=>{s.treaties.push({id:'AL-'+a+b,type:'alliance',parties:[a,b],status:'accepted'});wfAncientSetTreatyMembership(s.nations[a],s.nations[b],'alliance');s.nations[a].diplomacy.relations[b]=60;s.nations[b].diplomacy.relations[a]=60};`;
let x=await p.evaluate('(()=>{'+setup+`const s=structuredClone(gameState);ally(s,'URK','SHU');s.nations.ADA.economy.levy=8;s.nations.SHU.economy.levy=1;s.nations.ADA.diplomacy.relations.SHU=-50;s.nations.SHU.diplomacy.relations.ADA=-50;s.nations.URK.economy.levy=30;
 const m0=!!wfAncientWarMotive(s,'ADA','SHU'),g=wfAncientAIGuardOrder(s,'URK');const S=resolveTurn(s,[]);
 return {m0,g,warn:(S.warnings||[]).find(w=>w.from==='URK'&&w.to==='ADA'),m1:wfAncientWarMotive(S,'ADA','SHU'),text:S.lastTurnEvents.filter(e=>/warns/.test(e.text)).map(e=>e.text).join(' '),err:wfAncientCheckOrder(S,'KIS',{type:'issue_warning',targetNation:'ADA',nationId:'KIS'})}})()`);
ok(x.m0,'set-up: Adab has a reason to attack Shuruppak',JSON.stringify(x.m0));
ok(x.g&&x.g.type==='issue_warning'&&x.g.targetNation==='ADA'&&x.g.protects==='SHU','Uruk, allied to Shuruppak and strong enough, decides to warn Adab off',JSON.stringify(x.g));
ok(x.warn&&x.warn.protects==='SHU'&&x.warn.heeded&&/warns Adab City-State to keep away from its ally Shuruppak/.test(x.text),'the warning is carried out and told in the month\'s events',x.text.slice(0,200));
ok(x.m1===null,'Adab then has no reason to attack Shuruppak',JSON.stringify(x.m1));
ok(/only on behalf of an ally/.test(x.err||''),'a rival city cannot warn on behalf of a city it is not allied to',x.err);
x=await p.evaluate('(()=>{'+setup+`const s=structuredClone(gameState);ally(s,'URK','SHU');s.nations.ADA.economy.levy=8;s.nations.SHU.economy.levy=1;s.nations.ADA.diplomacy.relations.SHU=-50;s.nations.URK.economy.levy=2;return wfAncientAIGuardOrder(s,'URK')})()`);
ok(x===null,'a weak ally does not send a warning that would be scoffed at',JSON.stringify(x));
x=await p.evaluate('(()=>{'+setup+`const s=structuredClone(gameState);s.settings.stewards=true;ally(s,'LAG','SHU');s.nations.ADA.economy.levy=8;s.nations.SHU.economy.levy=1;s.nations.ADA.diplomacy.relations.SHU=-50;s.nations.LAG.economy.levy=30;
 const sp=wfAncientStewardSplit(s),w=sp.big.find(o=>o.type==='issue_warning');return {w,routine:sp.routine.some(o=>o.type==='issue_warning'),label:w?wfAncientFinishOrder(w,s).label:''}})()`);
ok(x.w&&x.w.protects==='SHU'&&!x.routine,'your stewards suggest warning Adab away from your ally, as a step that asks first',JSON.stringify(x));
ok(/Warn Adab City-State away from your ally Shuruppak/.test(x.label),'the suggestion is labelled clearly',x.label);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM54 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
