// G93: the wider world writes to you like Pax: world AIs court their neighbours (partners = neighbours), so Magadha hears from
// Kosala; a land asks you for grain only if it can reach you (Carthage asked Magadha); letters from plural peoples
// use plural verbs ("Ligurians offer", "neither side", "they fear"). Run: node dev-tests/wf_g93_test.js ../index.html "iPhone 13"
const {chromium,devices}=require('playwright');const path=require('path');
const file='file://'+path.resolve(__dirname,process.argv[2]||'../index.html'),dev=process.argv[3]||'iPhone 13';
let pass=0,fail=0;const ok=(c,m,x)=>{if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m,x||'')}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices[dev],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(file);await p.waitForTimeout(500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const run=(id,n)=>p.evaluate(([id,n])=>{wfAncientChooseScenario('greece');(gameState.settings??={}).stewards=true;gameState.settings.useAI=false;wfAncientCreateCampaign(id);
 for(let m=0;m<n;m++){const t0=gameState.date.turn;const S=resolveTurn(gameState,[]);Object.assign(gameState,S);wfAncientRivalMessages(gameState.lastTurnEvents||[],t0)}
 const out=[];for(const [k,v] of Object.entries(gameState.chats||{}))if(Array.isArray(v))for(const m of v.filter(x=>x.speaker&&x.speaker!==id))out.push({from:k,text:String(m.text||'')});
 return {msgs:out,partners:gameState.nations[id].ai?.partners||WF_ANCIENT.polities[id].partners,reach:{CAR:wfAncientInReach(gameState,'CAR',id),KSL:wfAncientInReach(gameState,'KSL',id),AVA:wfAncientInReach(gameState,'AVA',id)}}},[id,n]);
const m=await run('MAG',24);
ok(JSON.stringify(m.partners).includes('KSL'),'a world polity\'s partners are its neighbours',JSON.stringify(m.partners));
ok(m.msgs.some(x=>x.from==='KSL'),'Magadha hears from Kosala within two years',m.msgs.map(x=>x.from+': '+x.text.slice(0,60)).join(' | '));
ok(!m.msgs.some(x=>['CAR','ROM','SPA','ATH','COR','SYR','VEI','SCY','THE','ARG','CRC','MAC','ODR'].includes(x.from)),'no letters from Mediterranean lands Magadha has never met',m.msgs.map(x=>x.from).join(','));
ok(!m.reach.CAR&&m.reach.KSL&&m.reach.AVA,'reach: Carthage cannot reach Magadha; Kosala and Avanti can',JSON.stringify(m.reach));
const c=await run('CEL',30);let lig=[];for(const x of ['CEL','ILL','LIG','GET','ITA','VEN']){if(lig.length)break; /* G351: which people writes first follows from their sizes */
 const k=await run(x,24),P=await p.evaluate(l=>l.filter(i=>wfWorldEntry(i)?.kind==='people'),[...new Set(k.msgs.map(q=>q.from))]);lig=k.msgs.filter(q=>P.includes(q.from)&&/oath of peace/.test(q.text));console.log(x,k.msgs.length,lig.length)}
ok(lig.length&&lig.every(x=>!/\b(offers|it fears|against its|neither city)\b/.test(x.text)),'letters from peoples use plural verbs and "neither side"',lig.map(x=>x.text.slice(0,140)).join(' | '));
ok(!errs.length,'no page errors',errs.join(' | '));
await b.close();console.log(`\nG93 checks (${dev}): ${pass} passed, ${fail} failed`);process.exit(fail?1:0)})();
