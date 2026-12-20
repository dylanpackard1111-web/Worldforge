/* WorldForge Milestone 11 checks: the summary card tells the stretch as a short story built only from its own events.
   Usage: node wf_m11_test.js path/to/index.html ["iPhone 13"|...] */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,d='')=>{if(c){pass++;console.log('PASS',m,d)}else{fail++;console.log('FAIL',m,d)}};
(async()=>{
 const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const ev=(f,a)=>p.evaluate(f,a);
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForTimeout(500);
 for(const [city,step,seed] of [['UMM','month',11],['UMM','year',11],['LAG','year',7],['KIS','year',250001]]){
  const r=await ev(([c,st,sd])=>{gameState.settings={difficulty:'standard'};wfAncientCreateCampaign(c);gameState.worldState.randomSeed=sd;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();if(st==='month')wfAncientQueue(translatePlayerPromptToOrders('Declare war on Lagash',gameState)[0]);wfAncientSetStep({kind:st});wfAncientAdvance({force:true});wfAncientStopAuto();
   const pb=gameState.ui.eventPlayback,card=pb.events[pb.events.length-1];wfAncientShowEvent(pb.events.length-1);
   const heads=new Set(gameState.lastTurnEvents.map(e=>String(wfAncientHeadline(e)).replace(/\s+/g,' ').replace(/[.;:,]+$/,'').trim()));
   /* every "In/By <Month>, X." or "Then X." clause must be one of this stretch's headlines (harvest lines reworded back) */
   const story=card.story||'';const clauses=[...story.matchAll(/(?:In|By) [A-Z][a-z]+, ([^.]+)\.|Then ([^.]+)\./g)].map(m=>(m[1]||m[2]).replace(/^(.+?) brings in a harvest of ([\d.]+) grain$/,"$1's harvest: $2 grain"));
   /* M38: "Uruk and Ur send gifts to Lagash" merges two headlines; a headline may start lower-case mid-sentence ("sickness in Kish"). */
   const known=c=>{const lc=new Set([...heads].map(h=>h.toLowerCase()));if(lc.has(c.toLowerCase())||[...lc].some(h=>/\d$/.test(c)&&h.startsWith(c.toLowerCase()+'.')))return true;/* the clause regex stops at a decimal point ("levy to 5.0") */const g=c.match(/^(.+) send gifts to (\S+)$/);return !!g&&g[1].split(/, | and /).every(n=>lc.has((n+' sends gifts to '+g[2]).toLowerCase()))};
   return {story,clauses,unknown:clauses.filter(c=>!known(c)),shown:!!document.querySelector('#eventCopy .wf-story'),list:!!document.querySelector('#eventCopy details'),type:card.type}},[city,step,seed]);
  ok(r.story.length>20&&r.shown,`${city} ${step}: the summary card opens with a story paragraph`,r.story.slice(0,140));
  ok(r.clauses.length>=1&&r.unknown.length===0,`${city} ${step}: every happening in the story is one of this stretch's own events`,JSON.stringify(r.unknown));
  ok(/storehouses now hold [\d.]+ grain/.test(r.story),`${city} ${step}: the story ends with the stores in numbers`);
  ok(r.type==='review'||r.list,`${city} ${step}: the plain list is still there, folded`);
  await ev(()=>wfAncientDismissEvents());
 }
 ok(await ev(()=>{const d={year:-2500,month:3},mk=(a,b)=>({date:d,type:'diplomacy',text:a+' City-State sends envoys with gifts to '+b+' City-State.',headline:a+' sends gifts to '+b,nationId:a,actors:[a,b]});const st=wfAncientStory([mk('Lagash','Ur'),mk('Uruk','Lagash'),mk('Kish','Nippur')],gameState.playerNation,null);return /envoys with gifts go between Lagash, Ur, Uruk and 2 other cities/.test(st)&&!/sends gifts/.test(st)}),'several gift missions elsewhere become one sentence that names who was involved');
 ok(await ev(()=>wfAncientStory([],gameState.playerNation,{grain:10,cover:3})==='' ),'a stretch with no events tells no story (the card says it was quiet)');
 ok(errs.length===0,'no page errors',errs.join(' | ').slice(0,300));
 console.log(`\nM11 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
