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
 ok(src.length<800*1024,'file is under 800 KB',(src.length/1024).toFixed(0)+' KB');
 const stripped=src.split(KEY).join('');
 ok(!/1914/.test(stripped),'no "1914" left except the kept save key',(stripped.match(/.{0,40}1914.{0,40}/)||[''])[0]);
 for(const w of ['George V','PLAYABLE','MAJOR','Cliopatria','FEATURE_FLAGS','July Crisis','Natural Earth','admin1Features','WF_OFFLINE_GEO_COUNTRIES'])ok(!src.includes(w),'no "'+w+'" in the file');
 ok((src.match(/window\.WF_TERRAIN_IMAGE=/g)||[]).length===1,'terrain image embedded once');
 for(const k of ['"worldforge-country-1914"','"worldforge-recovery-v6"','"worldforge-slot-"','"WorldForgeVerticalSlice"'])ok(src.includes(k),'save name kept: '+k);
 ok(!/gpt-5\.4-nano/.test(src),'gpt-5.4-nano no longer suggested');
 ok(/WF_ANCIENT_MODEL_SUGGESTIONS=\["gpt-5\.4-mini"/.test(src),'gpt-5.4-mini suggested first');
 ok(!/file:\/\/|http:\/\/(?!www\.w3\.org)/.test(src),'no file:// or plain http:// addresses (works from https)');

 /* ---------- New campaign: load, start, a year, save, reload, continue ---------- */
 {const {ctx,p,errs}=await fresh();
  await p.goto(url);await p.waitForTimeout(600);
  ok(await ev(p,()=>document.querySelector('.wf-screen.active')?.id)==='mainMenu','opens on the main menu');
  await p.click('#newGame');await p.click('#reviewCampaign');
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
  await ev(p,()=>{for(let i=0;i<20;i++)zoom(1.33)});const w=await ev(p,()=>mapView.w);ok(w>300,'map zooms out towards the whole world',w.toFixed(0));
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
 await p.click('#newGame');await p.click('#reviewCampaign');await p.click('#startCampaign');await p.waitForTimeout(400);
 const und=t=>ev(p,t=>{const r=wfAncientUnderstand(t,gameState);return {types:r.orders.map(o=>o.type),labels:r.orders.map(o=>o.label||''),q:r.question?{text:r.question.text||r.question.prompt||'',choices:(r.question.choices||r.question.options||[]).map(c=>c.label||c.text||String(c))}:null,notes:JSON.stringify(r).slice(0,4000)}},t);
 /* 1: pleasing the city god asks one question with costed choices, never picks silently */
 for(const t of ['Make Ningirsu glad','Please Ningirsu','Honour Ningirsu','Win the favour of Ningirsu','Worship Ningirsu']){
  const r=await und(t);
  ok(r.types.length===0&&r.q&&r.q.choices.length===3&&/offering/i.test(r.q.choices.join(' '))&&/festival/i.test(r.q.choices.join(' '))&&/temple/i.test(r.q.choices.join(' ')),'"'+t+'" asks one question: offerings, festival or temple works',JSON.stringify(r.q));
  ok(r.q&&r.q.choices.every(c=>/\d/.test(c)),'"'+t+'" choices show their cost',JSON.stringify(r.q&&r.q.choices));
 }
 const off=await und('Make offerings to Ningirsu');ok(off.types.length===1,'"Make offerings to Ningirsu" still makes one order',JSON.stringify(off.types));
 /* 2: grain stores never release the levy or make a diplomatic offer by themselves */
 for(const t of ['Increase grain stores','Build up our grain reserves','Grow the economy']){
  const r=await und(t);
  ok(!r.types.includes('release_levy')&&!r.types.includes('propose_trade')&&!r.types.some(x=>/treaty|trade_deal|propose/.test(x)),'"'+t+'" does not release the levy or offer a deal by itself',JSON.stringify(r.types));
 }
 const g=await und('Increase grain stores');
 ok(g.types.includes('improve_harvest')||g.types.includes('set_policy')||g.types.length>0,'"Increase grain stores" still gives grain orders',JSON.stringify(g.types));
 ok(/levy/i.test(g.notes)&&/trade/i.test(g.notes),'"Increase grain stores" offers the levy and trade ideas as choices');
 /* 3: ziggurat */
 const z=await und('Build a great ziggurat');
 ok(z.types.length===1&&z.types[0]==='build_temple','"Build a great ziggurat" becomes temple works',JSON.stringify(z.types));
 ok(/raised platform/i.test(z.labels.join(' ')),'ziggurat label says temple on a raised platform',z.labels.join(' '));
 ok(/Ur-Nammu/.test(z.notes)&&/2100 BCE/.test(z.notes),'ziggurat note gives the Ur-Nammu date');
 ok(!/attested/i.test(z.notes)||/not attested|later/i.test(z.notes),'ziggurat is not labelled as attested for 2500 BCE');
 const zEff=await ev(p,()=>{const a=wfAncientUnderstand('Build a great ziggurat',gameState).orders[0],b=wfAncientUnderstand('Build temple works',gameState).orders[0];return {a:JSON.stringify(wfAncientOrderCost(a,gameState.playerNation)),b:JSON.stringify(wfAncientOrderCost(b,gameState.playerNation)),sa:a?.scale||null,sb:b?.scale||null}});
 ok(zEff.a===zEff.b&&zEff.sa===zEff.sb,'"great" ziggurat costs and works the same as ordinary temple works',JSON.stringify(zEff));
 ok(errs.length===0,'no errors in the parser checks',errs.join(' | ').slice(0,300));
 await ctx.close();
 }
 await b.close();
 console.log(`\nM6 checks (${dev}): ${pass} passed, ${fail} failed`);
 process.exit(fail?1:0);
})();
