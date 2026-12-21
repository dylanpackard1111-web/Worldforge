// G22 (Pax "Jump to next major event"): a time step that stops at the first major event anywhere (war, peace, surrender, revolt,
// a ruler's death, a historical event or a natural disaster), not only at things that need the player's answer.
// Run: node dev-tests/wf_g22_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const start=(sc,who,seed)=>p.evaluate(([sc,who,seed])=>{localStorage.clear();wfAncientUseScenario(sc);gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign(who);gameState.worldState.randomSeed=seed;enterGameplay();gameState.ui.guideOff=true;if(!$('eventSequence').hidden)wfAncientDismissEvents()},[sc,who,seed]);
await start('sumer','UR',5);
let r=await p.evaluate(async()=>{$('wfStepChip')?.click();await new Promise(r=>setTimeout(r,100));const btn=document.querySelector('[data-step="major"]');const txt=btn?.textContent;btn?.click();await new Promise(r=>setTimeout(r,100));return {txt,kind:wfAncientStep().kind,label:wfAncientStepLabel(),plan:wfAncientJumpPlan(wfAncientStep())}});
ok(r.txt==='Until the next major event'&&r.kind==='major','the time menu offers "Until the next major event"',JSON.stringify(r));
ok(r.label==='until the next major event'&&r.plan.count===36&&r.plan.major,'the step runs up to 36 months and is labelled',JSON.stringify(r));
r=await p.evaluate(()=>[wfAncientMajorStop([{type:'diplomacy',text:'Ur sends gifts to Eridu.'},{type:'harvest',text:'x'},{type:'economy',text:'y'}],gameState),wfAncientMajorStop([{type:'trade',text:'a'},{type:'war',text:'Umma declares war on Lagash. More.',nationId:'UMM',actors:['UMM','LAG']}],gameState)]);
ok(r[0]===null,'gifts, harvests and field work never stop the jump',JSON.stringify(r[0]));
ok(r[1]?.text==='Major event: Umma declares war on Lagash'&&r[1].kind==='major','a war between two other cities stops it, with a headline',JSON.stringify(r[1]));
r=await p.evaluate(()=>{const t0=gameState.date.turn;wfAncientSetStep({kind:'major'});wfAncientAdvance({force:true});wfAncientStopAuto();const ev=gameState.ui.eventPlayback.events,card=ev[ev.length-1];return {months:gameState.date.turn-t0,stop:card.stop||null,jump:gameState.ui.jump,last:(gameState.lastTurnEvents||[]).filter(e=>e.major||['war','peace','surrender','revolt'].includes(e.type)).map(e=>e.type)}});
ok(r.months>=1&&r.months<36&&r.stop&&/^Major event: /.test(r.stop.text)&&r.last.length>0,'in a Sumer game the jump ends early on a major event',JSON.stringify(r));
ok(r.jump===null,'the jump does not resume by itself after the stop',JSON.stringify(r.jump));
r=await p.evaluate(()=>{if(!$('eventSequence').hidden)wfAncientDismissEvents();return document.body.textContent.includes('Major event:')});
await start('greece','COR',3);
r=await p.evaluate(()=>{let S=gameState;const found=[];for(let i=0;i<40;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])if(e.major)found.push(e.headline||e.text.slice(0,60))}return found});
ok(r.some(x=>/plague/i.test(x)),'the plague of 430 is marked as a major event',JSON.stringify(r).slice(0,400));
r=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.COR.heir={name:'Aristeus',since:0};const ev=[];WF_ANCIENT.polities.COR.noSuccession=false;const R=WF_ANCIENT_RULER,b=R.base;R.base=1;try{wfAncientSuccession(s,(t,n,pr,ty,a,x)=>ev.push({t,n,x}),()=>true)}finally{R.base=b}return ev.find(e=>e.n==='COR')||null});
ok(r&&/Aristeus succeeds/.test(r.x?.headline||'')&&r.x?.major,'a ruler\'s death is a major event, and its headline names the named heir',JSON.stringify(r).slice(0,300));
r=await p.evaluate(()=>{const s=structuredClone(gameState);const ev=[];const N=WF_ANCIENT_NATURE,keep={...N};for(const k of Object.keys(N))if(/Chance$/.test(k))N[k]=1;try{wfAncientNatureEvents(s,(t,n,pr,ty,a,x)=>ev.push({ty,x}),(u,pp)=>u<pp)}finally{Object.assign(N,keep)}return ev.map(e=>!!e.x?.major)});
ok(r.length>0&&r.every(Boolean),'natural disasters are major events',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG22 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
