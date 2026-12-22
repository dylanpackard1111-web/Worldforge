// G83: a world state run by its stewards keeps enough men under arms when a neighbour is unfriendly, and peoples with many chiefs raid
// but do not campaign for hegemony. A Qin left to its stewards was overrun within two years. Run: node dev-tests/wf_g83_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const r=await p.evaluate(()=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=true;wfAncientCreateCampaign('QIN');const o={};
 const ron=gameState.nations.RON;ron.economy.levy=30;o.ronMotive=wfAncientWarMotive(gameState,'RON','QIN');o.ronMotive=o.ronMotive?o.ronMotive.goal+': '+o.ronMotive.reason:null;ron.economy.levy=wfWorldPolity(wfWorldEntry('RON')).start.levy;
 o.levies={RON:wfWorldPolity(wfWorldEntry('RON')).start.levy,QIN:gameState.nations.QIN.economy.levy};
 let S=gameState,minLev=99;const big=[];for(let m=0;m<72;m++){Object.assign(gameState,S);const ord=(()=>{try{return wfAncientStewardOrders(gameState)||[]}catch(e){return []}})();S=resolveTurn(S,ord);if(wfAncientNeighbours(S,'QIN').some(x=>wfRel(S,x,'QIN')<-5))minLev=Math.min(minLev,S.nations.QIN.economy.levy); /* G93: once its neighbours are friends (world AIs now court them), the stewards may send men home */for(const e of S.lastTurnEvents||[])if(['war','surrender'].includes(e.type)&&(e.actors||[]).includes('QIN'))big.push(e.type+': '+String(e.headline||e.text).slice(0,80))}
 o.minLev=minLev;o.overlord=S.nations.QIN.overlord||null;o.big=big;o.pop=S.nations.QIN.economy.population;return o});
ok(!r.ronMotive||!/hegemony/.test(r.ronMotive),'the Rong, a people of many chiefs, do not seek hegemony over Qin even when far stronger',r.ronMotive);
ok(r.levies.RON<=7,'peoples muster the same share of men as states',JSON.stringify(r.levies));
ok(r.minLev>=2.5,'Qin\'s stewards keep the levy up while a neighbour is unfriendly',r.minLev);
ok(!r.overlord&&r.pop>=35,'after six years under its stewards Qin is not anyone\'s tributary',JSON.stringify({overlord:r.overlord,pop:r.pop,big:r.big}));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG83 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
