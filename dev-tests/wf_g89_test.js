// G89: the land card says what a land is (state, kingdom, empire, people), and the advisor speaks to the wider world:
// "Who are my neighbours?", no "city" wording for peoples, a trade partner you can actually reach. Run: node dev-tests/wf_g89_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const o={};wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;
 const title=(id)=>{gameState.ui.selectedNationId=id;return wfAncientPanelContent('country').title};
 wfAncientCreateCampaign('QIN');enterGameplay();o.jin=title('JIN');o.qin=title('QIN');o.rong=title('RON');wfAncientCreateCampaign('KUS');enterGameplay();o.kus=title('KUS');
 wfAncientCreateCampaign('ATH');enterGameplay();o.per=title('PER');o.spa=title('SPA');o.mac=title('MAC');o.ath=title('ATH');
 const ask=async q=>{gameState.ui.advisorLog=[];await wfAncientAdvisorAsk(q);return gameState.ui.advisorLog.at(-1)};
 o.athNb=await ask('who are our neighbours');
 wfAncientCreateCampaign('CEL');enterGameplay();o.sum=await ask('Game summary');o.thr=await ask('Threats');o.nb=await ask('who are my neighbours');o.silver=await ask('how do I get more silver');return o});
ok(r.jin==='State'&&r.qin==='Your state'&&r.kus==='Your kingdom'&&r.rong==='People','world cards: Jin is a state, Kush a kingdom, the Rong a people',JSON.stringify([r.jin,r.qin,r.kus,r.rong]));
ok(r.per==='Empire'&&r.spa==='City-state'&&r.mac==='Kingdom'&&r.ath==='Your city-state','Greek cards: Persia an empire, Macedon a kingdom, Sparta a city-state',JSON.stringify([r.per,r.spa,r.mac,r.ath]));
ok(r.athNb.title==='Your neighbours'&&r.athNb.lines.some(l=>/^Sparta: .*at war with you/.test(l)),'Athens\' neighbours include Sparta, at war',r.athNb.lines.join(' | '));
ok(r.nb.title==='Your neighbours'&&r.nb.lines.some(l=>/^The Aedui: to the [a-z-]+, relations/.test(l))&&!r.nb.lines.some(l=>/\(.*\(/.test(l)),'the Celts\' neighbours are listed with relations',r.nb.lines.slice(0,3).join(' | '));
ok(/Bituriges, with no single ruler/.test(r.sum.lines[0])&&r.sum.lines.some(l=>/No neighbour is unfriendly/.test(l)),'summary: "with no single ruler", "no neighbour"',r.sum.lines.join(' | '));
ok(/Your defence \(walls and levy\)/.test(r.thr.lines.join(' ')),'threats: no "city defence" outside Sumer',r.thr.lines.join(' | '));
ok(/(Aedui|Arverni) are the friendliest land you can reach/.test(r.silver.lines.join(' '))&&!/Argos/.test(r.silver.lines.join(' ')),'silver: a reachable, near partner, plural verb',r.silver.lines.join(' | '));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG89 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
