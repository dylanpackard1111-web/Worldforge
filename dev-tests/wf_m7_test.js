/* WorldForge Milestone 7 checks: events play out on the map, and the map shows wars and tribute.
   Runs the game in headless Chromium with Playwright, emulating an iPhone.
   Usage: node wf_m7_test.js path/to/index.html ["iPhone 13"|"iPhone 13 landscape"|...] [path/to/saves/m5-save.json]
   This is an emulation: it cannot reproduce the real iOS keyboard, Safari's page zoom, or how smooth the camera feels on a phone. */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),dev=process.argv[3]||'iPhone 13';
const saveFile=process.argv[4]||path.join(__dirname,'saves','m5-lagash-april-2500bce.json');
const url=pathToFileURL(path.resolve(file)).href;
let pass=0,fail=0;
const ok=(c,m,detail='')=>{if(c){pass++;console.log('PASS',m,detail)}else{fail++;console.log('FAIL',m,detail)}};
(async()=>{
 const b=await chromium.launch();
 const ctx=await b.newContext({...devices[dev]});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});
 const ev=(f,a)=>p.evaluate(f,a);
 await p.goto(url);await p.waitForTimeout(600);
 const begin=(city,seed)=>ev(([c,sd])=>{gameState.settings={difficulty:'standard'};wfAncientCreateCampaign(c);gameState.worldState.randomSeed=sd;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()},[city,seed]);
 /* where a city sits on screen, and the part of the map not covered by the top bar or the event card */
 const onScreen=id=>ev(id=>{const g=document.querySelector(`#worldMap .ancient-map-city[data-territory="${wfHome(id)}"] .city-core`);const r=g.getBoundingClientRect(),top=document.querySelector('#gameScreen .game-top').getBoundingClientRect(),card=document.querySelector('#eventSequence .event-card').getBoundingClientRect();const side=$('eventSequence').classList.contains('wf-side');return {x:r.x+r.width/2,y:r.y+r.height/2,top:top.bottom,cardTop:side?innerHeight:card.top,w:side?card.left:innerWidth}},id);

 /* ---------- 1. Events play out on the map ---------- */
 await begin('UMM',11);
 await ev(()=>{wfAncientQueue(translatePlayerPromptToOrders('Declare war on Lagash',gameState)[0]);wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true})});await p.waitForTimeout(900);
 const st=await ev(()=>{const pb=gameState.ui.eventPlayback;return {types:pb.events.map(e=>e.type),i:pb.index,onMap:$('eventSequence').classList.contains('wf-on-map'),auto:!!WFAncientPlaybackTimer,title:$('eventTitle').textContent,hud:$('hudDate').textContent,date:dateLabel()}});
 ok(st.onMap&&st.i===0&&st.types[0]==='war','after Advance the first event (the war) shows first, docked on the map',JSON.stringify(st.types));
 ok(st.auto,'playback moves on by itself (auto-play is on)');
 ok(['brief','review'].includes(st.types[st.types.length-1]),'the summary card comes last');
 ok(st.hud==='January 2500 BCE'&&st.date==='February 2500 BCE','the top bar shows the date of the event being played, not the end date',st.hud+' / '+st.date);
 const cardBox=await ev(()=>{const c=document.querySelector('#eventSequence .event-card').getBoundingClientRect(),d=$('ancientDock').getBoundingClientRect();return {side:$('eventSequence').classList.contains('wf-side'),h:c.height,w:c.width,left:c.left,bottom:c.bottom,dockTop:d.top,dockRight:d.right,vh:innerHeight,vw:innerWidth}});
 ok(cardBox.side?(cardBox.w<=cardBox.vw*0.55&&cardBox.left>=cardBox.dockRight-1):(cardBox.h<=cardBox.vh*0.6&&cardBox.bottom<=cardBox.dockTop+1),'the event card covers at most 60% of the screen (G223: the size of the scroll card the player chose) and does not cover the controls (beside them in landscape)',JSON.stringify(cardBox));
 const um=await onScreen('UMM'),lg=await onScreen('LAG');
 ok([um,lg].every(q=>q.x>0&&q.x<q.w&&q.y>q.top&&q.y<q.cardTop),'the camera frames both sides of the war in the visible part of the map',JSON.stringify({um,lg}));
 ok(await ev(()=>document.querySelectorAll('#worldMap .wf-war-line[data-war="LAG-UMM"]').length===1&&document.querySelectorAll('#worldMap .wf-war-badge').length===1),'a red war line joins Umma and Lagash');
 /* the camera moves to an event somewhere else */
 const far=await ev(()=>{wfAncientStopAuto();const pb=gameState.ui.eventPlayback;pb.events.splice(1,0,{date:{...gameState.date},type:'diplomacy',text:'Eridu City-State sends envoys to Ur City-State.',nationId:'ERI',provinceId:wfHome('ERI'),actors:['ERI']});wfAncientShowEvent(1);return gameState.ui.highlightedProvinceId===wfHome('ERI')});
 await p.waitForTimeout(900);const er=await onScreen('ERI');
 ok(far&&er.y>er.top&&er.y<er.cardTop&&er.x>0&&er.x<er.w,'an event in Eridu flies the camera to Eridu and highlights it',JSON.stringify(er));
 /* touching the map pauses auto-play */
 await ev(()=>{wfAncientShowEvent(0);wfAncientStartAuto()});ok(await ev(()=>!!WFAncientPlaybackTimer),'auto-play restarts');
 await ev(()=>$('worldMap').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));ok(await ev(()=>!WFAncientPlaybackTimer),'touching the map pauses playback so the player can look around');
 /* Done flies home */
 await ev(()=>wfAncientDismissEvents());await p.waitForTimeout(900);
 ok(await ev(()=>$('eventSequence').hidden&&!$('eventSequence').classList.contains('wf-on-map')&&$('hudDate').textContent===dateLabel()),'closing playback hides the card and puts the current date back');
 ok(await ev(()=>{const v={...mapView};wfAncientMapView();const h={...mapView};mapView=v;applyMapView();return Math.abs(v.w-h.w)<0.05&&Math.abs(v.x-h.x)<0.05&&Math.abs(v.y-h.y)<0.05}),'after closing, the camera returns to the home view');
 ok(await ev(()=>document.querySelectorAll('#worldMap .wf-war-line').length===1),'the war line stays on the map after playback');

 /* ---------- 2. Playback pauses on anything that needs the player ---------- */
 const pausesOnDemand=await ev(()=>{const s=gameState;s.treaties.push({id:'T-test-demand',type:'demand',parties:['URK','UMM'],proposedBy:'URK',proposedTo:'UMM',terms:{kind:'grain',amount:8},createdTurn:s.date.turn,expiresTurn:s.date.turn+6,status:'proposed'});
  s.ui.eventPlayback={active:true,index:0,events:[{date:{...s.date},type:'diplomacy',text:'Kish digs new canals.',nationId:'KIS',provinceId:wfHome('KIS'),actors:['KIS']},{date:{...s.date},type:'demand',text:'Uruk City-State demands 8.0 grain, or war.',nationId:'URK',provinceId:wfHome('UMM'),actors:['URK','UMM']},{date:{...s.date},type:'brief',title:'Test in brief',headlines:[],more:0,figures:[],nationId:null,provinceId:null,actors:[]}]};
  wfAncientShowEvent(0);wfAncientStartAuto();const a=!!WFAncientPlaybackTimer;wfAncientShowEvent(1);return {a,after:!!WFAncientPlaybackTimer,btn:!!$('wfOpenDemand')}});
 ok(pausesOnDemand.a&&!pausesOnDemand.after&&pausesOnDemand.btn,'auto-play stops on a demand that waits for an answer, and shows "Answer in Chats"',JSON.stringify(pausesOnDemand));
 await ev(()=>{gameState.treaties=gameState.treaties.filter(t=>t.id!=='T-test-demand');wfAncientDismissEvents()});

 /* ---------- 3. Repeated routine news is told once ---------- */
 const grouped=await ev(()=>{const d={...gameState.date},mk=m=>({date:{...d,month:m},type:'diplomacy',text:'Adab City-State sends envoys with gifts to Umma City-State (1 silver). Relations improve by 8 points.',nationId:'ADA',provinceId:wfHome('UMM'),actors:['ADA','UMM']});
  const out=wfAncientPlaybackEvents([mk(0),mk(1),mk(2),{date:{...d},type:'battle',text:'Battle at Umma.',nationId:'LAG',provinceId:wfHome('UMM'),actors:['LAG','UMM']},{date:{...d},type:'battle',text:'Battle at Umma.',nationId:'LAG',provinceId:wfHome('UMM'),actors:['LAG','UMM']}],'UMM');
  return out.map(e=>e.type+':'+(e.repeat||1))});
 ok(grouped.join(',')==='diplomacy:3,battle:1,battle:1','three identical gift reports become one card marked "3 times"; battles are never merged',grouped.join(','));
 ok(await ev(()=>{const e={date:{...gameState.date},type:'diplomacy',text:'Adab sends gifts.',nationId:'ADA',provinceId:null,actors:['ADA'],repeat:3,lastDate:{...gameState.date}};gameState.ui.eventPlayback={active:true,index:0,events:[e,{date:{...gameState.date},type:'brief',title:'x',headlines:[],more:0,figures:[],nationId:null,provinceId:null,actors:[]}]};wfAncientShowEvent(0);const t=$('eventCopy').textContent;wfAncientDismissEvents();return /3 times in this stretch/.test(t)}),'a grouped card says how many times it happened');

 /* ---------- 4. Tribute on the map ---------- */
 ok(await ev(()=>{gameState.nations.SHU.overlord='KIS';renderMap();const l=document.querySelector('#worldMap .wf-tribute-line[data-tribute="SHU>KIS"]');const col=l?.getAttribute('stroke');delete gameState.nations.SHU.overlord;renderMap();return !!l&&col===gameState.nations.KIS.color&&!document.querySelector('#worldMap .wf-tribute-line[data-tribute="SHU>KIS"]')}),'a tributary city is joined to its overlord by a line in the overlord\'s colour, and the line goes when the tie ends');

 /* ---------- 5. A year jump plays on the map, and the review card leads with headlines ---------- */
 await begin('LAG',99);
 await ev(()=>{for(const id of WFAncientIds)if(id!=='LAG'){gameState.nations[id].ai=gameState.nations[id].ai||{};gameState.nations[id].ai.enabled=false}wfAncientSetStep({kind:'year'});wfAncientAdvance({force:true});wfAncientStopAuto();const pb=gameState.ui.eventPlayback;wfAncientShowEvent(pb.events.length-1)});
 const rv=await ev(()=>({title:$('eventTitle').textContent,lis:document.querySelectorAll('#eventCopy > .wf-headlines li, #eventCopy > .wf-story').length,more:!!document.querySelector('#eventCopy details.wf-review-more'),open:document.querySelector('#eventCopy details.wf-review-more')?.open,full:$('eventCopy').textContent}));
 ok(/Year in review/.test(rv.title)&&rv.lis>=1&&rv.more&&!rv.open&&/Stores and people/.test(rv.full),'the year card leads with headlines (or the story, from M11) and one line of figures; the full report is folded away, not lost',JSON.stringify({t:rv.title,lis:rv.lis}));
 await ev(()=>wfAncientDismissEvents());

 /* ---------- 6. An old save still loads and plays ---------- */
 {const fs=require('fs');if(fs.existsSync(saveFile)){const raw=fs.readFileSync(saveFile,'utf8');
  const r=await ev(raw=>{localStorage.setItem('worldforge-country-1914',raw);return true},raw);await p.reload();await p.waitForTimeout(700);await p.click('#continueGame');await p.waitForTimeout(400);
  await ev(()=>{wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true})});await p.waitForTimeout(400);
  ok(await ev(()=>$('eventSequence').classList.contains('wf-on-map')&&gameState.playerNation==='LAG'),'the Milestone 5 save loads and its next month plays on the map');
  await ev(()=>wfAncientDismissEvents())}else ok(false,'save file missing',saveFile)}

 ok(errs.length===0,'no page or console errors',errs.join(' | ').slice(0,300));
 console.log(`\nM7 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
