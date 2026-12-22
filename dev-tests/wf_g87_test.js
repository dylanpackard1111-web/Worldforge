// G87: the plague returns to Athens in the winter of 427/6 and earthquakes turn the Peloponnesians back in 426 (Thucydides 3.87, 3.89).
// G87 also: a world player's trade idea is a near land it can reach. Run: node dev-tests/wf_g87_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const run=(player,year,month)=>p.evaluate(([player,year,month])=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign(player);const s=gameState;s.date.year=year;s.date.month=month;s.date.week=0;
 const pop=s.nations.ATH.economy.population,out=[];wfAncientHistoryEvents(s,(t,a,b,c,d,x)=>out.push({t,actors:d,h:x?.headline}));return {out,lost:pop-s.nations.ATH.economy.population,pop,plague:s.plague?.ATH}},[player,year,month]);
let r=await run('COR',-427,11);const pl=r.out.find(e=>/plague returns/.test(e.h||''));
ok(pl&&/Thucydides 3\.87/.test(pl.t)&&/4,400 hoplites/.test(pl.t),'the plague returns in the winter of 427/6, with Thucydides\' count',pl&&pl.t);
ok(r.lost>0&&r.lost<r.pop*0.05&&r.plague,'the second outbreak is smaller than the first (4% of Athens, a game estimate) and lingers',r.lost);
r=await run('ATH',-426,4);ok(r.out.some(e=>/Earthquakes turn/.test(e.h||'')&&/3\.89/.test(e.t)&&e.actors.includes('ATH')),'playing Athens, the earthquakes of 426 turn the invaders back');
r=await run('SPA',-426,4);ok(!r.out.some(e=>/Earthquakes turn/.test(e.h||'')),'playing Sparta, your own march is not overruled');
const k=await p.evaluate(()=>{wfAncientChooseScenario('greece');wfAncientCreateCampaign('KUS');return wfAncientIdeas().map(x=>x.text)});
ok(k.some(t=>/trade with D/.test(t))&&!k.some(t=>/Athens/.test(t)),'Kush is offered trade with nearby D\u02bfmt, not far-off Athens',k.join(' | '));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG87 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
