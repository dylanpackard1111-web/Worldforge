/* WorldForge Milestone 8 checks: no piling on. Truces after peace, tributaries under their overlord's protection,
   no third city attacking a city that is already at war, and one set of storm terms per side.
   Usage: node wf_m8_test.js path/to/index.html ["iPhone 13"|...] */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,d='')=>{if(c){pass++;console.log('PASS',m,d)}else{fail++;console.log('FAIL',m,d)}};
(async()=>{
 const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const ev=(f,a)=>p.evaluate(f,a);
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForTimeout(500);
 const begin=(c,sd)=>ev(([c,sd])=>{gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign(c);gameState.worldState.randomSeed=sd;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()},[c,sd]);

 await begin('UMM',3);
 /* a rival that would attack (bad relations, much stronger) */
 const setup=()=>ev(()=>{const s=gameState;s.nations.UMM.economy.levy=0.5;s.nations.LAG.economy.levy=8;s.nations.LAG.diplomacy.relations.UMM=-60;s.nations.UMM.diplomacy.relations.LAG=-60});
 await setup();
 ok(await ev(()=>!!wfAncientWarMotive(gameState,'LAG','UMM')),'control: a strong, hostile Lagash has a motive to attack a weak Umma');
 ok(await ev(()=>{wfAncientAddTruce(gameState,[['LAG','UMM']]);return !wfAncientWarMotive(gameState,'LAG','UMM')&&wfAncientProtected(gameState,'LAG','UMM')==='truce'}),'after a peace, a truce stops Lagash attacking Umma');
 ok(await ev(()=>{gameState.date.turn+=wfR.truceMonths+1;return !!wfAncientWarMotive(gameState,'LAG','UMM')}),'the truce runs out after '+await ev(()=>wfR.truceMonths)+' months');
 ok(await ev(()=>{gameState.nations.UMM.overlord='URK';const r=wfAncientProtected(gameState,'LAG','UMM');const m=wfAncientWarMotive(gameState,'LAG','UMM');gameState.nations.UMM.overlord=null;return r==='tributary'&&!m}),'a city that pays tribute to Uruk is under Uruk\'s protection: Lagash does not attack it');
 ok(await ev(()=>{const s=gameState;wfAncientStartWar?.length;s.nations.UMM.diplomacy.atWarWith=['ADA'];s.nations.ADA.diplomacy.atWarWith=['UMM'];const r=wfAncientProtected(s,'LAG','UMM'),m=wfAncientWarMotive(s,'LAG','UMM');s.nations.UMM.diplomacy.atWarWith=[];s.nations.ADA.diplomacy.atWarWith=[];return r==='at war'&&!m}),'a city already at war with Adab is not attacked by a third city');
 ok(await ev(()=>{gameState.truces=[{a:'LAG',b:'UMM',since:1,until:999}];wfAncientCreateCampaign('UMM');return !gameState.truces}),'a new campaign starts with no truces left over');

 /* one set of terms per side when allies storm together */
 await begin('UMM',3*7919);
 const coal=await ev(()=>{const s=gameState,P='UMM';s.nations[P].economy.levy=Math.min(s.nations[P].economy.levy,1);for(const id of WFAncientIds)if(id!==P)s.nations[id].diplomacy.relations[P]=Math.min(wfRel(s,id,P),-20);
  const log=[];let maxPending=0;for(let m=0;m<30;m++){wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});if(!$('eventSequence').hidden)wfAncientDismissEvents();
   const pend=s.treaties.filter(t=>t.type==='peace'&&t.status==='proposed'&&t.stormed&&t.proposedTo===P);maxPending=Math.max(maxPending,new Set(pend.map(t=>{const w=s.wars.find(x=>x.id===t.warId);return w?w.id+':'+wfAncientSide(w,t.proposedBy):t.proposedBy})).size===pend.length?pend.length:99);
   for(const e of s.lastTurnEvents)if(e.type==='war'||e.type==='assault')log.push(m+':'+e.type+':'+e.nationId)}
  return {log:log.join(' '),maxPending,wars:s.wars.length}});
 ok(/war:URK/.test(coal.log)&&/assault:URK/.test(coal.log)&&/assault:LAG/.test(coal.log),'scenario: Lagash and its ally Uruk both storm Umma',coal.log.slice(0,160));
 ok(coal.maxPending===1,'only one set of storm terms waits at a time (the side\'s leader sends them)',String(coal.maxPending));

 /* across 12 seeds, a weak, passive Umma never pays tribute to two cities in turn and never faces two separate attackers */
 const sweep=await ev(()=>{const out=[];for(let seed=1;seed<=12;seed++){gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('UMM');gameState.worldState.randomSeed=seed*7919;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();const s=gameState,P='UMM';
  s.nations[P].economy.levy=Math.min(s.nations[P].economy.levy,1);for(const id of WFAncientIds)if(id!==P)s.nations[id].diplomacy.relations[P]=Math.min(wfRel(s,id,P),-20);
  const ov=new Set();let sepWars=0;for(let m=0;m<36;m++){wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});if(!$('eventSequence').hidden)wfAncientDismissEvents();if(s.nations[P].overlord)ov.add(s.nations[P].overlord);sepWars=Math.max(sepWars,s.wars.filter(w=>!w.ended&&wfAncientSide(w,P)).length)}
  out.push({seed,ov:ov.size,sepWars})}return out});
 ok(sweep.every(r=>r.ov<=1),'12 seeds: Umma never switches from one overlord to another',JSON.stringify(sweep.map(r=>r.ov)));
 ok(sweep.every(r=>r.sepWars<=1),'12 seeds: Umma never fights two separate wars at once',JSON.stringify(sweep.map(r=>r.sepWars)));
 ok(errs.length===0,'no page errors',errs.join(' | ').slice(0,300));
 console.log(`\nM8 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
