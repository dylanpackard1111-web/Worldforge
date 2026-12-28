// G143: a war as Qin against the Rong. The siege text spoke of olive trees and vines (Thucydides 2.19) in China: outside the Mediterranean
// olive lands the invaders burn the crops instead. Battles at a people's heartland are "in the lands of the Rong", and at a world
// state's seat "near Yong" (not "near Rong", "near Qin"). "offer the Rong peace" is a peace offer.
// Run: node dev-tests/wf_g143_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign('QIN');Object.assign(gameState.nations.RON.economy,{population:74,basePopulation:74,levy:6,silver:6,labour:12.4,grain:53.9});Object.assign(gameState.nations.QIN.economy,{population:40,basePopulation:40,levy:3,silver:10,labour:6.8,grain:29.1});gameState.nations.QIN.stats.prestige=43; /* G351: lands have other sizes now; this test keeps the war it was written for */
 const orders={0:['declare war on the Rong','raise the levy'],1:['march on the Rong'],3:['march on the Rong'],5:['march on the Rong']},texts=[],heads=[];
 for(let m=0;m<9;m++){const os=[];for(const t of orders[m]||[]){const pl=await wfAncientMakePlan(t,'actions');for(const o of pl.orders||[])os.push(wfAncientFinishOrder(o))}
  const S=resolveTurn(gameState,os);Object.assign(gameState,S);for(const e of gameState.lastTurnEvents){texts.push(e.text||'');if(e.type==='battle')heads.push(e.headline)}}
 const pl=await wfAncientMakePlan('offer the Rong peace','actions');
 const olive={QIN:wfOliveLand('QIN'),RON:wfOliveLand('RON'),ATH:wfOliveLand('ATH'),ROM:wfOliveLand('ROM')};
 return {olive:texts.filter(t=>/olive/.test(t)),burn:texts.filter(t=>/trample and burn the standing crops/.test(t)).length,heads,peace:(pl.orders||[]).map(o=>o.type+':'+o.targetNation).join(','),ol:olive}});
ok(r.olive.length===0&&r.burn>=1,'no olive trees are cut down in China; the invaders burn the crops',JSON.stringify(r.olive.slice(0,1)));
ok(r.ol.ATH&&r.ol.ROM&&!r.ol.QIN&&!r.ol.RON,'olive lands are the Mediterranean ones',JSON.stringify(r.ol));
ok(r.heads.some(h=>/^Rong defeats? Qin in the lands of the Rong$/.test(h))&&!r.heads.some(h=>/ near (Rong|Qin)$/.test(h)),'battles are "in the lands of the Rong", never "near Rong" or "near Qin"',JSON.stringify(r.heads));
ok(r.heads.some(h=>/ near Yong$/.test(h))||!r.heads.some(h=>/Qin$/.test(h)),'a battle at Qin\'s seat is "near Yong"',JSON.stringify(r.heads));
ok(r.peace==='make_peace:RON','"offer the Rong peace" offers peace',r.peace);
const g=await p.evaluate(async()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('ATH');const pl=await wfAncientMakePlan('offer Sparta peace','actions');return (pl.orders||[]).map(o=>o.type+':'+o.targetNation).join(',')});
ok(g==='make_peace:SPA','"offer Sparta peace" still offers peace',g);
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G143 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
