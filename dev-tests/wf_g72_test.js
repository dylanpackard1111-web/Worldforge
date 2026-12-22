// G72: the limits of the ancient world for world campaigns. Openings say where Greece lies; nothing crosses the oceans; armies only
// fight within reach; only peoples with a known war fleet build warships. Run: node dev-tests/wf_g72_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');const o={},C=(a,x)=>{const v=wfAncientCheckOrder(gameState,a,x,wfAncientNewReserved());return v===true||v==null||v===''?'OK':String(v)},open=id=>{wfAncientCreateCampaign(id);return gameState.chronicle[0]?.text||''};
 o.cel=open('CEL');o.qin=open('QIN');o.qinWarSpa=C('QIN',{type:'declare_war',targetNation:'SPA'});o.qinWarChu=C('QIN',{type:'declare_war',targetNation:'CHU'});o.qinEnvoys=C('QIN',{type:'improve_relations',targetNation:'ATH'});o.qinShips=C('QIN',{type:'build_ships'});
 o.olm=open('OLM');o.olmTrade=C('OLM',{type:'propose_treaty',targetNation:'ATH',treatyType:'trade'});o.olmShips=C('OLM',{type:'build_ships'});o.olmZap=C('OLM',{type:'declare_war',targetNation:'ZAP'});
 open('YUE');o.yueShips=C('YUE',{type:'build_ships'});open('ATH');o.athShips=C('ATH',{type:'build_ships'});o.athWarCor=C('ATH',{type:'declare_war',targetNation:'COR'});return o});
ok(/Far to the south-east, Athens and Sparta have gone to war/.test(r.cel),'a Celtic opening puts Greece to the south-east',r.cel.match(/[^.]*Athens[^.]*\./)?.[0]);
ok(/Far to the west, Athens and Sparta/.test(r.qin),'a Qin opening puts Greece to the west');
ok(/Across the oceans, in lands you will never hear of/.test(r.olm),'an Olmec opening says news of Greece could never arrive');
ok(/across the ocean/.test(r.olmTrade),'the Olmecs cannot trade with Athens',r.olmTrade);
ok(r.olmZap==='OK','the Olmecs can still go to war with their neighbours, the Zapotecs',r.olmZap);
ok(/too far away for Qin's army/.test(r.qinWarSpa)&&r.qinWarChu==='OK'&&r.qinEnvoys==='OK','Qin cannot make war on Sparta but can on Chu, and can still send envoys to Athens',r.qinWarSpa);
ok(/no war fleet/.test(r.olmShips)&&/no war fleet/.test(r.qinShips),'the Olmecs and Qin build no warships',r.olmShips);
ok(!/no war fleet/.test(r.yueShips)&&!/no war fleet/.test(r.athShips),'Yue and Athens may build warships',r.yueShips+' | '+r.athShips);
ok(!/too far|across the ocean/.test(r.athWarCor),'Greek wars are unchanged',r.athWarCor);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG72 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
