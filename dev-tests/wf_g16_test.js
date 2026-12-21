// G16: Greece as Sparta. Spartan hoplites count for more (game estimate), Athens as a sea power risks its levy on land only against a clearly weaker foe,
// allies do not invade without the player-leader, and they do not make a separate peace while the leader fights on.
// Run: node dev-tests/wf_g16_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const sim=(who,months,seed)=>p.evaluate(([who,months,seed])=>{localStorage.clear();wfAncientUseScenario('greece');gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign(who);gameState.worldState.randomSeed=seed;let S=gameState;S.ui.guideOff=true;
 const evs=[];const sides=[];for(let i=0;i<months;i++){S=resolveTurn(S,[]);for(const e of S.lastTurnEvents||[])evs.push({t:i,type:e.type,h:wfAncientHeadline(e),actors:e.actors||[]});sides.push(JSON.stringify(S.wars[0].sides))}
 return {evs,sides,spaOver:S.nations.SPA.overlord||null,spaLevy:S.nations.SPA.economy.levy}},[who,months,seed]);
let r=await p.evaluate(()=>{wfAncientUseScenario('greece');wfAncientCreateCampaign('ATH');const s=gameState;const q=WF_ANCIENT.quality,a=wfAncientFieldPower(s,'SPA',{});WF_ANCIENT.quality={};const b=wfAncientFieldPower(s,'SPA',{});WF_ANCIENT.quality=q;return {q,ratio:a/b}});
ok(r.q.SPA===1.4&&Math.abs(r.ratio-1.4)<0.001,'Spartan levy units count 1.4 times in the field (a game estimate)',JSON.stringify(r));
for(const seed of [11,3]){r=await sim('SPA',24,seed);
 ok(!r.evs.some(e=>/levy marches on Sparta/.test(e.h)&&e.actors[0]==='ATH')&&!r.spaOver,'seed '+seed+': with Sparta idle, Athens never marches its levy on Sparta and Sparta is not made tributary',JSON.stringify(r.evs.filter(e=>/Sparta/.test(e.h)&&/(march|storm|besieg)/.test(e.h)).slice(0,4)));
 ok(!r.evs.some(e=>/(Corinth|Thebes)'s levy marches on Athens/.test(e.h)),'seed '+seed+': Corinth and Thebes do not invade Attica while the Spartan player stays home',JSON.stringify(r.evs.filter(e=>/marches on Athens/.test(e.h)).slice(0,3)));
 ok(r.sides.slice(0,12).every(x=>/"A":\["SPA","COR","THE"\]/.test(x)),'seed '+seed+': Corinth and Thebes stay in the war for the first year',r.sides.slice(0,12).join(' '))}
r=await sim('ATH',16,11);
ok(r.evs.filter(e=>/Sparta's levy marches on Athens/.test(e.h)).length>=1&&r.evs.some(e=>/(Corinth|Thebes)'s levy marches on Athens/.test(e.h)),'with an AI Sparta, the allies still invade Attica with it',JSON.stringify(r.evs.filter(e=>/marches on Athens/.test(e.h)).map(e=>e.t+':'+e.h)));
r=await p.evaluate(()=>{wfAncientUseScenario('sumer');wfAncientCreateCampaign('LAG');const s=gameState;return wfAncientFieldPower(s,'UMM',{})===s.nations.UMM.economy.levy*wfAncientStabilityFactor(s.nations.UMM)*wfAncientSupply(s,'UMM')});
ok(r,'Sumer has no strength factors');
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG16 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
