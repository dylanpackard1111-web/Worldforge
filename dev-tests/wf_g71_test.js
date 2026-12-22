// G71: the whole world at once. With every region open (82 states and peoples), three years run quickly with sound numbers, and
// peoples speak in the plural through their chiefs ("Illyrians declare war ... their chiefs seek"), while states keep "declares ... its ruler".
// Run: node dev-tests/wf_g71_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');(gameState.settings??={}).stewards=false;for(const k of Object.keys(WF_ANCIENT.worldRegions))wfAncientOpenRegion(k);
 const n=Object.keys(gameState.nations).length;let S=gameState;const t0=performance.now(),wars=[];for(let i=0;i<36;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])if(/ declares? war on /.test(e.text))wars.push(e.text)}
 const bad=[];for(const [id,x] of Object.entries(S.nations))for(const k of ['grain','silver','population','levy'])if(!Number.isFinite(Number(x.economy?.[k])))bad.push(id+'.'+k);
 const g={ill:wfWorldPlural('ILL'),zap:wfWorldPlural('ZAP'),ath:wfWorldPlural('ATH'),kus:wfWorldPlural('KUS'),per:wfWorldPlural('PER'),irish:wfWorldPlural('IRI'),
  people:wfWorldTheir('ILL','its ruler seeks hegemony over X'),state:wfWorldTheir('CHU','its ruler seeks hegemony over X'),one:wfWorldTheir('PAR','its ruler seeks hegemony over X')};
 return {n,ms:Math.round(performance.now()-t0),bad,wars,g,ids:Object.keys(WF_ANCIENT.polities).filter(id=>WF_ANCIENT.polities[id].world).slice(0,200)}});
ok(r.n>=80,'every region opens at once ('+r.n+' states and peoples)');
ok(!r.bad.length,'three years later every economy has sound numbers',r.bad.join(','));
ok(r.ms<20000,'three years with the whole world take '+r.ms+' ms');
ok(r.g.ill&&!r.g.ath&&!r.g.kus&&!r.g.per,'Illyrians are plural; Athens, Kush and Persia are not',JSON.stringify(r.g));
ok(r.g.people==='their chiefs seek hegemony over X'&&r.g.state==='its ruler seeks hegemony over X','peoples act through their chiefs; states through their ruler',JSON.stringify(r.g));
ok(!r.wars.some(t=>/^(Illyrians|Pannonian peoples|Rong and Di peoples|Iron Age Irish|Zapotecs of Monte Albán) declares /.test(t)||/peoples? declares /.test(t)),'no "peoples declares" in war news',r.wars.filter(t=>/declares/.test(t)).slice(0,3).join(' | '));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG71 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
