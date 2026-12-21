// G51 (play-tests as Macedon and Thebes): the Archidamian War follows Thucydides. The League's allies march once Sparta's levy is on the move; a city behind
// long walls weighs every enemy army at or marching on it; no invasion of Attica in 429 or 426; rival fleets raid in the sailing season and mostly hit the
// enemy leader; Sparta does not settle for a little grain while its resolve lasts. With an idle Macedon, the war ends in 422–420 (Peace of Nicias, 421).
// Run: node dev-tests/wf_g51_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
let r=await p.evaluate(()=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('MAC');gameState.ui.guideOff=true;
 const inv=WF_ANCIENT.invasions[0];const S=structuredClone(gameState);S.date.month=4;
 const corAlone=wfAncientAIMilitaryOrder(S,'COR');const spa=wfAncientArmy(S,'SPA');spa.destination=wfHome('ATH');const corWith=wfAncientAIMilitaryOrder(S,'COR');
 const T=structuredClone(gameState);T.date.month=4;T.date.year=-429;const skip=wfAncientAIMilitaryOrder(T,'SPA');T.date.year=-428;const go=wfAncientAIMilitaryOrder(T,'SPA');
 return {skip:inv.skip,corAlone:corAlone?.type+':'+corAlone?.targetNation,corWith:corWith?.type+':'+corWith?.targetNation,y429:skip?.type+':'+skip?.targetNation,y428:go?.type+':'+go?.targetNation}});
ok(JSON.stringify(r.skip)==='[-429,-426]','no invasion is listed for 429 (Plataea) or 426 (earthquakes)',JSON.stringify(r));
ok(r.corAlone!=='march_levy:ATH'&&r.corWith==='march_levy:ATH','Corinth marches on Athens only once Sparta is on the way',JSON.stringify(r));
ok(r.y429!=='march_levy:ATH'&&r.y428==='march_levy:ATH','Sparta does not invade Attica in 429, but does in 428',JSON.stringify(r));
r=await p.evaluate(()=>{const S=structuredClone(gameState),home=wfHome('ATH');for(const id of ['SPA','COR'])S.nations[id].economy.levy=id==='COR'?3:6;S.nations.ATH.economy.levy=8;
 const a=wfAncientArmy(S,'ATH');a.provinceId=home;a.destination=null;const ca=wfAncientArmy(S,'COR');ca.provinceId=home;const sa=wfAncientArmy(S,'SPA');sa.provinceId=wfHome('SPA');sa.destination=null;
 const alone=wfAncientStaysInside(structuredClone(S),'ATH','COR',home,null);sa.destination=home;const both=wfAncientStaysInside(structuredClone(S),'ATH','COR',home,null);
 return {alone,both,open:wfAncientFieldPower(S,'ATH',{}),cor:wfAncientFieldPower(S,'COR',{}),spa:wfAncientFieldPower(S,'SPA',{})}});
ok(r.alone===false&&r.both===true,'Athens meets Corinth alone in the field, but stays behind its walls when Sparta is marching too',JSON.stringify(r));
r=await p.evaluate(()=>{const tg={},winter=[];for(let t=0;t<120;t++){const S=structuredClone(gameState);S.date.turn+=t;S.date.month=(S.date.month+t)%12;const o=wfAncientAINavalOrder(S,'ATH');if(o?.type==='sea_raid'){tg[o.targetNation]=(tg[o.targetNation]||0)+1;if(!WF_ANCIENT_FLEET.raidSeason.includes(S.date.month))winter.push(S.date.month)}}return {tg,winter}});
ok(r.winter.length===0,'rival fleets raid only from April to October',JSON.stringify(r));
ok((r.tg.SPA||0)>=Math.max(r.tg.COR||0,r.tg.THE||0),'Athens raids Sparta most (the Peloponnese coasts)',JSON.stringify(r.tg));
r=await p.evaluate(()=>{let S=structuredClone(gameState);let end=null,payer=null;for(let i=0;i<130&&!end;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])if(e.type==='peace'&&(e.actors||[]).includes('SPA')&&(e.actors||[]).includes('ATH')){end=S.date.year;payer=/pays/.test(e.text)?e.text:''}}return {end,payer}});
ok(r.end!=null&&r.end>=-422&&r.end<=-420,'with an idle Macedon the Sparta–Athens war ends in 422–420',JSON.stringify(r));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG51 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
