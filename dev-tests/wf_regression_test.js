/* WorldForge regression tests (Milestones 1, 1.5, 2, 3, 3.5, 4, 6 and 7).
   Runs the game in headless Chromium with Playwright, emulating an iPhone.
   Usage: node wf_regression_test.js path/to/index.html ["iPhone 13"|"iPhone 13 landscape"|...] [tag] [path/to/milestone1.html] [path/to/milestone2.html] [path/to/milestone3.html] [path/to/milestone3.5.html]
   The optional fourth to sixth arguments are earlier builds, used to test that their saves migrate.
   Screenshots are written to the current folder.
   This is an emulation: it cannot reproduce the real iOS keyboard or Safari's page zoom. */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path');
const file=process.argv[2],dev=process.argv[3]||'iPhone 13',tag=process.argv[4]||'run',m1file=process.argv[5]||null,m2file=process.argv[6]||null,m3file=process.argv[7]||null,m35file=process.argv[8]||null;
const url=f=>pathToFileURL(path.resolve(f)).href;
let pass=0,fail=0;const results=[];
const ok=(c,m,detail='')=>{results.push([!!c,m,detail]);if(c){pass++;console.log('PASS',m,detail)}else{fail++;console.log('FAIL',m,detail)}};
(async()=>{
 const b=await chromium.launch();/* M50: these checks use the shortcut buttons, which are off by default now */const _nc=b.newContext.bind(b),btnOn=()=>addEventListener('DOMContentLoaded',()=>{window.wfAncientSyncButtons=()=>document.body.classList.remove('wf-no-buttons');document.body.classList.remove('wf-no-buttons')});b.newContext=async o=>{const c=await _nc(o);await c.addInitScript(btnOn);return c};const ctx=await b.newContext({...devices[dev]});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(url(file));await p.waitForTimeout(600);
 const ev=(f,a)=>p.evaluate(f,a);const active=()=>ev(()=>document.querySelector('.wf-screen.active')?.id);
 const cdp=await ctx.newCDPSession(p);const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 const vb=async()=>(await p.getAttribute('#worldMap','viewBox')).split(' ').map(Number);
 const visibleCities=()=>ev(()=>[...document.querySelectorAll('#worldMap .ancient-map-city .city-core')].filter(c=>{const r=c.getBoundingClientRect();return r.width>0&&r.x>0&&r.x<innerWidth&&r.y>0&&r.y<innerHeight}).length);
 const advance=async()=>{await p.click('#ancientAdvance');await p.waitForTimeout(120);await ev(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()})};
 const openPanel=async k=>{await ev(k=>openContextPanel(k),k);await p.waitForTimeout(60)};
 const {width:vw,height:vh}=await ev(()=>({width:innerWidth,height:innerHeight}));

 /* ---------- Setup and Milestone 1 behaviour ---------- */
 ok(await active()==='mainMenu','starts on main menu');
 ok(await ev(()=>{try{renderLedger();translatePlayerPromptToOrders('improve relations with umma',gameState);renderMapSelection();return true}catch(e){return e.message}})===true,'main-menu render/translate calls are safe before a campaign starts');
 await p.click('#newGame');await p.click('#modeCountry');await p.click('[data-scenario="sumer"]');await p.waitForTimeout(200);
 ok(await active()==='setupScreen','New Game, then Play as a country, opens setup');
 ok(await p.locator('#setupCountryList button').count()===9,'9 city-states listed');
 const sz=await ev(()=>document.querySelector('#setupMap .city-core').getBoundingClientRect().width);ok(sz>=10&&sz<=20,'setup map markers tappable size',sz.toFixed(1)+'px');
 await p.click('#setupMap [data-setup-ancient="UR"]');ok(await ev(()=>$('setupCountry').value)==='UR','tapping setup map selects Ur');
 await p.click('#landFind');await p.fill('#setupCountrySearch','lag');ok(await p.locator('#setupCountryList button').count()===1,'search filters list');
 await p.click('#setupCountryList button');ok(await ev(()=>$('setupCountry').value)==='LAG','list selection works after typing in search');
 /* 1.5 item 1: inputs at least 16px (iOS zooms the page when a smaller field gets focus) */
 const setupFonts=await ev(()=>[...document.querySelectorAll('#setupScreen input,#setupScreen select,#setupScreen textarea')].map(e=>parseFloat(getComputedStyle(e).fontSize)));
 ok(setupFonts.length>0&&setupFonts.every(f=>f>=16),'setup fields are at least 16px',JSON.stringify(setupFonts));
 await p.click('#reviewCampaign');ok(await active()==='confirmScreen','review opens confirmation');
 await p.click('#startCampaign');await p.waitForTimeout(400);await p.evaluate(()=>{gameState.worldState.randomSeed=250001}); /* the Start button rolls the seed; these checks need the same game each time */
 ok(await active()==='gameScreen'&&await ev(()=>gameState.campaign.era)==='ancient','campaign starts in Ancient mode');
 ok(await ev(()=>gameState.date.year===-2500&&gameState.date.month===0),'start date January 2500 BCE');
 ok(await ev(()=>document.querySelector('#hudTreasury').previousElementSibling.textContent)==='GRAIN STORES','HUD shows grain stores');
 ok(await visibleCities()===9,'all 9 cities visible on first view');
 const msz=await ev(()=>document.querySelector('#worldMap .city-core').getBoundingClientRect().width);ok(msz>=12&&msz<=22,'city markers ~16px on screen',msz.toFixed(1)+'px');
 await p.screenshot({path:`game-${tag}.png`});
 for(const [k,t] of [['actions','Your orders'],['chats','Your chats'],['advisor','Royal and temple advisor'],['ancientSettings','Game menu']]){await p.click(`[data-ancient-panel="${k}"]`);await p.waitForTimeout(100);ok(await ev(()=>$('contextPanel').classList.contains('open'))&&await p.textContent('#contextTitle')===t,'dock '+k+' opens');await p.click(`[data-ancient-panel="${k}"]`);await p.waitForTimeout(60);ok(!await ev(()=>$('contextPanel').classList.contains('open')),'dock '+k+' closes')}
 const gameFonts=[];for(const k of ['actions','chats']){await openPanel(k);gameFonts.push(...await ev(()=>[...document.querySelectorAll('#contextContent input,#contextContent select,#contextContent textarea')].map(e=>e.id+':'+parseFloat(getComputedStyle(e).fontSize))))}
 ok(["ancientPrompt","ancientChatText"].every(i=>gameFonts.some(x=>x.startsWith(i)))&&gameFonts.every(x=>parseFloat(x.split(':')[1])>=16),'in-game text fields are at least 16px',gameFonts.join(' '));
 await ev(()=>closeContextPanel());

 /* 1.5 item 1: layout reset after typing (simulated: real iOS keyboard cannot be emulated) */
 await openPanel('actions');
 await ev(()=>{const tall=document.createElement('div');tall.id='tallProbe';tall.style.cssText='position:absolute;top:0;left:0;width:3000px;height:3000px';document.body.appendChild(tall);window.scrollTo(40,300);const wide=document.createElement('div');wide.id='wideProbe';wide.style.cssText='position:absolute;left:0;top:0;width:4000px;height:10px';$('gameScreen').appendChild(wide);$('gameScreen').scrollLeft=120;$('gameScreen').scrollTop=60});
 const shifted=await ev(()=>({x:scrollX,y:scrollY,gl:$('gameScreen').scrollLeft}));
 await p.focus('#ancientPrompt');await p.fill('#ancientPrompt','expand irrigation canals');await ev(()=>document.activeElement.blur());await p.waitForTimeout(550);
 const after=await ev(()=>({x:scrollX,y:scrollY,gl:$('gameScreen').scrollLeft,gt:$('gameScreen').scrollTop}));
 ok((shifted.x>0||shifted.y>0||shifted.gl>0)&&after.x===0&&after.y===0&&after.gl===0&&after.gt===0,'leaving a text field resets page and game-screen scroll to 0,0','before '+JSON.stringify(shifted)+' after '+JSON.stringify(after));
 await ev(()=>{$('tallProbe').remove();$('wideProbe').remove();closeContextPanel()});
 await p.setViewportSize({width:vw,height:Math.round(vh*0.6)});await p.waitForTimeout(250);
 const kb=await ev(()=>{const d=$('ancientDock').getBoundingClientRect(),g=$('gameScreen').getBoundingClientRect(),vv=visualViewport;return {dockBottom:d.bottom,dockLeft:d.left,vvH:vv.height,gsH:g.height,gsTop:g.top}});
 ok(Math.abs(kb.gsH-kb.vvH)<1&&kb.dockBottom<=kb.vvH+0.5&&kb.dockLeft>=0,'when the visual viewport shrinks, game screen and dock follow it',JSON.stringify(kb));
 await p.setViewportSize({width:vw,height:vh});await p.waitForTimeout(250);
 const kb2=await ev(()=>{const d=$('ancientDock').getBoundingClientRect();return {dockBottom:d.bottom,h:innerHeight,top:document.querySelector('#gameScreen .game-top').getBoundingClientRect().left}});
 ok(kb2.dockBottom<=kb2.h+0.5&&kb2.dockBottom>kb2.h-40&&kb2.top>=0,'after it grows back, dock is pinned to the bottom again',JSON.stringify(kb2));

 /* ---------- 1.5 item 2: world zoom, Sumer marker, re-centre ---------- */
 ok(await ev(()=>document.querySelectorAll('#worldMap #countryLayer path,#worldMap #adminLayer path').length)===0,'no modern country borders drawn');
 await ev(()=>{for(let i=0;i<40;i++)zoom(1.33)});let v=await vb();const aspect=await ev(()=>wfAncientViewport().aspect);const maxW=Math.min(1000,520/aspect);
 ok(Math.abs(v[2]-maxW)<0.5,'zoom-out reaches the full map width min(1000, 520/aspect)',v.map(x=>x.toFixed(1)).join(' ')+' max '+maxW.toFixed(1));
 ok(v[0]>=0&&v[1]>=0&&v[0]+v[2]<=1000.01&&v[1]+v[3]<=520.01,'zoomed-out view stays on the map image');
 ok(await ev(()=>$('worldMap').classList.contains('wf-world-view'))&&await visibleCities()===0,'world view hides individual city markers');
 const sb=await ev(()=>{const r=document.querySelector('#wfSumerMarker .sumer-core').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}});
 ok(sb.w>10&&sb.x>0&&sb.x<vw&&sb.y>0&&sb.y<vh,'one "Sumer" marker shown in world view',JSON.stringify(sb));
 await p.screenshot({path:`world-${tag}.png`});
 await p.touchscreen.tap(sb.x,sb.y);await p.waitForTimeout(250);
 ok(await visibleCities()===9&&!await ev(()=>$('worldMap').classList.contains('wf-world-view')),'tapping Sumer marker zooms back to the nine cities');
 await touch('touchStart',[{x:vw/2,y:vh/2,id:1}]);for(let i=1;i<=25;i++)await touch('touchMove',[{x:vw/2-i*40,y:vh/2-i*30,id:1}]);await touch('touchEnd',[]);
 ok(await visibleCities()===0,'panning away is no longer clamped to the cities');
 await p.click('#wfRecentre');await p.waitForTimeout(200);
 ok(await visibleCities()===9,'re-centre button brings the nine cities back');
 const v0=await vb();const py=Math.round(vh*0.45);await touch('touchStart',[{x:100,y:py,id:1},{x:140,y:py,id:2}]);for(let i=1;i<=8;i++)await touch('touchMove',[{x:100-i*5,y:py,id:1},{x:140+i*5,y:py,id:2}]);await touch('touchEnd',[]);
 ok((await vb())[2]<v0[2],'pinch zooms in');

 /* ---------- 1.5 item 5: panels reachable by tapping your own city ---------- */
 await p.click('#wfRecentre');await p.waitForTimeout(150);
 {const bb=await p.locator('#worldMap [data-territory="ancient:lag"] .city-core').boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(150)}
 ok(await p.textContent('#contextTitle')==='Your city-state','tapping your own city opens your city-state panel');
 for(const [k,t] of [['economy','Economy'],['military','Levy and defence'],['diplomacy','Diplomacy'],['history','Chronicle']]){await p.click(`#contextContent [data-ancient-open="${k}"]`);await p.waitForTimeout(80);ok(await p.textContent('#contextTitle')===t,'city panel opens '+t);await p.click('#contextContent [data-ancient-open="own"]');await p.waitForTimeout(80)}
 await ev(()=>closeContextPanel());await p.click('#gameScreen .top-country');await p.waitForTimeout(100);ok(await p.textContent('#contextTitle')==='Your city-state','tapping the top bar name opens your city-state panel');
 await p.screenshot({path:`citypanel-${tag}.png`});await ev(()=>closeContextPanel());
 {const bb=await p.locator('#worldMap [data-territory="ancient:umm"] .city-core').boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(150)}
 ok(await ev(()=>gameState.ui.selectedProvinceId)==='ancient:umm'&&await p.textContent('#contextTitle')==='City-state','tapping Umma opens its city-state panel');
 await ev(()=>closeContextPanel());

 /* ---------- 1.5 item 4: city names matched as whole words ---------- */
 const names=await ev(()=>{const s0=structuredClone(gameState),res=[];const T=(text,player)=>{const s=structuredClone(s0);s.playerNation=player;const o=translatePlayerPromptToOrders(text,s)[0];return o?o.targetNation||o.type:null};
  for(const id of WFAncientIds){const player=id==='LAG'?'UMM':'LAG',nm=WF_ANCIENT.polities[id].short;res.push([`Improve relations with ${nm}`,player,T(`Improve relations with ${nm}`,player),id]);res.push([`improve relations with ${nm.toLowerCase()}.`,player,T(`improve relations with ${nm.toLowerCase()}.`,player),id])}
  for(const [text,exp] of [["Improve our relations with your neighbours",null],["Improve relations with our friends in Nippur","NIP"],["Strengthen our relations with your city, Shuruppak","SHU"],["Improve relations with Ur","UR"],["improve relations with UR","UR"],["Our envoys should improve relations with Uruk","URK"],["Ur-Nanshe will improve relations with Kish","KIS"],["Your court should improve relations with Eridu","ERI"],["Pour more effort into better relations with Adab","ADA"]])res.push([text,'LAG',T(text,'LAG'),exp]);
  return res});
 const bad=names.filter(r=>r[2]!==r[3]);ok(bad.length===0,'city names: '+names.length+' sentences target the right city (incl. "our"/"your")',bad.map(r=>`"${r[0]}" -> ${r[2]} expected ${r[3]}`).join('; '));

 /* ---------- Orders through Actions; typed orders do not change stats ---------- */
 const statsBefore=await ev(()=>JSON.stringify(gameState.nations));
 await openPanel('actions');
 await p.fill('#ancientPrompt','expand irrigation canals');await p.click('#ancientTranslate');await p.click('#ancientConfirm');
 await p.fill('#ancientPrompt','improve relations with umma');await p.click('#ancientTranslate');await p.click('#ancientConfirm');
 ok(await ev(()=>gameState.pendingOrders.length)===2,'two orders queued through Actions');
 ok(await ev(()=>JSON.stringify(gameState.nations))===statsBefore,'queueing typed orders changes no statistics');
 await p.fill('#ancientPrompt','build a navy of triremes');await p.click('#ancientTranslate');ok(await ev(()=>$('ancientConfirm').disabled),'unsupported instruction is not queued');
 ok(!(await ev(()=>wfAncientValidateOrders(gameState,[{type:'build_irrigation',nationId:'UMM'}]).valid)),'validator rejects orders for another polity');
 ok(await ev(()=>!wfAncientValidateOrders(gameState,[{type:'build_irrigation'},{type:'build_irrigation'},{type:'build_irrigation'}]).valid),'validator rejects a queue that needs more labour than available');
 await ev(()=>closeContextPanel());
 const b4=await ev(()=>{const e=gameState.nations.LAG.economy;return {irr:e.irrigation,rel:gameState.nations.LAG.diplomacy.relations.UMM,labour:e.labour,silver:e.silver,grain:e.grain}});
 await p.click('#ancientAdvance');await p.waitForTimeout(200);
 const WF_ANCIENT_RULES_fieldsGrievance=await ev(()=>WF_ANCIENT_RULES.fieldsGrievance);
 const af=await ev(()=>{const e=gameState.nations.LAG.economy;return {irr:e.irrigation,rel:gameState.nations.LAG.diplomacy.relations.UMM,m:gameState.date.month,q:gameState.pendingOrders.length,labour:e.labour,silver:e.silver,grain:e.grain}});
 ok(af.m===1&&af.q===0,'Advance Time resolves the turn and clears the queue');
 ok(af.irr===b4.irr+1&&af.rel>=b4.rel+8-WF_ANCIENT_RULES_fieldsGrievance,'orders changed state through the resolver (irrigation +1, relations +8, less the monthly Gu\'edena grievance)',JSON.stringify({b4,af}));
 ok(!await ev(()=>$('eventSequence').hidden),'event playback opens');await p.screenshot({path:`event-${tag}.png`});
 ok(await ev(()=>{const c=document.querySelector('#eventSequence .event-card').getBoundingClientRect();return [...document.querySelectorAll('#eventSequence .event-controls button')].every(x=>{const r=x.getBoundingClientRect();return r.width>0&&r.top>=c.top-1&&r.bottom<=c.bottom+1&&r.bottom<=innerHeight})}),'all playback buttons are fully visible without scrolling the card');
 ok(await ev(()=>!document.getElementById('wfToast')?.classList.contains('show')),'no toast covers the event card');
 const types=await ev(()=>gameState.ui.eventPlayback.events.map(e=>e.type));ok(types[types.length-1]==='brief'&&types.includes('summary')&&!types.includes('report'),'M7 playback plays the events first, groups rival news into one card, folds the storehouse report into the summary, and ends on the summary card',types.join(','));
 ok(await ev(()=>!!WFAncientPlaybackTimer&&$('eventSequence').classList.contains('wf-on-map')&&gameState.ui.eventPlayback.index===0),'M7 events auto-play on the map, starting with the first event');
 await ev(()=>{wfAncientStopAuto();wfAncientShowEvent(gameState.ui.eventPlayback.events.length-1)});
 ok(await ev(()=>!!$('wfShowAll')&&/Replay/.test($('wfShowAll').textContent)&&$('eventNext').textContent==='Done'&&$('eventAuto').hidden),'M7 the summary card has "Replay on the map" and a Done button');
 await p.click('#wfShowAll');await p.waitForTimeout(60);ok(await ev(()=>gameState.ui.eventPlayback.index===0&&!!WFAncientPlaybackTimer),'M7 Replay starts again from the first event, playing by itself');await ev(()=>wfAncientStopAuto());
 const n=await ev(()=>gameState.ui.eventPlayback.events.length);for(let i=0;i<n;i++)await p.click('#eventNext');ok(await ev(()=>$('eventSequence').hidden),'stepping through all events, then Done on the summary, closes playback');
 await advance();
 ok(await ev(()=>{const ps=[...$('chronicle').querySelectorAll('p')].map(x=>x.textContent);return ps.some(x=>x.startsWith('January 2500 BCE'))&&ps.some(x=>x.startsWith('February 2500 BCE'))}),'chronicle entries keep their own dates');

 /* ---------- 1.5 item 3: peace order (typed and button) ---------- */
 await ev(()=>{gameState.pendingOrders=[];wfAncientQueue(translatePlayerPromptToOrders('Declare war on Umma',gameState)[0])});await advance();
 ok(await ev(()=>gameState.nations.LAG.diplomacy.atWarWith.includes('UMM')&&gameState.nations.UMM.diplomacy.atWarWith.includes('LAG')),'declare war on Umma takes effect');
 const peaceOrder=await ev(()=>translatePlayerPromptToOrders('Make peace with Umma',gameState)[0]);ok(peaceOrder?.type==='make_peace'&&peaceOrder.targetNation==='UMM','typed "make peace with Umma" becomes a peace proposal to Umma');
 ok(await ev(()=>{const before=JSON.stringify(gameState.nations);wfAncientQueue(translatePlayerPromptToOrders('Make peace with Umma',gameState)[0]);return JSON.stringify(gameState.nations)===before&&gameState.nations.LAG.diplomacy.atWarWith.includes('UMM')}),'queueing peace does not end the war before the turn resolves');
 await p.click('#ancientAdvance');await p.waitForTimeout(200);
 const peaceTitles=await ev(()=>gameState.ui.eventPlayback.events.map(e=>WF_ANCIENT_EVENT_TITLES[e.type]));
 ok(await ev(()=>!gameState.nations.LAG.diplomacy.atWarWith.includes('UMM')&&!gameState.nations.UMM.diplomacy.atWarWith.includes('LAG')),'Umma (attacked a month ago, not losing) accepts; peace ends the war through the turn resolver');
 ok(peaceTitles.includes('Peace'),'peace appears in event playback',peaceTitles.join(' | '));
 await ev(()=>wfAncientDismissEvents());
 await ev(()=>wfAncientQueue({type:'declare_war',targetNation:'KIS',label:'war'}));await advance();
 await openPanel('diplomacy');const peaceBtn=p.locator('#contextContent [data-ancient-dip="make_peace"][data-target="KIS"]');ok(await peaceBtn.count()===1,'Diplomacy panel shows a Make peace button during a war');
 await peaceBtn.click();await p.waitForTimeout(80);ok(await ev(()=>/^Peace terms/.test($('contextTitle').textContent)),'peace button opens the peace terms form');await p.click('#wfPeaceQueue');await p.waitForTimeout(60);ok(await ev(()=>gameState.pendingOrders.some(o=>o.type==='make_peace'&&o.targetNation==='KIS')),'the form queues a peace proposal');
 await ev(()=>closeContextPanel());await advance();ok(await ev(()=>!gameState.nations.LAG.diplomacy.atWarWith.includes('KIS')),'Kish accepts the white peace (defender, war just begun) after time advances');
 ok(await ev(()=>{const s=structuredClone(gameState);s.nations.LAG.diplomacy.atWarWith=['ADA'];s.nations.ADA.diplomacy.atWarWith=['LAG'];const o=translatePlayerPromptToOrders('end the war',s)[0];return o?.type==='make_peace'&&o.targetNation==='ADA'}),'"end the war" with a single enemy targets that enemy');

 /* ---------- Milestone 2: shared economy ---------- */
 const m2=await ev(()=>{const out={};const s=structuredClone(gameState);
  const keys=id=>Object.keys(s.nations[id].economy).sort().join(',');out.sameModel=WFAncientIds.every(id=>keys(id)===keys('LAG'));
  out.noTreasury=WFAncientIds.every(id=>!('treasury' in s.nations[id].stats)&&!('grainStores' in s.nations[id].stats)&&!s.nations[id].resources);
  /* same order, same effect, whoever is the player */
  const a=structuredClone(s),c=structuredClone(s);c.playerNation='UMM';const rec=()=>{};a.nations.UMM.economy.labour=10;c.nations.UMM.economy.labour=10;wfAncientApplyOrder(a,'UMM',{type:'build_irrigation',nationId:'UMM'},rec);wfAncientApplyOrder(c,'UMM',{type:'build_irrigation',nationId:'UMM'},rec);out.symmetric=JSON.stringify(a.nations.UMM.economy)===JSON.stringify(c.nations.UMM.economy);
  /* one harvest a year in April; stores drawn down every other month */
  let t=structuredClone(s);t.date={year:-2499,month:0,turn:30};for(const id of WFAncientIds)t.nations[id].ai.enabled=false;const g=[t.nations.LAG.economy.grain];const months=[];for(let i=0;i<12;i++){months.push(t.date.month);t=resolveTurn(t,[]);g.push(t.nations.LAG.economy.grain)}
  out.harvestOnlyApril=months.every((m,i)=>m===3?g[i+1]>g[i]:g[i+1]<g[i]);out.grainSeries=g.map(x=>x.toFixed(1)).join(' ');
  /* exact monthly draw: spoilage then consumption */
  let u=structuredClone(s);u.date.month=6;for(const id of WFAncientIds)u.nations[id].ai.enabled=false;const e0=structuredClone(u.nations.LAG.economy);const u1=resolveTurn(u,[]);const expect=e0.grain-wfAncientSpoilage(e0)-(e0.temples||0)*WF_ANCIENT_RULES.templeUpkeepGrain-wfAncientConsumption(e0);out.exactDraw=Math.abs(u1.nations.LAG.economy.grain-expect)<1e-9;
  /* shortage: stability falls; two months: population falls */
  let w=structuredClone(s);w.date.month=6;w.nations.LAG.economy.grain=0;for(const id of WFAncientIds)w.nations[id].ai.enabled=false;const st0=w.nations.LAG.stats.stability,p0=w.nations.LAG.economy.population;w=resolveTurn(w,[]);out.shortStability=w.nations.LAG.stats.stability<st0&&w.lastTurnEvents.some(e=>e.type==='shortage');const p1=w.nations.LAG.economy.population;w=resolveTurn(w,[]);out.famine=w.nations.LAG.economy.population<p1&&p1<=p0;
  /* levy takes workers from the fields */
  const h0=wfAncientFieldHands(s.nations.LAG.economy),x=structuredClone(s);x.nations.LAG.economy.grain=50;x.nations.LAG.economy.silver=5;wfAncientApplyOrder(x,'LAG',{type:'raise_levy',nationId:'LAG'},rec);out.levyHands=Math.abs(wfAncientFieldHands(x.nations.LAG.economy)-(h0-2))<1e-9&&wfAncientLabourIncome(x.nations.LAG.economy)<wfAncientLabourIncome(s.nations.LAG.economy);
  /* projects need labour */
  const y=structuredClone(s);y.nations.LAG.economy.labour=0;y.nations.LAG.economy.grain=50;out.needsLabour=/labour/.test(wfAncientCheckOrder(y,'LAG',{type:'build_irrigation'})||'')&&/labour/.test(wfAncientCheckOrder(y,'LAG',{type:'build_temple'})||'')&&/labour/.test(wfAncientCheckOrder(y,'LAG',{type:'fortify_city'})||'');
  /* canals decay without upkeep labour, hold with it */
  let z=structuredClone(s);for(const id of WFAncientIds)z.nations[id].ai.enabled=false;const ze=z.nations.LAG.economy;ze.irrigation=8;ze.levy=ze.population*0.25;ze.labour=0;ze.grain=200;const i0=ze.irrigation;z=resolveTurn(z,[]);out.decay=z.nations.LAG.economy.irrigation<i0;
  let k=structuredClone(s);for(const id of WFAncientIds)k.nations[id].ai.enabled=false;k.nations.LAG.economy.labour=5;const k0=k.nations.LAG.economy.irrigation;k=resolveTurn(k,[]);out.maintained=k.nations.LAG.economy.irrigation===k0;
  /* silver pays for envoys */
  const q=structuredClone(s);const s0=q.nations.LAG.economy.silver;wfAncientApplyOrder(q,'LAG',{type:'improve_relations',targetNation:'NIP'},rec);out.silverCost=Math.abs(q.nations.LAG.economy.silver-(s0-1))<1e-9;
  /* trade agreement moves surplus grain to a partner short of grain, for silver */
  let r=structuredClone(s);for(const id of WFAncientIds)r.nations[id].ai.enabled=false;r.date.month=6;r.treaties.push({id:'T-test',type:'trade',parties:['LAG','NIP'],proposedBy:'LAG',proposedTo:'NIP',createdTurn:1,expiresTurn:4,status:'accepted'});r.nations.LAG.economy.grain=150;r.nations.NIP.economy.grain=2;r.nations.NIP.economy.silver=10;const ls=r.nations.LAG.economy.silver;r=resolveTurn(r,[]);const tev=r.lastTurnEvents.find(e=>e.type==='trade');out.trade=!!tev&&r.nations.LAG.economy.silver>ls;out.tradeText=tev?.text||'none';
  {const R=WF_ANCIENT_RULES,e=r.nations.LAG.economy;out.tradeIncome=Math.abs(wfAncientForecast(r,'LAG').silverIncome-(e.population*R.silverPerPop+R.tradeSilver-(e.temples||0)*R.templeUpkeepSilver-e.levy*R.levySilver))<1e-9}
  /* rival AI reacts to its own numbers */
  const ai=structuredClone(s);ai.date.month=0;ai.nations.UMM.economy.grain=0;ai.nations.UMM.economy.levy=6;out.aiRelease=wfAncientAIOrders(ai,'UMM').some(o=>o.type==='release_levy');
  const ai2=structuredClone(s);ai2.nations.ERI.economy.labour=10;ai2.nations.ERI.economy.grain=60;out.aiIrrigate=wfAncientAIOrders(ai2,'ERI').some(o=>o.type==='build_irrigation');
  let lng=structuredClone(s);for(let i=0;i<36;i++)lng=resolveTurn(lng,[]);out.aiChanged=WFAncientIds.filter(id=>id!=='LAG').filter(id=>lng.nations[id].economy.irrigation!==s.nations[id].economy.irrigation||Math.abs(lng.nations[id].economy.grain-s.nations[id].economy.grain)>1).length;out.aiTreaties=lng.treaties.filter(t=>t.status==='accepted').length;
  /* seeded, repeatable harvest variation */
  let h=structuredClone(s);h.date={year:-2499,month:3,turn:40};for(const id of WFAncientIds)h.nations[id].ai.enabled=false;const hA=resolveTurn(h,[]),hB=resolveTurn(structuredClone(h),[]);const h2=structuredClone(h);h2.worldState.randomSeed=999;const hC=resolveTurn(h2,[]);
  const vA=WFAncientIds.map(id=>hA.nations[id].economy.lastHarvest.variation),vC=WFAncientIds.map(id=>hC.nations[id].economy.lastHarvest.variation);
  out.seedRepeat=JSON.stringify(hA)===JSON.stringify(hB);out.seedVaries=new Set(vA).size>3&&JSON.stringify(vA)!==JSON.stringify(vC);out.variations=vA.join(',');
  let d1=structuredClone(s),d2=structuredClone(s);for(let i=0;i<24;i++){d1=resolveTurn(d1,[]);d2=resolveTurn(d2,[])}out.repeat24=JSON.stringify(d1)===JSON.stringify(d2);
  return out});
 ok(m2.sameModel,'every city-state has the same economy fields');
 ok(m2.noTreasury,'old separate treasury / free grain fields are gone');
 ok(m2.symmetric,'the same order has the same effect whether the city is player or rival');
 ok(m2.harvestOnlyApril,'grain falls every month and rises only at the April harvest',m2.grainSeries);
 ok(m2.exactDraw,'monthly draw = spoilage + temple offerings + population and levy consumption');
 ok(m2.shortStability,'a shortage lowers stability and is reported');
 ok(m2.famine,'a second month of shortage costs population');
 ok(m2.levyHands,'raising the levy removes field hands and labour');
 ok(m2.needsLabour,'canals, temples and walls need labour');
 ok(m2.decay,'irrigation decays when upkeep labour is missing');
 ok(m2.maintained,'irrigation holds when upkeep labour is available');
 ok(m2.silverCost,'envoys cost silver');
 ok(m2.trade,'trade agreement ships surplus grain to a partner in need, paid in silver',m2.tradeText);
 ok(m2.tradeIncome,'trade agreement adds silver income (forecast nets off temple and levy silver)');
 ok(m2.aiRelease,'a rival short of grain releases its levy');
 ok(m2.aiIrrigate,'a rival with spare labour and grain expands canals');
 ok(m2.aiChanged>=6&&m2.aiTreaties>0,'over 36 months rivals act on their economies and make agreements','changed '+m2.aiChanged+', treaties '+m2.aiTreaties);
 ok(m2.seedRepeat&&m2.seedVaries,'harvest variation is seeded: same seed same result, other seed different',m2.variations);
 ok(m2.repeat24,'24-turn resolution is reproducible');
 /* chats never change statistics */
 await ev(()=>{gameState.ui.chatTarget='UMM'});await openPanel('chats');const chatBefore=await ev(()=>JSON.stringify(gameState.nations));
 await p.fill('#ancientChatText','We demand fifty grain and your eternal friendship.');await p.click('#ancientSendChat');
 ok(await ev(()=>gameState.chats.UMM.length>=2)&&await ev(()=>JSON.stringify(gameState.nations))===chatBefore,'sending a chat message changes no statistics');
 await ev(()=>closeContextPanel());

 /* ====================== Milestone 3 ======================
    Runs in a fresh browser context (own localStorage) on a new Lagash campaign, so the checks above are not disturbed. */
 {
 const c4=await b.newContext({...devices[dev]});const q=await c4.newPage();const e4=[];q.on('pageerror',e=>e4.push(e.message));
 await q.goto(url(file));await q.waitForTimeout(600);
 const qe=(f,a)=>q.evaluate(f,a);
 await qe(()=>{wfAncientCreateCampaign('LAG');enterGameplay();
  window.T={base:structuredClone(gameState),rec:()=>{},
   quiet(s){for(const id of WFAncientIds)s.nations[id].ai.enabled=false;return s},
   fresh(){return T.quiet(structuredClone(T.base))},
   war(s,a,d,reason){const w=wfAncientStartWar(s,a,d,reason||'test',T.rec);return w||wfAncientWarOf(s,a,d)},
   types(s){return (s.lastTurnEvents||[]).map(e=>e.type)}}});
 await q.waitForTimeout(300);
 const qAdvance=async()=>{await q.click('#ancientAdvance');await q.waitForTimeout(150);await qe(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()})};
 const qPanel=async k=>{await qe(k=>openContextPanel(k),k);await q.waitForTimeout(60)};
 const prepare=async text=>{await q.fill('#ancientPrompt',text);await q.click('#ancientTranslate');await q.waitForTimeout(60);return qe(()=>({draft:$('ancientDraft').textContent,disabled:$('ancientConfirm').disabled,suggest:[...document.querySelectorAll('#ancientDraft [data-ancient-suggest]')].map(x=>x.textContent)}))};

 /* ---------- A1: peace is checked at Prepare ---------- */
 await qPanel('actions');
 let d=await prepare('Make peace');
 ok(d.disabled&&/not at war/i.test(d.draft),'A1 "Make peace" with no war is refused at Prepare with a reason',d.draft.slice(0,160));
 await qe(()=>{gameState.pendingOrders=[];wfAncientQueue({type:'declare_war',targetNation:'KIS',label:'Declare war on Kish'})});await qe(()=>closeContextPanel());await qAdvance();
 ok(await qe(()=>wfAtWar(gameState,'LAG','KIS')),'A1 setup: Lagash is at war with Kish');
 await qPanel('actions');
 d=await prepare('Make peace');
 ok(!d.disabled&&/Kish/.test(d.draft),'A1 "Make peace" with no city named targets the one enemy (Kish)',d.draft.slice(0,120));
 await q.click('#ancientCancel').catch(()=>{});
 d=await prepare('Make peace with Umma');
 ok(d.disabled&&/no war with Umma/i.test(d.draft)&&/at war with Kish/i.test(d.draft),'A1 "Make peace with Umma" when not at war fails at Prepare and names the real enemy',d.draft.slice(0,200));
 ok(d.suggest.length===1&&/Kish/.test(d.suggest[0]),'A1 a one-tap suggestion offers peace with Kish instead',d.suggest.join('|'));
 const qn0=await qe(()=>gameState.pendingOrders.length);await q.click('#ancientDraft [data-ancient-suggest]');await q.waitForTimeout(80);
 ok(await qe(n=>gameState.pendingOrders.length===n+1&&gameState.pendingOrders.at(-1).type==='make_peace'&&gameState.pendingOrders.at(-1).targetNation==='KIS',qn0),'A1 tapping the suggestion queues peace with Kish');
 await qe(()=>{gameState.pendingOrders=[];closeContextPanel()});

 /* ---------- A2: chats go through the rules parser and only draft orders ---------- */
 await qe(()=>{gameState.ui.chatTarget='UR'});await qPanel('chats');
 const chatStats=await qe(()=>JSON.stringify(gameState.nations));
 await q.fill('#ancientChatText','I propose an alliance');await q.click('#ancientSendChat');await q.waitForTimeout(80);
 const chat=await qe(()=>({draft:document.querySelector('.wf-chat-draft')?.textContent||'',confirm:!!$('ancientChatConfirm'),reply:gameState.chats.UR.at(-1).text,q:gameState.pendingOrders.length}));
 ok(/alliance/i.test(chat.draft)&&chat.confirm&&chat.q===0,'A2 "I propose an alliance" in a chat shows a draft alliance order to confirm',chat.draft.slice(0,100));
 ok(await qe(s=>JSON.stringify(gameState.nations)===s,chatStats),'A2 the chat reply and draft change no statistics',chat.reply.slice(0,120));
 await q.click('#ancientChatConfirm');await q.waitForTimeout(80);
 ok(await qe(()=>gameState.pendingOrders.some(o=>o.type==='propose_treaty'&&o.treatyType==='alliance'&&o.targetNation==='UR')),'A2 confirming the chat draft queues the alliance proposal for the resolver');
 ok(await qe(s=>JSON.stringify(gameState.nations)===s,chatStats),'A2 confirming queues only; statistics still unchanged');
 await q.fill('#ancientChatText','Let us make peace');await q.click('#ancientSendChat');await q.waitForTimeout(80);
 ok(await qe(()=>/no war|not at war/i.test(document.querySelector('.wf-chat-draft')?.textContent||'')&&!$('ancientChatConfirm')),'A2 an impossible request in a chat (peace with Ur, no war) is explained and cannot be confirmed');
 await qe(()=>{gameState.pendingOrders=[];gameState.ui.chatDraft=null;closeContextPanel()});

 /* ---------- A3: levy release orders are checked against each other ---------- */
 const lev=await qe(()=>{const s=T.fresh(),r=[];
  const swap=x=>{for(const k of Object.keys(gameState))delete gameState[k];Object.assign(gameState,structuredClone(x))};const run=(levy)=>{const t=structuredClone(s);t.nations.LAG.economy.levy=levy;swap(t);gameState.pendingOrders=[];const a=wfAncientQueue({type:'release_levy',label:'Release levy'}),b=wfAncientQueue({type:'release_levy',label:'Release levy'});const qd=gameState.pendingOrders.length;const after=resolveTurn(structuredClone(gameState),gameState.pendingOrders);const lv=after.nations.LAG.economy.levy;const ev=after.lastTurnEvents.filter(e=>(e.actors||[]).includes('LAG')||e.nationId==='LAG').map(e=>e.text);return {levy,a,b,qd,after:lv,notCarried:ev.some(x=>/not carried out/i.test(x)),texts:ev.filter(x=>/levy/i.test(x))}};
  const keep=structuredClone(gameState);r.push(run(3),run(2));swap(keep);return r});
 ok(lev[0].qd===2&&Math.abs(lev[0].after-0)<1e-9&&!lev[0].notCarried,'A3 levy 3: two releases both queue, the resolver sends all 3 home, no contradictory "not carried out"',JSON.stringify(lev[0].texts));
 ok(lev[1].qd===1&&!lev[1].b&&Math.abs(lev[1].after)<1e-9&&!lev[1].notCarried,'A3 levy 2: the second release is refused at queue time; the first sends the whole levy home',JSON.stringify(lev[1].texts));
 ok(lev.every(x=>{const m=x.texts.map(t=>t.match(/(\d+(?:\.\d)?) remain under arms/)).filter(Boolean);return m.length&&Number(m.at(-1)[1])===Math.round(x.after*10)/10}),'A3 the last "remain under arms" figure matches the levy actually left',JSON.stringify(lev.map(x=>x.after)));
 await qe(()=>{persist()});

 /* ---------- A4: "Elsewhere in Sumer" shows short headlines ---------- */
 /* G499: in a quiet month the news stands in the month's own card, as in the other ages: go on to a month with news enough */
 let told=0;for(let k=0;k<10;k++){await qe(()=>{if(gameState.ui.eventPlayback)wfAncientDismissEvents()});await qe(()=>wfAncientAdvance({force:true}));await q.waitForTimeout(150);if(await qe(()=>(gameState.ui.eventPlayback?.events||[]).some(e=>e.type==='summary')))break;if(await qe(()=>{const E=gameState.ui.eventPlayback?.events||[],i=E.findIndex(e=>e.type==='brief');if(i<0)return false;wfAncientStopAuto();wfAncientShowEvent(i);return /Across Sumer, |Elsewhere, /.test($('eventCopy').innerText)&&!!$('wfOpenChronicle')}))told++}
 ok(told>0,'A4 the news of the other cities stands in the card of the month, with a Chronicle link',String(told));
 const sum=await qe(()=>{const evs=gameState.ui.eventPlayback.events,i=evs.findIndex(e=>e.type==='summary');return {i,n:evs[i]?.headlines?.length||0,len:Math.max(0,...(evs[i]?.headlines||[]).map(h=>h.length)),more:evs[i]?.more||0}});
 if(sum.i>=0)ok(sum.n>=1&&sum.n<=4&&sum.len<=72,'A4 rival news card shows at most 4 short headlines',JSON.stringify(sum));
 if(sum.i>=0){await qe(i=>{wfAncientStopAuto();wfAncientShowEvent(i)},sum.i);await q.waitForTimeout(80);
  ok(await qe(()=>document.querySelectorAll('#eventCopy .wf-headlines li').length>=1&&!!$('wfOpenChronicle')),'A4 the card shows a headline list and a Chronicle link');
  await q.screenshot({path:`m3-summary-${tag}.png`});
  await q.click('#wfOpenChronicle');await q.waitForTimeout(100);ok(await qe(()=>$('eventSequence').hidden&&$('contextTitle').textContent==='Chronicle'),'A4 the Chronicle link opens the full Chronicle');await qe(()=>closeContextPanel())}
 else await qe(()=>wfAncientDismissEvents());

 /* ---------- B5: peace is a proposal that can be refused; terms ---------- */
 const pz=await qe(()=>{const out={};const s=T.fresh();const w=T.war(s,'LAG','UMM','test');
  /* Lagash attacked and is losing badly */
  wfAncientAddScore(w,'UMM',45);w.losses.LAG=3;s.nations.LAG.economy.levy=1;
  const white=wfAncientPeaceEvaluate(s,'UMM','LAG',{captives:'return'});out.whiteRefused=!white.accept;out.whyWhite=white.why;
  const big=wfAncientPeaceEvaluate(s,'UMM','LAG',{captives:'return',tribute:{from:'LAG',to:'UMM',kind:'grain',amount:20},fields:{id:'GUEDENA',to:'UMM'}});out.termsAccepted=big.accept;
  /* through the resolver: the refusal is an event with reasons, the war goes on */
  const t=structuredClone(s);const r1=resolveTurn(t,[{type:'make_peace',nationId:'LAG',targetNation:'UMM',terms:{captives:'return'},label:'Propose peace'}]);
  out.refusedEvent=r1.lastTurnEvents.find(e=>e.type==='peace-refused');out.stillAtWar=wfAtWar(r1,'LAG','UMM');
  const g0=s.nations.LAG.economy.grain,u0=s.nations.UMM.economy.grain;
  const r2=resolveTurn(structuredClone(s),[{type:'make_peace',nationId:'LAG',targetNation:'UMM',terms:{captives:'return',tribute:{from:'LAG',to:'UMM',kind:'grain',amount:20},fields:{id:'GUEDENA',to:'UMM'}},label:'Propose peace'}]);
  out.peaceEvent=r2.lastTurnEvents.find(e=>e.type==='peace')?.text||'';out.ended=!wfAtWar(r2,'LAG','UMM');out.fieldsMoved=r2.borderFields.GUEDENA.holder==='UMM';
  out.tributePaid=r2.nations.UMM.economy.grain>u0+15&&r2.nations.LAG.economy.grain<g0-15;
  /* captives: kept or returned */
  const s3=T.fresh(),w3=T.war(s3,'LAG','UMM','test');w3.captives.LAG={UMM:1.5};const pL=s3.nations.LAG.economy.population,pU=s3.nations.UMM.economy.population;
  const k=structuredClone(s3);wfAncientConcludePeace(k,wfAncientWarOf(k,'LAG','UMM'),'LAG','UMM',{captives:'keep'},T.rec);out.keep=Math.abs(k.nations.LAG.economy.population-(pL+1.5))<1e-9;
  const rt=structuredClone(s3);wfAncientConcludePeace(rt,wfAncientWarOf(rt,'LAG','UMM'),'LAG','UMM',{captives:'return'},T.rec);out.ret=Math.abs(rt.nations.UMM.economy.population-(pU+1.5))<1e-9;
  /* a defender early in a war it is not losing accepts a white peace (it never wanted the war) */
  const s4=T.fresh();T.war(s4,'LAG','UMM','test');out.defenderWhite=wfAncientPeaceEvaluate(s4,'UMM','LAG',{captives:'return'}).accept;
  return out});
 ok(pz.whiteRefused,'B5 a winning city refuses a white peace',pz.whyWhite.join(' / ').slice(0,220));
 ok(!!pz.refusedEvent&&pz.stillAtWar&&/refuse/i.test(pz.refusedEvent.text),'B5 refusal goes through the resolver as an event with reasons; the war continues',(pz.refusedEvent?.text||'').slice(0,160));
 ok(pz.termsAccepted&&pz.ended&&pz.fieldsMoved&&pz.tributePaid,'B5 the same city accepts grain tribute + the border fields; peace ends the war and the terms apply',pz.peaceEvent.slice(0,200));
 ok(pz.keep&&pz.ret,'B5 captives are returned or kept according to the terms');
 ok(pz.defenderWhite,'B5 a defender that is not losing accepts a white peace early on');
 /* peace through the UI: the peace panel with terms and an estimate */
 await qe(()=>{const s=gameState;if(!wfAtWar(s,'LAG','KIS')){wfAncientStartWar(s,'LAG','KIS','test',()=>{})}gameState.pendingOrders=[];});
 await qPanel('diplomacy');await q.click('#contextContent [data-ancient-dip="make_peace"][data-target="KIS"]');await q.waitForTimeout(100);
 ok(await qe(()=>/^Peace terms/.test($('contextTitle').textContent)&&!!$('wfTermTribute')&&!!$('wfTermCaptives')&&!!$('wfTermTributary')),'B5 the Make peace button opens a terms form (tribute, captives, tributary)');
 await q.selectOption('#wfTermTribute','we:grain:5');await q.waitForTimeout(80);
 ok(await qe(()=>/would probably (accept|refuse)/.test($('wfPeaceEstimate').textContent)),'B5 the form shows an estimate from the other side\'s forecast',await qe(()=>$('wfPeaceEstimate').textContent.slice(0,120)));
 await q.screenshot({path:`m3-peace-${tag}.png`});
 const statsP=await qe(()=>JSON.stringify(gameState.nations));await q.click('#wfPeaceQueue');await q.waitForTimeout(80);
 ok(await qe(()=>gameState.pendingOrders.some(o=>o.type==='make_peace'&&o.targetNation==='KIS'&&o.terms?.tribute?.amount===5))&&await qe(s=>JSON.stringify(gameState.nations)===s,statsP),'B5 queuing the proposal stores the terms and changes no statistics');
 await qe(()=>closeContextPanel());await qAdvance();
 {const kev=await qe(()=>(gameState.lastTurnEvents||[]).filter(e=>['peace','peace-refused'].includes(e.type)&&(e.actors||[]).includes('KIS')).map(e=>e.type+': '+e.text.slice(0,160)));
  ok(kev.length===1,'B5 Kish answers the proposal when time advances (one peace or peace-refused event)',kev.join(' | '))}

 /* ---------- B6-B8: outlets for grain and silver; growth; silver mainly from trade ---------- */
 const ec=await qe(()=>{const out={};const R=WF_ANCIENT_RULES;
  const s=T.fresh();s.date.month=6;const e0=structuredClone(s.nations.LAG.economy);const s1=resolveTurn(s,[]);
  /* M4: when the stores will not last to the harvest the stewards put the city on lean rations (townspeople eat less; offerings pause). */
  const lean=s1.nations.LAG.economy.rations==='lean',eaten=lean?wfAncientEaten({...e0,rations:'lean'}):wfAncientConsumption(e0);
  const expect=e0.grain-wfAncientSpoilage(e0)-(lean?0:(e0.temples||0)*R.templeUpkeepGrain)-eaten;out.exactDraw=Math.abs(s1.nations.LAG.economy.grain-expect)<1e-9;out.drawDetail=[e0.grain,s1.nations.LAG.economy.grain,expect,lean?'lean':'full'].map(x=>typeof x==='number'?x.toFixed(3):x).join(' ');out.leanJuly=lean&&eaten<wfAncientConsumption(e0);
  /* overflow spoilage: grain beyond a year's needs spoils faster */
  const e1=structuredClone(e0);e1.grain=20;const e2=structuredClone(e0);e2.grain=400;out.overflow=wfAncientSpoilage(e2)/400>wfAncientSpoilage(e1)/20+0.02;
  /* temple offerings: grain and silver each month */
  const t=T.fresh();t.date.month=6;t.nations.LAG.economy.temples=6;t.nations.LAG.economy.grain=80;const tg=t.nations.LAG.economy,te=structuredClone(tg);const t1=resolveTurn(t,[]);out.templeSilver=Math.abs(t1.nations.LAG.economy.silver-(te.silver-6*R.templeUpkeepSilver+wfAncientSilverIncome(t1,'LAG')-te.levy*R.levySilver))<1e-6;out.templeDetail=[te.silver,t1.nations.LAG.economy.silver,te.silver-6*R.templeUpkeepSilver+wfAncientSilverIncome(t1,'LAG')-te.levy*R.levySilver].map(x=>x.toFixed(4)).join(' ');
  /* walls take labour each month */
  const wl=T.fresh();wl.date.month=6;const w0=wl.nations.LAG.economy.labour,inc=wfAncientLabourIncome(wl.nations.LAG.economy),cu=R.canalUpkeep*wl.nations.LAG.economy.irrigation,walls=wl.provinces['ancient:lag'].fortification;const w1=resolveTurn(wl,[]);out.wallLabour=Math.abs(w1.nations.LAG.economy.labour-Math.min(wfAncientLabourCap(wl.nations.LAG.economy),w0+inc)+cu+walls*R.wallUpkeepLabour)<1e-6||w1.nations.LAG.economy.labour<w0+inc-cu-0.05;
  /* a levy on campaign eats extra rations */
  const c=structuredClone(e0);c.levyAway=false;const cAway=structuredClone(e0);cAway.levyAway=true;out.ration=Math.abs(wfAncientConsumption(cAway)-wfAncientConsumption(c)-e0.levy*R.campaignRation)<1e-9;
  /* growth: about 0.5% a year when fed and at peace; none at war; falls with hunger */
  let g=T.fresh();for(const id of WFAncientIds)g.nations[id].economy.grain=300;const gp0=g.nations.NIP.economy.population;for(let i=0;i<12;i++)g=resolveTurn(g,[]);out.growth=(g.nations.NIP.economy.population/gp0-1)*100;
  let gw=T.fresh();for(const id of WFAncientIds)gw.nations[id].economy.grain=300;T.war(gw,'ADA','SHU','test');const wp0=gw.nations.ADA.economy.population;for(let i=0;i<6;i++)gw=resolveTurn(gw,[]);out.warGrowth=gw.nations.ADA.economy.population<=wp0+1e-9;
  let gh=T.fresh();gh.date.month=6;gh.nations.NIP.economy.grain=0;const hp0=gh.nations.NIP.economy.population;for(let i=0;i<3;i++)gh=resolveTurn(gh,[]);out.hunger=gh.nations.NIP.economy.population<hp0;
  /* silver: per head small; trade the main source */
  const sv=T.fresh();const perHead=sv.nations.LAG.economy.population*R.silverPerPop;sv.treaties.push({id:'T1',type:'trade',parties:['LAG','UR'],status:'accepted',proposedBy:'LAG',proposedTo:'UR',createdTurn:0},{id:'T2',type:'trade',parties:['LAG','NIP'],status:'accepted',proposedBy:'LAG',proposedTo:'NIP',createdTurn:0});
  out.perHead=perHead;out.fromTrade=wfAncientSilverIncome(sv,'LAG')-perHead;out.tradeMain=out.fromTrade>perHead*2;
  const f=wfAncientForecast(sv,'LAG'),e=sv.nations.LAG.economy;out.forecastSilver=Math.abs(f.silverIncome-(wfAncientSilverIncome(sv,'LAG')-(e.temples||0)*R.templeUpkeepSilver-e.levy*R.levySilver))<1e-9;
  for(let i=0;i<5;i++)sv.treaties.push({id:'X'+i,type:'trade',parties:['LAG','ERI'],status:'accepted',createdTurn:0});out.tradeCapped=Math.abs(wfAncientSilverIncome(sv,'LAG')-perHead-R.maxSilverTrades*R.tradeSilver)<1e-9;
  return out});
 ok(ec.exactDraw,'B6 monthly draw = spoilage + temple offerings + rations, lean or full (exact)',ec.drawDetail);
 ok(ec.leanJuly,'M4-2 a city whose stores will not last to the harvest goes onto lean rations by itself (eats less)',ec.drawDetail);
 ok(ec.overflow,'B6 grain beyond a year\'s needs spoils faster');
 ok(ec.templeSilver,'B6 temple works cost silver every month',ec.templeDetail);
 ok(ec.wallLabour,'B6 walls take labour every month');
 ok(ec.ration,'B6 a levy away on campaign eats extra rations');
 ok(ec.growth>0.3&&ec.growth<0.65,'B7 population grows about 0.5% a year in good years',ec.growth.toFixed(3)+'%');
 ok(ec.warGrowth,'B7 no growth while at war');
 ok(ec.hunger,'B7 hunger reduces population');
 ok(ec.tradeMain&&ec.forecastSilver&&ec.tradeCapped,'B8 silver: small per-head income, most from trade (capped at 3 agreements), upkeep subtracted in the forecast','per head '+ec.perHead.toFixed(3)+' / month, from 2 trades '+ec.fromTrade.toFixed(3));

 /* ---------- B9: no river name labels ---------- */
 ok(await qe(()=>{const t=[...document.querySelectorAll('#worldMap text')].map(x=>x.textContent);return t.some(x=>/^Euphrates/.test(x))&&t.some(x=>/Tigris \(course debated\)/.test(x))&&![...document.querySelectorAll('#setupMap text')].some(x=>/tigris|euphrates/i.test(x.textContent))}),'M4-1 the game map labels the Euphrates and "Tigris (course debated)" (setup map unlabelled)');

 /* ---------- B10: allies are asked to join and decide from their own forecast ---------- */
 const al=await qe(()=>{const out={};const mkAlly=(s,a,b)=>{s.treaties.push({id:'AL-'+a+b,type:'alliance',parties:[a,b],status:'accepted',proposedBy:a,proposedTo:b,createdTurn:0});wfAncientSetTreatyMembership(s.nations[a],s.nations[b],'alliance');s.nations[a].diplomacy.relations[b]=60;s.nations[b].diplomacy.relations[a]=60};
  const s=T.fresh();mkAlly(s,'UR','ERI');const evs=[];wfAncientStartWar(s,'URK','UR','test',(text,a,b,type,actors,extra)=>evs.push({type,text,why:extra?.why}));out.joined=wfAtWar(s,'ERI','URK');out.joinWhy=(evs.find(e=>/joins/.test(e.text))?.why||[]).join(' ');
  const s2=T.fresh();mkAlly(s2,'UR','ERI');s2.nations.ERI.economy.grain=0;const ev2=[];wfAncientStartWar(s2,'URK','UR','test',(text,a,b,type,actors,extra)=>ev2.push({type,text,why:extra?.why}));out.refused=!wfAtWar(s2,'ERI','URK');out.refuseWhy=(ev2.find(e=>e.type==='call')?.why||[]).join(' ');
  /* the player as ally gets a call to arms to answer in Chats */
  const s3=T.fresh();mkAlly(s3,'LAG','UR');wfAncientStartWar(s3,'URK','UR','test',()=>{});out.playerCall=s3.treaties.some(t=>t.type==='call_to_arms'&&t.proposedTo==='LAG'&&t.status==='proposed');
  return out});
 ok(al.joined&&/alliance/.test(al.joinWhy),'B10 an AI ally with grain to spare joins a defensive war and says why',al.joinWhy);
 ok(al.refused&&/storehouses/.test(al.refuseWhy),'B10 an AI ally with empty stores refuses the call and says why',al.refuseWhy);
 ok(al.playerCall,'B10 when the player is the ally, a call to arms arrives for the player to answer');
 /* the player answers the call to arms in Chats */
 await qe(()=>{const s=gameState;s.pendingOrders=[];s.ui.chatTarget='UR';s.treaties.push({id:'AL-LAGUR',type:'alliance',parties:['LAG','UR'],status:'accepted',proposedBy:'LAG',proposedTo:'UR',createdTurn:s.date.turn});wfAncientSetTreatyMembership(s.nations.LAG,s.nations.UR,'alliance');s.nations.LAG.diplomacy.relations.UR=60;s.nations.UR.diplomacy.relations.LAG=60;wfAncientStartWar(s,'ERI','UR','test',()=>{});persist()});
 await qPanel('chats');
 const callBtn=q.locator('#contextContent [data-ancient-treaty="accept"]');ok(await callBtn.count()>=1&&await qe(()=>/call/i.test($('contextContent').textContent)),'B10 the call to arms is shown in Chats with Accept / Refuse');
 if(await callBtn.count()){await callBtn.first().click();await q.waitForTimeout(80);ok(await q.locator('#wfConfirmQuick').count()===1,'M3.5 answering a call to arms opens a confirm card first');await q.click('#wfConfirmQuick');await q.waitForTimeout(60);await qe(()=>closeContextPanel());await qAdvance();ok(await qe(()=>wfAtWar(gameState,'LAG','ERI')),'B10 accepting the call brings Lagash into the war when time advances')}

 /* ---------- C11-C13: levy on the map, battles, sieges, surrender ---------- */
 const mil=await qe(()=>{const out={};const s=T.fresh();s.nations.LAG.economy.levy=8;s.nations.LAG.economy.grain=150;T.war(s,'LAG','ADA','test');
  const v0=structuredClone(s);let t=resolveTurn(s,[{type:'march_levy',nationId:'LAG',targetNation:'ADA',label:'March'}]);const a1=wfAncientArmy(t,'LAG');out.step1=a1.provinceId;out.status1=a1.status;out.away=t.nations.LAG.economy.levyAway===true;
  t=resolveTurn(t,[]);const a2=wfAncientArmy(t,'LAG');out.step2=a2.provinceId;out.status2=a2.status;out.events2=t.lastTurnEvents.filter(e=>['battle','siege','assault','surrender'].includes(e.type)).map(e=>e.type);
  /* determinism: the same state and seed gives the same campaign */
  let x1=structuredClone(v0),x2=structuredClone(v0);const ord=[{type:'march_levy',nationId:'LAG',targetNation:'ADA',label:'March'}];x1=resolveTurn(x1,ord);x2=resolveTurn(x2,structuredClone(ord));for(let i=0;i<8;i++){x1=resolveTurn(x1,[]);x2=resolveTurn(x2,[])}out.same=JSON.stringify(x1)===JSON.stringify(x2);
  return out});
 ok(mil.step1==='ancient:umm'&&mil.status1==='marching'&&mil.away,'C11 the levy moves one step a month along the adjacency graph (Girsu → Umma region on the way to Adab) and is away from the fields',JSON.stringify(mil));
 ok(mil.step2==='ancient:ada'&&/besieging|stationed|returning|home/.test(mil.status2),'C11 the next month it reaches Adab',mil.step2+' '+mil.status2+' '+mil.events2.join(','));
 ok(mil.same,'C16 one seed gives the same 10-month campaign (two runs identical)');
 const hv=await qe(()=>{const s=T.fresh();s.date={year:-2499,month:3,turn:15};s.nations.LAG.economy.levy=8;const a=structuredClone(s),b=structuredClone(s);const ba=wfAncientArmy(b,'LAG');ba.provinceId='ancient:ur';ba.status='stationed';ba.destination=null;b.nations.LAG.economy.levyAway=true;const ra=resolveTurn(a,[]),rb=resolveTurn(b,[]);return {home:ra.nations.LAG.economy.lastHarvest.amount,away:rb.nations.LAG.economy.lastHarvest.amount,text:rb.lastTurnEvents.find(e=>e.type==='harvest'&&e.nationId==='LAG')?.text||''}});
 ok(hv.away<hv.home&&/levy is away/.test(hv.text),'C11 campaigning at harvest time costs part of the crop',hv.home+' vs '+hv.away+' · '+hv.text.slice(0,160));
 const bt=await qe(()=>{const out={};const s=T.fresh();T.war(s,'LAG','UMM','test');s.nations.LAG.economy.levy=8;s.nations.UMM.economy.levy=3;const p0=s.nations.UMM.economy.population,l0=s.nations.UMM.economy.labour;const evs=[];
  const res=wfAncientBattle(s,'LAG','UMM','ancient:umm',(text,a,b,type,actors,extra)=>evs.push({type,text,why:extra?.why||[]}));const e=evs.find(x=>x.type==='battle');out.text=e?.text||'';out.why=e?.why||[];
  out.popLoss=s.nations.UMM.economy.population<p0&&s.nations.LAG.economy.population<T.base.nations.LAG.economy.population;out.labourLoss=s.nations.UMM.economy.labour<l0;
  out.score=wfAncientWarScore(wfAncientWarOf(s,'LAG','UMM'),'LAG');
  const s2=T.fresh();T.war(s2,'LAG','UMM','test');s2.nations.LAG.economy.levy=8;s2.nations.UMM.economy.levy=3;const r2=[];wfAncientBattle(s2,'LAG','UMM','ancient:umm',(t)=>r2.push(t));out.repeat=JSON.stringify(s2.nations)===JSON.stringify(s.nations);
  out.counts=/\b\d{3,}\b/.test(out.text+out.why.join(' '));return out});
 ok(/Battle at/.test(bt.text)&&bt.why.length>=2&&bt.why.some(w=>/levy units|home ground|walls|suppl|stab|fortune|luck/i.test(w)),'C12 a battle event explains why it went that way',bt.why.join(' / ').slice(0,260));
 ok(bt.popLoss&&bt.labourLoss,'C12 battle losses reduce population and labour on both sides');
 ok(bt.repeat,'C12 the battle is seeded: the same state gives the same result');
 ok(!bt.counts,'C12 battle reports show no historical-looking troop counts (only small game-unit figures)');
 const sg=await qe(()=>{const out={};const s=T.fresh();T.war(s,'LAG','UMM','test');s.nations.LAG.economy.levy=8;s.nations.LAG.economy.grain=150;s.nations.UMM.economy.levy=0.5;
  const a=wfAncientArmy(s,'LAG');a.provinceId='ancient:umm';a.status='besieging';a.destination=null;a.siegeMonths=0;s.nations.LAG.economy.levyAway=true;s.nations.UMM.economy.blockaded=true;s.nations.UMM.economy.blockadedBy='LAG';s.date.month=6;
  const g0=s.nations.UMM.economy.grain,cons=wfAncientConsumption(s.nations.UMM.economy);const s1=resolveTurn(structuredClone(s),[]);out.drain=g0-s1.nations.UMM.economy.grain>cons+wfAncientSpoilage(s.nations.UMM.economy)+0.01;out.blockText=(s1.lastTurnEvents.find(e=>e.type==='siege')||{}).text||'';
  /* assault: quick but costly */
  const s2=structuredClone(s);const lv=s2.nations.LAG.economy.levy;const r2=resolveTurn(s2,[{type:'assault_city',nationId:'LAG',targetNation:'UMM',label:'Assault'}]);out.assaultEvents=r2.lastTurnEvents.filter(e=>['assault','surrender','battle'].includes(e.type)).map(e=>e.type);out.assaultCost=lv-r2.nations.LAG.economy.levy;
  out.tributary=r2.nations.UMM.overlord==='LAG';out.surText=(r2.lastTurnEvents.find(e=>e.type==='surrender')||{}).text||'';out.ended=!wfAtWar(r2,'LAG','UMM');
  /* tribute flows at the next harvest */
  let h=structuredClone(r2);h.date={year:h.date.year+1,month:3,turn:h.date.turn+1};const lg=h.nations.LAG.economy.grain;h=resolveTurn(h,[]);out.tributePaid=h.lastTurnEvents.some(e=>e.type==='tribute'&&e.nationId==='UMM');
  /* long blockade: the defender surrenders on terms */
  let b=structuredClone(s);b.nations.UMM.economy.grain=4;let k=0;while(k<8&&wfAtWar(b,'LAG','UMM')){b=resolveTurn(b,[]);k++}out.blockadeMonths=k;out.blockadeSurrender=!wfAtWar(b,'LAG','UMM')&&b.nations.UMM.overlord==='LAG';
  return out});
 ok(sg.drain,'C13 a blockade drains the defender\'s grain beyond its normal draw',sg.blockText.slice(0,150));
 ok(sg.assaultEvents.length>0&&sg.assaultCost>0,'C13 an assault resolves at once and costs the attacker levy units',sg.assaultEvents.join(',')+' cost '+sg.assaultCost.toFixed(2));
 ok(sg.tributary&&sg.ended&&/tributary/.test(sg.surText),'C13 a successful assault ends in surrender on terms: the city becomes a tributary',sg.surText.slice(0,180));
 ok(sg.tributePaid,'C13 the tributary pays part of its next harvest to its overlord');
 ok(sg.blockadeSurrender,'C13 a blockaded city short of grain surrenders on terms after some months',sg.blockadeMonths+' months');

 /* ---------- C13 / C14 on the map: army shields, siege and tributary rings, the Gu'edena ---------- */
 await qe(()=>{const s=gameState;for(const [x,y] of [['LAG','ERI'],['LAG','KIS']])if(wfAtWar(s,x,y)){wfAncientConcludePeace(s,wfAncientWarOf(s,x,y),x,y,{captives:'return'},()=>{})}
  s.nations.UMM.overlord='LAG';s.nations.UMM.tributarySince=s.date.turn;s.nations.LAG.economy.levy=6;wfAncientStartWar(s,'LAG','ADA','test',()=>{});const a=wfAncientArmy(s,'LAG');a.provinceId='ancient:umm';a.status='marching';a.destination='ancient:ada';s.nations.LAG.economy.levyAway=true;persist();wfAncientRenderMapLayer();$('wfRecentre').click()});
 await q.waitForTimeout(300);
 const mp=await qe(()=>{const army=document.querySelector('#worldMap .wf-army[data-army="LAG"]'),ring=document.querySelector('#worldMap [data-territory="ancient:umm"] .city-tribute-ring, #worldMap .city-tribute-ring');
  const fld=document.querySelector('#worldMap text.wf-fields-label');const r=army?.getBoundingClientRect();
  return {army:!!army,armyOnScreen:!!r&&r.width>0&&r.x>0&&r.x<innerWidth&&r.y>0&&r.y<innerHeight,ring:!!ring,ringColour:ring?.getAttribute('stroke')||getComputedStyle(ring||document.body).stroke,lagColour:WF_ANCIENT.polities.LAG.colour,overlord:ring?.dataset.overlord,field:fld?.textContent||'',approx:/approx/i.test(fld?.textContent||'')}});
 ok(mp.army&&mp.armyOnScreen,'C11 the levy is drawn on the map as a unit marker');
 ok(mp.ring&&mp.overlord==='LAG','C13 a tributary\'s marker is ringed in its overlord\'s colour',JSON.stringify({ring:mp.ringColour,lag:mp.lagColour}));
 ok(mp.field&&mp.approx,'C14 the Gu\'edena is marked on the map and labelled approximate',mp.field);
 await q.screenshot({path:`m3-map-${tag}.png`});
 {const el=q.locator('#worldMap .wf-fields .wf-fields-shape').first();if(await el.count()){const bb=await el.boundingBox();await q.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height/2);await q.waitForTimeout(150)}
  ok(await qe(()=>/Gu'edena/.test($('contextTitle').textContent)&&/one-sided|Lagash/.test($('contextContent').textContent)),'C14 tapping the Gu\'edena opens its panel with the cautious source note');await qe(()=>closeContextPanel())}
 const fl=await qe(()=>{const out={};const s=T.fresh();s.date={year:-2499,month:3,turn:15};const a=structuredClone(s);const ra=resolveTurn(a,[]);out.lagBonus=/Gu'edena border fields add/.test(ra.lastTurnEvents.find(e=>e.type==='harvest'&&e.nationId==='LAG')?.text||'');
  const b=structuredClone(s);b.borderFields.GUEDENA.holder='UMM';const rb=resolveTurn(b,[]);out.ummBonus=/Gu'edena border fields add/.test(rb.lastTurnEvents.find(e=>e.type==='harvest'&&e.nationId==='UMM')?.text||'');out.lagNo=!/Gu'edena/.test(rb.lastTurnEvents.find(e=>e.type==='harvest'&&e.nationId==='LAG')?.text||'');
  const m=structuredClone(s);m.nations.UMM.economy.levy=6;out.motive=JSON.stringify(wfAncientWarMotive(m,'UMM','LAG')||null);return out});
 ok(fl.lagBonus&&fl.ummBonus&&fl.lagNo,'C14 the Gu\'edena\'s harvest bonus goes to whoever holds it');
 ok(/Gu'edena/.test(fl.motive),'C14 an Umma levy strong enough to fight has the Gu\'edena claim as its war motive against Lagash',fl.motive.slice(0,160));

 /* ---------- C15: the rival AI: uncommon wars, each with a stated reason ---------- */
 const ai=await qe(()=>{const out={};const s=T.fresh();for(const id of WFAncientIds)s.nations[id].ai.enabled=true;
  /* no war at the very start */
  out.startWar=WFAncientIds.filter(id=>id!=='LAG').some(id=>wfAncientAIOrders(s,id).some(o=>o.type==='declare_war'));
  /* a strong, hostile Umma that wants the fields does declare, and says why */
  const t=structuredClone(s);t.nations.UMM.diplomacy.relations.LAG=-60;t.nations.UMM.economy.levy=7;t.nations.UMM.economy.grain=120;t.nations.LAG.economy.levy=2;let o=null;for(let k=0;k<60&&!o;k++){t.date.turn=40+k;o=wfAncientAIWarOrder(t,'UMM')}out.order=o;
  if(o){const r=resolveTurn(structuredClone(t),[]);const ev=r.lastTurnEvents.find(e=>e.type==='war'||e.type==='demand');out.decl=ev?.text||''}
  /* surrender and peace decisions come from the same forecast */
  const u=structuredClone(s);const w=wfAncientStartWar(u,'LAG','UMM','test',()=>{})||wfAncientWarOf(u,'LAG','UMM');wfAncientAddScore(w,'LAG',60);u.nations.UMM.economy.grain=0;u.nations.UMM.economy.shortageMonths=2;out.losingPeace=JSON.stringify(wfAncientAIPeaceOrder(u,'UMM')||null);
  return out});
 ok(!ai.startWar,'C15 no rival AI declares war on the first turn');
 ok(!!ai.order&&ai.order.type==='send_demand'&&/Reason/.test(ai.decl||''),'C15 a hostile, stronger Umma states its reason (M3.5: against the player it sends a demand first)',(ai.decl||'').slice(0,180));
 ok(/make_peace/.test(ai.losingPeace),'C15 a starving, losing rival asks for peace (decided from its forecast)',ai.losingPeace.slice(0,200));
 /* ten-year AI-only run: wars are uncommon and each has a reason (the full report is wf_sim10.js) */
 const ten=await qe(()=>{let s=structuredClone(T.base);for(const id of WFAncientIds)s.nations[id].ai.enabled=true;const wars=[];for(let i=0;i<120;i++){s=resolveTurn(s,[]);for(const e of s.lastTurnEvents)if(e.type==='war'&&/declares war/.test(e.text))wars.push(e.text)}return {n:wars.length,reasons:wars.every(w=>/Reason/.test(w)),first:wars[0]||''}});
 ok(ten.n>=1&&ten.n<=5&&ten.reasons,'C15 over 10 years (player passive) wars are uncommon and each states a reason',ten.n+' wars; first: '+ten.first.slice(0,140));
 const det=await qe(()=>{const run=()=>{let s=structuredClone(T.base);for(let i=0;i<60;i++)s=resolveTurn(s,[]);return JSON.stringify(s)};return run()===run()});
 ok(det,'C16 a 60-turn campaign with wars enabled is reproducible from the seed');

 /* ---------- game choice labelling, units, no anachronisms ---------- */
 const lab=await qe(()=>({take:WF_ANCIENT_ORDERS.take_control.label,units:/game units/.test(wfAncientPanelContent('military').html),army:wfAncientArmyText(gameState,'LAG'),words:/cavalry|chariot|horse|iron/i.test(JSON.stringify(WF_ANCIENT_ORDERS)+wfAncientPanelContent('military').html)}));
 ok(/game choice/i.test(lab.take),'C full capture is labelled a game choice',lab.take);
 ok(lab.units&&!lab.words,'C military panel labels numbers as game units; no cavalry, horse chariots or iron offered');
 /* military panel march through the UI */
 await qe(()=>{const a=wfAncientArmy(gameState,'LAG');a.provinceId=a.homeId;a.status='home';a.destination=null;gameState.nations.LAG.economy.levyAway=false;gameState.pendingOrders=[];});
 await qPanel('military');ok(await q.locator('#wfMarchTarget option[value="ADA"]').count()===1,'C11 the Levy panel offers a march on the enemy');
 await q.selectOption('#wfMarchTarget','ADA');await q.click('#wfMarchGo');await q.waitForTimeout(60);await q.click('#wfConfirmQuick');await q.waitForTimeout(60);
 ok(await qe(()=>gameState.pendingOrders.some(o=>o.type==='march_levy'&&o.targetNation==='ADA')),'C11 the March button queues a march order');
 await q.screenshot({path:`m3-military-${tag}.png`});await qe(()=>closeContextPanel());
 await q.click('#ancientAdvance');await q.waitForTimeout(200);
 const shown=await qe(()=>gameState.ui.eventPlayback?.events?.map(e=>e.type)||[]);
 await qe(()=>{const i=gameState.ui.eventPlayback.events.findIndex(e=>['battle','march','siege'].includes(e.type));if(i>=0)wfAncientShowEvent(i)});await q.waitForTimeout(100);
 await q.screenshot({path:`m3-event-${tag}.png`});await qe(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()});
 ok(await qe(()=>wfAncientArmy(gameState,'LAG').provinceId==='ancient:umm'),'C11 after Advance Time the levy has moved one step',shown.join(','));
 ok(e4.length===0,'M3 checks: no page errors',e4.join(' | '));
 await c4.close();
 }

 /* ====================== Milestone 3.5 ======================
    One check (or more) for every numbered item of the brief. Runs in its own browser context. */
 {
 const c6=await b.newContext({...devices[dev]});const r=await c6.newPage();const e6=[];r.on('pageerror',e=>e6.push(e.message));
 await r.goto(url(file));await r.waitForTimeout(500);
 const re=(f,a)=>r.evaluate(f,a);
 const rPanel=async k=>{await re(k=>openContextPanel(k),k);await r.waitForTimeout(60)};
 const rText=()=>re(()=>$('contextContent').textContent);
 const fresh=async(extra)=>{await re(()=>{for(const k of Object.keys(localStorage))if(/rewind/.test(k))localStorage.removeItem(k);WFAncientRewind=[];wfAncientCreateCampaign('LAG');enterGameplay();closeContextPanel();WFAncientConfirm=null});await r.waitForTimeout(150)};
 await fresh();
 const portrait=await re(()=>innerHeight>innerWidth);

 /* ---------- A1a: a demand at least one month before any AI war on the player (5 seeds, levy released to 0 from month 1) ---------- */
 const a1=await re(()=>{const out={runs:[],viol:[],demands:0,wars:0,demandCards:0};
  for(const seed of [250001,7,99,2024,424242]){wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let s=structuredClone(gameState);const P='LAG';
   for(let t=0;t<36;t++){const orders=t<2?[{type:'release_levy',nationId:P}]:[];const before=s;s=resolveTurn(s,orders);
    out.demands+=s.lastTurnEvents.filter(e=>e.type==='demand'&&(e.actors||[]).includes(P)).length;
    for(const w of s.wars)if(w.startTurn===before.date.turn&&w.leaders.B===P){out.wars++;const d=before.treaties.find(x=>x.type==='demand'&&x.proposedBy===w.leaders.A&&x.proposedTo===P);if(!d||before.date.turn-d.createdTurn<1)out.viol.push(seed+':'+w.leaders.A+'@'+before.date.turn)}}
   out.runs.push(seed+':levy '+s.nations.LAG.economy.levy)}
  /* the rule itself: a rival's declaration on the player without a demand is rejected */
  wfAncientCreateCampaign('LAG');const s=structuredClone(gameState);out.direct=wfAncientCheckOrder(s,'UMM',{type:'declare_war',nationId:'UMM',targetNation:'LAG'});return out});
 ok(a1.viol.length===0&&a1.wars>=1,'A1a every AI war on the player (5 seeds, levy 0 from month 1) followed a demand at least 1 month earlier',`wars ${a1.wars}, demands ${a1.demands}, violations ${a1.viol.join(',')||'none'}`);
 ok(/must send a demand/.test(a1.direct||''),'A1a a rival cannot declare war on the player without a demand',a1.direct);
 /* the demand reaches the player as an event card and in Chats; refusing or ignoring it allows war, meeting it does not */
 const dm=await re(()=>{const s=gameState;s.nations.LAG.economy.levy=0;s.nations.UMM.diplomacy.relations.LAG=-30;s.nations.LAG.diplomacy.relations.UMM=-30;s.nations.UMM.economy.levy=6;s.nations.UMM.economy.grain=80;
  const o=wfAncientDemandOrder(s,'UMM','LAG',null,"it claims the Gu'edena border fields, held by Lagash City-State",'fields');const rec=[];wfAncientApplyOrder(s,'UMM',o,(text,nationId,provinceId,type,actors,extra)=>rec.push({text,nationId,type,actors,...extra}));
  gameState.ui.eventPlayback={active:true,index:0,events:rec.map(e=>({...e,date:{...s.date}}))};wfAncientShowEvent(0);return {o,title:$('eventTitle').textContent,copy:$('eventCopy').textContent,btn:!!$('wfOpenDemand')}});
 ok(dm.o?.type==='send_demand'&&/demand/i.test(dm.title)&&/fields/.test(dm.copy)&&/strength/.test(dm.copy)&&dm.btn,'A1a the demand appears as an event card with the numbers and an Answer in Chats button',dm.copy.slice(0,160));
 await r.click('#wfOpenDemand');await r.waitForTimeout(100);
 ok(await re(()=>gameState.ui.activePanel==='chats'&&gameState.ui.chatTarget==='UMM'),'A1a Answer in Chats opens the chat with the demanding city');
 const dtxt=await rText();ok(/Meet the demand/.test(dtxt)&&/Refuse/.test(dtxt)&&/If you refuse or do not answer/.test(dtxt),'A1a Chats shows the demand with Meet the demand / Refuse and what each choice means');
 /* ignoring it: it counts as a refusal and war may follow next month with the reason */
 const ign=await re(()=>{let s=structuredClone(gameState);s.nations.UMM.ai.lastWarTurn=-99;s.nations.UMM.stats.stability=70;
  /* the demand was sent during this month's resolution; the player answers next month, so it lapses one resolution later */
  s=resolveTurn(s,[]);const ev1=s.lastTurnEvents.slice();s=resolveTurn(s,[]);const lapsed=[...ev1,...s.lastTurnEvents].find(e=>/no answer/.test(e.text));const war=s.wars.find(w=>w.leaders.A==='UMM'&&w.leaders.B==='LAG');return {lapsed:lapsed?.text||'',war:war?.reason||'',led:(s.ledger||[]).find(x=>x.kind==='demand')?.status}});
 ok(/counts as a refusal/.test(ign.lapsed)&&/refused its demand/.test(ign.war)&&ign.led==='refused','A1a an unanswered demand counts as refused; the rival may then declare war, giving its reason',ign.war);
 /* meeting it */
 const meet=await re(()=>{const s=structuredClone(gameState),tr=s.treaties.find(x=>x.type==='demand'&&x.status==='proposed');const h0=s.borderFields.GUEDENA.holder;const n=resolveTurn(s,[{type:'respond_treaty',nationId:'LAG',treatyId:tr.id,decision:'accept'}]);return {h0,h1:n.borderFields.GUEDENA.holder,war:wfAtWar(n,'UMM','LAG'),cool:!wfAncientDemandOrder(n,'UMM','LAG',null,'x','fields')}});
 ok(meet.h0==='LAG'&&meet.h1==='UMM'&&!meet.war&&meet.cool,'A1a meeting the demand hands over the fields, avoids war, and no new demand comes for 12 months',JSON.stringify(meet));

 /* ---------- A1b: the Advisor warns with numbers when the levy is 0 or below half of a hostile neighbour ---------- */
 await rPanel('advisor');const adv=await rText();
 ok(/Your levy is 0: city defence \d+\.\d against Umma City-State's levy strength \d+\.\d/.test(adv),'A1b the Advisor warns with numbers when the levy is 0',(adv.match(/Your levy is 0[^.]*\./)||[''])[0]);
 const adv2=await re(()=>{gameState.nations.LAG.economy.levy=1;gameState.nations.UMM.economy.levy=6;renderActivePanel();return $('contextContent').textContent});
 ok(/below half of Umma's strength/.test(adv2),'A1b the Advisor warns when the levy is below half of a hostile neighbour\'s strength');
 /* ---------- A1c: Release levy says when it would leave the city defenceless ---------- */
 await re(()=>{gameState.nations.LAG.economy.levy=2;gameState.pendingOrders=[];closeContextPanel()});await rPanel('military');
 await r.click('#contextContent [data-ancient-quick="release_levy"]');await r.waitForTimeout(80);
 const rl=await re(()=>$('wfConfirmCard')?.textContent||'');
 ok(/This leaves Lagash with no levy: defence \d+\.\d against Umma's \d+\.\d/.test(rl)&&/Levy 2\.0 → 0\.0/.test(rl),'A1c the Release levy confirm step says the city would have no levy, with defence against Umma\'s strength',(rl.match(/This leaves[^.]*\.\d[^.]*\.\d/)||[''])[0]);
 await r.click('#wfCancelQuick');await r.waitForTimeout(50);ok(await re(()=>gameState.pendingOrders.length===0&&!$('wfConfirmCard')),'A1c Cancel leaves the queue unchanged');

 /* ---------- A2: storming the player's walls gives score, plunder and terms, not instant surrender ---------- */
 const st=await re(()=>{wfAncientCreateCampaign('LAG');const s=structuredClone(gameState),rec=[],R=(text,nationId,provinceId,type,actors,extra)=>rec.push({text,type,...extra});
  const w=wfAncientStartWar(s,'UMM','LAG','test',R)||wfAncientWarOf(s,'UMM','LAG');s.nations.UMM.economy.levy=9;s.nations.LAG.economy.levy=0;s.nations.LAG.economy.grain=40;const g0=40,w0=wfAncientWalls(s,'LAG'),sc0=wfAncientWarScore(w,'UMM');
  const a=wfAncientArmy(s,'UMM');a.provinceId=wfHome('LAG');a.status='besieging';a.siegeMonths=2;
  let win=false;for(let k=0;k<20&&!win;k++){s.date.turn=10+k;win=wfAncientAssault(s,'UMM','LAG',R)}
  const offer=s.treaties.find(x=>x.type==='peace'&&x.stormed&&x.proposedTo==='LAG');const as=rec.filter(e=>e.type==='assault').pop();
  /* an AI city still surrenders automatically */
  const t2=structuredClone(gameState),R2=()=>{};wfAncientStartWar(t2,'UMM','ADA','test',R2);t2.nations.UMM.economy.levy=9;t2.nations.ADA.economy.levy=0;let w2=false;for(let k=0;k<20&&!w2;k++){t2.date.turn=10+k;w2=wfAncientAssault(t2,'UMM','ADA',R2)}
  return {win,trib:s.nations.LAG.overlord,atWar:wfAtWar(s,'UMM','LAG'),score:wfAncientWarScore(w,'UMM')-sc0,grain:s.nations.LAG.economy.grain,g0,walls:wfAncientWalls(s,'LAG'),w0,offer:!!offer,terms:offer?wfAncientTermsText(s,offer.terms):'',why:(as?.why||[]).join(' '),text:as?.text||'',aiSurrender:t2.nations.ADA.overlord,aiWar:wfAtWar(t2,'UMM','ADA')}});
 ok(st.win&&!st.trib&&st.atWar,'A2 a successful storming of the player\'s city does not end the war or make it a tributary',JSON.stringify({trib:st.trib,atWar:st.atWar}));
 ok(st.score>=35&&Math.abs(st.grain-st.g0*0.7)<0.01&&st.walls<=st.w0-1+1e-9,'A2 the attacker gains a large war score (+35) and plunder (30% of grain, a wall level)',`score +${st.score}, grain ${st.g0} → ${st.grain.toFixed(1)}, walls ${st.w0} → ${st.walls}`);
 ok(st.offer&&/tributary/.test(st.terms),'A2 the attacker then sends terms for the player to answer',st.terms);
 ok(st.aiSurrender==='UMM'&&!st.aiWar,'A2 an AI city stormed by an AI still surrenders automatically');
 /* the answer in Chats: accept / refuse and fight on / offer grain instead */
 await re(()=>{wfAncientCreateCampaign('LAG');const s=gameState,R=()=>{};wfAncientStartWar(s,'UMM','LAG','test',R);s.nations.UMM.economy.levy=9;s.nations.LAG.economy.levy=0;const a=wfAncientArmy(s,'UMM');a.provinceId=wfHome('LAG');a.status='besieging';for(let k=0;k<20;k++){s.date.turn=10+k;if(wfAncientAssault(s,'UMM','LAG',R))break}s.ui.chatTarget='UMM';closeContextPanel()});
 await rPanel('chats');const stc=await rText();
 ok(/stormed your walls and demands terms/.test(stc)&&/Accept the terms/.test(stc)&&/Refuse and fight on/.test(stc)&&/Offer grain instead/.test(stc),'A2 Chats offers Accept the terms / Refuse and fight on / Offer grain instead');
 await r.click('#contextContent [data-ancient-offer-grain]');await r.waitForTimeout(100);
 ok(await re(()=>gameState.ui.activePanel==='peace'&&$('wfTermTribute').value==='we:grain:10'&&[...$('wfTermTribute').options].some(o=>o.value==='we:grain:30')),'A2 Offer grain instead opens the peace terms with a grain offer chosen (up to 30 grain)');
 /* ---------- A3: the assault card shows both sides in numbers ---------- */
 ok(/Attack: levy \d+\.\d × stability \d\.\d\d × supply \d\.\d\d = \d+\.\d, × luck \d\.\d\d = \d+\.\d/.test(st.why)&&/Defence: \(levy \d+\.\d \+ townspeople \d+\.\d\d\) × stability \d\.\d\d/.test(st.why)&&/walls|no walls/.test(st.why)&&!/Defenders: 0\.0/.test(st.why),'A3 the assault card shows attack and defence with every factor and the luck rolls',st.why.slice(0,230));

 /* ---------- A4: a blockade ends with its war; no drain or seized harvest that month or later ---------- */
 const bl=await re(()=>{wfAncientCreateCampaign('LAG');let s=structuredClone(gameState);const R=()=>{};wfAncientStartWar(s,'UMM','LAG','test',R);
  const a=wfAncientArmy(s,'UMM');a.provinceId=wfHome('LAG');a.status='besieging';a.siegeMonths=3;s.nations.LAG.economy.blockaded=true;s.nations.LAG.economy.blockadedBy='UMM';
  while(s.date.month!==wfR.harvestMonth){s.date.month=(s.date.month+1)%12;s.date.turn++}
  const w=wfAncientWarOf(s,'UMM','LAG');s.treaties.push({id:'PC-T',type:'peace',parties:['UMM','LAG'],proposedBy:'UMM',proposedTo:'LAG',terms:{captives:'return',tributary:{vassal:'LAG',overlord:'UMM'}},warId:w.id,createdTurn:s.date.turn,expiresTurn:s.date.turn+3,status:'proposed'});
  const n=resolveTurn(s,[{type:'respond_treaty',nationId:'LAG',treatyId:'PC-T',decision:'accept'}]);const ev=n.lastTurnEvents.map(e=>e.text).join(' | ');
  const n2=resolveTurn(n,[]);const ev2=n2.lastTurnEvents.map(e=>e.text).join(' | ');
  /* an AI city that surrenders to a blockade inside the military phase */
  let t=structuredClone(gameState);wfAncientStartWar(t,'UMM','ADA','test',R);const b2=wfAncientArmy(t,'UMM');b2.provinceId=wfHome('ADA');b2.status='besieging';b2.siegeMonths=8;t.nations.UMM.economy.levy=8;t.nations.ADA.economy.levy=0;t.nations.ADA.economy.grain=0;t.nations.ADA.economy.shortageMonths=3;t.nations.ADA.economy.blockaded=true;t.nations.ADA.economy.blockadedBy='UMM';
  let k=0,surr=null;for(;k<6&&!surr;k++){t=resolveTurn(t,[]);surr=t.lastTurnEvents.find(e=>['surrender','peace'].includes(e.type)&&(e.actors||[]).includes('ADA'))}
  const tev=t.lastTurnEvents.filter(e=>(e.actors||[]).includes('ADA')||e.nationId==='ADA').map(e=>e.type+':'+e.text).join(' | ');
  return {peace:!wfAtWar(n,'UMM','LAG'),bl:n.nations.LAG.economy.blockaded,by:n.nations.LAG.economy.blockadedBy,drain:/blockade cuts|under blockade/.test(ev),seized:/besiegers carry off/.test(ev),later:/blockade cuts|under blockade|besiegers carry off/.test(ev2),army:wfAncientArmy(n,'UMM').status,aiSurr:!!surr,aiBl:t.nations.ADA.economy.blockaded,aiDrain:/blockade cuts|under blockade|besiegers carry off/.test(tev)}});
 ok(bl.peace&&!bl.bl&&!bl.by,'A4 accepting peace clears blockaded and blockadedBy in the same month');
 ok(!bl.drain&&!bl.seized&&!bl.later,'A4 no blockade drain or seized harvest in the peace month (a harvest month) or the month after');
 ok(['returning','home'].includes(bl.army),'A4 the besieging levy turns for home',bl.army);
 ok(bl.aiSurr&&!bl.aiBl&&!bl.aiDrain,'A4 an AI city that gives in to a blockade is no longer blockaded that month, with no drain');
 await re(()=>{wfAncientCreateCampaign('LAG');const s=gameState;s.nations.LAG.economy.blockaded=true;s.nations.LAG.economy.blockadedBy='UMM';s.nations.LAG.overlord=null;wfAncientClearBlockades(s);closeContextPanel()});await rPanel('country');
 ok(!/is blockading your city/.test(await rText()),'A4 with no war, the city panel never says the city is blockaded');

 /* ---------- A5: a way out of tributary status ---------- */
 await re(()=>{wfAncientCreateCampaign('LAG');const s=gameState;s.nations.LAG.overlord='UMM';s.nations.LAG.tributarySince=s.date.turn;wfAncientLedgerAdd(s,'tribute',['LAG','UMM'],'Lagash pays 15% of each harvest to Umma');closeContextPanel()});
 await re(()=>wfAncientOpenOwnCity());await r.waitForTimeout(60);const own=await rText();
 ok(/Ask for reduced tribute/.test(own)&&/Refuse tribute and rise against Umma/.test(own),'A5 the city panel offers Ask for reduced tribute and Refuse tribute and rise against the overlord');
 await r.click('#contextContent [data-ancient-dip="rise"]');await r.waitForTimeout(80);const rise=await re(()=>$('wfConfirmCard')?.textContent||'');
 ok(/Risk: your strength \d+\.\d against \d+\.\d/.test(rise)&&/costs 20 relations/.test(rise),'A5 the risk (my strength against the overlord\'s) is shown before Confirm',(rise.match(/Risk:[^—.]*\.\d[^—.]*\.\d/)||[''])[0]);
 await r.click('#wfConfirmQuick');await r.waitForTimeout(60);
 const riseQ=await re(()=>gameState.pendingOrders.find(o=>o.type==='declare_war'&&o.targetNation==='UMM'));ok(!!riseQ,'A5 confirming queues the rising');
 const riseR=await re(()=>{const n=resolveTurn(structuredClone(gameState),gameState.pendingOrders);return {war:wfAtWar(n,'LAG','UMM'),rel:wfRel(n,'UMM','LAG'),led:(n.ledger||[]).find(x=>x.kind==='tribute')?.status}});
 ok(riseR.war&&riseR.led==='broken'&&riseR.rel<=-20,'A5 the rising starts a war, marks the tribute broken in the ledger and costs relations',JSON.stringify(riseR));
 const pr=await re(()=>{gameState.pendingOrders=[];const a=translatePlayerPromptToOrders('We refuse to pay tribute to Umma',gameState)[0],b=translatePlayerPromptToOrders('Ask Umma for reduced tribute',gameState)[0];return {a:a?.type+':'+a?.targetNation+':'+a?.label,b:b?.type+':'+b?.targetNation}});
 ok(/^declare_war:UMM:Refuse tribute/.test(pr.a)&&pr.b==='ask_relief:UMM','A5 the parser understands "refuse tribute" and "ask for reduced tribute"',JSON.stringify(pr));
 const rel=await re(()=>{const hungry=structuredClone(gameState);hungry.nations.LAG.economy.grain=1;hungry.nations.UMM.economy.grain=90;hungry.nations.UMM.diplomacy.relations.LAG=20;while(hungry.date.month!==1){hungry.date.month++;hungry.date.turn++}
  let n=resolveTurn(hungry,[{type:'ask_relief',nationId:'LAG',targetNation:'UMM'}]);const granted=n.nations.LAG.tributeRelief!=null;n.nations.LAG.economy.grain=60;let trib='';for(let k=0;k<4&&!trib;k++){n=resolveTurn(n,[]);trib=n.lastTurnEvents.find(e=>e.type==='tribute'&&(e.actors||[])[0]==='LAG')?.text||''}
  const full=structuredClone(gameState);full.nations.LAG.economy.grain=200;full.nations.UMM.diplomacy.relations.LAG=-30;const d=wfAncientReliefDecision(full,'UMM','LAG');
  const again=wfAncientCheckOrder(resolveTurn(hungry,[{type:'ask_relief',nationId:'LAG',targetNation:'UMM'}]),'LAG',{type:'ask_relief',nationId:'LAG',targetNation:'UMM'});return {granted,trib,refused:!d.accept,why:d.why.join('; '),again}});
 ok(rel.granted&&/reduced this year/.test(rel.trib),'A5 in a hungry year the overlord grants reduced tribute, applied at the next harvest',rel.trib.slice(0,120));
 ok(rel.refused&&/months of grain/.test(rel.why),'A5 with full stores and poor relations the overlord refuses, and says why',rel.why.slice(0,140));
 ok(/less than a year ago/.test(rel.again||''),'A5 reduced tribute can be asked once a year');

 /* ---------- A6: tribute never leaves the tributary below 2 months of food ---------- */
 const tc=await re(()=>{const res=[];for(const g of [0,6,9,12,40]){wfAncientCreateCampaign('LAG');const s=structuredClone(gameState);s.nations.LAG.overlord='UMM';while(s.date.month!==wfR.harvestMonth){s.date.month++;s.date.turn++}s.nations.LAG.economy.grain=g;
   /* a failed year: almost no field work, so only the Gu'edena fields yield */s.nations.LAG.economy.fieldWork=0;s.nations.LAG.economy.fieldMonths=12;
   const n=resolveTurn(s,[]),e=n.nations.LAG.economy,need=wfAncientConsumption(e)+(e.temples||0)*wfR.templeUpkeepGrain,ev=n.lastTurnEvents.find(x=>x.type==='tribute'&&x.actors[0]==='LAG');const paid=Number((ev?.text.match(/sends ([\d.]+) grain/)||[])[1]||0);res.push({g,paid,after:e.grain,need,ok:paid<=1e-9||e.grain>=2*need-1e-6,txt:ev?.text||''})}return res});
 ok(tc.every(x=>x.ok)&&tc.some(x=>/held back/.test(x.txt)),'A6 after tribute the tributary keeps at least 2 months of food (failed harvest; grain before 0, 6, 9, 12, 40)',tc.map(x=>`${x.g}: paid ${x.paid.toFixed(1)}, left ${x.after.toFixed(1)} (2 mo = ${(2*x.need).toFixed(1)})`).join('; '));

 /* ---------- B7: variety — 5 seeds, 10 years ---------- */
 const v=await re(()=>{const pairs={},reasons={},mech={dispute:0,poorFlood:0,joined:0};
  for(const seed of [250001,7,99,2024,424242]){wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let s=structuredClone(gameState);const P='LAG';
   const answer=st=>st.treaties.filter(t=>t.status==='proposed'&&t.proposedTo===P).map(t=>{let ok;if(t.type==='peace')ok=wfAncientPeaceEvaluate(st,P,t.proposedBy,t.terms).accept;else if(t.type==='call_to_arms')ok=wfAncientAllyDecision(st,P,t.proposedBy,t.enemy,t.side==='B').join;else if(t.type==='demand')ok=false;else ok=wfRel(st,P,t.proposedBy)>=(t.type==='alliance'?25:0)&&!wfAtWar(st,P,t.proposedBy);return {type:'respond_treaty',nationId:P,treatyId:t.id,decision:ok?'accept':'reject'}});
   for(let t=0;t<120;t++){s=resolveTurn(s,[...answer(s),...wfAncientAIOrders(s,P)]);for(const e of s.lastTurnEvents){if(/quarrel over canal water/.test(e.text))mech.dispute++;if(/poor flood year/.test(e.text))mech.poorFlood++;if(/ joins .*'s war against/.test(e.text))mech.joined++}}
   for(const w of s.wars){const k=[w.leaders.A,w.leaders.B].sort().join('-');pairs[k]=(pairs[k]||0)+1;const r=/Gu'edena/.test(w.reason)?'Gu\'edena':/hunger/.test(w.reason)?'hunger':/quarrel/.test(w.reason)?'water quarrel':/weak/.test(w.reason)?'weak neighbour':'other';reasons[r]=(reasons[r]||0)+1}}
  return {pairs,reasons,mech}});
 const topReason=Object.entries(v.reasons).sort((a,b)=>b[1]-a[1])[0];
 ok(Object.keys(v.pairs).length>=3,'B7 across 5 seeds at least 3 different pairs go to war',JSON.stringify(v.pairs));
 ok(topReason&&topReason[0]==="Gu'edena"&&Object.entries(v.reasons).filter(([k,n])=>n===topReason[1]).length===1,'B7 the Gu\'edena stays the most common reason',JSON.stringify(v.reasons));
 ok(v.mech.dispute>0&&v.mech.poorFlood>0&&v.mech.joined>0,'B7 relations drift through labelled game events (quarrels over water), poor flood years occur, and ally calls draw other cities in',JSON.stringify(v.mech));

 /* ---------- B8: the treaty and promise ledger ---------- */
 const lg=await re(()=>{wfAncientCreateCampaign('LAG');let s=structuredClone(gameState);s.nations.UR.diplomacy.relations.LAG=40;s.nations.LAG.diplomacy.relations.UR=40;
  s=resolveTurn(s,[{type:'propose_treaty',nationId:'LAG',targetNation:'UR',treatyType:'trade'}]);const tradeE=(s.ledger||[]).find(x=>x.kind==='trade'&&x.parties.includes('UR')&&x.parties.includes('LAG'));
  /* a city allied to both sides of a war keeps one alliance */
  const t=structuredClone(gameState),R=()=>{};for(const [a,b] of [['URK','LAG'],['URK','UMM']]){t.treaties.push({id:'AL-'+a+b,type:'alliance',parties:[a,b],status:'accepted',proposedBy:a,proposedTo:b,createdTurn:0});wfAncientSetTreatyMembership(t.nations[a],t.nations[b],'alliance');wfAncientLedgerAdd(t,'alliance',[a,b],'Alliance '+a+'-'+b)}
  wfAncientStartWar(t,'UMM','LAG','test',R);const both=(t.nations.URK.diplomacy.allies||[]).filter(x=>['LAG','UMM'].includes(x));const broke=t.ledger.find(x=>x.kind==='alliance'&&x.parties.includes('UMM')&&x.parties.includes('URK'));
  /* an alliance with a city at war with one's ally is refused */
  const u=structuredClone(gameState);u.treaties.push({id:'AL-x',type:'alliance',parties:['LAG','UR'],status:'accepted',proposedBy:'LAG',proposedTo:'UR',createdTurn:0});wfAncientSetTreatyMembership(u.nations.LAG,u.nations.UR,'alliance');wfAncientStartWar(u,'ERI','UR','test',R);u.nations.LAG.diplomacy.relations.ERI=60;u.nations.ERI.diplomacy.relations.LAG=60;
  const block=wfAncientCheckOrder(u,'LAG',{type:'propose_treaty',nationId:'LAG',targetNation:'ERI',treatyType:'alliance'});
  return {trade:tradeE?.status,tradeSince:tradeE?.sinceTurn,both,broke:broke?.status,note:broke?.notes?.join(' ')||'',block}});
 ok(lg.trade==='active'&&Number.isFinite(lg.tradeSince),'B8 an accepted agreement is recorded in the ledger with its start');
 ok(lg.both.length===1&&lg.both[0]==='LAG'&&lg.broke==='broken'&&/breaks its alliance/.test(lg.note),'B8 a city allied to both sides keeps one alliance (the defender) and the other breaks with a ledger note',lg.note);
 ok(/no city may be allied to both sides/.test(lg.block||''),'B8 an alliance with a city at war with your ally is refused at Prepare',lg.block);
 await re(()=>{wfAncientCreateCampaign('LAG');const s=gameState;wfAncientLedgerAdd(s,'trade',['LAG','UR'],'Trade agreement between Ur and Lagash');wfAncientLedgerAdd(s,'alliance',['KIS','NIP'],'Alliance between Kish and Nippur',{status:'broken',note:'Broken in a test.'});closeContextPanel()});
 await rPanel('diplomacy');const dl=await rText();
 ok(/Agreements and promises/.test(dl)&&/Trade agreement between Ur and Lagash/.test(dl)&&/in force/.test(dl)&&/Between other cities/.test(dl)&&/since \w{3} 2500 BCE/.test(dl),'B8 the ledger is shown inside the Diplomacy panel (who, what, since when, status)');
 const pb=await re(()=>{wfAncientCreateCampaign('LAG');const s=structuredClone(gameState),R=()=>{};for(const a of ['UR','URK']){s.treaties.push({id:'AL-'+a,type:'alliance',parties:['LAG',a],status:'accepted',proposedBy:'LAG',proposedTo:a,createdTurn:0});wfAncientSetTreatyMembership(s.nations.LAG,s.nations[a],'alliance')}
  s.nations.UR.diplomacy.relations.URK=50;s.nations.URK.diplomacy.relations.UR=50;s.nations.URK.economy.grain=0;const r0=wfRel(s,'UR','URK');wfAncientStartWar(s,'ERI','LAG','test',R);const call=(s.ledger||[]).find(x=>x.kind==='call'&&x.parties.includes('URK'));return {call:call?.status,r0,r1:wfRel(s,'LAG','URK')}});
 ok(pb.call==='broken'&&pb.r1<0+1e-9,'B8 refusing an ally\'s call is recorded as a broken promise and costs relations',JSON.stringify(pb));

 /* ---------- B9: rival rulers' replies quote the numbers ---------- */
 await re(()=>{wfAncientCreateCampaign('LAG');gameState.ui.chatTarget='UR';closeContextPanel()});await rPanel('chats');
 await r.fill('#ancientChatText','We propose an alliance');await r.click('#ancientSendChat');await r.waitForTimeout(80);
 const rep=await re(()=>gameState.chats.UR.slice(-1)[0].text);ok(/relations stand at \d+/.test(rep)&&/25 or more/.test(rep),'B9 the ruler\'s reply quotes the relations behind its view',rep);

 /* ---------- C10: duplicate proposals are refused at Prepare ---------- */
 await re(()=>{wfAncientCreateCampaign('LAG');closeContextPanel()});
 const dup=await re(()=>{const o=translatePlayerPromptToOrders('propose trade with Ur',gameState);wfAncientQueue(o[0]);const c=wfAncientPrepare(translatePlayerPromptToOrders('propose trade with Ur',gameState));const both=wfAncientPrepare([{type:'propose_treaty',targetNation:'UMM',treatyType:'trade',label:'a'},{type:'propose_treaty',targetNation:'UMM',treatyType:'trade',label:'b'}]);gameState.pendingOrders=[];return {err:c[0].err,second:both[1].err,first:both[0].err}});
 ok(/already/.test(dup.err||'')&&/already in this month's queue/.test(dup.second||'')&&!dup.first,'C10 a duplicate treaty proposal is refused at Prepare (queued or in the same draft)',dup.err+' | '+dup.second);
 /* ---------- C11: Understood / Not understood, several orders per sentence ---------- */
 await rPanel('actions');await r.fill('#ancientPrompt','declare war on Umma and propose trade with Ur');await r.click('#ancientTranslate');await r.waitForTimeout(80);
 const two=await re(()=>({orders:gameState.ui.draftOrders.map(o=>o.type+':'+o.targetNation),txt:$('ancientDraft').textContent}));
 ok(two.orders.includes('declare_war:UMM')&&two.orders.includes('propose_treaty:UR')&&/I'll do:/.test(two.txt),'C11 "declare war on Umma and propose trade with Ur" drafts both orders in one plan card',JSON.stringify(two.orders));
 await r.fill('#ancientPrompt','Auto advance military and grain');await r.click('#ancientTranslate');await r.waitForTimeout(80);
 const half=await re(()=>$('ancientDraft').textContent);
 ok(/Not understood:.*Auto advance military and grain/i.test(half)&&!/Organise field work/.test(half)&&await re(()=>$('ancientConfirm').disabled),'M4-3 "Auto advance military and grain" drafts nothing and says it was not understood (no default order)',half.slice(0,200));
 const three=await re(()=>wfAncientUnderstand('Expand irrigation, build the walls and raise the levy',gameState).orders.map(o=>o.type));
 ok(three.length===3&&three.includes('build_irrigation')&&three.includes('fortify_city')&&three.includes('raise_levy'),'C11 three orders in one sentence are all drafted',JSON.stringify(three));
 /* ---------- C12: every confirm step shows cost and effect in numbers ---------- */
 const fx=await re(()=>{gameState.pendingOrders=[];return wfAncientOrderEffect({type:'raise_levy',nationId:'LAG'}).lines.join(' ')});
 ok(/Costs 2 grain, 1 silver and 0.5 copper/.test(fx)&&/Levy 3\.0 → 5\.0/.test(fx)&&/Defence of the city \d+\.\d → \d+\.\d/.test(fx),'C12 the confirm step shows cost, levy and defence before → after',fx.slice(0,200));
 ok(/cost/i.test(two.txt)&&/Your levy strength \d+\.\d against Umma's \d+\.\d/.test(two.txt)&&/relations with you: -?\d+/.test(two.txt),'C12 the Actions draft shows costs and effects for each order');
 await re(()=>{closeContextPanel()});await rPanel('economy');await r.click('#contextContent [data-ancient-quick="build_irrigation"]');await r.waitForTimeout(80);
 const irr=await re(()=>$('wfConfirmCard')?.textContent||'');ok(/Irrigation 3\.0 → 4\.0/.test(irr)&&/Expected harvest \d+ → \d+ grain/.test(irr)&&/Confirm order/.test(irr),'C12 a panel button shows a confirm card with numbers (irrigation, expected harvest)',irr.slice(0,160));
 await r.click('#wfConfirmQuick');await r.waitForTimeout(80);ok(await re(()=>gameState.pendingOrders.some(o=>o.type==='build_irrigation')),'C12 Confirm on the card queues the order');
 /* ---------- C13: rewind ---------- */
 await re(()=>{gameState.pendingOrders=[];closeContextPanel()});
 for(let k=0;k<5;k++){await r.click('#ancientAdvance');await r.waitForTimeout(120);await re(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()})}
 const rw0=await re(()=>({turn:gameState.date.turn,kept:wfAncientRewindList().length}));
 await rPanel('ancientSettings');await r.click('#wfRewind');await r.waitForTimeout(80);ok(/Go back one step\?/.test(await re(()=>$('wfConfirmCard')?.textContent||'')),'C13 Settings has Go back one step, with a confirm step');
 await r.click('#wfRewindGo');await r.waitForTimeout(120);
 const rw1=await re(()=>({turn:gameState.date.turn,note:gameState.chronicle.slice(-1)[0]?.text||'',kept:wfAncientRewindList().length}));
 ok(rw0.kept===3&&rw1.turn===rw0.turn-1&&/undone/.test(rw1.note)&&rw1.kept===2,'C13 the last 3 turns are kept; going back restores the previous turn and the Chronicle notes it',JSON.stringify({rw0,turn:rw1.turn,kept:rw1.kept})+' '+rw1.note.slice(0,80));
 const rep2=await re(()=>{const a=JSON.stringify(resolveTurn(structuredClone(gameState),[]).lastTurnEvents.map(e=>e.text));return a.length>0});ok(rep2,'C13 play continues after a rewind');
 /* ---------- C14: toasts never cover a header in portrait ---------- */
 await rPanel('military');await re(()=>wfAncientToast('A test message that is long enough to wrap across the width of the screen on a phone'));await r.waitForTimeout(350);
 const tb=await re(()=>{const t=$('wfToast').getBoundingClientRect(),h=document.querySelector('#gameScreen .game-top')?.getBoundingClientRect(),ph=($('contextTitle').closest('header,.context-head,.panel-head')||$('contextTitle')).getBoundingClientRect();const hit=(a,b)=>a&&b&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;return {top:hit(t,h),panel:hit(t,ph),t:[t.top,t.bottom].map(Math.round),ph:[ph.top,ph.bottom].map(Math.round)}});
 ok(!tb.top&&!tb.panel,'C14 the toast covers neither the top bar nor the panel header'+(portrait?' (portrait)':' (landscape)'),JSON.stringify(tb));

 /* ---------- D18: map positions and labels ---------- */
 const mp=await re(()=>{const p=WF_ANCIENT.polities;return {ADA:[p.ADA.lat,p.ADA.lon],LAG:[p.LAG.lat,p.LAG.lon],KIS:[p.KIS.lat,p.KIS.lon],SHU:[p.SHU.lat,p.SHU.lon],sites:WF_ANCIENT_SITES.map(x=>x.id+':'+x.lat+'/'+x.lon)}});
 ok(mp.ADA[0]===31.947&&mp.ADA[1]===45.626&&mp.LAG[0]===31.562&&mp.LAG[1]===46.178&&mp.KIS[0]===32.54&&mp.KIS[1]===44.605&&mp.SHU[0]===31.777&&mp.SHU[1]===45.51,'D18 Adab moved to 31.947 / 45.626; Girsu, Kish and Shuruppak tidied',JSON.stringify(mp));
 const labs=async()=>re(()=>{const vis=e=>getComputedStyle(e).display!=='none'&&e.getAttribute('visibility')!=='hidden'&&e.getBoundingClientRect().width>0;const els=[...document.querySelectorAll('#worldMap .ancient-map-city text,#worldMap .wf-fields-label,#worldMap .wf-site-label')].filter(vis).map(e=>({t:e.textContent,r:e.getBoundingClientRect(),g:e.closest('g[data-territory],.wf-fields,.wf-site-marker')}));const marks=[...document.querySelectorAll('#worldMap .city-core,#worldMap .wf-fields-shape,#worldMap .wf-site-dot')].filter(vis).map(e=>({g:e.closest('g[data-territory],.wf-fields,.wf-site-marker'),r:e.getBoundingClientRect()}));const hit=(a,b)=>a.left<b.right-0.5&&b.left<a.right-0.5&&a.top<b.bottom-0.5&&b.top<a.bottom-0.5;const o=[];for(let i=0;i<els.length;i++){for(let j=i+1;j<els.length;j++)if(hit(els[i].r,els[j].r))o.push(els[i].t+'/'+els[j].t);for(const m of marks)if(m.g!==els[i].g&&hit(els[i].r,m.r))o.push(els[i].t+' over a marker')}return {n:els.length,o,sites:[...document.querySelectorAll('#worldMap .wf-site-marker')].filter(vis).length,cls:$('worldMap').getAttribute('class')||''}});
 await re(()=>{wfAncientCreateCampaign('LAG');enterGameplay();closeContextPanel()});await r.waitForTimeout(250);const l1=await labs();
 ok(l1.o.length===0&&l1.n>=9,'D18 at Sumer zoom no city name, the Gu\'edena label or a marker overlap',JSON.stringify(l1.o));
 ok(l1.sites===0,'D18 the non-playable sites (al-Hiba, Nigin) are hidden at Sumer zoom');
 await re(()=>{const q=wfAncientCityPoint('UMM'),p=wfAncientCityPoint('LAG'),vp=wfAncientViewport(),w=5.2;mapView={x:(q[0]+p[0])/2-w/2,y:(q[1]+p[1])/2+0.3-w*vp.aspect/2,w,h:w*vp.aspect};applyMapView();renderMap()});await r.waitForTimeout(250);const l2=await labs();
 ok(l2.o.length===0&&/wf-province-zoom/.test(l2.cls)&&l2.sites===2,'D18 at province zoom the al-Hiba and Nigin markers show and no labels overlap',JSON.stringify(l2.o)+' sites '+l2.sites);
 await re(()=>{mapView={x:0,y:0,w:1000,h:1000*wfAncientViewport().aspect};applyMapView();renderMap()});await r.waitForTimeout(150);
 ok(await re(()=>[...document.querySelectorAll('#worldMap .ancient-map-city text,#worldMap .wf-site-label')].every(e=>e.getBoundingClientRect().width===0)),'D20 world zoom still hides the ancient labels');

 const nc=await re(()=>{wfAncientCreateCampaign('LAG');const s=gameState;wfAncientStartWar(s,'UMM','LAG','t',()=>{});s.borderFields.GUEDENA.holder='UMM';wfAncientLedgerAdd(s,'trade',['LAG','UR'],'x');wfAncientAddGrievance(s,'UR','ERI','x');wfAncientCreateCampaign('LAG');return {wars:gameState.wars.length,holder:gameState.borderFields.GUEDENA.holder,ledger:gameState.ledger.length,griev:gameState.grievances.length}});
 ok(nc.wars===0&&nc.holder==='LAG'&&nc.ledger===0&&nc.griev===0,'fix: a new campaign does not inherit the previous campaign\'s wars, Gu\'edena holder, ledger or grievances (the first two were carried over in Milestone 3)',JSON.stringify(nc));
 const cw=await re(()=>{wfAncientCreateCampaign('LAG');const s=gameState,rec=()=>{};for(const id of WFAncientIds){if(s.nations[id].overlord){s.nations[id].overlord=null}}const w=wfAncientStartWar(s,'ADA','SHU','test',rec)||wfAncientWarOf(s,'ADA','SHU');if(!w.sides.B.includes('KIS'))wfAncientJoinWar(s,w,'KIS','B',rec,['test']);wfAncientSurrender(s,'ADA','KIS',rec,'assault');const afterHelper=s.nations.ADA.overlord;wfAncientSurrender(s,'ADA','SHU',rec,'assault');const afterLeader=s.nations.ADA.overlord;const tribs=s.ledger.filter(e=>e.kind==='tribute'&&e.parties.includes('ADA')).length;const w2=wfAncientStartWar(s,'UMM','NIP','test',rec)||wfAncientWarOf(s,'UMM','NIP');s.nations.NIP.economy.grain=0;const lines=[];wfAncientConcludePeace(s,w2,'UMM','NIP',{tribute:{from:'NIP',to:'UMM',kind:'grain',amount:6},captives:'return'},t=>lines.push(t));return {afterHelper,afterLeader,tribs,text:lines.join(' ')}});
 ok(cw.afterHelper===null&&cw.afterLeader==='SHU'&&cw.tribs===1,'fix: an ally that beats the leader of another city\'s war takes captives, not overlordship; only the war\'s leader makes it a tributary (one tribute entry, not a chain)',JSON.stringify(cw));
 ok(/has no grain left to pay the agreed tribute/.test(cw.text)&&!/pays 0\.0/.test(cw.text),'fix: agreed tribute the payer no longer has is reported plainly, not as "pays 0.0 grain"',cw.text.slice(0,160));
 ok(e6.length===0,'M3.5 checks: no page errors',e6.join(' | '));
 await c6.close();
 }
 /* Milestone 3 save migration */
 if(m3file){const c7=await b.newContext({...devices[dev]});const p7=await c7.newPage();const e7=[];p7.on('pageerror',e=>e7.push(e.message));await p7.goto(url(m3file));await p7.waitForTimeout(500);
  await p7.evaluate(()=>{wfAncientCreateCampaign('LAG');const s=gameState;s.treaties.push({id:'AN-T',type:'trade',parties:['LAG','UR'],status:'accepted',proposedBy:'LAG',proposedTo:'UR',createdTurn:0,acceptedTurn:0});wfAncientSetTreatyMembership(s.nations.LAG,s.nations.UR,'trade');s.nations.ADA.overlord='UMM';s.nations.ADA.tributarySince=0;advance();wfAncientDismissEvents();persist()});
  const raw=await p7.evaluate(()=>localStorage.getItem('worldforge-country-1914'));
  await p7.goto(url(file));await p7.evaluate(r=>{localStorage.setItem('worldforge-country-1914',r)},raw);await p7.reload();await p7.waitForTimeout(600);
  const mig=await p7.evaluate(()=>({model:gameState.campaign?.diplomacyModel,ledger:(gameState.ledger||[]).map(x=>x.kind+':'+x.parties.join('-')+':'+x.status),turn:gameState.date.turn}));
  await p7.evaluate(()=>{enterGameplay();advance();wfAncientDismissEvents()});const t7=await p7.evaluate(()=>gameState.date.turn);
  ok(mig.model==='ledger-v1'&&mig.ledger.includes('trade:LAG-UR:active')&&mig.ledger.includes('tribute:ADA-UMM:active')&&t7===mig.turn+1&&e7.length===0,'a Milestone 3 save loads, its agreements and tributaries enter the ledger, and play continues',JSON.stringify(mig)+' '+e7.join('|'));
  await c7.close()}
 /* Milestone 2 save migration */
 if(m2file){const c5=await b.newContext({...devices[dev]});const p5=await c5.newPage();const e5=[];p5.on('pageerror',e=>e5.push(e.message));await p5.goto(url(m2file));await p5.waitForTimeout(500);
  await p5.evaluate(()=>{wfAncientCreateCampaign('LAG');advance();wfAncientDismissEvents();wfAncientQueue(translatePlayerPromptToOrders('Declare war on Umma',gameState)[0]);advance();wfAncientDismissEvents();persist()});
  const raw=await p5.evaluate(()=>localStorage.getItem('worldforge-country-1914'));
  await p5.goto(url(file));await p5.evaluate(r=>{localStorage.setItem('worldforge-country-1914',r)},raw);await p5.reload();await p5.waitForTimeout(600);
  const mig=await p5.evaluate(()=>({era:gameState.campaign?.era,model:gameState.campaign?.warfareModel,divs:gameState.divisions.length,wars:gameState.wars.filter(w=>w.ended==null).map(w=>w.reason),fields:gameState.borderFields?.GUEDENA?.holder,atWar:wfAtWar(gameState,'LAG','UMM'),turn:gameState.date.turn}));
  await p5.evaluate(()=>{enterGameplay();advance();wfAncientDismissEvents()});const t5=await p5.evaluate(()=>gameState.date.turn);
  ok(mig.era==='ancient'&&mig.model==='early-dynastic-warfare-v1'&&mig.divs===9&&mig.atWar&&mig.wars.length>=1&&mig.fields==='LAG'&&t5===mig.turn+1&&e5.length===0,'a Milestone 2 save (with a war in progress) loads, gains armies, a war record and the Gu\'edena, and keeps playing',JSON.stringify(mig)+' '+e5.join('|'));
  await c5.close()}

 /* ---------- Milestone 4 (own page, so the checks above are not disturbed) ---------- */
 {
 const c4=await b.newContext({...devices[dev],acceptDownloads:true});const q=await c4.newPage();const e4=[];q.on('pageerror',e=>e4.push(e.message));
 await q.goto(url(file));await q.waitForTimeout(500);
 const qe=(f,a)=>q.evaluate(f,a);
 const begin=async(seed=250001)=>{await qe(seed=>{gameState.settings={difficulty:'standard',stewards:false,buttons:true};wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()},seed);await q.waitForTimeout(250)};
 await begin();

 /* Item 10 / 18: the AI interpreter is off by default and no secret is in the file */
 ok(await qe(()=>wfAncientAISettings().enabled===false),'M4-18 the AI interpreter is off by default');
 const src=require('fs').readFileSync(file,'utf8');
 ok(!/sk-[A-Za-z0-9_-]{16,}/.test(src)&&!/api\.openai\.com/.test(src)&&!/OPENAI_API_KEY/.test(src),'M4-15 the game file holds no API key and never calls OpenAI directly (only the player\'s proxy)');

 /* Item 3: parser */
 const R=t=>qe(t=>{const r=wfAncientRulesInterpret(t,wfAncientFacts(gameState,{}));return {types:r.orders.map(o=>o.type+(o.targetNation?':'+o.targetNation:'')),nu:r.notUnderstood.length,q:r.question||''}},t);
 const p1=await R('Auto advance military and grain');ok(p1.types.length===0&&p1.nu>0,'M4-3 text that matches no order drafts nothing (no default order)',JSON.stringify(p1));
 const p2=await R('Give Ur 10 grain');ok(p2.types.join()==='give_gift:UR','M4-3 "Give Ur 10 grain" is a gift of grain',JSON.stringify(p2));
 const p2b=await R('Send 3 silver to Kish as a gift');ok(p2b.types.join()==='give_gift:KIS','M4-3 a gift of silver is read',JSON.stringify(p2b));
 const p3=await R('Make Umma pay 10 grain for peace');ok(p3.types.join()==='demand_tribute:UMM','M4-3 "Make Umma pay 10 grain for peace" (no war) is a demand for tribute, nothing else',JSON.stringify(p3));
 const p4=await R('Send our triremes to Crete');ok(p4.types.length===0&&p4.nu>0,'M4-3 an order the game does not have is "not understood"',JSON.stringify(p4));
 const p5=await R('Give our allies 10 grain');ok(p5.types.length===0&&/all(y|ies)/i.test(p5.q),'M4-7 a gift to "our allies" with no allies asks a short question',JSON.stringify(p5));
 const p6=await R('walls');ok(p6.types.length===0&&/Did you mean/i.test(p6.q),'M4-7 a bare noun asks "Did you mean …?"',JSON.stringify(p6));
 const brief='Expand the canals, keep two levy units at home and propose trade with Ur';
 const p7=await R(brief);ok(p7.types.length===3&&p7.types.includes('build_irrigation')&&p7.types.includes('set_policy')&&p7.types.includes('propose_treaty:UR'),'M4-7 one sentence gives three orders (canals, standing order, trade)',JSON.stringify(p7));

 /* Item 7: plan card from the command box, remove a line, one Confirm */
 ok(await qe(()=>{openContextPanel('actions');const r=$('ancientPrompt')?.getBoundingClientRect();return !$('wfCommandBar')&&!!r&&r.width>100&&r.height>20}),'M4-7 the order box is in the Orders panel');
 const eco0=await qe(()=>JSON.stringify(gameState.nations.LAG.economy));
 await q.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await q.fill('#ancientPrompt',brief);await q.click('#ancientTranslate');await q.waitForTimeout(400);
 const card=await qe(()=>({text:document.body.innerText,rm:document.querySelectorAll('[data-plan-remove]').length,conf:$('ancientConfirm')?.textContent||'',panel:gameState.ui.activePanel}));
 ok(card.panel==='actions'&&/I'll do:/.test(card.text)&&card.rm===3&&/Confirm plan \(3 orders\)/.test(card.conf),'M4-7 the command box opens a plan card with 3 numbered lines, each removable, and one Confirm',card.conf);
 ok(/Irrigation [\d.]+ → [\d.]+/.test(card.text)&&/→/.test(card.text),'M4-7 the plan card shows before → after numbers');
 ok(await qe(()=>$('wfActionLog').hidden&&$('wfDockWarn').hidden),'M4-7 the list of actions and the warning hide while a panel is open');
 await q.click('[data-plan-remove="0"]');await q.waitForTimeout(150);
 const card2=await qe(()=>({rm:document.querySelectorAll('[data-plan-remove]').length,conf:$('ancientConfirm')?.textContent||'',removed:/Removed/i.test(document.body.innerText)}));
 ok(card2.rm===2&&/\(2 orders\)/.test(card2.conf),'M4-7 removing a line leaves 2 orders on the card',JSON.stringify(card2));
 await q.click('#ancientConfirm');await q.waitForTimeout(150);
 const queued=await qe(()=>gameState.pendingOrders.map(o=>o.type));
 ok(queued.length===2&&!queued.includes('build_irrigation'),'M4-7 Confirm queues only the lines left on the card',JSON.stringify(queued));
 ok(await qe(()=>JSON.stringify(gameState.nations.LAG.economy))===eco0,'M4-7 planning and confirming change no statistics before the turn is resolved');
 await qe(()=>{closeContextPanel?.();wfAncientAdvance({force:true});wfAncientDismissEvents()});await q.waitForTimeout(150);

 /* Item 8: standing orders stored in gameState and listed in Actions */
 const pol=await qe(()=>(gameState.policies||[]).map(p=>p.kind+':'+(p.value??'')));
 ok(pol.includes('levy_home:2'),'M4-8 the standing order is stored in gameState.policies',JSON.stringify(pol));
 await qe(()=>openContextPanel('actions'));await q.waitForTimeout(120);
 ok(await qe(()=>/Standing orders/i.test(document.body.innerText)&&/Keep at least 2 levy units at home/.test(document.body.innerText)&&!!document.querySelector('[data-ancient-clear-policy]')),'M4-8 the Actions panel lists the standing order in plain words with a remove button');
 const cl=await R('Stop keeping levy at home');ok(cl.types.join()==='clear_policy','M4-8 a standing order can be cleared in words',JSON.stringify(cl));
 await qe(()=>closeContextPanel?.());

 /* Item 9: chats use the same path, quote numbers, change nothing */
 const ch=await qe(async()=>{const before=JSON.stringify(gameState.nations);const pl=await wfAncientMakePlan('Give Ur 10 grain','chat:UR');const reply=wfAncientChatReply('UR',pl);
  const away=await wfAncientMakePlan('Expand the canals','chat:UR');return {types:pl.checked.map(x=>x.order.type),reply,same:before===JSON.stringify(gameState.nations),away:away.checked.length,awayNote:away.notUnderstood.join(' ')}});
 ok(ch.types.join()==='give_gift'&&/\d/.test(ch.reply)&&ch.same,'M4-9 a chat drafts the gift through the same checks, the reply quotes numbers, and nothing changes until confirmed',ch.reply.slice(0,160));
 ok(!/\b(I|we) (promise|swear|will always)\b/i.test(ch.reply),'M4-9 the chat reply makes no promise outside the ledger');
 ok(ch.away===0&&/not something to settle with/.test(ch.awayNote),'M4-9 orders that are not about that city are left out of the chat draft',ch.awayNote);

 /* Item 10 / 17: swappable interpreter, mock AI, fallback, unknown types rejected */
 const ai=await qe(async()=>{const m=await wfAncientInterpret('Expand the canals',{engine:'mock'});const bad=await wfAncientInterpret('mock: invalid json',{engine:'mock'});const unk=await wfAncientInterpret('mock: unknown order',{engine:'mock'});
  wfAncientSaveAISettings({enabled:true,engine:'remote',url:'http://localhost:9/none',model:'gpt-4o-mini',passphrase:'x'});const off=await wfAncientInterpret('Expand the canals');
  wfAncientSaveAISettings({enabled:false,engine:'remote',url:'',model:'',passphrase:''});
  const shape=x=>['orders','notUnderstood','question','reply'].every(k=>k in x);
  return {m:{e:m.engine,n:m.note,o:m.orders.map(o=>o.type),shape:shape(m)},bad:{e:bad.engine,n:bad.note,o:bad.orders.map(o=>o.type)},unk:{o:unk.orders.map(o=>o.type),nu:unk.notUnderstood.join(' ')},off:{e:off.engine,n:off.note,o:off.orders.map(o=>o.type),shape:shape(off)}}});
 ok(ai.m.e==='mock'&&/Mock AI/.test(ai.m.n)&&ai.m.o.join()==='build_irrigation'&&ai.m.shape,'M4-10 the mock AI returns {orders,notUnderstood,question,reply}',JSON.stringify(ai.m));
 ok(ai.bad.e==='rules'&&/^Offline: used the built-in parser/.test(ai.bad.n),'M4-17 an invalid JSON answer falls back to the built-in parser with the Offline note',ai.bad.n);
 ok(!ai.unk.o.includes('summon_flood')&&ai.unk.o.includes('build_irrigation')&&/summon_flood/.test(ai.unk.nu),'M4-10 an unknown order type from the interpreter is rejected and shown as not understood',JSON.stringify(ai.unk));
 ok(ai.off.e==='rules'&&/^Offline: used the built-in parser/.test(ai.off.n)&&ai.off.o.join()==='build_irrigation'&&ai.off.shape,'M4-17 an unreachable proxy falls back to the built-in parser and the game keeps working',ai.off.n);

 /* Item 15 / 18: settings switch, passphrase never stored in the page, gameState, saves or exports */
 await qe(()=>openContextPanel('ancientSettings','ai'));await q.waitForTimeout(150);
 ok(await qe(()=>!!$('wfAIOn')&&$('wfAIOn').checked===false&&!!$('wfAIUrl')&&!!$('wfAIPass')&&$('wfAIPass').type==='password'),'M4-18 Settings has the AI switch (off), proxy URL and passphrase fields');
 const PASS='Zebra-Lantern-7731';
 await qe(()=>{$('wfAIOn').checked=true;$('wfAIEngine').value='mock'});await q.fill('#wfAIPass',PASS);await q.click('#wfAISave');await q.waitForTimeout(150);
 await q.click('#wfAITest');await q.waitForTimeout(400);
 ok(/Mock AI|mock/i.test(await qe(()=>$('wfAIStatus')?.textContent||'')),'M4-18 Test connection works with the mock AI',await qe(()=>$('wfAIStatus')?.textContent||''));
 await qe(()=>persist());
 const leak=await qe(P=>({dom:document.documentElement.outerHTML.includes(P),state:JSON.stringify(gameState).includes(P),ls:Object.keys(localStorage).filter(k=>String(localStorage.getItem(k)).includes(P))}),PASS);
 ok(!leak.dom&&!leak.state&&leak.ls.length===0,'M4-15 the passphrase is not in the page, gameState or localStorage (not remembered)',JSON.stringify(leak));
 const [dl4]=await Promise.all([q.waitForEvent('download',{timeout:8000}).catch(()=>null),qe(()=>exportPlayableHtml())]);
 if(dl4){const fp=await dl4.path();const ex=require('fs').readFileSync(fp,'utf8');ok(!ex.includes(PASS)&&!/sk-[A-Za-z0-9_-]{16,}/.test(ex),'M4-15 the exported HTML holds neither the passphrase nor a key')}else ok(false,'M4-15 export produced a download');
 await qe(()=>{wfAncientSaveAISettings({enabled:false,engine:'remote',url:'',model:'',passphrase:''});closeContextPanel?.()});

 /* Item 5: advisor actions greyed out with the reason */
 await qe(()=>{const e=gameState.nations.LAG.economy;e.grain=0;e.silver=0;e.labour=0;openContextPanel('advisor')});await q.waitForTimeout(150);
 const adv=await qe(()=>{const off=[...document.querySelectorAll('.wf-btn-off')];return {n:off.length,dis:off.every(x=>x.disabled),why:[...document.querySelectorAll('.wf-off-why')].map(x=>x.textContent).slice(0,2)}});
 ok(adv.n>0&&adv.dis&&adv.why.length>0&&adv.why.every(t=>/grain|silver|labour|need/i.test(t)),'M4-5 unaffordable advisor actions are greyed out and say why',JSON.stringify(adv));
 const advFood=await qe(()=>({text:/Lean rations would stretch the stores/.test(document.body.innerText)&&/Keep 3 months of grain/.test(document.body.innerText),parse:wfAncientRulesInterpret('Put the city on lean rations',wfAncientFacts(gameState,{})).orders.map(o=>o.type+':'+o.mode).join()}));
 ok(advFood.text&&advFood.parse==='set_rations:lean','M4-2 when grain will run out, the Advisor suggests lean rations and the "Keep 3 months of grain" standing order, and its suggested words parse',JSON.stringify(advFood));
 await qe(()=>closeContextPanel?.());

 /* Items 11-13: step menu, remembered step, a year jump that stops early, carry on, the Before card, rewind of a whole jump */
 await begin(7);
 await q.click('#wfStepChip');await q.waitForTimeout(120);
 ok(await qe(()=>['week','month','year','custom','until'].every(k=>!!document.querySelector('#wfStepMenu [data-step="'+k+'"]'))),'M4-11 Advance offers 1 week, 1 month, 1 year, custom and "until something needs me"');
 await q.click('#wfStepMenu [data-step="year"]');await q.waitForTimeout(100);
 await q.reload();await q.waitForTimeout(600);
 ok(await qe(()=>{enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();return wfAncientStep().kind==='year'&&/year/i.test($('wfStepChip')?.getAttribute('aria-label')||'')&&/yr/.test($('ancientAdvance').textContent)}),'M4-11 the chosen step is remembered after a reload');
 await qe(()=>{const s=gameState;s.nations.LAG.economy.levy=0;for(const id of ['UMM','URK','UR'])s.nations[id].diplomacy.relations.LAG=-70;s.nations.LAG.diplomacy.relations.UMM=-70});
 const t0=await qe(()=>({turn:gameState.date.turn,label:wfAncientDateLabel()}));
 await q.click('#ancientAdvance');await q.waitForTimeout(600);
 await qe(()=>{wfAncientStopAuto();const pb=gameState.ui.eventPlayback;if(pb?.active)wfAncientShowEvent(pb.events.length-1)});
 const jump=await qe(()=>({title:$('eventTitle').textContent,copy:$('eventCopy').innerText,turn:gameState.date.turn,jump:gameState.ui.jump,carry:!!$('wfCarryOn')}));
 ok(/Stopped in [A-Z][a-z]+ \d+ BCE:/.test(jump.copy)&&jump.turn-t0.turn<12&&jump.jump&&jump.jump.remaining>0&&jump.carry,'M4-13 a year jump stops early with "Stopped in …: …" and offers to carry on',jump.copy.split('\n').find(l=>/Stopped/.test(l))||jump.copy.slice(0,120));
 await qe(()=>wfAncientDismissEvents());await q.waitForTimeout(100);
 ok(await qe(()=>!$('wfDockWarn').hidden&&/demand|call|terms/i.test($('wfDockWarn').textContent)),'M4-13 a waiting demand is shown above the controls after the stop',await qe(()=>$('wfDockWarn')?.textContent||''));
 await q.click('#ancientAdvance');await q.waitForTimeout(250);
 ok(await qe(()=>/Before time moves on/i.test($('eventTitle').textContent+$('eventCopy').innerText)&&!!$('wfAdvanceAnyway')&&$('eventAuto').hidden),'M4-13 carrying on with an unanswered demand first shows the "Before time moves on" card');
 const tStop=await qe(()=>gameState.date.turn);
 await q.click('#wfAdvanceAnyway');await q.waitForTimeout(800);
 const after=await qe(()=>({turn:gameState.date.turn,title:$('eventTitle').textContent}));
 ok(after.turn>tStop,'M4-13 "Advance anyway" carries on with the remaining months',JSON.stringify(after));
 await qe(()=>wfAncientDismissEvents());
 const rw=await qe(()=>{const ok=wfAncientRewindOne();return {ok,turn:gameState.date.turn,last:gameState.chronicle.at(-1)?.text||''}});
 ok(rw.turn===tStop&&/undone/.test(rw.last),'M4-14 rewind undoes a whole jump in one step',JSON.stringify(rw).slice(0,200));

 /* Item 14: Year in review */
 await begin(99);
 /* rivals' governments are paused here so that nothing stops the year early: this checks the card, not the stops */
 await qe(()=>{for(const id of WFAncientIds)if(id!=='LAG'){gameState.nations[id].ai=gameState.nations[id].ai||{};gameState.nations[id].ai.enabled=false}wfAncientSetStep({kind:'year'})});
 let rev=null;for(let i=0;i<3&&!rev;i++){await qe(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents();wfAncientAdvance({force:true})});await q.waitForTimeout(300);
  const r=await qe(()=>{wfAncientStopAuto();const pb=gameState.ui.eventPlayback;if(pb?.active)wfAncientShowEvent(pb.events.length-1);return {title:$('eventTitle').textContent,copy:$('eventCopy').textContent,turn:gameState.date.turn}});if(/Year in review/.test(r.title))rev=r}
 ok(!!rev&&/Harvest/.test(rev.copy)&&/Wars/.test(rev.copy)&&/Stores and people/.test(rev.copy),'M4-14 an unbroken year ends on a "Year in review" card',rev?rev.title:'no review card in 3 tries');
 await qe(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()});

 /* Item 12: a game week is a quarter of a month: from the same state, 4 game weeks ≈ 1 month, for each month of a year, on 5 seeds */
 const wk=await qe(()=>{const out=[];for(const seed of [250001,7,99,2024,31337]){gameState.settings={difficulty:'standard',stewards:false,buttons:true};wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let s=structuredClone(gameState);
   let dg=0,dp=0,ds=0,dr=0,date=true,ev=true;
   for(let m=0;m<12;m++){const a=resolveTurn(s,[]);let w=s;for(let k=0;k<4;k++)w=resolveTurn(w,[],{week:true});
    for(const id of WFAncientIds){const A=a.nations[id],W=w.nations[id];dg=Math.max(dg,Math.abs(A.economy.grain-W.economy.grain)/Math.max(5,A.economy.grain));dp=Math.max(dp,Math.abs(A.economy.population-W.economy.population)/A.economy.population);ds=Math.max(ds,Math.abs(A.stats.stability-W.stats.stability));for(const j of WFAncientIds)if(j!==id)dr=Math.max(dr,Math.abs(wfRel(a,id,j)-wfRel(w,id,j)))}
    if(!(a.date.turn===w.date.turn&&a.date.month===w.date.month&&a.date.year===w.date.year&&!(w.date.week>0)))date=false;
    const heads=x=>x.chronicle.slice(-400).filter(e=>e.date&&e.date.turn===s.date.turn&&['harvest','tribute','war','demand','diplomacy','politics'].includes(e.type)).map(e=>e.headline||'').sort().join('|');if(heads(a)!==heads(w))ev=false;
    s=a}
   out.push({seed,dg:+dg.toFixed(4),dp:+dp.toFixed(5),ds:+ds.toFixed(2),dr:+dr.toFixed(2),date,ev})}return out});
 ok(wk.every(x=>x.date&&x.ev&&x.dg<=0.03&&x.dp<=0.001&&x.ds<=0.5&&x.dr<=0.5),'M4-12 from the same state, 4 game weeks end where 1 month does, for every month of a year on 5 seeds (grain within 3%, population 0.1%, stability and relations 0.5, same date and same harvest, tribute, war and diplomacy events)',JSON.stringify(wk));

 /* Item 2: a defeated city levels off; standing orders keep a passive city fed */
 const ten=await qe(()=>{const run=(seed,pols,force)=>{gameState.settings={difficulty:'standard',stewards:false,buttons:true};wfAncientCreateCampaign('LAG');gameState.worldState.randomSeed=seed;let s=structuredClone(gameState);const pop=[];
   /* Since the fairness rules (M3.5, M8) a passive Lagash is rarely conquered, so the defeat is set up directly: Lagash starts as Umma's tributary. */
   if(force){s.nations.LAG.overlord='UMM';s.nations.LAG.tributarySince=s.date.turn}
   for(let t=0;t<120;t++){const o=pols&&t===0?[{kind:'maintain_canals'},{kind:'levy_home',value:2},{kind:'grain_reserve',value:3},{kind:'refuse_demands'},{kind:'answer_calls',value:40}].map(policy=>({type:'set_policy',nationId:'LAG',policy})):[];s=resolveTurn(s,o);pop.push(s.nations.LAG.economy.population)}
   const last=pop.slice(-36);return {min:+Math.min(...pop).toFixed(1),final:+pop.at(-1).toFixed(1),spread3y:+(Math.max(...last)-Math.min(...last)).toFixed(2),trib:s.nations.LAG.overlord||null}};
  return {passive:run(250001,false,true),pol7:run(7,true),pol99:run(99,true)}});
 ok(ten.passive.trib&&ten.passive.min>=20&&ten.passive.spread3y<=2&&ten.passive.final>=ten.passive.min,'M4-2 a defeated city (passive, 10 years) levels off instead of starving',JSON.stringify(ten.passive));
 ok(ten.pol7.min>=40&&ten.pol99.min>=40,'M4-8 with the five standing orders a passive city stays fed for 10 years (seeds 7 and 99)',JSON.stringify([ten.pol7,ten.pol99]));

 /* Item 1: map geography */
 await begin();
 const geo=await qe(()=>{const t=[...document.querySelectorAll('#worldMap text')].map(x=>x.textContent).join('|');return {coast:/Coastline approximate/.test(t),guabba:/Gu.abba/.test(t),qurna:/Qurna/i.test(t),canals:document.querySelectorAll('#worldMap .wf-canal').length,canalW:Math.max(0,...[...document.querySelectorAll('#worldMap .wf-canal')].map(x=>parseFloat(getComputedStyle(x).strokeWidth)||0)),dashed:document.querySelectorAll('#worldMap .wf-canal-dashed,#worldMap [stroke-dasharray]').length,sea:/Gulf|Sea/i.test(t),marsh:/marsh/i.test(t)}});
 ok(geo.coast&&geo.guabba&&!geo.qurna&&geo.canals>0&&geo.dashed>0&&geo.sea&&geo.marsh,'M4-1 the map shows canals, marsh and sea, Gu\'abba, the "Coastline approximate" note and no Qurna junction',JSON.stringify(geo));

 /* Week steps show march progress (a march needs a war or an ally, so war is declared first) */
 await qe(()=>{wfAncientSetStep({kind:'month'});wfAncientQueue(translatePlayerPromptToOrders('Declare war on Umma',gameState)[0]);wfAncientAdvance({force:true});wfAncientDismissEvents();
  wfAncientSetStep({kind:'week'});wfAncientAdvance({force:true});wfAncientDismissEvents();wfAncientQueue(translatePlayerPromptToOrders('March the levy to Umma',gameState)[0]);wfAncientAdvance({force:true});wfAncientDismissEvents()});await q.waitForTimeout(150);
 const md=await qe(()=>{const a=wfAncientArmy(gameState,'LAG');return {dot:document.querySelectorAll('#worldMap .wf-march-progress').length,wk:document.querySelector('#worldMap .wf-march-wk')?.textContent||'',dest:a&&a.destination,war:wfAtWar(gameState,'LAG','UMM'),week:gameState.date.week}});
 ok(md.war&&md.dest&&md.week===2&&md.dot===1&&md.wk==='2/4','M4-12 during game weeks a marching levy shows its progress on the map ("2/4")',JSON.stringify(md));

 /* Item 3: the exact phrases from the brief */
 const x1=await R('Send 15 grain to allies');ok(x1.types.length===0&&/all(y|ies)/i.test(x1.q),'M4-3 "Send 15 grain to allies" is never field work: with no allies it asks which city',JSON.stringify(x1));
 const x2=await R('Strengthen the army');ok(x2.types.join()==='raise_levy','M4-3 "Strengthen the army" raises the levy',JSON.stringify(x2));
 const x3=await R('Keep the levy home and build walls');ok(x3.types.includes('fortify_city')&&!x3.types.includes('raise_levy')&&x3.types.length===2,'M4-3 "Keep the levy home and build walls" keeps the levy home and builds walls, without raising the levy',JSON.stringify(x3));
 /* Item 9: at war, the chat sentence from the brief becomes a draft peace proposal with terms, and changes nothing */
 const pc=await qe(async()=>{const before=JSON.stringify(gameState.nations);const pl=await wfAncientMakePlan("Tell Umma we'll pay 5 grain if they leave the fields",'chat:UMM');const o=pl.checked.map(x=>x.order)[0]||{};
  return {types:pl.checked.map(x=>x.order.type),terms:o.terms||null,reply:wfAncientChatReply('UMM',pl),same:before===JSON.stringify(gameState.nations)}});
 ok(pc.types.join()==='make_peace'&&pc.terms&&pc.terms.tribute&&pc.terms.tribute.from==='LAG'&&pc.terms.tribute.amount===5&&pc.same,'M4-9 at war, "Tell Umma we\'ll pay 5 grain if they leave the fields" drafts peace terms (Lagash pays 5 grain) and changes nothing',JSON.stringify({t:pc.types,terms:pc.terms}));
 ok(/\d/.test(pc.reply),'M4-9 the peace reply quotes numbers',pc.reply.slice(0,160));
 /* Item 12: weeks are labelled as a game step */
 await qe(()=>{wfAncientSetStep({kind:'week'});wfAncientAdvance({force:true})});await q.waitForTimeout(150);
 ok(/game week \d\/4/.test(await qe(()=>$('eventTitle').textContent)),'M4-12 a week step is labelled as a game week (N/4), not a calendar week',await qe(()=>$('eventTitle').textContent));
 await qe(()=>wfAncientDismissEvents());
 /* Items 2 and 4: the elders accept terms only after a warning in the dock, and the headline names the real cause */
 const el=await qe(()=>{wfAncientSetStep({kind:'month'});if(Number(gameState.date.week)||0){wfAncientAdvance({force:true});wfAncientDismissEvents()}const s=gameState,w=s.wars.find(x=>!x.ended&&wfAncientSide(x,'LAG')&&wfAncientSide(x,'UMM'));if(!w)return {err:'no war'};
  wfAncientSetStep({kind:'month'});s.nations.LAG.economy.blockaded=true;s.nations.LAG.economy.blockadedBy='UMM';w.unansweredStorm=1;for(const t of s.treaties)if(t.type==='peace'&&t.status==='proposed'&&t.proposedTo==='LAG')t.status='expired';
  s.treaties.push({id:'AN-T-EL',type:'peace',parties:['UMM','LAG'],proposedBy:'UMM',proposedTo:'LAG',status:'proposed',terms:{captives:'return',tribute:{from:'LAG',to:'UMM',kind:'grain',amount:5}},createdTurn:s.date.turn-3,expiresTurn:s.date.turn});
  wfAncientSyncDockWarning();const risk=wfAncientEldersRisk(s);const warn=$('wfDockWarn').hidden?'':$('wfDockWarn').textContent;
  wfAncientAdvance();const before=!$('eventSequence').hidden&&/Before time moves on/i.test($('eventTitle').textContent+$('eventCopy').innerText);
  wfAncientAdvance({force:true});const ev=gameState.lastTurnEvents.find(e=>/elders accept/.test(e.headline||''));wfAncientDismissEvents();
  return {final:risk&&risk.final,warn,before,head:ev?ev.headline:'',war:wfAtWar(gameState,'LAG','UMM')}});
 ok(el.final&&/elders/i.test(el.warn)&&el.before,'M4-2 before the elders accept terms, the dock warns and Advance shows the "Before time moves on" card',JSON.stringify(el).slice(0,300));
 ok(/elders accept Umma's terms \(no answer; blockade\)/.test(el.head)&&!/stormed/.test(el.head)&&!el.war,'M4-4 the headline names the real cause (blockade), not storming',el.head);

 /* Milestone 3.5 save migration */
 if(m35file){const c8=await b.newContext({...devices[dev]});const p8=await c8.newPage();const e8=[];p8.on('pageerror',e=>e8.push(e.message));await p8.goto(url(m35file));await p8.waitForTimeout(500);
  await p8.evaluate(()=>{wfAncientCreateCampaign('LAG');advance();wfAncientDismissEvents();advance();wfAncientDismissEvents();persist()});
  const raw=await p8.evaluate(()=>localStorage.getItem('worldforge-country-1914'));
  await p8.goto(url(file));await p8.evaluate(r=>{localStorage.setItem('worldforge-country-1914',r)},raw);await p8.reload();await p8.waitForTimeout(600);
  const m8=await p8.evaluate(()=>{const t0=gameState.date.turn;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();wfAncientSetStep({kind:'week'});for(let i=0;i<4;i++){wfAncientAdvance({force:true});wfAncientDismissEvents()}
   return {t0,t1:gameState.date.turn,week:gameState.date.week,policies:Array.isArray(gameState.policies)?gameState.policies.length:'none',ledger:(gameState.ledger||[]).length,bar:!!$('wfStepChip')}});
  ok(m8.t1===m8.t0+1&&m8.week===0&&m8.bar&&e8.length===0,'M4 a Milestone 3.5 save loads and plays on in game weeks (4 weeks = 1 month)',JSON.stringify(m8)+' '+e8.join('|'));
  await c8.close()}
 ok(e4.length===0,'M4 no page errors on the Milestone 4 page',e4.join(' | '));
 await c4.close();
 }

 /* ---------- persistence and export ---------- */
 const dateBefore=await ev(()=>JSON.stringify(gameState.date));
 await p.reload();await p.waitForTimeout(600);
 ok(await ev(()=>gameState.campaign?.era==='ancient')&&await ev(()=>JSON.stringify(gameState.date))===dateBefore&&await ev(()=>!!gameState.nations.LAG.economy),'campaign and economy restored after reload');
 ok(!await ev(()=>$('continueGame').disabled),'Continue enabled after reload');
 await p.click('#continueGame');await p.waitForTimeout(250);ok(await active()==='gameScreen','Continue enters game');
 await p.click('[data-ancient-panel="ancientSettings"]');await p.click('#ancientSlots');await p.waitForTimeout(300);ok(await ev(()=>$('saveSlotsModal').classList.contains('open')),'Save slots open from Settings');
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}).catch(()=>null),ev(()=>{$('saveSlotsModal').classList.remove('open');exportPlayableHtml()})]);
 if(dl){const out=`export-${tag}.html`;await dl.saveAs(out);const p2=await (await b.newContext({...devices[dev]})).newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));await p2.goto(url(out));await p2.waitForTimeout(800);
  ok(await p2.evaluate(d=>gameState.campaign?.era==='ancient'&&JSON.stringify(gameState.date)===d&&!$('continueGame').disabled&&!!gameState.nations.LAG.economy,dateBefore),'exported HTML opens with the campaign embedded');ok(e2.length===0,'exported HTML has no JS errors',e2.join('|'))}else ok(false,'export produced a download');
 /* Milestone 1 save migration */
 if(m1file){const c3=await b.newContext({...devices[dev]});const p3=await c3.newPage();const e3=[];p3.on('pageerror',e=>e3.push(e.message));await p3.goto(url(m1file));await p3.waitForTimeout(500);
  await p3.evaluate(()=>{wfAncientCreateCampaign('UR');advance();wfAncientDismissEvents()});const raw=await p3.evaluate(()=>localStorage.getItem('worldforge-country-1914'));
  await p3.goto(url(file));await p3.evaluate(r=>{localStorage.setItem('worldforge-country-1914',r)},raw);await p3.reload();await p3.waitForTimeout(600);
  const mig=await p3.evaluate(()=>({era:gameState.campaign?.era,player:gameState.playerNation,econ:WFAncientIds.every(id=>gameState.nations[id].economy&&!('treasury' in gameState.nations[id].stats)),turn:gameState.date.turn}));
  await p3.evaluate(()=>{enterGameplay();advance();wfAncientDismissEvents()});const t2=await p3.evaluate(()=>gameState.date.turn);
  ok(mig.era==='ancient'&&mig.player==='UR'&&mig.econ&&t2===mig.turn+1&&e3.length===0,'a Milestone 1 save loads, migrates to the shared economy and keeps playing',JSON.stringify(mig)+' '+e3.join('|'))}
 ok(errs.length===0,'no page errors',errs.join(' | '));
 console.log(`\n${tag} (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0);
})();
