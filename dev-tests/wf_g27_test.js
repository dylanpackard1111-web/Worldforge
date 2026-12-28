// G27 (Pax "See the world on <date>"): a small map record each month (last 36 kept); event cards and the Chronicle can show the map as it was.
// Nothing is saved while you look, and the real state comes back when you leave or advance.
// Run: node dev-tests/wf_g27_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('COR');gameState.worldState.randomSeed=7;enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents();
 const noLog=!wfAncientMapThenPickHtml();wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();if(!$('eventSequence').hidden)wfAncientDismissEvents();wfAncientSetStep({kind:'custom',n:2,unit:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();
 const L=gameState.mapLog||[];return {noLog,n:L.length,size:Math.max(...L.map(x=>JSON.stringify(x).length)),keys:L[0]&&Object.keys(L[0]).join(',')}});
ok(r.noLog,'a new game has no past maps to show yet',JSON.stringify(r));
ok(r.n===3&&r.n===3&&r.keys==='turn,date,n,pr,d','each month leaves a small map record',JSON.stringify(r));
ok(r.size<1500,'a record is small (under 1.5 KB)',r.size);
r=await p.evaluate(()=>{const pb=gameState.ui.eventPlayback,i=pb.events.findIndex(e=>e.type!=='summary'&&!['brief','review','before'].includes(e.type)&&e.date);wfAncientShowEvent(i);const btn=document.querySelector('#eventCopy [data-map-then]');return {txt:btn?.textContent,turn:btn?.dataset.mapThen,ev:pb.events[i].date}});
ok(/^🗺 See the map at the end of \w+ 431 BCE$/.test(r.txt||''),'an event card offers the map at the end of its month',JSON.stringify(r));
r=await p.evaluate(()=>{const before=JSON.stringify(gameState),saved=localStorage.getItem('worldforge-country-1914');const x=gameState.mapLog.find(z=>z.turn===Number(document.querySelector('#eventCopy [data-map-then]').dataset.mapThen));gameState.nations.ATH.economy.levy=99;gameState.nations.SPA.diplomacy.atWarWith=[];renderMap();renderLedger();const now=JSON.stringify(gameState);
 document.querySelector('#eventCopy [data-map-then]').click();const view={cls:document.body.classList.contains('wf-map-then'),bar:$('wfMapThen')?.textContent||'',lv:gameState.nations.ATH.economy.levy,snapLv:x.n.ATH.l,war:gameState.nations.SPA.diplomacy.atWarWith.slice()};
 persist();const savedAfter=localStorage.getItem('worldforge-country-1914');$('wfMapThenBack').click();const A=JSON.parse(now),B=JSON.parse(JSON.stringify(gameState));const diff=Object.keys(A).filter(k=>JSON.stringify(A[k])!==JSON.stringify(B[k]));const dd=(A.divisions||[]).map((d,i)=>[JSON.stringify(d),JSON.stringify(B.divisions[i])]).filter(x=>x[0]!==x[1]).slice(0,2);diff.push(dd);return {diff,view,unsaved:saved===savedAfter,restored:/* the highlight of the closed event card is not part of the game's state */(()=>{const C=JSON.parse(JSON.stringify(gameState));C.ui.highlightedProvinceId=A.ui.highlightedProvinceId=null;return JSON.stringify(C)===JSON.stringify(A)})(),gone:!$('wfMapThen')&&!document.body.classList.contains('wf-map-then')}});
ok(r.view.cls&&/The world at the end of \w+ 431 BCE/.test(r.view.bar),'the map switches to that month, with a banner',JSON.stringify(r.view));
ok(r.view.lv!==99&&r.view.war.includes('ATH'),'the map shows that month\'s levies and wars',JSON.stringify(r.view));
ok(r.unsaved,'nothing is saved while you look at the past',String(r.unsaved));
ok(r.restored&&r.gone,'"Back to today" brings back the exact current state',JSON.stringify(r));
r=await p.evaluate(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents();const t0=gameState.date.turn;wfAncientMapThenShow(gameState.mapLog[0].turn);wfAncientSetStep({kind:'month'});wfAncientAdvance({force:true});wfAncientStopAuto();return {t:gameState.date.turn-t0,lv:gameState.nations.ATH.economy.levy,viewing:!!window.WFAncientMapThen}});
ok(r.t===1&&!r.viewing&&r.lv>=50,'advancing time while looking goes back to today first and moves on from there',JSON.stringify(r));
r=await p.evaluate(async()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents();openContextPanel('history');await new Promise(r=>setTimeout(r,100));const sel=$('wfMapThenPick');const n=sel?sel.options.length-1:0;sel.value=sel.options[sel.options.length-1].value;sel.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,100));
 const out={n,viewing:!!window.WFAncientMapThen,panel:$('contextPanel').classList.contains('open'),bar:$('wfMapThen')?.textContent};wfAncientMapThenExit();return out});
ok(r.n>=3&&r.viewing&&!r.panel&&/April 431 BCE|May 431 BCE/.test(r.bar),'the Chronicle lists past months and shows the one you pick',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG27 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
