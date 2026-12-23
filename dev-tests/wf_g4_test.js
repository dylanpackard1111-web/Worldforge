// G4: Greek rules: the harvest at the end of May, war fleets (build, sea raids, sea battles, rowers' pay) and Athenian tribute. Sumer has no fleets.
// Run: node dev-tests/wf_g4_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');const s=gameState,F=wfAncientFacts(s),k=t=>(wfAncientRulesInterpret(t,F).orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')).join();
 return {ships:Object.fromEntries(['ATH','SPA','COR','CRC','THE'].map(i=>[i,s.nations[i].economy.ships])),ph:[k('build triremes'),k('we need a bigger navy'),k('send the fleet to raid Sparta'),k('ravage the coast of Corinth'),k('attack Thebes by sea'),k('raid the fields of Sparta')],
  noWar:wfAncientRulesInterpret('raid the coast of Argos',F).question||'',e1:wfAncientCheckOrder(s,'ATH',{nationId:'ATH',type:'sea_raid',targetNation:'ARG'}),e2:wfAncientCheckOrder(s,'THE',{nationId:'THE',type:'sea_raid',targetNation:'ATH'})}});
ok(r.ships.ATH===30&&r.ships.CRC===12&&r.ships.COR===9&&r.ships.THE===0,'Athens starts with 30 ship units (300 triremes), Corcyra 12, Corinth 9',JSON.stringify(r.ships));
ok(r.ph.join('|')==='build_ships|build_ships|sea_raid:SPA|sea_raid:COR|sea_raid:THE|raid_fields:SPA','typed words draft fleet orders',r.ph.join('|'));
ok(/not at war with Argos/.test(r.noWar)&&/not at war/.test(r.e1||''),'raiding a coast at peace asks first and is refused',r.noWar+' / '+r.e1);ok(/needs at least 3 ship units/.test(r.e2||''),'a city without a fleet cannot raid by sea',r.e2);
r=await p.evaluate(()=>{let S=structuredClone(gameState);S.nations.SPA.economy.ships=0;const g0=S.nations.SPA.economy.grain,s0=S.nations.ATH.economy.silver,h0=S.nations.SPA.economy.harvestBonus||0;
 S=resolveTurn(S,[{nationId:'ATH',type:'sea_raid',targetNation:'SPA',label:'raid'}]);const ev=(S.lastTurnEvents||[]).find(x=>/fleet raids/.test(x.text||''));
 const again=wfAncientCheckOrder(S,'ATH',{nationId:'ATH',type:'sea_raid',targetNation:'SPA'});return {ev:ev?.text||'',dh:(S.nations.SPA.economy.harvestBonus||0)-h0,again}});
ok(/Athens's fleet raids Sparta's coast/.test(r.ev)&&/Thucydides 2\.23/.test(r.ev),'a sea raid burns the enemy coast and cites Thucydides',r.ev.slice(0,160));ok(r.dh<0,'the raided city\'s coming harvest falls',r.dh);ok(/less than 2 months ago/.test(r.again||''),'the same coast cannot be raided again next month',r.again);
r=await p.evaluate(()=>{const out=[];for(let seed=1;seed<=12;seed++){let S=structuredClone(gameState);S.worldState.randomSeed=seed;S.nations.COR.economy.ships=20;S=resolveTurn(S,[{nationId:'ATH',type:'sea_raid',targetNation:'COR',label:'raid'}]);const ev=(S.lastTurnEvents||[]).find(x=>/Sea battle/.test(x.text||''));if(ev)out.push({t:ev.text,a:S.nations.ATH.economy.ships,c:S.nations.COR.economy.ships})}return out});
ok(r.length>=2,'a strong enemy fleet sometimes comes out to fight (sea battles in '+r.length+' of 12 seeds)');ok(r.every(x=>x.a<30||x.c<20),'sea battles cost ships',JSON.stringify(r.map(x=>[x.a,x.c])));
r=await p.evaluate(()=>{let S=structuredClone(gameState);const e=S.nations.ATH.economy,c0=e.silver;const o={nationId:'ATH',type:'build_ships',label:'b'};const ok1=!wfAncientCheckOrder(S,'ATH',o);S=resolveTurn(S,[o]);
 let T=structuredClone(gameState);T.nations.CRC.economy.silver=0;T.nations.CRC.warTaxTurn=T.date.turn;/* G26: a war tax comes first, once a year */T=resolveTurn(T,[]);let U=structuredClone(gameState);const u0=U.nations.ATH.economy.silver;U.nations.ATH.economy.ships=0;U=resolveTurn(U,[]);
 return {ok1,ships:S.nations.ATH.economy.ships,crc:T.nations.CRC.economy.ships,lay:(T.lastTurnEvents||[]).some(x=>/CRC|Corcyra/.test(x.text||'')&&/laid up/.test(x.text||'')),hm:WF_ANCIENT_RULES.harvestMonth}});
ok(r.ok1&&r.ships===31,'Athens can build warships (+1 unit, about 10 triremes)',r.ships);ok(r.crc<12&&r.lay,'an unpaid fleet is laid up',r.crc);ok(r.hm===4,'the Greek harvest is at the end of May',r.hm);
r=await p.evaluate(()=>{let A=structuredClone(gameState);A.nations.ATH.economy.ships=0;A.pendingOrders=[];const a0=A.nations.ATH.economy.silver;for(let i=0;i<12;i++)A=resolveTurn(A,[]);
 let B=structuredClone(gameState);B.nations.SPA.economy.ships=0;const b0=B.nations.SPA.economy.silver;return {athGain:A.nations.ATH.economy.silver-a0}});
console.log('  info: Athens silver change over a year with no fleet (tribute in, trade, AI spending):',r.athGain.toFixed(1));
r=await p.evaluate(()=>{enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();openContextPanel('actions');return $('contextPanel').innerText.match(/[\d.]+\s*ships/)?.[0]||''});
ok(/30(\.0)?\s*ships/.test(r),'the Actions panel shows the fleet next to grain and silver',r);
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');const s=gameState;return {e:wfAncientCheckOrder(s,'LAG',{nationId:'LAG',type:'build_ships'}),ships:s.nations.LAG.economy.ships,hm:WF_ANCIENT_RULES.harvestMonth,txt:document.body.innerText.includes('⛵')}});
ok(/no war fleets in this period/.test(r.e||'')&&!r.ships&&r.hm===3,'Sumer has no war fleets and keeps its April harvest',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG4 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
