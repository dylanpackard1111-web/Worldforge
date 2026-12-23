/* WorldForge Milestone 6 checks: 1914 clean-up, old saves still load, and the three parser fixes.
   Runs the game in headless Chromium with Playwright, emulating an iPhone.
   Usage: node wf_m6_test.js path/to/index.html ["iPhone 13"|...] [path/to/saves/m5-save.json]
   The default save is dev-tests/saves/m5-lagash-april-2500bce.json, written by the Milestone 5 build.
   This is an emulation: it cannot reproduce the real iOS keyboard or Safari's page zoom. */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),dev=process.argv[3]||'iPhone 13';
const saveFile=process.argv[4]||path.join(__dirname,'saves','m5-lagash-april-2500bce.json');
const url=pathToFileURL(path.resolve(file)).href;
let pass=0,fail=0;
const ok=(c,m,detail='')=>{if(c){pass++;console.log('PASS',m,detail)}else{fail++;console.log('FAIL',m,detail)}};
const KEY='worldforge-country-1914';
(async()=>{
 const b=await chromium.launch();
 const fresh=async()=>{const ctx=await b.newContext({...devices[dev],acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});return {ctx,p,errs}};
 const ev=(p,f,a)=>p.evaluate(f,a);

 /* ---------- Source checks ---------- */
 const src=fs.readFileSync(file,'utf8');
 ok(src.length<1.5*1024*1024,'file is under 1.5 MB (single file, still quick to load on a phone; cap raised in M71 and again in G67 for the world map of 431 BCE, as the user chose before)',(src.length/1024).toFixed(0)+' KB');
 const stripped=src.split(KEY).join('');
 ok(!/1914/.test(stripped),'no "1914" left except the kept save key',(stripped.match(/.{0,40}1914.{0,40}/)||[''])[0]);
 /* G66: Cliopatria (Seshat, CC BY 4.0) is now used, with credit, for the world of 431 BCE outside the main powers. */
/* G69: Natural Earth (public domain) rivers and lakes are now baked into the relief, with credit in the map key; the old 1914 country outlines stay gone (WF_OFFLINE_GEO_COUNTRIES). */
for(const w of ['George V','PLAYABLE','MAJOR','FEATURE_FLAGS','July Crisis','admin1Features','WF_OFFLINE_GEO_COUNTRIES'])ok(!src.includes(w),'no "'+w+'" in the file');
 ok((src.match(/window\.WF_TERRAIN_IMAGE=/g)||[]).length===1,'terrain image embedded once');
 for(const k of ['"worldforge-country-1914"','"worldforge-recovery-v6"','"worldforge-slot-"','"WorldForgeVerticalSlice"'])ok(src.includes(k),'save name kept: '+k);
 ok(!/gpt-5\.4-nano/.test(src),'gpt-5.4-nano no longer suggested');
 ok(/WF_ANCIENT_MODEL_SUGGESTIONS=\["gpt-5\.4-mini"/.test(src),'gpt-5.4-mini suggested first');
 ok(!/file:\/\/|http:\/\/(?!www\.w3\.org)/.test(src),'no file:// or plain http:// addresses (works from https)');

 /* ---------- New campaign: load, start, a year, save, reload, continue ---------- */
 {const {ctx,p,errs}=await fresh();
  await p.goto(url);await p.waitForTimeout(600);
  ok(await ev(p,()=>document.querySelector('.wf-screen.active')?.id)==='mainMenu','opens on the main menu');
  await p.click('#newGame');await p.click('#modeCountry');await p.click('[data-scenario="sumer"]');await p.click('#reviewCampaign');
  ok(/2500 BCE/.test(await p.textContent('#confirmPeriod')),'confirm screen shows c.2500 BCE',await p.textContent('#confirmPeriod'));
  await p.click('#startCampaign');await p.waitForTimeout(500);
  ok(await ev(p,()=>gameState.campaign?.era==='ancient'&&gameState.date.year===-2500),'campaign starts in January 2500 BCE');
  ok(await ev(p,()=>document.querySelectorAll('#worldMap image').length)>=1,'terrain image is drawn on the map');
  await ev(p,()=>{wfAncientSetStep({kind:'year'});wfAncientAdvance({force:true})});await p.waitForTimeout(300);
  for(let i=0;i<12;i++){const busy=await ev(p,()=>!$('eventSequence').hidden||!!gameState.ui?.stopReason);if(!busy)break;await ev(p,()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()});await p.waitForTimeout(150)}
  const yr=await ev(p,()=>({y:gameState.date.year,m:gameState.date.month}));
  ok(yr.y>-2500||yr.m>0,'a one-year jump moves the date on',JSON.stringify(yr));
  await ev(p,()=>persist());
  const saved=await ev(p,k=>JSON.parse(localStorage.getItem(k)).date,KEY);
  await p.reload();await p.waitForTimeout(700);
  ok(!await ev(p,()=>$('continueGame').disabled),'Continue is available after reload');
  await p.click('#continueGame');await p.waitForTimeout(400);
  ok(await ev(p,(d)=>gameState.date.year===d.year&&gameState.date.month===d.month,saved),'reload and continue keeps the saved date',JSON.stringify(saved));
  ok(await ev(p,()=>document.querySelector('.wf-screen.active')?.id)==='gameScreen','continue opens the game screen');
  /* zoom out to the whole world and back: no errors */
  await ev(p,()=>{for(let i=0;i<20;i++)zoom(1.33)});const w=await ev(p,()=>({w:mapView.w,max:wfMaxViewWidth()}));ok(w.w>=w.max*0.99&&w.w>250,'map zooms out to the widest whole-world view the screen allows',w.w.toFixed(0)+' of '+w.max.toFixed(0));
  await ev(p,()=>{for(let i=0;i<20;i++)zoom(.75)});
  /* save slot round trip */
  await ev(p,async()=>{await saveToSlot(2)});const before=await ev(p,()=>gameState.date.turn);
  await ev(p,()=>{wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});if(!$('eventSequence').hidden)wfAncientDismissEvents()});
  await ev(p,async()=>{await loadFromSlot(2)});await p.waitForTimeout(200);
  ok(await ev(p,()=>gameState.date.turn)===before,'save slot 2 saves and loads the campaign');
  ok(errs.length===0,'no page or console errors in a new campaign',errs.join(' | ').slice(0,300));
  await ctx.close()}

 /* ---------- A real Milestone 5 save ---------- */
 const m5raw=fs.readFileSync(saveFile,'utf8'),m5=JSON.parse(m5raw);
 {const {ctx,p,errs}=await fresh();
  await p.goto(url);await ev(p,([k,r])=>localStorage.setItem(k,r),[KEY,m5raw]);await p.reload();await p.waitForTimeout(700);
  ok(!await ev(p,()=>$('continueGame').disabled),'M5 save: Continue is offered');
  await p.click('#continueGame');await p.waitForTimeout(400);
  const st=await ev(p,()=>({era:gameState.campaign?.era,y:gameState.date.year,m:gameState.date.month,player:gameState.playerNation,orders:gameState.pendingOrders.length,grain:gameState.nations[gameState.playerNation].economy?.grain}));
  ok(st.era==='ancient'&&st.y===m5.date.year&&st.m===m5.date.month&&st.player===m5.playerNation,'M5 save loads with its date and city',JSON.stringify(st));
  ok(st.orders===m5.pendingOrders.length,'M5 save keeps its queued orders',String(st.orders));
  await ev(p,()=>{wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true})});await p.waitForTimeout(200);await ev(p,()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents()});
  const after=await ev(p,()=>gameState.date.month);
  ok(after===(m5.date.month+1)%12,'M5 save plays one month',m5.date.month+' -> '+after);
  await ev(p,()=>persist());const again=JSON.parse(await ev(p,k=>localStorage.getItem(k),KEY));
  ok(again.date.month===after&&again.campaign?.era==='ancient','M5 save saves again after a month');
  const rec=await ev(p,()=>localStorage.getItem('worldforge-recovery-v6'));ok(!!rec,'previous save kept as the recovery copy');
  ok(errs.length===0,'no errors loading and playing the M5 save',errs.join(' | ').slice(0,300));
  await ctx.close()}

 /* ---------- Load Game from a save file, and old 1914 saves are refused politely ---------- */
 {const {ctx,p,errs}=await fresh();
  await p.goto(url);await p.waitForTimeout(500);
  await p.setInputFiles('#saveFileInput',saveFile);await p.waitForTimeout(500);
  ok(await ev(p,()=>document.querySelector('.wf-screen.active')?.id==='gameScreen'&&gameState.playerNation==='LAG'),'Load Game opens an M5 save file');
  let msg=null;p.once('dialog',d=>{msg=d.message();d.dismiss()});
  const old1914=JSON.stringify({schemaVersion:1,date:{year:1914,month:6,turn:1},playerNation:'GBR',nations:{GBR:{id:'GBR'}},provinces:{},ui:{},map:{view:{x:0,y:0,w:1000,h:520},provinceAdjacency:{}},divisions:[],treaties:[],pendingOrders:[],chronicle:[]});
  await p.setInputFiles('#saveFileInput',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(old1914)});await p.waitForTimeout(300);
  ok(msg&&/removed/.test(msg)&&await ev(p,()=>gameState.playerNation)==='LAG','an old 1914 save is refused with a message and the campaign is untouched',msg||'no message');
  ok(errs.length===0,'no errors loading save files',errs.join(' | ').slice(0,300));
  await ctx.close()}

 /* ---------- IndexedDB copy restores when local storage was cleared ---------- */
 {const {ctx,p,errs}=await fresh();
  await p.goto(url);await ev(p,([k,r])=>localStorage.setItem(k,r),[KEY,m5raw]);await p.reload();await p.waitForTimeout(600);
  await p.click('#continueGame');await p.waitForTimeout(300);await ev(p,()=>persist());await p.waitForTimeout(300);
  await ev(p,()=>localStorage.clear());await p.reload();await p.waitForTimeout(900);
  ok(!await ev(p,()=>$('continueGame').disabled)&&await ev(p,()=>gameState.playerNation)==='LAG','the IndexedDB copy restores the campaign when local storage is empty');
  ok(errs.length===0,'no errors restoring from IndexedDB',errs.join(' | ').slice(0,300));
  await ctx.close()}

 if(process.env.WF_M6_STAGE3!=='0'){
 /* ---------- Stage 3 parser fixes ---------- */
 const {ctx,p,errs}=await fresh();
 await p.goto(url);await p.waitForTimeout(500);
 await p.click('#newGame');await p.click('#modeCountry');await p.click('[data-scenario="sumer"]');await p.click('#reviewCampaign');await p.click('#startCampaign');await p.waitForTimeout(400);
 const und=t=>ev(p,t=>{const r=wfAncientUnderstand(t,gameState);return {types:r.orders.map(o=>o.type),labels:r.orders.map(o=>o.label||''),expl:r.orders.map(o=>o.explanation||'').join(' '),q:r.question,choices:(r.choices||[]).map(c=>c.label),offers:(r.offers||[]).map(c=>c.label)}},t);
 /* 1: pleasing the city god asks one question with costed choices, never picks silently */
 for(const t of ['Make Ningirsu glad','Please Ningirsu','Honour Ningirsu','Win the favour of Ningirsu','Worship Ningirsu','Appease Ningirsu']){
  const r=await und(t),cj=r.choices.join(' | ');
  ok(r.types.length===0&&!!r.q&&r.choices.length===3&&/Offerings to Ningirsu \(small\)/.test(cj)&&/Festival for Ningirsu/.test(cj)&&/Temple works/.test(cj),'"'+t+'" asks one question: offerings, festival or temple works',r.q+' :: '+cj);
  ok(r.choices.length===3&&r.choices.every(c=>/\d+ (grain|labour|silver)/.test(c)),'"'+t+'" choices show their cost');
 }
 const off=await und('Make offerings to Ningirsu');ok(off.types.length===1&&off.types[0]==='custom_action'&&!off.q,'"Make offerings to Ningirsu" still makes one order straight away',JSON.stringify(off.types));
 const tw=await und('Build a temple for Ningirsu');ok(tw.types.length===1&&tw.types[0]==='build_temple','"Build a temple for Ningirsu" is still temple works',JSON.stringify(tw.types));
 /* tapping a choice in the plan card drafts that order */
 await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','Make Ningirsu glad');await p.click('#wfCommandSend');await p.waitForTimeout(250);
 ok(await p.locator('[data-plan-choice]').count()===3,'plan card shows three choices for "Make Ningirsu glad"');
 await p.locator('[data-plan-choice]').nth(1).click();await p.waitForTimeout(250);
 ok(await ev(p,()=>WFAncientPlan.orders.some(o=>o.type==='custom_action'&&/Festival for Ningirsu/.test(o.title))),'tapping "Festival for Ningirsu" drafts the festival');
 await ev(p,()=>{WFAncientPlan=null;closeContextPanel()});
 /* 2: grain stores never release the levy or make a diplomatic offer by themselves */
 for(const t of ['Increase grain stores','Build up our grain reserves','Fill the granaries','Grow the economy']){
  const r=await und(t);
  ok(!r.types.includes('release_levy')&&!r.types.includes('propose_treaty'),'"'+t+'" does not release the levy or offer a deal by itself',JSON.stringify(r.types));
 }
 const g=await und('Increase grain stores');
 ok(g.types.includes('improve_harvest')&&g.types.includes('set_policy'),'"Increase grain stores" keeps field work and the 3-month grain reserve',JSON.stringify(g.types));
 ok(g.offers.some(o=>/release .* levy/i.test(o)&&/grain a month/.test(o)&&/strength/.test(o))&&g.offers.some(o=>/trade agreement/.test(o)&&/silver a month/.test(o)),'"Increase grain stores" offers the levy and a trade deal as tappable choices with numbers',g.offers.join(' | '));
 const ec=await und('Grow the economy');ok(ec.offers.some(o=>/trade agreement/.test(o)),'"Grow the economy" offers the trade deal instead of queuing it',ec.offers.join(' | '));
 await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','Increase grain stores');await p.click('#ancientTranslate');await p.waitForTimeout(250);
 const n0=await ev(p,()=>WFAncientPlan.orders.length);
 ok(await p.locator('[data-plan-offer]').count()===2,'plan card shows the two offers as buttons');
 await p.locator('[data-plan-offer]').first().click();await p.waitForTimeout(250);
 ok(await ev(p,()=>WFAncientPlan.orders.some(o=>o.type==='release_levy'))&&await ev(p,()=>WFAncientPlan.orders.length)===n0+1,'tapping the levy offer adds "release levy" to the plan');
 ok(await p.locator('[data-plan-offer]').count()===1,'the tapped offer leaves the list; the other stays');
 await ev(p,()=>{WFAncientPlan=null;closeContextPanel()});
 /* 3: ziggurat */
 const z=await und('Build a great ziggurat');
 ok(z.types.length===1&&z.types[0]==='build_temple','"Build a great ziggurat" becomes temple works',JSON.stringify(z.types));
 ok(z.labels[0]==='Temple works (temple on a raised platform)','ziggurat label says temple on a raised platform',z.labels.join(' '));
 ok(/about 400 years later \(Ur-Nammu of Ur, c\. 2100 BCE\)/.test(z.expl)&&/raised platforms/.test(z.expl),'ziggurat note gives the Ur-Nammu date',z.expl);
 ok(!/Attested/i.test(z.expl),'ziggurat is not labelled as attested');
 await p.evaluate(async()=>{if(gameState.ui.activePanel!=='actions'){openContextPanel('actions');await new Promise(r=>setTimeout(r,300))}});await p.fill('#ancientPrompt','Build a great ziggurat');await p.click('#ancientTranslate');await p.waitForTimeout(250);
 ok(/Ur-Nammu of Ur, c\. 2100 BCE/.test(await p.textContent('#contextContent')),'the plan card shows the ziggurat note');await ev(p,()=>{WFAncientPlan=null;closeContextPanel()});
 const tag=await ev(p,()=>wfAncientHistoryTag({title:'A great ziggurat for Ningirsu'}));ok(tag.attested===false&&/Ur-Nammu/.test(tag.text),'history tag: ziggurat is not in the attested list',JSON.stringify(tag));
 const zEff=await ev(p,()=>{const a=wfAncientUnderstand('Build a great ziggurat',gameState).orders[0],b=wfAncientUnderstand('Build temple works',gameState).orders[0],c=wfAncientUnderstand('Build a grand ziggurat',gameState).orders[0];
  const s1=structuredClone(gameState),s2=structuredClone(gameState);const r1=resolveTurn(s1,[a]),r2=resolveTurn(s2,[b]);const k=x=>JSON.stringify({e:x.nations.LAG.economy,st:x.nations.LAG.stats});return {same:k(r1)===k(r2),c:c?.type,scale:[a.scale,b.scale]}});
 ok(zEff.same&&zEff.c==='build_temple','"great" or "grand" ziggurat has exactly the effect of ordinary temple works',JSON.stringify(zEff));
 ok(errs.length===0,'no errors in the parser checks',errs.join(' | ').slice(0,300));
 await ctx.close();
 }
 await b.close();
 console.log(`\nM6 checks (${dev}): ${pass} passed, ${fail} failed`);
 process.exit(fail?1:0);
})();
