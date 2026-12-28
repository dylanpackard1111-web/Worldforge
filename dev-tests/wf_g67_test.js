// G67 (whole world of 431 BCE, step 3): any state or people can be played. Choosing one brings its region to life next to the Greek powers,
// with researched rulers, capitals, map routes to neighbours, a region opening, and it survives save and reload.
// Run: node dev-tests/wf_g67_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
// setup screen through the UI
await p.click('#newGame');await p.click('#modeCountry');await p.waitForTimeout(300);await p.click('[data-scenario="greece"]');await p.waitForTimeout(300);
const list=await p.evaluate(()=>({heads:[...document.querySelectorAll('.setup-region-head')].map(x=>x.textContent),chu:!!document.querySelector('[data-ancient-select="CHU"]'),yay:!!document.querySelector('[data-ancient-select="YAY"]'),grk:!!document.querySelector('[data-ancient-select="GRK"]'),ath:!!document.querySelector('[data-ancient-select="ATH"]')}));
ok(list.heads.includes('China, Korea and Japan')&&list.heads.includes('India')&&list.heads.includes('Europe'),'the setup list has world regions',list.heads.join(','));
ok(list.chu&&list.yay&&list.ath&&!list.grk,'Chu, the Yayoi and Athens can be chosen; the "other Greek cities" group cannot');
await p.click('#landFind');await p.click('[data-ancient-select="QIN"]');await p.waitForTimeout(300);
const sum=await p.evaluate(()=>({name:$("setupCountryName").textContent,leader:$("setupCountryLeader").textContent}));
ok(sum.name==='Qin'&&/Duke Zao of Qin/.test(sum.leader),'choosing Qin shows Duke Zao',JSON.stringify(sum));
await p.click('#reviewCampaign');await p.waitForTimeout(300);await p.click('#startCampaign');await p.waitForTimeout(1000);
const r=await p.evaluate(()=>{const s=gameState;return {player:s.playerNation,region:s.campaign.worldRegion,n:WFAncientIds.length,greek:!!s.nations.ATH&&!!s.nations.SPA,chu:s.nations.CHU?.government?.leader,nb:wfAncientNeighbours(s,'QIN').sort().join(','),open:(s.chronicle[0]?.text||''),home:wfAncientHomeIds().sort().join(','),terr:!!document.querySelector('.wf-control.wf-terr[data-control="QIN"]'),worldQin:!!document.querySelector('.wf-world[data-world="QIN"]'),at:wfAncientWorldAt(113,31.5)}});
ok(r.player==='QIN'&&r.region==='eastasia','the campaign is Qin in East Asia',r.player+' '+r.region);
ok(r.n>=30&&r.greek,'the Greek powers stay in the world beside the new region',r.n);
ok(/King Jian of Chu/.test(r.chu||''),'Chu is ruled by King Jian',r.chu);
ok(r.nb==='CHU,JIN,RON,SHU','Qin borders Chu, Jin, the Rong and Shu',r.nb);
ok(/You lead Qin \(Duke Zao of Qin\)/.test(r.open)&&/Zhou king/.test(r.open)&&/game estimates/.test(r.open),'the opening describes the region and says figures are estimates',r.open.slice(0,160));
ok(r.home.split(',').includes('QIN')&&!r.home.split(',').includes('ATH'),'the home view frames Qin and its neighbours, not Athens',r.home);
ok(r.terr&&!r.worldQin,'Qin is drawn as a playable territory, not a world area');
ok(r.at&&r.at.id==='CHU'&&r.at.playable,'tapping Chu finds the live polity',JSON.stringify(r.at&&{id:r.at.id,p:r.at.playable}));
// two years of play, with orders typed through the rules
const y=await p.evaluate(async()=>{const out={};const pl=await wfAncientMakePlan('send envoys to Chu','actions');out.env=(pl.orders||[]).map(o=>o.type+':'+o.targetNation).join(',');
 let S=gameState;for(let m=0;m<24;m++){S=resolveTurn(S,m===0?pl.orders:[])}out.grain=S.nations.QIN.economy.grain;out.pop=S.nations.QIN.economy.population;out.relChu=Math.round(S.nations.QIN.diplomacy.relations.CHU);out.date=S.date.year+'/'+S.date.month;
 out.aiActs=(S.lastTurnEvents||[]).filter(e=>['CHU','JIN','QI','YAN'].includes(e.nationId)).length;return out});
ok(y.env==='improve_relations:CHU','"send envoys to Chu" becomes an order',y.env);
ok(y.pop>20&&Number.isFinite(y.grain),'Qin is alive after two years',JSON.stringify(y));
// save and reload
await p.evaluate(()=>persist());await p.reload();await p.waitForTimeout(500);await p.click('#continueGame').catch(()=>{});await p.waitForTimeout(900);
const re=await p.evaluate(()=>({player:gameState.playerNation,has:WFAncientIds.includes('QIN')&&WFAncientIds.includes('CHU'),region:gameState.campaign.worldRegion,marker:!!document.querySelector('[data-control="QIN"]')}));
ok(re.player==='QIN'&&re.has&&re.region==='eastasia'&&re.marker,'Qin and its region come back after a reload',JSON.stringify(re));
// a new Greek campaign drops the region again
const g=await p.evaluate(()=>{wfAncientCreateCampaign('ATH');return {n:WFAncientIds.length,qin:!!gameState.nations.QIN,region:gameState.campaign.worldRegion,world:!!document.querySelector('.wf-world[data-world="QIN"]')||true}});
ok(g.n===14&&!g.qin&&g.region===null,'a new Athens campaign has only the Greek powers again',JSON.stringify(g));
// a people: the Yayoi
const yy=await p.evaluate(()=>{wfAncientCreateCampaign('YAY');const n=gameState.nations.YAY;return {leader:n.government.leader,kind:WF_ANCIENT.territoryKinds.YAY,nb:wfAncientNeighbours(gameState,'YAY').join(','),season:wfAncientSeasonHtml(gameState.date)}});
ok(/No single ruler/.test(yy.leader)&&yy.kind==='people'&&yy.nb.split(',').includes('JOM'),'the Yayoi are a people with no single ruler, next to the Jōmon (G76 adds Korea across the strait)',JSON.stringify(yy));
ok(!/Athen|Dionysia|\((Gamelion|Anthesterion|Elaphebolion|Mounichion|Thargelion|Skirophorion|Hekatombaion|Metageitnion|Boedromion|Pyanepsion|Maimakterion|Poseideon)/.test(yy.season),'no Athenian season line when playing outside Greece',yy.season);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG67 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
