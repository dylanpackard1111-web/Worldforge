// G5: Greek history events: the plague of 430, Pericles' death in 429, and the long walls feeding a besieged Athens by sea.
// Run: node dev-tests/wf_g5_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('ATH');let S=structuredClone(gameState);const out={plague:null,peri:null,popBefore:0,popAfter:0,lead:''};
 for(let m=0;m<30;m++){const before=S.nations.ATH.economy.population;S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[]){if(/Plague breaks out/.test(e.headline||'')){out.plague=Math.abs(S.date.year)+'-'+S.date.month;out.ptext=e.text;out.popBefore=before;out.popAfter=S.nations.ATH.economy.population}if(/Pericles dies/.test(e.headline||''))out.peri=Math.abs(S.date.year)+'-'+S.date.month}}
 out.lead=S.nations.ATH.government.leader;out.count=(S.chronicle||[]).filter(x=>/plague breaks out/i.test(x.text||'')).length;out.short=wfShort('ODR');return out});
ok(r.plague&&/^430-/.test(r.plague),'the plague breaks out in 430',r.plague);ok(/Thucydides 2\.47/.test(r.ptext||'')&&/Historical event/.test(r.ptext||''),'the plague report cites Thucydides and is marked historical',(r.ptext||'').slice(0,120));
ok(r.popAfter<r.popBefore*0.95,'Athens loses people to the plague',r.popBefore+' -> '+r.popAfter);ok(r.peri&&/^429-/.test(r.peri)&&/^No single ruler/.test(r.lead),'Pericles dies in autumn 429 and Athens has no single leader',r.peri+' '+r.lead);ok(r.count<=1,'the plague is recorded once',r.count);
ok(r.short==='Thrace','the Odrysian kingdom is called Thrace in short (no more "Odrysians digs")',r.short);
r=await p.evaluate(()=>{let S=structuredClone(gameState);const e=S.nations.ATH.economy;S.date.month=4;e.blockaded=true;e.blockadedBy='SPA';e.silver=20;{const a=wfAncientArmy(S,'SPA');a.provinceId=wfHome('ATH');a.status='besieging';a.siegeMonths=1;S.nations.SPA.economy.levyAway=true}const g0=e.grain,s0=e.silver;S=resolveTurn(S,[]);const ev=(S.lastTurnEvents||[]).find(x=>/fed by sea/.test(x.headline||''));const bl=S.nations.ATH.economy.blockaded;
 let T=structuredClone(gameState);const f=T.nations.ATH.economy;f.blockaded=true;f.blockadedBy='SPA';f.ships=0;{const a=wfAncientArmy(T,'SPA');a.provinceId=wfHome('ATH');a.status='besieging';a.siegeMonths=1}T=resolveTurn(T,[]);const ev2=(T.lastTurnEvents||[]).find(x=>/fed by sea/.test(x.headline||''));return {ev:ev?.text||'',none:!ev2,bl}});
ok(/Piraeus and the long walls/.test(r.ev),'a besieged Athens with its fleet is fed by sea through the long walls',r.ev.slice(0,140)+' blockaded:'+r.bl);ok(r.none,'without a fleet there is no sea supply');
r=await p.evaluate(()=>{let S=structuredClone(gameState);const log={};for(let m=0;m<5;m++){S=resolveTurn(S,[]);const a=wfAncientArmy(S,'SPA');log[S.date.month]=a.provinceId+':'+a.status}return log});
ok(/ancient:ath:besieging/.test(r[5]||''),'Sparta invades Attica in early summer 431',JSON.stringify(r));ok(/ancient:spa/.test(r[7]||'')&&/ancient:spa/.test(r[8]||''),'the Spartans go home after a few weeks and stay home out of season',JSON.stringify(r));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');let S=structuredClone(gameState);for(let m=0;m<3;m++)S=resolveTurn(S,[]);return {h:(WF_ANCIENT.history||[]).some(e=>["ATH","SPA","PER"].includes(e.target)||e.year>-2300),lw:!!WF_ANCIENT.longWalls,done:Object.keys(S.historyDone||{}).length}});
ok(!r.h&&!r.lw&&!r.done,'Sumer has no scripted Greek events',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG5 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
