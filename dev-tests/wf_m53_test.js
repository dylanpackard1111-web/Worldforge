// Milestone 53: warnings. "Stay away from our fields" or "back off or there will be war" drafts a warning. The warned ruler weighs your levy against its own:
// heeded, it will not move against you for 12 months; scoffed at, relations fall by 8 and it remembers the threat.
// Run: node dev-tests/wf_m53_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({...devices[dev],deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);
const fresh=()=>p.evaluate(()=>{localStorage.clear();gameState.settings={difficulty:'standard',stewards:false};wfAncientCreateCampaign('LAG');gameState.ui.guideOff=true;enterGameplay();if(!$('eventSequence').hidden)wfAncientDismissEvents()});
await fresh();
const ask=(t,id)=>p.evaluate(async([t,id])=>{const pl=await wfAncientMakePlan(t,id?'chat:'+id:'actions');return {orders:pl.checked.map(x=>x.order.type+(x.err?'!':'')+(x.order.targetNation||'')),q:pl.question,choices:(pl.choices||[]).map(c=>c.text),reply:id?wfAncientChatReply(id,pl):''}},[t,id]);
let r=await ask("Stop threatening us or there will be war","UMM");ok(r.orders.join()==='issue_warningUMM','"stop threatening us or there will be war" drafts a warning',JSON.stringify(r));
ok(/gives way to a warning only from a city at least/.test(r.reply)&&/likely (heed|scoff)/.test(r.reply),'the ruler says whether it would heed',r.reply);
r=await ask("Leave our fields alone","UMM");ok(r.orders.join()==='issue_warningUMM','"leave our fields alone" drafts a warning',JSON.stringify(r));
r=await ask("Warn Umma to stay away from the Gu'edena",null);ok(r.orders.join()==='issue_warningUMM','"warn Umma" works from the order box',JSON.stringify(r));
r=await ask("Send a warning",null);ok(r.q==='Which city should we warn?'&&r.choices.length>=2,'a warning with no city asks which',JSON.stringify(r));
r=await ask("Give us 5 silver or face war","UMM");ok(r.orders.join()==='demand_tributeUMM','asking for silver with a threat stays a demand',JSON.stringify(r));
r=await ask("Declare war on Umma",null);ok(r.orders.join()==='declare_warUMM','declaring war is unchanged',JSON.stringify(r));
// Scoffed: the player's levy is no match.
let x=await p.evaluate(()=>{const s=gameState,before=wfRel(s,'UMM','LAG'),d=wfAncientWarningDecision(s,'LAG','UMM'),fx=wfAncientOrderEffect(wfAncientFinishOrder({type:'issue_warning',targetNation:'UMM'}));const S=resolveTurn(structuredClone(s),[{...wfAncientFinishOrder({type:'issue_warning',targetNation:'UMM'}),nationId:'LAG'}]);
 return {heed:d.heed,fx:fx.lines.join(' '),drop:before-wfRel(S,'UMM','LAG'),griev:!!wfAncientGrievance(S,'UMM','LAG'),warned:wfAncientWarned(S,'UMM','LAG'),text:S.lastTurnEvents.map(e=>e.text).join(' ')}});
ok(!x.heed&&/Likely: Umma scoffs/.test(x.fx),'an even levy is not enough: the preview says it scoffs',x.fx);
ok(x.drop>=8&&x.drop<10&&x.griev&&!x.warned&&/scoffs at/.test(x.text),'a scoffed warning costs 8 relations and leaves a grievance',JSON.stringify(x));
// Heeded: a much larger levy.
x=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.LAG.economy.levy=9;s.nations.UMM.diplomacy.relations.LAG=-40;const S0=structuredClone(s),motive0=!!wfAncientWarMotive(S0,'UMM','LAG');
 const S=resolveTurn(s,[{...wfAncientFinishOrder({type:'issue_warning',targetNation:'UMM'},s),nationId:'LAG'}]);return {motive0,warned:wfAncientWarned(S,'UMM','LAG'),motive:wfAncientWarMotive(S,'UMM','LAG'),text:S.lastTurnEvents.map(e=>e.text).join(' '),until:(S.warnings||[])[0]?.untilTurn-S.date.turn,again:wfAncientCheckOrder(S,'LAG',{type:'issue_warning',targetNation:'UMM',nationId:'LAG'})}});
ok(x.warned&&/heeds/.test(x.text),'a city facing a much stronger levy heeds the warning',x.text.slice(0,300));
{const y=await p.evaluate(()=>{const s=structuredClone(gameState);s.nations.UMM.economy.levy=9;s.nations.LAG.economy.levy=0.5;s.nations.UMM.diplomacy.relations.LAG=-40;const m0=!!wfAncientWarMotive(s,'UMM','LAG');s.warnings=[{from:'LAG',to:'UMM',sinceTurn:s.date.turn,untilTurn:s.date.turn+12,heeded:true}];return {m0,prot:wfAncientProtected(s,'UMM','LAG'),m:wfAncientWarMotive(s,'UMM','LAG'),other:wfAncientProtected(s,'LAG','UMM')}});
 ok(y.m0&&y.prot==='warned'&&y.m===null&&y.other!=='warned','a heeded warning removes its reason to attack you (but does not bind you)',JSON.stringify(y))}
ok(x.until>=10&&x.until<=12,'the warning holds for about a year',x.until);
ok(/less than a year ago/.test(x.again||''),'a second warning within the year is refused',x.again);
x=await p.evaluate(()=>{const s=gameState;s.treaties.push({id:'AL',type:'alliance',parties:['LAG','UR'],status:'accepted'});wfAncientSetTreatyMembership(s.nations.LAG,s.nations.UR,'alliance');return wfAncientCheckOrder(s,'LAG',{type:'issue_warning',targetNation:'UR',nationId:'LAG'})});
ok(/ally needs no warning/.test(x||''),'an ally cannot be warned',x);
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nM53 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
