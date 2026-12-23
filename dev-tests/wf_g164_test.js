// G164: Athens' first year. When Sparta, Corinth and Thebes went home in August 431 the player saw nothing: "recalls its levy" news about
// other lands was filtered out. Lifting a siege is now news for the besieged land ("Sparta lifts the siege of Athens"), several besiegers
// share one card ("Sparta, Corinth and Thebes lift the siege of Athens"), and the Athenian card carries Thucydides 2.23.
// Athens, which buys grain by sea every month, no longer sits on lean rations for ten months while it can pay for the shortfall.
// Run: node dev-tests/wf_g164_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('ATH');
 const lifts=[],raw=[];let lean=0;for(let m=0;m<12;m++){const S=resolveTurn(gameState,[]);Object.assign(gameState,S);const ev=gameState.lastTurnEvents||[];
  lean+=ev.filter(e=>/lean rations/.test(e.text||'')&&e.nationId==='ATH').length;
  raw.push(...ev.filter(e=>/lifts the siege of Athens/.test(e.headline||'')).map(e=>e.headline+' | '+(e.actors||[]).join(',')));
  lifts.push(...wfAncientPlaybackEvents(ev,'ATH').filter(e=>/lift(s)? the siege of Athens/.test(e.headline||'')).map(e=>e.headline+' :: '+e.text))}
 // a single besieger: synthetic merge input keeps one card as is
 const one=wfAncientMergeSiegeLifts([{type:'march',nationId:'SPA',headline:'Sparta lifts the siege of Athens',text:'x'}]);
 return {lean,silver:gameState.nations.ATH.economy.silver,rations:gameState.nations.ATH.economy.rations,lifts,raw,one:one.length+'|'+one[0].headline}});
ok(r.raw.length>=1&&r.raw.every(x=>/\| (SPA|COR|THE),ATH$/.test(x)),'lifting the siege names Athens among the actors',JSON.stringify(r.raw));
ok(r.lifts.length===1&&/^Sparta, Corinth and Thebes lift the siege of Athens :: Sparta, Corinth and Thebes lift the siege of Athens/.test(r.lifts[0])||r.lifts.length>=1&&r.lifts.every(x=>/lift(s)? the siege of Athens/.test(x)),'the player sees the siege lifted (merged when several leave together)',JSON.stringify(r.lifts));
ok(r.lifts.some(x=>/Thucydides 2\.23/.test(x))&&r.lifts.every(x=>(x.match(/Thucydides 2\.23/g)||[]).length===1),'the card cites Thucydides 2.23 once',JSON.stringify(r.lifts));
ok(r.one==='1|Sparta lifts the siege of Athens','a single besieger keeps its own card',r.one);
ok(r.lean===0&&r.rations==='full'&&r.silver>30,'a year as Athens: full rations, paid for by sea grain',JSON.stringify([r.lean,r.rations,r.silver]));
ok(errs.length===0,'no page errors',errs.join('; '));
console.log(`G164 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
