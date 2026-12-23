/* WorldForge Milestone 9 checks: rival news is tagged on the map beside each city while "Elsewhere in Sumer" shows.
   Usage: node wf_m9_test.js path/to/index.html ["iPhone 13"|...] */
const {chromium,devices}=require('playwright');
const {pathToFileURL}=require('url'),path=require('path');
const file=process.argv[2]||path.join(__dirname,'..','index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,d='')=>{if(c){pass++;console.log('PASS',m,d)}else{fail++;console.log('FAIL',m,d)}};
(async()=>{
 const b=await chromium.launch();const p=await (await b.newContext({...devices[dev]})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const ev=(f,a)=>p.evaluate(f,a);
 await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForTimeout(500);
 let tested=0;
 for(const seed of [11,7,250001]){
  const r=await ev(sd=>{gameState.settings={difficulty:'standard'};wfAncientCreateCampaign('UMM');gameState.worldState.randomSeed=sd;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents();wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();const pb=gameState.ui.eventPlayback,i=pb.events.findIndex(e=>e.type==='summary');if(i>=0)wfAncientShowEvent(i);return {i,pins:pb.events[i]?.pins||[]}},seed);
  if(r.i<0)continue;tested++;
  await p.waitForTimeout(1100);
  const m=await ev(()=>{const hit=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;const pins=[...document.querySelectorAll('#worldMap .wf-news-pin')],vis=pins.filter(x=>x.getAttribute('visibility')!=='hidden').map(x=>x.querySelector('rect').getBoundingClientRect());
   const labels=[...document.querySelectorAll('#worldMap .ancient-map-city text')].filter(t=>t.getAttribute('visibility')!=='hidden').map(t=>t.getBoundingClientRect());
   return {n:pins.length,vis:vis.length,cover:vis.some(v=>labels.some(l=>hit(v,l))),self:vis.some((v,i)=>vis.some((w,j)=>i<j&&hit(v,w))),copy:$('eventCopy').textContent}});
  ok(r.pins.length>=1&&r.pins.length<=5&&m.n===r.pins.length,`seed ${seed}: "Elsewhere in Sumer" tags up to 5 cities on the map`,`${m.n} tags, ${m.vis} shown`);
  ok(m.vis>=1&&!m.cover&&!m.self,`seed ${seed}: no tag covers a city name or another tag`);
  ok(/tagged on the map/.test(m.copy)&&/tagged on the map\.\s*(?!\s|Read everything)\S/.test(m.copy)&&!/As a list/.test(m.copy),`seed ${seed}: the card says the news is on the map and shows the list (G222)`);
  ok(await ev(()=>{wfAncientDismissEvents();return document.querySelectorAll('#worldMap .wf-news-pin').length===0}),`seed ${seed}: the tags go when playback closes`);
 }
 ok(tested>=2,'at least two seeds produced news elsewhere',String(tested));
 /* routine field work ranks below diplomacy */
 ok(await ev(()=>{const d={...gameState.date},mk=(t,id,txt)=>({date:d,type:t,text:txt,nationId:id,provinceId:wfHome(id),actors:[id]});const pins=wfAncientNewsPins([mk('economy','KIS','Kish organises field work.'),mk('economy','NIP','Nippur organises field work.'),mk('economy','ADA','Adab organises field work.'),mk('economy','SHU','Shuruppak organises field work.'),mk('economy','ERI','Eridu organises field work.'),mk('diplomacy','UR','Ur sends gifts to Lagash.')]);return pins.length===5&&pins[0].id==='UR'&&pins[0].text==='gifts to Lagash'}),'diplomatic news is tagged before routine field work, and tags drop the city name and "sends"');
 ok(errs.length===0,'no page errors',errs.join(' | ').slice(0,300));
 console.log(`\nM9 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
