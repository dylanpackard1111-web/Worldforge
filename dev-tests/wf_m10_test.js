/* WorldForge Milestone 10 checks: rivals at a glance. Persona glyph after each rival's name, attitude ring, and the ruler's persona on rival decisions.
   Usage: node wf_m10_test.js path/to/index.html ["iPhone 13"|...] */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,d='')=>{if(c){pass++;console.log('PASS',m,d)}else{fail++;console.log('FAIL',m,d)}};
(async()=>{
 const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const ev=(f,a)=>p.evaluate(f,a);
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForTimeout(500);
 await ev(()=>{gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('UMM');gameState.worldState.randomSeed=11;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
 const g=await ev(()=>WFAncientIds.map(id=>{const t=document.querySelector(`#worldMap .ancient-map-city[data-territory="${wfHome(id)}"] .wf-persona-glyph`);return {id,k:wfAncientPersonaKey(gameState,id),g:t?.dataset.persona||null}}));
 ok(g.every(x=>x.id==='UMM'?x.g===null:x.g===x.k&&!!x.k),'every rival city name carries its ruler\'s persona glyph; the player\'s city has none',JSON.stringify(g.map(x=>x.id+':'+x.g)));
 const ring=k=>ev(()=>document.querySelector(`#worldMap .ancient-map-city[data-territory="${wfHome('URK')}"] .city-attitude`)?.dataset.attitude||null);
 await ev(()=>{gameState.nations.URK.diplomacy.relations.UMM=-40;renderMap()});ok(await ring()==='hostile','a rival with relations −40 gets a hostile ring');
 await ev(()=>{gameState.nations.URK.diplomacy.relations.UMM=40;renderMap()});ok(await ring()==='friendly','relations +40 gives a friendly ring');
 await ev(()=>{const s=gameState;s.nations.URK.diplomacy.atWarWith=['UMM'];s.nations.UMM.diplomacy.atWarWith=['URK'];renderMap()});ok(await ring()==='war','at war gives a war ring');
 await ev(()=>{const s=gameState;s.nations.URK.diplomacy.atWarWith=[];s.nations.UMM.diplomacy.atWarWith=[];s.nations.URK.diplomacy.relations.UMM=0;renderMap()});
 ok(await ev(()=>!document.querySelector(`#worldMap .ancient-map-city[data-territory="${wfHome('UMM')}"] .city-attitude`)),'no attitude ring on your own city');
 const dec=await ev(()=>{const s=gameState;s.ui.eventPlayback={active:true,index:0,events:[{date:{...s.date},type:'demand',text:'Uruk City-State demands 8.0 grain, or war.',nationId:'URK',provinceId:wfHome('UMM'),actors:['URK','UMM']},{date:{...s.date},type:'brief',title:'x',headlines:[],more:0,figures:[],nationId:null,provinceId:null,actors:[]}]};wfAncientShowEvent(0);const t=document.querySelector('#eventCopy .wf-decider')?.textContent||'';wfAncientDismissEvents();return {t,line:WF_ANCIENT_PERSONAS[wfAncientPersonaKey(s,'URK')].line}});
 ok(dec.t.includes(dec.line)&&/game persona/.test(dec.t),'a rival\'s demand names its ruler\'s persona on the event card',dec.t);
 ok(await ev(()=>{const s=gameState;s.ui.eventPlayback={active:true,index:0,events:[{date:{...s.date},type:'harvest',text:'In Uruk: the harvest is in.',nationId:'URK',provinceId:wfHome('URK'),actors:['URK']},{date:{...s.date},type:'brief',title:'x',headlines:[],more:0,figures:[],nationId:null,provinceId:null,actors:[]}]};wfAncientShowEvent(0);const has=!!document.querySelector('#eventCopy .wf-decider');wfAncientDismissEvents();return !has}),'no persona line on events that are not decisions (a harvest)');
 await p.click(`#worldMap .ancient-map-city[data-territory="${await ev(()=>wfHome('URK'))}"] .city-hit`,{force:true});await p.waitForTimeout(400);
 ok(await ev(()=>{const t=document.querySelector('#contextContent .wf-persona')?.textContent||'';return t.includes(WF_ANCIENT_PERSONA_GLYPH[wfAncientPersonaKey(gameState,'URK')])&&/Attitude to you: wary/.test(t)}),'the city card shows the glyph and the attitude in words');
 await ev(()=>closeContextPanel());
 ok(await ev(()=>[...document.querySelectorAll('#worldMap .ancient-map-city text')].filter(t=>t.getAttribute('visibility')!=='hidden').length===9),'all nine city names still show');
 ok(errs.length===0,'no page errors',errs.join(' | ').slice(0,300));
 console.log(`\nM10 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
