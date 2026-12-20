// Milestone 45: rulers die and are succeeded (a seeded game event). Lagash's successors are the attested First Dynasty; elsewhere the new ruler is not named.
// Run: node dev-tests/wf_m45_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=()=>p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
await start();
let r=await p.evaluate(()=>({ids:Object.keys(gameState.rulers||{}).length,all:WFAncientIds.length,ok:Object.values(gameState.rulers||{}).every(x=>x.since<=gameState.date.turn&&x.n===0)}));
ok(r.ids===r.all&&r.ok,'every city has a ruler record at the start',JSON.stringify(r));
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.rulers.LAG.since=-1e7;s.nations.UMM.diplomacy.relations.LAG=-40;const st=s.nations.LAG.stats.stability;const n=resolveTurn(s,[]);const ev=n.lastTurnEvents.find(e=>/Ur-Nanshe dies/.test(e.headline||''));return {leader:n.nations.LAG.government.leader,ev:ev?.text,head:ev?.headline,st0:st,st1:n.nations.LAG.stats.stability,rel:n.nations.UMM.diplomacy.relations.LAG,name:wfAncientRulerName('LAG',n)}});
ok(r.leader==='Akurgal (son of Ur-Nanshe)'&&/Akurgal, son of Ur-Nanshe, succeeds/.test(r.ev||''),'Ur-Nanshe is succeeded by his attested son Akurgal',JSON.stringify(r).slice(0,300));
ok(/seeded game event; the true reign lengths are not known/.test(r.ev||''),'the record says the timing is a game event',r.ev);
ok(r.rel>-40&&r.rel<-30,'old grudges soften a little under a new ruler',r.rel);
ok(r.name==='Akurgal of Lagash','rival messages name the new ruler',r.name);
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.rulers.UMM.since=-1e7;const n=resolveTurn(s,[]);const ev=n.lastTurnEvents.find(e=>/Ruler of Umma dies/.test(e.headline||''));return {leader:n.nations.UMM.government.leader,ev:ev?.text,n:n.rulers.UMM.n}});
ok(r.leader==='Ruler not securely identified'&&/not securely known from the sources/.test(r.ev||'')&&r.n===1,'elsewhere the new ruler is left unnamed',JSON.stringify(r).slice(0,300));
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.rulers.LAG.n=8;s.rulers.LAG.since=-1e7;s.nations.LAG.government.leader='Urukagina';const n=resolveTurn(s,[]);return n.nations.LAG.government.leader});
ok(r==='Ruler not securely identified','after the last attested name, no names are invented',r);
r=await p.evaluate(()=>{const a=structuredClone(gameState),b2=structuredClone(gameState);let x=a,y=b2;for(let i=0;i<60;i++){x=resolveTurn(x,[]);y=resolveTurn(y,[])}return JSON.stringify(x.rulers)===JSON.stringify(y.rulers)&&x.nations.LAG.government.leader===y.nations.LAG.government.leader});
ok(r,'the same seed gives the same deaths');
r=await p.evaluate(()=>{let d=0;for(const seed of [1,5,7,11]){wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let S=structuredClone(gameState);delete S.rulers;for(let m=0;m<240;m++){S=resolveTurn(S,[]);d+=S.lastTurnEvents.filter(e=>/ dies/.test(e.headline||'')).length}}return d/4/WFAncientIds.length/20});
ok(r>0.02&&r<0.12,'about one ruler in 9–50 dies each year (avg reign 8–50 years)',r);
// old saves without ruler records get them
r=await p.evaluate(()=>{const s=structuredClone(gameState);delete s.rulers;wfAncientEnsureRulers(s);return Object.keys(s.rulers).length});ok(r===await p.evaluate(()=>WFAncientIds.length),'older saves get ruler records',r);
// the HUD shows the new ruler after a death
r=await p.evaluate(()=>{gameState.rulers.LAG.since=-1e7;wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();wfAncientDismissEvents();return $('hudLeader').textContent});
ok(/Akurgal/.test(r),'the top bar shows the new ruler',r);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM45 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
