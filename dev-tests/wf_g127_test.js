// G127: diplomacy commands. "Break the alliance with Carthage" used to PROPOSE an alliance, and "stop trading with X" did nothing:
// a new built-in order end_agreement ends an alliance or a trade agreement you have (relations fall 20 / 8, game rules). The AI
// interpreter's order list is unchanged, so these phrases are read by the built-in parser even with the AI on. "Accept their surrender"
// made YOU the tributary; it now makes them the tributary. Silver or grain offered for peace becomes a peace term. Captives go home with
// a peace ("exchange prisoners"), and "make peace and keep the captives" is one clause. "Betray X" asks how; "praise X" sends envoys.
// Run: node dev-tests/wf_g127_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const plans=(me,foe,lines,ally,trader)=>p.evaluate(async([me,foe,lines,ally,trader])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).useAI=false;gameState.settings.stewards=false;wfAncientCreateCampaign(me);const s=gameState;
 if(foe&&!wfAtWar(s,me,foe))wfAncientStartWar(s,me,foe,'a test quarrel',()=>{});
 const mk=(type,b)=>{s.treaties.push({id:'t'+type+b,type,status:'accepted',parties:[me,b],proposedBy:me,proposedTo:b,terms:{}});wfAncientSetTreatyMembership(s.nations[me],s.nations[b],type)};
 if(ally)mk('alliance',ally);if(trader)mk('trade',trader);const out={};
 for(const t of lines){const pl=await wfAncientMakePlan(t,'actions');out[t]={o:(pl.orders||[]).map(o=>o.type+(o.targetNation?':'+o.targetNation:'')+(o.kind?'/'+o.kind:'')).join(','),terms:(pl.orders||[])[0]?.terms||null,q:pl.question||'',ch:(pl.choices||[]).map(c=>c.text).join(' | '),nu:(pl.notUnderstood||[]).join(' '),adv:(pl.advice||[]).join(' '),lab:(pl.orders||[]).map(o=>wfAncientFinishOrder(o).label).join('; ')}}
 return out},[me,foe,lines,ally,trader]);
let r=await plans('ROM',null,['break the alliance with Carthage','stop trading with the Etruscans','betray Carthage','we will never break our alliance with Carthage','praise Carthage','leave the alliance with Veii'],'CAR','ETR');
ok(r['break the alliance with Carthage'].o==='end_agreement:CAR/alliance'&&/Break the alliance with Carthage/.test(r['break the alliance with Carthage'].lab)&&/20 relations/.test(r['break the alliance with Carthage'].adv),'"break the alliance with Carthage" ends the alliance (it used to propose one)',JSON.stringify(r['break the alliance with Carthage']));
ok(r['stop trading with the Etruscans'].o==='end_agreement:ETR/trade'&&!r['stop trading with the Etruscans'].nu,'"stop trading with the Etruscans" ends the trade agreement',JSON.stringify(r['stop trading with the Etruscans']));
ok(r['betray Carthage'].q==='Betray Carthage how?'&&/Break the alliance with/.test(r['betray Carthage'].ch)&&/Declare war on/.test(r['betray Carthage'].ch),'"betray Carthage" asks how: break the alliance or declare war',JSON.stringify(r['betray Carthage']));
ok(!r['we will never break our alliance with Carthage'].o&&/stands/.test(r['we will never break our alliance with Carthage'].adv),'"we will never break our alliance" changes nothing (it used to propose an alliance)',JSON.stringify(r['we will never break our alliance with Carthage']));
ok(r['praise Carthage'].o==='improve_relations:CAR','"praise Carthage" sends envoys',JSON.stringify(r['praise Carthage']));
ok(!r['leave the alliance with Veii'].o&&/no alliance with you/.test(r['leave the alliance with Veii'].adv),'an alliance you do not have cannot be ended',JSON.stringify(r['leave the alliance with Veii']));
const res=await p.evaluate(async()=>{const s=gameState,o=[{type:'end_agreement',targetNation:'CAR',kind:'alliance'},{type:'end_agreement',targetNation:'ETR',kind:'trade'}].map(x=>wfAncientFinishOrder(x));const pre={car:wfRel(s,'ROM','CAR'),etr:wfRel(s,'ROM','ETR')};
 const S=resolveTurn(s,o);const ev=(S.lastTurnEvents||[]).map(e=>e.text||e.description||'').filter(t=>/ends its/.test(t));
 return {pre,car:wfRel(S,'ROM','CAR'),etr:wfRel(S,'ROM','ETR'),al:wfAllied(S,'ROM','CAR')||wfAllied(S,'CAR','ROM'),tr:wfAncientActiveTradePartners(S,'ROM').includes('ETR'),ev,chk:wfAncientCheckOrder(S,'ROM',{type:'end_agreement',targetNation:'CAR',kind:'alliance',nationId:'ROM'}),types:WF_ANCIENT_PLAYER_ORDER_TYPES.includes('end_agreement')}});
ok(!res.al&&!res.tr&&Math.round(res.pre.car-res.car)===20&&Math.round(res.pre.etr-res.etr)===8&&res.ev.length===2,'when time advances the alliance and the trade end, and relations fall by 20 and 8',JSON.stringify(res));
ok(/not your ally/.test(res.chk||'')&&!res.types,'an ended alliance cannot be ended twice, and the AI order list does not include the new order',JSON.stringify(res));
const ai=await p.evaluate(async()=>{wfAncientCreateCampaign('ROM');const s=gameState;s.treaties.push({id:'tx',type:'alliance',status:'accepted',parties:['ROM','CAR'],proposedBy:'ROM',proposedTo:'CAR',terms:{}});wfAncientSetTreatyMembership(s.nations.ROM,s.nations.CAR,'alliance');const v=await wfAncientInterpret('break the alliance with Carthage',{engine:'mock'});return {engine:v.engine,o:(v.orders||[]).map(o=>o.type).join()}});
ok(ai.engine==='rules'&&ai.o==='end_agreement','with the AI on, ending an alliance is read by the built-in parser (no AI call)',JSON.stringify(ai));
r=await plans('ROM','VEI',['accept their surrender','we surrender','offer them silver for peace','exchange prisoners','make peace and keep the captives']);
ok(r['accept their surrender'].terms?.tributary?.vassal==='VEI'&&r['we surrender'].terms?.tributary?.vassal==='ROM','"accept their surrender" makes Veii the tributary; "we surrender" makes you one',JSON.stringify([r['accept their surrender'],r['we surrender']]));
ok(r['offer them silver for peace'].terms?.tribute?.from==='ROM'&&r['offer them silver for peace'].terms?.tribute?.kind==='silver','silver offered for peace is a peace term',JSON.stringify(r['offer them silver for peace']));
ok(r['exchange prisoners'].o==='make_peace:VEI'&&r['exchange prisoners'].terms?.captives==='return'&&/only as part of a peace/.test(r['exchange prisoners'].adv),'"exchange prisoners" is a peace with the captives returned',JSON.stringify(r['exchange prisoners']));
ok(r['make peace and keep the captives'].o==='make_peace:VEI'&&r['make peace and keep the captives'].terms?.captives==='keep'&&!r['make peace and keep the captives'].nu,'"make peace and keep the captives" is one clause that keeps them',JSON.stringify(r['make peace and keep the captives']));
ok(errs.length===0,'no page errors',errs.join(' | '));
console.log(`G127 checks (${dev}): ${pass} passed, ${fail} failed`);await b.close();process.exit(fail?1:0)})();
