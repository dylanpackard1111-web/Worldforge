/* WorldForge 10-year campaign simulation (Ancient Mesopotamia, c.2500 BCE).
   Runs the real game file in headless Chromium and resolves turns with the game's own resolver.
   Usage: node wf_sim10.js path/to/WorldForge_Advanced.html [player=LAG] [years=10] [seed=250001] [mode=autopilot|passive] [difficulty=standard|challenging]
   autopilot: the player's city is run by the same rival AI (and answers proposals by the same rules), so all nine cities act alike.
   passive:   the player's city gives no orders and answers nothing.
   Prints a yearly table for every city, then every war: why it started, what happened, how it ended. All figures are game units. */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path');
const [file,player='LAG',years='10',seed='250001',mode='autopilot',difficulty='standard']=process.argv.slice(2);
(async()=>{
 const b=await chromium.launch();const p=await (await b.newContext({...devices['iPhone 13']})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForTimeout(400);
 const out=await p.evaluate(([player,years,seed,mode,difficulty])=>{
  gameState.settings={difficulty};wfAncientCreateCampaign(player);gameState.campaign.difficulty=difficulty;gameState.worldState.randomSeed=seed;
  let s=structuredClone(gameState);const P=s.playerNation,rows=[],tally={},warLog={};
  const snap=()=>WFAncientIds.map(id=>{const e=s.nations[id].economy;return `${id}:P${e.population.toFixed(1)} G${e.grain.toFixed(0)} S${e.silver.toFixed(0)} L${e.levy.toFixed(1)} I${e.irrigation.toFixed(1)} W${(s.provinces[wfHome(id)].fortification).toFixed(1)} T${e.temples||0} st${Math.round(s.nations[id].stats.stability)}${s.nations[id].overlord?' trib→'+s.nations[id].overlord:''}`}).join('  ');
  rows.push('start '+snap());
  /* Autopilot answers proposals sent to the player with the rules the rivals use. */
  const answer=st=>st.treaties.filter(t=>t.status==='proposed'&&t.proposedTo===P).map(t=>{let ok;if(t.type==='peace')ok=wfAncientPeaceEvaluate(st,P,t.proposedBy,t.terms).accept;else if(t.type==='call_to_arms')ok=wfAncientAllyDecision(st,P,t.proposedBy,t.enemy,t.side==='B').join;else ok=wfRel(st,P,t.proposedBy)>=(t.type==='alliance'?25:0)&&!wfAtWar(st,P,t.proposedBy);return {type:'respond_treaty',nationId:P,treatyId:t.id,decision:ok?'accept':'reject'}});
  for(let t=0;t<years*12;t++){
   const orders=mode==='autopilot'?[...answer(s),...wfAncientAIOrders(s,P)]:[];
   s=resolveTurn(s,orders);
   for(const e of s.lastTurnEvents){tally[e.type]=(tally[e.type]||0)+1}
   for(const w of s.wars){const L=warLog[w.id]??={id:w.id,start:w.startTurn,attacker:w.leaders.A,defender:w.leaders.B,reason:w.reason,events:[]};L.sides=JSON.stringify(w.sides);L.score=Math.round(w.score);L.battles=w.battles;L.losses=Object.entries(w.losses).map(([k,v])=>k+' '+v.toFixed(1)).join(', ');L.ended=w.ended||null}
   for(const e of s.lastTurnEvents)if(['war','battle','siege','assault','surrender','peace','peace-refused','call','revolt'].includes(e.type)){const w=s.wars.filter(x=>(e.actors||[]).every(a=>x.sides.A.includes(a)||x.sides.B.includes(a))).pop();const key=w?.id||'other';(warLog[key]??={id:key,events:[]}).events.push(`${monthNames[e.date.month]} ${Math.abs(e.date.year)} BCE [${e.type}] ${e.text}${e.why?' — '+e.why.join(' '):''}`)}
   if(s.date.month===5)rows.push(`${Math.abs(s.date.year)} BCE (after harvest) `+snap());
  }
  const wars=Object.values(warLog).filter(w=>w.id!=='other');
  const ended=w=>{const last=[...w.events].reverse().find(x=>/\[(peace|surrender)\]/.test(x));return w.ended?(last||'ended'):'still going at the end of the run'};
  return {rows,tally,wars:wars.map(w=>({...w,outcome:ended(w)})),other:warLog.other?.events||[],final:s.wars.length,aiDecisions:s.worldState.aiDecisions};
 },[player,Number(years),Number(seed),mode,difficulty]);
 console.log(`WorldForge ${years}-year simulation · player ${player} (${mode}) · seed ${seed} · ${difficulty}`);
 console.log('Columns: P population, G grain, S silver, L levy, I irrigation, W walls, T temple works, st stability (all game units)\n');
 for(const r of out.rows)console.log(r);
 console.log('\nEvent counts:',JSON.stringify(out.tally));
 console.log(`\nWARS: ${out.wars.length}`);
 out.wars.forEach((w,i)=>{console.log(`\n#${i+1} ${w.attacker} vs ${w.defender} (from turn ${w.start}) — reason: ${w.reason}`);console.log(`   sides ${w.sides} · battles ${w.battles} · final war score ${w.score} (attacker's view) · losses ${w.losses||'none'}`);for(const e of w.events)console.log('   - '+e);console.log('   OUTCOME: '+w.outcome)});
 if(out.other.length){console.log('\nOther military/diplomatic events:');for(const e of out.other)console.log('   - '+e)}
 console.log('\nPage errors:',errs.length?errs:'none');await b.close();
})();
