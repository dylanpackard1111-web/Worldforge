// Milestone 61: war words and raids. "Attack!", "retreat", "storm their walls", "make Umma our tributary" and "give up now" (in a chat) work in a war;
// "burn their fields" and "cut off their water" are a new raid order: the enemy loses grain or part of its coming harvest, the war score moves, and the levy risks small losses.
// Run: node dev-tests/wf_m61_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
const ask=(t,id)=>p.evaluate(async([t,id])=>{const pl=await wfAncientMakePlan(t,id?'chat:'+id:'actions');return {orders:pl.checked.map(x=>x.order.type+(x.order.targetNation||'')+(x.order.mode?':'+x.order.mode:'')+(x.order.terms?.tributary?':tributary':'')),q:pl.question||'',advice:(pl.advice||[]).join(' ')}},[t,id]);
let r=await ask("Burn their fields");ok(!r.orders.length&&/no one to raid/.test(r.advice),'with no war, there is no one to raid',JSON.stringify(r));
r=await ask("Raid Umma's villages");ok(/not at war with Umma/.test(r.q),'raiding a city you are not fighting asks first',JSON.stringify(r));
await p.evaluate(()=>{wfAncientStartWar(gameState,'LAG','UMM','test',()=>{});gameState.nations.LAG.economy.levy=6});
r=await ask("Attack!");ok(r.orders.join()==='march_levyUMM','"attack!" marches on the only enemy',JSON.stringify(r));
r=await ask("Burn their fields");ok(r.orders.join()==='raid_fieldsUMM:burn','"burn their fields" raids the enemy',JSON.stringify(r));
r=await ask("Cut off their water");ok(r.orders.join()==='raid_fieldsUMM:water','"cut off their water" cuts the enemy canals',JSON.stringify(r));
r=await ask("Storm their walls");/* G146: with the levy at home the plan marches on Umma first (walls are stormed from a siege) */
ok(/assault_cityUMM/.test(r.orders.join())||(/^march_levyUMM$/.test(r.orders.join())&&/stormed from a siege/.test(r.advice)),'"storm their walls" is an assault, not "strengthen walls"',JSON.stringify(r));
r=await ask("Make Umma our tributary");ok(r.orders.join()==='make_peaceUMM:tributary','"make Umma our tributary" at war offers peace with tributary terms',JSON.stringify(r));
r=await ask("Give up now","UMM");ok(r.orders.join()==='make_peaceUMM:tributary','"give up now" in a chat demands surrender',JSON.stringify(r));
r=await ask("Retreat");ok(r.orders.join()==='recall_levy','"retreat" brings the levy home',JSON.stringify(r));
let x=await p.evaluate(()=>{const s=structuredClone(gameState),w0=wfAncientWarOf(s,'LAG','UMM'),sc0=wfAncientWarScore(w0,'LAG'),g0=s.nations.UMM.economy.grain;
 const S=resolveTurn(s,[{...wfAncientFinishOrder({type:'raid_fields',targetNation:'UMM',mode:'burn'},s),nationId:'LAG'}]);const w=wfAncientWarOf(S,'LAG','UMM');
 return {txt:S.lastTurnEvents.filter(e=>/burns crops/.test(e.text)).map(e=>e.text).join(' '),hb:S.nations.UMM.economy.harvestBonus,sc:wfAncientWarScore(w,'LAG')-sc0,again:wfAncientCheckOrder(S,'LAG',{type:'raid_fields',targetNation:'UMM',nationId:'LAG'})}});
ok(/burns crops and granaries in Umma/.test(x.txt)&&/loses [\d.]+ grain/.test(x.txt),'the raid burns Umma\'s grain and is told in the month\'s events',x.txt.slice(0,200));
ok(x.hb<0,'Umma\'s coming harvest falls',x.hb);
ok(/less than 3 months ago/.test(x.again||''),'a second raid on the same city waits 3 months',x.again);
x=await p.evaluate(()=>wfAncientCheckOrder(gameState,'LAG',{type:'raid_fields',targetNation:'UR',nationId:'LAG'}));ok(/not at war with Ur/.test(x||''),'a raid needs a war',x);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM61 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
