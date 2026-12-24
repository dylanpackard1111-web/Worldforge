// G104: a year as a far-off people reads right and trades sensibly: no more than eight trade partners arrive in a year, decisions ahead use
// plural verbs ("Ligurians offer an oath"), the story says "Across the known world" and "Celts' storehouses", the review counts farmland,
// and a far-off ruler no longer says "Greece will remember". Run: node dev-tests/wf_g104_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=true;wfAncientCreateCampaign('CEL');enterGameplay();const start=wfAncientFigures(gameState);let all=[],S=gameState;
 for(let m=0;m<12;m++){Object.assign(gameState,S);S=resolveTurn(S,wfAncientStewardOrders(gameState)||[]);all=all.concat(S.lastTurnEvents||[])}Object.assign(gameState,S);
 const c=wfAncientSummaryCard(start,all,null,12,'month');gameState.treaties.push({id:'T-test',type:'pact',parties:['LIG','CEL'],proposedBy:'LIG',proposedTo:'CEL',createdTurn:gameState.date.turn,expiresTurn:gameState.date.turn+3,status:'proposed'});
 const ahead=wfAncientDecisionsAhead(gameState).map(x=>x.text||x);return {tp:(gameState.nations.CEL.diplomacy.tradePartners||[]).length,story:c.story||'',sections:JSON.stringify(c.sections||[]),ahead,ven:wfWorldPlural('VEN')}});
ok(r.tp<=8,'no more than eight trade partners in a year',r.tp);
ok(r.ahead.some(t=>/^Ligurians offer an oath of peace\./.test(t)),'decisions ahead use plural verbs',r.ahead.join(' | '));
ok(!/Across Greece/.test(r.story)&&(/Across the known world|Elsewhere/.test(r.story)||!/,/.test(r.story)),'the story does not say "Across Greece" for the Celts',r.story);
ok(/Bituriges' storehouses/.test(r.story)&&!/Bituriges's/.test(r.story),'"Bituriges\' storehouses"',r.story.slice(-160));
ok(/Farmland /.test(r.sections)&&!/Irrigation /.test(r.sections),'the review counts farmland, not irrigation',r.sections.slice(0,300));
ok(r.ven===true,'the Veneti are plural');
const w=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('QIN');const id=Object.keys(gameState.nations).find(x=>WF_ANCIENT.polities[x]?.world&&x!=='QIN');gameState.personas[id]='ambitious';return String(wfAncientPersonaVoice(gameState,id,'QIN')||'')});
ok(!/Greece will remember/.test(w),'a far-off ruler does not say "Greece will remember"',w);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG104 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
