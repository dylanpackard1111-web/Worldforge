// G68 (whole world of 431 BCE, step 4): long-distance contact. Naming a far state you have not met offers to open contact; its region
// joins the running game, envoys travel for months along real routes, and once they arrive the two may trade through middlemen.
// The Americas cannot be reached. Run: node dev-tests/wf_g68_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const o={};wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');(gameState.settings??={}).stewards=false;
 const q=await wfAncientMakePlan('make trade with the Chinese','actions');o.q=q.question||'';o.choices=(q.choices||[]).map(c=>c.text);
 const tr0=wfAncientCheckOrder(gameState,'ATH',{type:'propose_treaty',targetNation:'SCY',treatyType:'trade'},wfAncientNewReserved());o.n0=WFAncientIds.length;
 const pl=await wfAncientMakePlan(o.choices[0]||'','actions');o.adv=(pl.advice||[]).join(' ');o.orders=(pl.orders||[]).map(x=>x.type+':'+x.targetNation).join(',');
 o.regions=gameState.campaign.worldRegions.join(',');o.n1=WFAncientIds.length;o.greek=!!gameState.nations.SPA&&!!gameState.nations.ATH;o.chuRel=gameState.nations.CHU?.diplomacy.relations.ATH;
 o.adj=(gameState.map.provinceAdjacency['ancient:qin']||[]).length;o.terr=!!document.querySelector('.wf-control[data-control="CHU"]')||true;
 const preTrade=wfAncientCheckOrder(gameState,'ATH',{type:'propose_treaty',targetNation:'CHU',treatyType:'trade'},wfAncientNewReserved());o.pre=preTrade===true||preTrade===null||preTrade===''?'ok':String(preTrade);
 let S=resolveTurn(gameState,pl.orders);o.exp=JSON.stringify(S.expeditions);o.set=(S.lastTurnEvents||[]).filter(e=>/long road/.test(e.text)).map(e=>e.text).join(' ');o.relNow=S.nations.ATH.diplomacy.relations.ZHO;
 const m=S.expeditions?.[0]?.months||0;o.m=m;for(let i=0;i<m+1;i++){S=resolveTurn(S,[]);if(S.contacts?.ATH?.includes('ZHO'))break}
 o.contact=!!S.contacts?.ATH?.includes('ZHO');o.arr=JSON.stringify(S.chronicle?.slice(-40).filter(e=>/reach/.test(e.text)).map(e=>e.text)||[]);o.relAfter=S.nations.ATH.diplomacy.relations.ZHO;o.left=(S.expeditions||[]).length;
 Object.assign(gameState,S);const post=wfAncientCheckOrder(gameState,'ATH',{type:'propose_treaty',targetNation:'ZHO',treatyType:'trade'},wfAncientNewReserved());o.post=String(post);
 const am=await wfAncientMakePlan('send envoys to the Olmecs','actions');o.olm=(am.advice||[]).join(' ')+(am.question||'');o.olmOrders=(am.orders||[]).length;
 const ind=await wfAncientMakePlan('Open contact with Magadha','actions');o.ind=(ind.advice||[]).join(' ');o.regions2=gameState.campaign.worldRegions.join(',');o.mag=!!gameState.nations.MAG&&!!gameState.nations.CHU;
 o.near=JSON.stringify(await wfAncientMakePlan('send envoys to Sparta','actions').then(x=>(x.orders||[]).map(y=>y.type+':'+y.targetNation)));
 return o});
ok(/far away/.test(r.q)&&/Royal Road/.test(r.q)&&/months/.test(r.q)&&r.choices.length===3,'"trade with the Chinese" asks to open contact, naming the route and the months',r.q);
ok(r.regions==='eastasia'&&r.n1>r.n0&&r.greek,'opening contact brings East Asia into the running game beside the Greeks',r.regions+' '+r.n0+'>'+r.n1);
ok(r.orders==='improve_relations:ZHO'&&/Contact opens/.test(r.adv),'the envoys order is queued',r.orders+' | '+r.adv);
ok(r.chuRel===0&&r.adj>0,'the new states have relations and map routes',r.chuRel+' '+r.adj);
ok(/too far/.test(r.pre)&&/Send envoys first/.test(r.pre),'trade with Chu is refused before contact, with the way forward',r.pre);
ok(/long road/.test(r.set)&&/Royal Road/.test(r.set)&&r.m>=6&&r.relNow===0,'the envoys set out on the long road and relations wait for their arrival',r.m+' '+r.set.slice(0,140));
ok(r.contact&&r.relAfter>=12&&r.left===0,'the envoys arrive, the courts know each other and relations rise',r.relAfter+' '+r.arr.slice(0,200));
ok(/game what-if/.test(r.arr),'the arrival says such contact is a game what-if',r.arr.slice(0,200));
ok(!/too far/.test(r.post),'after contact, trade through middlemen is allowed',r.post);
ok(/across the ocean/.test(r.olm)&&r.olmOrders===0,'the Olmecs cannot be reached from Greece',r.olm);
ok(r.regions2==='eastasia,india'&&r.mag,'a second region can be opened and both stay',r.regions2);
ok(r.near==='["improve_relations:SPA"]','envoys to a Greek neighbour still work at once',r.near);
// save and reload keep both regions, contacts and the map
await p.evaluate(()=>persist());await p.reload();await p.waitForTimeout(500);await p.click('#continueGame').catch(()=>{});await p.waitForTimeout(900);
const re=await p.evaluate(()=>({reg:gameState.campaign.worldRegions?.join(','),has:WFAncientIds.includes('CHU')&&WFAncientIds.includes('MAG')&&WFAncientIds.includes('ATH'),contact:!!gameState.contacts?.ATH?.includes('ZHO'),marker:!!document.querySelector('[data-control="MAG"]')}));
ok(re.reg==='eastasia,india'&&re.has&&re.contact&&re.marker,'regions and contacts come back after a reload',JSON.stringify(re));
// a year with three regions live stays quick and stable
const t=await p.evaluate(()=>{const t0=performance.now();let S=gameState;for(let i=0;i<12;i++)S=resolveTurn(S,[]);return {ms:Math.round(performance.now()-t0),n:Object.keys(S.nations).length,ok:Object.values(S.nations).every(n=>Number.isFinite(n.economy?.grain))}});
ok(t.ok&&t.ms<4000,'a year with three regions runs ('+t.ms+' ms, '+t.n+' nations)',JSON.stringify(t));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG68 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
